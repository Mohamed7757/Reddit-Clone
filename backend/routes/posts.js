
const express = require('express')
const Post = require('../models/Post')

const router = express.Router()

// Voting
router.post('/posts/:postId/vote', async (req, res, next) => {
    try {
        const postId = req.params.postId
        const { userId, value } = req.body

        if (!userId || (value !== 1 && value !== -1)) {
            return res.status(400).json({
                message: 'Vote must be 1 or -1, and userId is required'
            })
        }

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            })
        }

        const existingVote = post.votes.find(
            vote => vote.userId === userId
        )

        if (existingVote) {
            if (existingVote.value === value) {
                // Remove the vote if the user clicks the same arrow
                post.votes = post.votes.filter(
                    vote => vote.userId !== userId
                )
            } else {
                // Change the vote if the user clicks the opposite arrow
                existingVote.value = value
            }
        } else {
            // Add a new vote
            post.votes.push({ userId, value })
        }

        await post.save()

        const userVote = post.votes.find(
            vote => vote.userId === userId
        )

        res.json({
            message: 'Vote updated successfully',
            score: post.score,
            userVote: userVote ? userVote.value : 0
        })

    } catch (error) {
        next(error)
    }
})

// Create a post
router.post('/posts', async (req, res, next) => {
    try {
        const { communityId, title, content, userId } = req.body

        if (!communityId || !title || !userId) {
            return res.status(400).json({
                message: 'Please fill in all required fields'
            })
        }

        const newPost = await Post.create({
            communityId,
            title,
            content,
            userId
        })

        res.status(201).json({
            message: 'Post created successfully',
            post: newPost
        })

    } catch (error) {
        next(error)
    }
})

// Get posts of a community
router.get('/communities/:communityId/posts', async (req, res, next) => {
    try {
        const communityId = req.params.communityId

        const communityPosts = await Post.find({
            communityId: communityId
        }).sort({ createdAt: -1 })

        res.json(communityPosts)

    } catch (error) {
        next(error)
    }
})

module.exports = router
