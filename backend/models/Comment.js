
const mongoose = require('mongoose')

const commentSchema = new mongoose.Schema({
    postId: {
        type: String,
        required: true
    },
    userId: {
        type: String,
        required: true
    },
    parentCommentId: {
        type: String,
        default: null
    },
   content: {
    type: String,
    required: function () {
        return !this.isDeleted
    },
    trim: true
},
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
})

module.exports = mongoose.model('Comment', commentSchema)
