const express = require('express')
const mongoose = require('mongoose')
const Post = require('../models/Post')
const { requireAuth } = require('../middleware/auth')
const { asyncHandler, httpError } = require('../utils/helpers')

const router = express.Router()

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models'

// Models to try in order: if one is busy, try the next one
function modelList() {
    const models = [
        process.env.GEMINI_MODEL,
        'gemini-flash-lite-latest',
        'gemini-flash-latest',
        'gemini-3.8-flash'
    ]
    return [...new Set(models.filter(Boolean))]
}

// The person's own key (sent from their browser) wins, otherwise the server's key
function pickKey(req) {
    const userKey = String(req.get('x-gemini-key') || '').trim()
    if (userKey && userKey.length < 200) return userKey
    return process.env.GEMINI_API_KEY || null
}

// Send a prompt to Google Gemini and return its text answer
async function askGemini(prompt, apiKey) {
    if (!apiKey) {
        // needsKey tells the frontend to show the "paste your key" box
        throw httpError(503, 'No AI key yet. Paste your free Gemini API key to use AI', { needsKey: true })
    }

    const models = modelList()

    for (let i = 0; i < models.length; i++) {
        try {
            return await askModel(models[i], prompt, apiKey)
        } catch (err) {
            // busy or unknown model: try the next one, otherwise stop
            const isLast = i === models.length - 1
            if (!err.tryNext || isLast) throw err
            console.log(`Gemini model ${models[i]} failed, trying ${models[i + 1]}`)
        }
    }
}

// Ask one Gemini model
async function askModel(model, prompt, apiKey) {
    let response
    let data

    try {
        response = await fetch(`${GEMINI_URL}/${model}:generateContent`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            }),
            // give up if Gemini does not answer in 40 seconds
            signal: AbortSignal.timeout(40000)
        })
        data = await response.json()
    } catch (err) {
        // timeout, no internet, or Google sent something that is not JSON
        console.error('Gemini request failed:', err.name, err.message)
        throw httpError(504, 'The AI took too long to answer, try again')
    }

    if (!response.ok) {
        const message = (data.error && data.error.message) || ''
        console.error(`Gemini error (${model}):`, message)

        // a wrong or disabled key: no point trying other models
        if (/api key/i.test(message) || response.status === 401 || response.status === 403) {
            throw httpError(400, 'This Gemini API key is not valid, check it and try again', { needsKey: true })
        }

        const error = httpError(502, 'The AI service could not answer, try again')
        // 404 = model name not found, 429 = too many requests, 503 = model busy
        error.tryNext = [404, 429, 500, 503].includes(response.status)
        throw error
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) throw httpError(502, 'The AI service returned an empty answer')

    return text.trim()
}

// ==========================================
// AI: Write a description for a new community
// ==========================================

router.post(
    '/community-description',
    requireAuth,
    asyncHandler(async (req, res) => {
        const name = String(req.body.name || '').trim()

        if (!/^[A-Za-z0-9_]{3,21}$/.test(name)) {
            throw httpError(400, 'Type a valid community name first')
        }

        const prompt =
            `Write a short, friendly description for a Reddit community called r/${name}. ` +
            'Say what the community is about and who it is for. ' +
            'Use at most 2 sentences and under 300 characters. ' +
            'Reply with the description only, no quotes, no hashtags, no emojis.'

        const description = await askGemini(prompt, pickKey(req))

        res.json({ description: description.slice(0, 500) })
    })
)

// ==========================================
// AI: Summarize a post
// ==========================================

router.post(
    '/posts/:postId/summary',
    requireAuth,
    asyncHandler(async (req, res) => {
        const { postId } = req.params

        if (!mongoose.isValidObjectId(postId)) {
            throw httpError(404, 'Post not found')
        }

        const post = await Post.findById(postId)
        if (!post) {
            throw httpError(404, 'Post not found')
        }

        const content = String(post.content || '').trim()
        if (!content) {
            throw httpError(400, 'This post has no text to summarize')
        }

        const prompt =
            'Summarize this Reddit post in at most 3 short sentences. ' +
            'Keep the main point and any question the author asks. ' +
            'Reply with the summary only, no title, no quotes, no emojis.\n\n' +
            `Title: ${post.title}\n\n` +
            `Post:\n${content.slice(0, 8000)}`

        const summary = await askGemini(prompt, pickKey(req))

        res.json({ summary: summary.slice(0, 1000) })
    })
)

module.exports = router
