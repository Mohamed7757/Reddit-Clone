const express = require('express')
const Post = require('../models/Post')
const { requireAuth } = require('../middleware/auth')

const router = express.Router()

// Voting
router.post('/posts/:postId/vote', requireAuth, async (req, res, next) => {
    try {
        const postId = req.params.postId
        const userId = req.userId
        const { value } = req.body

        if (value !== 1 && value !== -1) {
            return res.status(400).json({
                message: 'Vote must be 1 or -1'
            })
        }

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            })
        }

        const existingVote = post.votes.find(
            vote => String(vote.userId) === String(userId)
        )

        if (existingVote) {
            if (existingVote.value === value) {
                post.votes = post.votes.filter(
                    vote => String(vote.userId) !== String(userId)
                )
            } else {
                existingVote.value = value
            }
        } else {
            post.votes.push({ userId, value })
        }

        await post.save()

        const userVote = post.votes.find(
            vote => String(vote.userId) === String(userId)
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

// Create a post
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

// Edit a post
router.put('/posts/:postId', requireAuth, async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.postId)

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            })
        }

        // Check if the logged-in user owns this post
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

// Delete a post
router.delete('/posts/:postId', requireAuth, async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.postId)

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

        await Post.findByIdAndDelete(req.params.postId)

        res.json({
            message: 'Post deleted successfully'
        })

    } catch (error) {
        next(error)
    }
})

// Get posts of a community
router.get('/communities/:communityId/posts', async (req, res, next) => {
    try {
        const communityId = req.params.communityId

        const communityPosts = await Post.find({
            communityId: communityId
        }).sort({ createdAt: -1 })

        res.json(communityPosts)

    } catch (error) {
        next(error)
    }
})

module.exports = router
