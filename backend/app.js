const express = require('express')
const cors = require('cors')
const path = require('path')

const app = express()

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json())
app.use('/api/communities', require('./routes/communities'))
app.use('/api/auth', require('./routes/auth'))
app.use('/api/users', require('./routes/users'))
app.use('/api/ai', require('./routes/ai'))
app.use('/', require('./routes/posts'))

const dist = path.join(__dirname, '..', 'frontend', 'dist')
app.use(express.static(dist))
app.get(/^\/(?!api\/).*/, (req, res, next) => {
    if (!req.accepts('html')) return next()
    res.sendFile(path.join(dist, 'index.html'), (error) => error && next())
})

app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' })
})

app.use((error, req, res, next) => {
    if (error.code === 11000) {
        const field = Object.keys(error.keyPattern || {})[0] || ''
        const labels = { email: 'Email is already registered', usernameLower: 'Username is already taken', name: 'Community name already taken' }
        return res.status(409).json({ message: labels[field] || 'This already exists' })
    }
    const status = error.status || 500
    res.status(status).json({
        message: status === 500 ? 'Server error' : error.message,
        ...error.extra
    })
    if (status === 500) console.error(error)
})

module.exports = app