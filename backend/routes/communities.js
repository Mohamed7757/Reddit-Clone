
const express = require('express')
const mongoose = require('mongoose')
const Community = require('../models/Community')
const Membership = require('../models/Membership')
const { requireAuth: auth, optionalAuth } = require('../middleware/auth')

const router = express.Router()

// Handle async errors
const wrap = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next)

// Get user ID
const getUserId = (req) => {
    const id = req.userId || (req.user && (req.user._id || req.user.id))
    return id ? String(id) : null
}

// Load a model
const loadModel = (file) => {
    try {
        return require(`../models/${file}`)
    } catch (err) {
        if (err.code !== 'MODULE_NOT_FOUND') throw err
        return null
    }
}

const escapeRegex = (text) =>
    text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const findCommunity = (name) =>
    Community.findOne({ name: String(name).toLowerCase() })

// Only the community creator can moderate
const requireModerator = wrap(async (req, res, next) => {
    const community = await findCommunity(req.params.name)

    if (!community) {
        return res.status(404).json({
            message: 'Community not found'
        })
    }

    if (String(community.creator) !== getUserId(req)) {
        return res.status(403).json({
            message: 'Only the moderator can do this'
        })
    }

    req.community = community
    next()
})

// ==========================================
// Create a Community
// ==========================================

router.post(
    '/',
    auth,
    wrap(async (req, res) => {
        const userId = getUserId(req)

        if (!userId) {
            return res.status(401).json({
                message: 'Not logged in'
            })
        }

        const { name, description } = req.body

        const taken = await Community.exists({ name: String(name || '').trim().toLowerCase() })
        if (taken) {
            return res.status(409).json({
                message: 'Community name already taken'
            })
        }

        try {
            const community = await Community.create({
                name,
                description,
                creator: userId,
                memberCount: 1
            })

            await Membership.create({
                user: userId,
                community: community._id
            })

            res.status(201).json(community)

        } catch (err) {
            if (err.code === 11000) {
                return res.status(409).json({
                    message: 'Community name already taken'
                })
            }

            if (err.name === 'ValidationError') {
                return res.status(400).json({
                    message: err.message
                })
            }

            throw err
        }
    })
)

// ==========================================
// Search Communities
// ==========================================

router.get(
    '/search',
    wrap(async (req, res) => {
        const q = String(req.query.q || '').trim()

        if (!q) return res.json([])

        const results = await Community.find({
            name: {
                $regex: escapeRegex(q),
                $options: 'i'
            }
        })
            .sort({ memberCount: -1 })
            .limit(20)

        res.json(results)
    })
)

// ==========================================
// Communities I Joined
// ==========================================

router.get(
    '/mine',
    auth,
    wrap(async (req, res) => {
        const memberships = await Membership.find({
            user: getUserId(req)
        }).populate('community')

        res.json(
            memberships
                .map((m) => m.community)
                .filter(Boolean)
        )
    })
)

// ==========================================
// List All Communities with Pagination
// ==========================================

router.get(
    '/',
    wrap(async (req, res) => {
        const page = Math.max(parseInt(req.query.page) || 1, 1)
        const limit = Math.min(
            Math.max(parseInt(req.query.limit) || 20, 1),
            50
        )

        const [communities, total] = await Promise.all([
            Community.find()
                .sort({ memberCount: -1, createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),

            Community.countDocuments()
        ])

        res.json({
            communities,
            page,
            totalPages: Math.ceil(total / limit)
        })
    })
)

// ==========================================
// Get Community by ID
// ==========================================

router.get(
    '/by-id/:id',
    optionalAuth,
    wrap(async (req, res) => {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).json({
                message: 'Community not found'
            })
        }

        const community = await Community.findById(req.params.id)

        if (!community) {
            return res.status(404).json({
                message: 'Community not found'
            })
        }

        const userId = getUserId(req)

        let isMember = false

        if (userId) {
            isMember = !!(await Membership.exists({
                user: userId,
                community: community._id
            }))
        }

        res.json({
            ...community.toObject(),
            isMember,
            isModerator:
                !!userId && userId === String(community.creator)
        })
    })
)

// ==========================================
// Join a Community
// ==========================================

router.post(
    '/:name/join',
    auth,
    wrap(async (req, res) => {
        const userId = getUserId(req)

        const community = await findCommunity(req.params.name)

        if (!community) {
            return res.status(404).json({
                message: 'Community not found'
            })
        }

        try {
            await Membership.create({
                user: userId,
                community: community._id
            })

        } catch (err) {
            if (err.code === 11000) {
                return res.status(409).json({
                    message: 'Already a member'
                })
            }

            throw err
        }

        const updated = await Community.findByIdAndUpdate(
            community._id,
            { $inc: { memberCount: 1 } },
            { new: true }
        )

        res.json({
            joined: true,
            memberCount: updated.memberCount
        })
    })
)

// ==========================================
// Get Community by Name
// ==========================================

router.get(
    '/:name',
    optionalAuth,
    wrap(async (req, res) => {
        const community = await findCommunity(req.params.name)

        if (!community) {
            return res.status(404).json({
                message: 'Community not found'
            })
        }

        const userId = getUserId(req)

        let isMember = false

        if (userId) {
            isMember = !!(await Membership.exists({
                user: userId,
                community: community._id
            }))
        }

        res.json({
            ...community.toObject(),
            isMember,
            isModerator:
                !!userId && userId === String(community.creator)
        })
    })
)


// ==========================================
// Leave a Community
// ==========================================

router.delete(
    '/:name/leave',
    auth,
    wrap(async (req, res) => {
        const userId = getUserId(req)

        const community = await findCommunity(req.params.name)

        if (!community) {
            return res.status(404).json({
                message: 'Community not found'
            })
        }

        if (String(community.creator) === userId) {
            return res.status(400).json({
                message: 'The creator cannot leave their own community'
            })
        }

        const result = await Membership.deleteOne({
            user: userId,
            community: community._id
        })

        if (result.deletedCount === 0) {
            return res.status(400).json({
                message: 'You are not a member of this community'
            })
        }

        const updated = await Community.findByIdAndUpdate(
            community._id,
            { $inc: { memberCount: -1 } },
            { new: true }
        )

        res.json({
            left: true,
            memberCount: updated.memberCount
        })
    })
)

// ==========================================
// Helpers for Moderation
// ==========================================

// Posts may store community ID or community name
const communityKeys = (community) => [
    String(community._id),
    community.name
]

// Find comments belonging to a post
const commentLink = (Comment, post) => {
    if (Comment.schema.path('postId')) {
        return { postId: String(post._id) }
    }

    if (Comment.schema.path('post')) {
        return { post: post._id }
    }

    return null
}

// Get post ID from a comment
const postIdOf = (comment) =>
    String(comment.postId || comment.post || '')

// ==========================================
// Moderator: Remove a Post
// ==========================================

router.delete(
    '/:name/posts/:postId',
    auth,
    requireModerator,
    wrap(async (req, res) => {
        const Post = loadModel('Post')

        if (!Post) {
            return res.status(501).json({
                message: 'Post model not found'
            })
        }

        if (!mongoose.isValidObjectId(req.params.postId)) {
            return res.status(404).json({
                message: 'Post not found'
            })
        }

        // Make sure the post belongs to this community
        const post = await Post.findOne({
            _id: req.params.postId,
            communityId: {
                $in: communityKeys(req.community)
            }
        })

        if (!post) {
            return res.status(404).json({
                message: 'Post not found in this community'
            })
        }

        // Delete all comments and replies belonging to this post
        const Comment = loadModel('Comment')

        const link = Comment && commentLink(Comment, post)

        if (link) {
            await Comment.deleteMany(link)
        }

        await post.deleteOne()

        res.json({
            removed: true
        })
    })
)

// ==========================================
// Moderator: Remove a Comment
// ==========================================

router.delete(
    '/:name/comments/:commentId',
    auth,
    requireModerator,
    wrap(async (req, res) => {
        const Comment = loadModel('Comment')
        const Post = loadModel('Post')

        if (!Comment || !Post) {
            return res.status(501).json({
                message: 'Comments are not implemented yet'
            })
        }

        if (!mongoose.isValidObjectId(req.params.commentId)) {
            return res.status(404).json({
                message: 'Comment not found'
            })
        }

        const comment = await Comment.findById(req.params.commentId)

        if (!comment) {
            return res.status(404).json({
                message: 'Comment not found'
            })
        }

        // Make sure the comment's post belongs to this community
        const postId = postIdOf(comment)

        const post = mongoose.isValidObjectId(postId)
            ? await Post.findOne({
                _id: postId,
                communityId: {
                    $in: communityKeys(req.community)
                }
            })
            : null

        if (!post) {
            return res.status(403).json({
                message: 'This comment is not in your community'
            })
        }

        // Soft delete: keep replies but hide comment content
        comment.content = ''
        comment.isDeleted = true

        await comment.save()

        res.json({
            removed: true
        })
    })
)

module.exports = router
