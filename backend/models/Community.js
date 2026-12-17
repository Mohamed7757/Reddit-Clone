const mongoose = require('mongoose')

const communitySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Community name is required'],
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^[a-z0-9_]{3,21}$/, 'Name must be 3-21 letters, numbers or underscores']
        },
        description: { type: String, maxlength: 500, default: '' },
        creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        memberCount: { type: Number, default: 0 }
    },
    { timestamps: true }
)

module.exports = mongoose.model('Community', communitySchema)