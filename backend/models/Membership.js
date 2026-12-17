const mongoose = require('mongoose')

const membershipSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', required: true }
    },
    { timestamps: true }
)

// a user can join a community only once, even if two requests arrive at the same time
membershipSchema.index({ user: 1, community: 1 }, { unique: true })

module.exports = mongoose.model('Membership', membershipSchema)