const express = require('express')
const mongoose = require('mongoose')
const Community = require('../models/Community')
const Membership = require('../models/Membership')
const { requireAuth: auth, optionalAuth } = require('../middleware/auth')

const router = express.Router()

// lets async errors reach the error handler in app.js
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

// works whether the auth middleware sets req.user or req.userId
const getUserId = (req) => {
    const id = req.userId || (req.user && (req.user._id || req.user.id))
    return id ? String(id) : null
}

// loads a model file if it exists (Comment may not be written yet)
const loadModel = (file) => {
    try {
        return require(`../models/${file}`)
    } catch (err) {
        if (err.code !== 'MODULE_NOT_FOUND') throw err
        return null
    }
}

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const findCommunity = (name) => Community.findOne({ name: String(name).toLowerCase() })

// only the creator of the community passes
const requireModerator = wrap(async (req, res, next) => {
    const community = await findCommunity(req.params.name)
    if (!community) return res.status(404).json({ message: 'Community not found' })
    if (String(community.creator) !== getUserId(req)) {
        return res.status(403).json({ message: 'Only the moderator can do this' })
    }
    req.community = community
    next()
})

// ---------- Create a community ----------
router.post(
    '/',
    auth,
    wrap(async (req, res) => {
        const userId = getUserId(req)
        if (!userId) return res.status(401).json({ message: 'Not logged in' })

        const { name, description } = req.body
        try {
            const community = await Community.create({
                name,
                description,
                creator: userId,
                memberCount: 1
            })
            await Membership.create({ user: userId, community: community._id })
            res.status(201).json(community)
        } catch (err) {
            if (err.code === 11000) return res.status(409).json({ message: 'Community name already taken' })
            if (err.name === 'ValidationError') return res.status(400).json({ message: err.message })
            throw err
        }
    })
)

// ---------- Search communities (must stay above '/:name') ----------
router.get(
    '/search',
    wrap(async (req, res) => {
        const q = String(req.query.q || '').trim()
        if (!q) return res.json([])
        const results = await Community.find({ name: { $regex: escapeRegex(q), $options: 'i' } })
            .sort({ memberCount: -1 })
            .limit(20)
        res.json(results)
    })
)

// ---------- Communities I joined (must stay above '/:name') ----------
router.get(
    '/mine',
    auth,
    wrap(async (req, res) => {
        const memberships = await Membership.find({ user: getUserId(req) }).populate('community')
        res.json(memberships.map((m) => m.community).filter(Boolean))
    })
)

// ---------- List all communities (with pages) ----------
router.get(
    '/',
    wrap(async (req, res) => {
        const page = Math.max(parseInt(req.query.page) || 1, 1)
        const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 50)
        const [communities, total] = await Promise.all([
            Community.find()
                .sort({ memberCount: -1, createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            Community.countDocuments()
        ])
        res.json({ communities, page, totalPages: Math.ceil(total / limit) })
    })
)
// ---------- Get one community by its _id (used by post cards) ----------
router.get(
    '/by-id/:id',
    optionalAuth,
    wrap(async (req, res) => {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).json({ message: 'Community not found' })
        }
        const community = await Community.findById(req.params.id)
        if (!community) return res.status(404).json({ message: 'Community not found' })

        const userId = getUserId(req)
        let isMember = false
        if (userId) {
            isMember = !!(await Membership.exists({ user: userId, community: community._id }))
        }

        res.json({
            ...community.toObject(),
            isMember,
            isModerator: !!userId && userId === String(community.creator)
        })
    })
)
// ---------- Get one community ----------
router.get(
    '/:name',
    optionalAuth,
    wrap(async (req, res) => {
        const community = await findCommunity(req.params.name).populate('creator', 'username')
        if (!community) return res.status(404).json({ message: 'Community not found' })

        const userId = getUserId(req)
        let isMember = false
        if (userId) {
            isMember = !!(await Membership.exists({ user: userId, community: community._id }))
        }
        const creatorId = String(community.creator._id || community.creator)

        res.json({
            ...community.toObject(),
            isMember,
            isModerator: !!userId && userId === creatorId
        })
    })
)

// ---------- Join ----------
router.post(
    '/:name/join',
    auth,
    wrap(async (req, res) => {
        const userId = getUserId(req)
        const community = await findCommunity(req.params.name)
        if (!community) return res.status(404).json({ message: 'Community not found' })

        try {
            await Membership.create({ user: userId, community: community._id })
        } catch (err) {
            if (err.code === 11000) return res.status(409).json({ message: 'Already a member' })
            throw err
        }
        const updated = await Community.findByIdAndUpdate(
            community._id,
            { $inc: { memberCount: 1 } },
            { new: true }
        )
        res.json({ joined: true, memberCount: updated.memberCount })
    })
)

// ---------- Leave ----------
router.delete(
    '/:name/leave',
    auth,
    wrap(async (req, res) => {
        const userId = getUserId(req)
        const community = await findCommunity(req.params.name)
        if (!community) return res.status(404).json({ message: 'Community not found' })

        if (String(community.creator) === userId) {
            return res.status(400).json({ message: 'The creator cannot leave their own community' })
        }

        const result = await Membership.deleteOne({ user: userId, community: community._id })
        if (result.deletedCount === 0) {
            return res.status(400).json({ message: 'You are not a member of this community' })
        }
        const updated = await Community.findByIdAndUpdate(
            community._id,
            { $inc: { memberCount: -1 } },
            { new: true }
        )
        res.json({ left: true, memberCount: updated.memberCount })
    })
)
// posts may store the community as its _id or as its name, so accept both
const communityKeys = (community) => [String(community._id), community.name]
// ---------- helpers for moderation ----------
const commentLink = (Comment, post) => {
    if (Comment.schema.path('postId')) return { postId: String(post._id) }
    if (Comment.schema.path('post')) return { post: post._id }
    return null
}
const postIdOf = (comment) => String(comment.postId || comment.post || '')

// ---------- Moderator: remove a post ----------
router.delete(
    '/:name/posts/:postId',
    auth,
    requireModerator,
    wrap(async (req, res) => {
        const Post = loadModel('Post')
        if (!Post) return res.status(501).json({ message: 'Post model not found' })
        if (!mongoose.isValidObjectId(req.params.postId)) {
            return res.status(404).json({ message: 'Post not found' })
        }

        // the post must belong to THIS community
               const post = await Post.findOne({
            _id: req.params.postId,
            communityId: { $in: communityKeys(req.community) }
        })
        if (!post) return res.status(404).json({ message: 'Post not found in this community' })

        // delete its comments too (only if the Comment model exists)
        const Comment = loadModel('Comment')
        const link = Comment && commentLink(Comment, post)
        if (link) await Comment.deleteMany(link)

        await post.deleteOne()
        res.json({ removed: true })
    })
)

// ---------- Moderator: remove a comment ----------
router.delete(
    '/:name/comments/:commentId',
    auth,
    requireModerator,
    wrap(async (req, res) => {
        const Comment = loadModel('Comment')
        const Post = loadModel('Post')
        if (!Comment || !Post) return res.status(501).json({ message: 'Comments are not implemented yet' })
        if (!mongoose.isValidObjectId(req.params.commentId)) {
            return res.status(404).json({ message: 'Comment not found' })
        }

        const comment = await Comment.findById(req.params.commentId)
        if (!comment) return res.status(404).json({ message: 'Comment not found' })

        // the comment's post must belong to THIS community
        const postId = postIdOf(comment)
        const post = mongoose.isValidObjectId(postId)
            ? await Post.findOne({ _id: postId, communityId: { $in: communityKeys(req.community) } })
            : null
        if (!post) return res.status(403).json({ message: 'This comment is not in your community' })

        await comment.deleteOne()
        res.json({ removed: true })
    })
)

module.exports = router