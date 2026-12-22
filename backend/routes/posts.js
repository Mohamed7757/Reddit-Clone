
const express = require('express')
const mongoose = require('mongoose')
const Post = require('../models/Post')
const { requireAuth } = require('../middleware/auth')
const Comment = require('../models/Comment')

const router = express.Router()

// ==========================================
// Voting
// ==========================================

async function applyVote(postId, userId, value) {
    for (let attempt = 0; attempt < 5; attempt++) {
        const added = await Post.findOneAndUpdate(
            { _id: postId, 'votes.userId': { $ne: userId } },
            { $push: { votes: { userId, value } } },
            { new: true }
        )
        if (added) return added

        const switched = await Post.findOneAndUpdate(
            { _id: postId, votes: { $elemMatch: { userId, value: -value } } },
            { $set: { 'votes.$.value': value } },
            { new: true }
        )
        if (switched) return switched

        const removed = await Post.findOneAndUpdate(
            { _id: postId, votes: { $elemMatch: { userId, value } } },
            { $pull: { votes: { userId } } },
            { new: true }
        )
        if (removed) return removed
    }
    return null
}

router.post('/posts/:postId/vote', requireAuth, async (req, res, next) => {
    try {
        const postId = req.params.postId
        const userId = String(req.userId)
        const { value } = req.body

        if (value !== 1 && value !== -1) {
            return res.status(400).json({
                message: 'Vote must be 1 or -1'
            })
        }

        if (!mongoose.isValidObjectId(postId) || !(await Post.exists({ _id: postId }))) {
            return res.status(404).json({
                message: 'Post not found'
            })
        }

        const post = await applyVote(postId, userId, value)

        if (!post) {
            return res.status(409).json({
                message: 'Too many votes at once, try again'
            })
        }

        const userVote = post.votes.find(
            vote => String(vote.userId) === userId
        )

        res.json({
            message: 'Vote updated successfully',
            score: post.score,
            userVote: userVote ? userVote.value : 0
        })

    } catch (error) {
        next(error)
    }
})


// ==========================================
// Create a Post
// ==========================================

router.post('/posts', requireAuth, async (req, res, next) => {
    try {
        const { communityId, title, content } = req.body

        if (!communityId || !title || !title.trim()) {
            return res.status(400).json({
                message: 'Please fill in all required fields'
            })
        }

        const newPost = await Post.create({
            communityId,
            title: title.trim(),
            content,
            userId: req.userId
        })

        res.status(201).json({
            message: 'Post created successfully',
            post: newPost
        })

    } catch (error) {
        next(error)
    }
})


// ==========================================
// Home Feed - Sorting and Pagination
// ==========================================

router.get('/posts', async (req, res, next) => {
    try {
        const sort = req.query.sort || 'new'

        const page = Math.max(1, parseInt(req.query.page) || 1)
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10))
        const skip = (page - 1) * limit

        if (sort !== 'new' && sort !== 'top') {
            return res.status(400).json({
                message: 'Invalid sort option. Use new or top'
            })
        }

        let posts
        let totalPosts

        if (sort === 'new') {
            totalPosts = await Post.countDocuments()

            posts = await Post.find()
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)

        } else {
            const result = await Post.aggregate([
                {
                    $addFields: {
                        score: { $sum: '$votes.value' }
                    }
                },
                {
                    $sort: {
                        score: -1,
                        createdAt: -1
                    }
                },
                {
                    $facet: {
                        posts: [
                            { $skip: skip },
                            { $limit: limit }
                        ],
                        metadata: [
                            { $count: 'totalPosts' }
                        ]
                    }
                }
            ])

            posts = result[0].posts
            totalPosts = result[0].metadata[0]?.totalPosts || 0
        }

        res.json({
            posts,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalPosts / limit),
                totalPosts,
                limit,
                hasNextPage: page * limit < totalPosts,
                hasPreviousPage: page > 1
            }
        })

    } catch (error) {
        next(error)
    }
})


// ==========================================
// Edit a Post
// ==========================================

router.put('/posts/:postId', requireAuth, async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.postId)

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            })
        }

        if (String(post.userId) !== String(req.userId)) {
            return res.status(403).json({
                message: 'You can only edit your own posts'
            })
        }

        const { title, content } = req.body

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Post title is required'
            })
        }

        post.title = title.trim()
        post.content = content || ''

        await post.save()

        res.json({
            message: 'Post updated successfully',
            post
        })

    } catch (error) {
        next(error)
    }
})


// ==========================================
// Delete a Post and its Comments
// ==========================================

router.delete('/posts/:postId', requireAuth, async (req, res, next) => {
    try {
        const postId = req.params.postId

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            })
        }

        if (String(post.userId) !== String(req.userId)) {
            return res.status(403).json({
                message: 'You can only delete your own posts'
            })
        }

        // Delete all comments and replies belonging to this post
        await Comment.deleteMany({
            postId: postId
        })

        await post.deleteOne()

        res.json({
            message: 'Post and its comments deleted successfully'
        })

    } catch (error) {
        next(error)
    }
})


// ==========================================
// Community Posts - Sorting and Pagination
// ==========================================

router.get('/communities/:communityId/posts', async (req, res, next) => {
    try {
        const communityId = req.params.communityId

        const sort = req.query.sort || 'new'

        const page = Math.max(1, parseInt(req.query.page) || 1)
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10))
        const skip = (page - 1) * limit

        if (sort !== 'new' && sort !== 'top') {
            return res.status(400).json({
                message: 'Invalid sort option. Use new or top'
            })
        }

        let posts
        let totalPosts

        if (sort === 'new') {
            totalPosts = await Post.countDocuments({
                communityId: communityId
            })

            posts = await Post.find({
                communityId: communityId
            })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)

        } else {
            const result = await Post.aggregate([
                {
                    $match: {
                        communityId: communityId
                    }
                },
                {
                    $addFields: {
                        score: { $sum: '$votes.value' }
                    }
                },
                {
                    $sort: {
                        score: -1,
                        createdAt: -1
                    }
                },
                {
                    $facet: {
                        posts: [
                            { $skip: skip },
                            { $limit: limit }
                        ],
                        metadata: [
                            { $count: 'totalPosts' }
                        ]
                    }
                }
            ])

            posts = result[0].posts
            totalPosts = result[0].metadata[0]?.totalPosts || 0
        }

        res.json({
            posts,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalPosts / limit),
                totalPosts,
                limit,
                hasNextPage: page * limit < totalPosts,
                hasPreviousPage: page > 1
            }
        })

    } catch (error) {
        next(error)
    }
})


// ==========================================
// Get Comments of a Post
// ==========================================

router.get('/posts/:postId/comments', async (req, res, next) => {
    try {
        const postId = req.params.postId

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            })
        }

        const comments = await Comment.find({
            postId: postId
        }).sort({ createdAt: 1 })

        res.json(comments)

    } catch (error) {
        next(error)
    }
})


// ==========================================
// Create a Comment
// ==========================================

router.post('/posts/:postId/comments', requireAuth, async (req, res, next) => {
    try {
        const postId = req.params.postId
        const { content } = req.body

        if (typeof content !== 'string' || !content.trim()) {
            return res.status(400).json({
                message: 'Comment content is required'
            })
        }

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            })
        }

        const comment = await Comment.create({
            postId: postId,
            userId: req.userId,
            parentCommentId: null,
            content: content.trim()
        })

        res.status(201).json({
            message: 'Comment created successfully',
            comment
        })

    } catch (error) {
        next(error)
    }
})


// ==========================================
// Reply to a Comment
// ==========================================

router.post('/posts/:postId/comments/:commentId/replies', requireAuth, async (req, res, next) => {
    try {
        const { postId, commentId } = req.params
        const { content } = req.body

        if (typeof content !== 'string' || !content.trim()) {
            return res.status(400).json({
                message: 'Reply content is required'
            })
        }

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            })
        }

        const parentComment = await Comment.findOne({
            _id: commentId,
            postId: postId
        })

        if (!parentComment) {
            return res.status(404).json({
                message: 'Parent comment not found'
            })
        }

        const reply = await Comment.create({
            postId,
            userId: req.userId,
            parentCommentId: commentId,
            content: content.trim()
        })

        res.status(201).json({
            message: 'Reply created successfully',
            reply
        })

    } catch (error) {
        next(error)
    }
})


// ==========================================
// Edit a Comment
// ==========================================

router.put('/comments/:commentId', requireAuth, async (req, res, next) => {
    try {
        const { commentId } = req.params
        const { content } = req.body

        if (typeof content !== 'string' || !content.trim()) {
            return res.status(400).json({
                message: 'Comment content is required'
            })
        }

        const comment = await Comment.findById(commentId)

        if (!comment) {
            return res.status(404).json({
                message: 'Comment not found'
            })
        }

        if (comment.isDeleted) {
            return res.status(400).json({
                message: 'Cannot edit a deleted comment'
            })
        }

        if (String(comment.userId) !== String(req.userId)) {
            return res.status(403).json({
                message: 'You can only edit your own comments'
            })
        }

        comment.content = content.trim()

        await comment.save()

        res.json({
            message: 'Comment updated successfully',
            comment
        })

    } catch (error) {
        next(error)
    }
})


// ==========================================
// Delete a Comment (Soft Delete)
// ==========================================

router.delete('/comments/:commentId', requireAuth, async (req, res, next) => {
    try {
        const { commentId } = req.params

        const comment = await Comment.findById(commentId)

        if (!comment) {
            return res.status(404).json({
                message: 'Comment not found'
            })
        }

        if (String(comment.userId) !== String(req.userId)) {
            return res.status(403).json({
                message: 'You can only delete your own comments'
            })
        }

        if (comment.isDeleted) {
            return res.json({
                message: 'Comment already deleted'
            })
        }

        // Keep replies but hide the deleted comment content
        comment.content = ''
        comment.isDeleted = true

        await comment.save()

        res.json({
            message: 'Comment deleted successfully'
        })

    } catch (error) {
        next(error)
    }
})


module.exports = router
