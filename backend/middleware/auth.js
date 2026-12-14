const jwt = require('jsonwebtoken')
const { httpError } = require('../utils/helpers')

function readToken(req) {
    const header = req.headers.authorization || ''
    if (!header.startsWith('Bearer ')) return null
    try {
        return jwt.verify(header.slice(7), process.env.JWT_SECRET).id
    } catch {
        return null
    }
}

function requireAuth(req, res, next) {
    const userId = readToken(req)
    if (!userId) return next(httpError(401, 'Please log in first'))
    req.userId = userId
    next()
}

function optionalAuth(req, res, next) {
    req.userId = readToken(req)
    next()
}

module.exports = { requireAuth, optionalAuth }
