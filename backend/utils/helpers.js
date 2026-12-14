const jwt = require('jsonwebtoken')
const crypto = require('crypto')

function httpError(status, message, extra) {
    const error = new Error(message)
    error.status = status
    error.extra = extra
    return error
}

function asyncHandler(handler) {
    return (req, res, next) => handler(req, res, next).catch(next)
}

function signToken(user) {
    return jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

function makeCode() {
    return String(crypto.randomInt(100000, 1000000))
}

function toPublic(user, includeEmail) {
    const data = {
        id: user.id,
        username: user.username,
        bio: user.bio,
        createdAt: new Date(user.createdAt).toISOString().slice(0, 10)
    }
    if (includeEmail) data.email = user.email
    return data
}

const usernamePattern = /^[A-Za-z0-9_]{3,20}$/
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

module.exports = {
    httpError,
    asyncHandler,
    signToken,
    makeCode,
    toPublic,
    usernamePattern,
    emailPattern
}
