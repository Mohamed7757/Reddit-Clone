const express = require('express')
const bcrypt = require('bcryptjs')
const User = require('../models/User')
const { sendVerificationEmail } = require('../utils/email')
const { verifyGoogleToken } = require('../utils/google')
const {
    httpError,
    asyncHandler,
    signToken,
    makeCode,
    toPublic,
    usernamePattern,
    emailPattern
} = require('../utils/helpers')

const router = express.Router()
const CODE_MINUTES = 15

function codeExpiry() {
    return new Date(Date.now() + CODE_MINUTES * 60 * 1000)
}

router.post('/register', asyncHandler(async (req, res) => {
    const { username, email, password } = req.body
    if (!username || !email || !password) {
        throw httpError(400, 'Please fill in all fields')
    }
    if (!usernamePattern.test(username)) {
        throw httpError(400, 'Username must be 3 to 20 letters, numbers or underscores')
    }
    if (!emailPattern.test(email)) {
        throw httpError(400, 'Please enter a valid email')
    }
    if (password.length < 6 || password.length > 72) {
        throw httpError(400, 'Password must be 6 to 72 characters')
    }

    const emailLower = email.trim().toLowerCase()
    const usernameLower = username.toLowerCase()

    const sameEmail = await User.findOne({ email: emailLower })
    if (sameEmail && sameEmail.verified) {
        throw httpError(409, 'Email is already registered')
    }
    const sameUsername = await User.findOne({ usernameLower })
    if (sameUsername && (!sameEmail || sameUsername.id !== sameEmail.id)) {
        throw httpError(409, 'Username is already taken')
    }

    const code = makeCode()
    const passwordHash = await bcrypt.hash(password, 10)
    let user = sameEmail

    if (user) {
        user.username = username
        user.usernameLower = usernameLower
        user.passwordHash = passwordHash
        user.verificationCode = code
        user.verificationExpires = codeExpiry()
        await user.save()
    } else {
        user = await User.create({
            username,
            usernameLower,
            email: emailLower,
            passwordHash,
            verificationCode: code,
            verificationExpires: codeExpiry()
        })
    }

    await sendVerificationEmail(emailLower, code)
    res.status(201).json({ message: 'Account created. Check your email for the code', email: emailLower })
}))

router.post('/verify', asyncHandler(async (req, res) => {
    const { email, code } = req.body
    if (!email || !code) {
        throw httpError(400, 'Email and code are required')
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() })
    if (!user) {
        throw httpError(404, 'No account found for this email')
    }
    if (user.verified) {
        return res.json({ message: 'Email already verified' })
    }
    if (!user.verificationExpires || user.verificationExpires < new Date()) {
        throw httpError(400, 'The code has expired. Request a new one')
    }
    if (user.verificationCode !== String(code).trim()) {
        throw httpError(400, 'Wrong verification code')
    }
    user.verified = true
    user.verificationCode = ''
    user.verificationExpires = undefined
    await user.save()
    res.json({ message: 'Email verified' })
}))

router.post('/resend', asyncHandler(async (req, res) => {
    const { email } = req.body
    const user = email && (await User.findOne({ email: email.trim().toLowerCase() }))
    if (!user || user.verified) {
        throw httpError(400, 'Nothing to verify for this email')
    }
    user.verificationCode = makeCode()
    user.verificationExpires = codeExpiry()
    await user.save()
    await sendVerificationEmail(user.email, user.verificationCode)
    res.json({ message: 'A new code was sent' })
}))

router.post('/login', asyncHandler(async (req, res) => {
    const { identifier, password } = req.body
    if (!identifier || !password) {
        throw httpError(400, 'Please fill in all fields')
    }
    const text = identifier.trim().toLowerCase()
    const user = await User.findOne({ $or: [{ email: text }, { usernameLower: text }] })
    const wrong = httpError(401, 'Wrong email, username or password')

    if (!user) throw wrong
    if (!user.passwordHash) {
        throw httpError(400, 'This account uses Google. Use Continue with Google')
    }
    if (!(await bcrypt.compare(password, user.passwordHash))) throw wrong
    if (!user.verified) {
        throw httpError(403, 'Please verify your email first', {
            needsVerification: true,
            email: user.email
        })
    }
    res.json({ token: signToken(user), user: toPublic(user, true) })
}))

router.post('/google', asyncHandler(async (req, res) => {
    const { credential } = req.body
    if (!credential) {
        throw httpError(400, 'Google credential is required')
    }

    let payload
    try {
        payload = await verifyGoogleToken(credential)
    } catch {
        throw httpError(401, 'Invalid Google sign in')
    }
    if (!payload.email || !payload.email_verified) {
        throw httpError(401, 'Your Google email is not verified')
    }

    const email = payload.email.toLowerCase()
    let user = await User.findOne({ email })

    if (!user) {
        const base = (payload.name || email.split('@')[0])
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 16) || 'user'
        let username = base.length >= 3 ? base : `${base}_user`
        let number = 1
        while (await User.findOne({ usernameLower: username })) {
            number++
            username = `${base}${number}`
        }
        user = await User.create({
            username,
            usernameLower: username,
            email,
            provider: 'google',
            verified: true
        })
    } else if (!user.verified) {
        user.verified = true
        user.verificationCode = ''
        await user.save()
    }

    res.json({ token: signToken(user), user: toPublic(user, true) })
}))

module.exports = router
