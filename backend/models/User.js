const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    usernameLower: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, default: '' },
    provider: { type: String, enum: ['email', 'google'], default: 'email' },
    verified: { type: Boolean, default: false },
    verificationCode: { type: String, default: '' },
    verificationExpires: { type: Date },
    bio: { type: String, default: '', maxlength: 300 },
    createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model('User', userSchema)
