const express = require('express')
const mongoose = require('mongoose')
const User = require('../models/User')
const { requireAuth, optionalAuth } = require('../middleware/auth')
const {
    httpError,
    asyncHandler,
    toPublic,
    usernamePattern
} = require('../utils/helpers')

const router = express.Router()

function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

router.get('/', asyncHandler(async (req, res) => {
    const search = String(req.query.search || '').trim().toLowerCase()
    const users = await User.find({
        verified: true,
        usernameLower: new RegExp(escapeRegex(search))
    }).limit(50)
    res.json(users.map((user) => toPublic(user, false)))
}))

router.get('/:id', optionalAuth, asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw httpError(404, 'User not found')
    }
    const user = await User.findById(req.params.id)
    if (!user || !user.verified) {
        throw httpError(404, 'User not found')
    }
    res.json(toPublic(user, req.userId === user.id))
}))

router.put('/:id', requireAuth, asyncHandler(async (req, res) => {
    if (req.userId !== req.params.id) {
        throw httpError(403, 'You can only edit your own profile')
    }
    const { username, bio } = req.body
    if (!usernamePattern.test(username || '')) {
        throw httpError(400, 'Username must be 3 to 20 letters, numbers or underscores')
    }
    if (typeof bio !== 'string' || bio.length > 300) {
        throw httpError(400, 'Bio must be at most 300 characters')
    }

    const user = await User.findById(req.userId)
    if (!user) {
        throw httpError(404, 'User not found')
    }
    const usernameLower = username.toLowerCase()
    const taken = await User.findOne({ usernameLower })
    if (taken && taken.id !== user.id) {
        throw httpError(409, 'Username is already taken')
    }

    user.username = username
    user.usernameLower = usernameLower
    user.bio = bio
    await user.save()
    res.json(toPublic(user, true))
}))

module.exports = router
