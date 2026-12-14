const express = require('express')
const cors = require('cors')

const app = express()

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json())

app.use('/api/auth', require('./routes/auth'))
app.use('/api/users', require('./routes/users'))

let votes = [];
let posts = [];



app.post('/posts/:postId/vote', (req, res) => {

    const postId = req.params.postId;
    const { userId, value } = req.body;

    // Check if the vote value is valid
    if (value !== 1 && value !== -1) {
        return res.status(400).json({
            message: 'Vote must be 1 or -1'
        });
    }

    // Find the user's existing vote on this post
    const existingVote = votes.find(
        vote => vote.postId === postId && vote.userId === userId
    );

    if (existingVote) {

        if (existingVote.value === value) {
            // User clicked the same vote again, so remove it
            votes = votes.filter(
                vote => !(vote.postId === postId && vote.userId === userId)
            );
        } else {
            // User changed their vote
            existingVote.value = value;
        }

    } else {
        // User is voting for the first time
        votes.push({
            postId: postId,
            userId: userId,
            value: value
        });
    }

    // Calculate the post's total score
    const postVotes = votes.filter(vote => vote.postId === postId);

    const score = postVotes.reduce((total, vote) => {
        return total + vote.value;
    }, 0);

    res.json({
        message: 'Vote updated successfully',
        score: score
    });

});

app.post('/posts', (req, res) => {

    const { communityId, title, content, userId } = req.body;

    const newPost = {
        id: Date.now().toString(),
        communityId: communityId,
        title: title,
        content: content,
        userId: userId
    };

    posts.push(newPost);

    res.status(201).json({
        message: 'Post created successfully',
        post: newPost
    });

});

app.get('/communities/:communityId/posts', (req, res) => {

    const communityId = req.params.communityId;

    const communityPosts = posts.filter(
        post => post.communityId === communityId
    );

    res.json(communityPosts);

});

app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' })
})

app.use((error, req, res, next) => {
    const status = error.status || 500
    res.status(status).json({
        message: status === 500 ? 'Server error' : error.message,
        ...error.extra
    })
    if (status === 500) console.error(error)
})

module.exports = app
