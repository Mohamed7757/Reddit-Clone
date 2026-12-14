
const mongoose = require('mongoose')

const voteSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true
    },
    value: {
        type: Number,
        enum: [1, -1],
        required: true
    }
}, { _id: false })

const postSchema = new mongoose.Schema({
    communityId: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    content: {
        type: String,
        default: ''
    },
    userId: {
        type: String,
        required: true
    },
    votes: {
        type: [voteSchema],
        default: []
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
})

postSchema.virtual('score').get(function () {
    return this.votes.reduce((total, vote) => total + vote.value, 0)
})

module.exports = mongoose.model('Post', postSchema)
