import { API_BASE } from './config'
export const GOOGLE_ACCOUNTS = [
    { name: 'Alex Demo', email: 'alex.demo@gmail.com' },
    { name: 'Nour Sample', email: 'nour.sample@gmail.com' },
    { name: 'Test Student', email: 'test.student@gmail.com' }
]

export const USE_MOCK = false
export const GOOGLE_CLIENT_ID = '730757987273-ilhugl7ls2kn01dki5abu0enn7n4kfi4.apps.googleusercontent.com'
const API_URL = API_BASE + '/api'

async function request(method, path, body) {
    const headers = { 'Content-Type': 'application/json' }
    const token = localStorage.getItem('token')
    if (token) {
        headers.Authorization = `Bearer ${token}`
    }
    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
    })
    const data = await response.json()
    if (!response.ok) {
        const error = new Error(data.message || 'Something went wrong')
        error.needsVerification = data.needsVerification
        error.email = data.email
        throw error
    }
    return data
}

function saveSession(data) {
    localStorage.setItem('token', data.token)
    localStorage.setItem('currentUser', JSON.stringify(data.user))
}

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

function makeSalt() {
    return Math.random().toString(36).slice(2, 10)
}

function hashPassword(password, salt) {
    const text = salt + password
    let hash = 5381
    for (let round = 0; round < 1000; round++) {
        for (let i = 0; i < text.length; i++) {
            hash = (hash * 33 + text.charCodeAt(i)) % 4294967296
        }
    }
    return hash.toString(16)
}

function makeCode() {
    return String(Math.floor(100000 + Math.random() * 900000))
}

function makeSeedUser(id, username, email, bio, createdAt) {
    const salt = `seed${id}`
    return {
        id,
        username,
        email,
        salt,
        passwordHash: hashPassword('123456', salt),
        provider: 'email',
        verified: true,
        verificationCode: '',
        bio,
        createdAt
    }
}

function getUsers() {
    const saved = localStorage.getItem('users')
    if (!saved) {
        const seed = [
            makeSeedUser(1, 'sara_dev', 'sara@example.com', 'Frontend developer who loves React', '2026-09-01'),
            makeSeedUser(2, 'ahmed99', 'ahmed@example.com', 'Learning backend with Node and Express', '2026-09-10'),
            makeSeedUser(3, 'mona', 'mona@example.com', 'Design and web enthusiast', '2026-10-02'),
            makeSeedUser(4, 'omar_k', 'omar@example.com', '', '2026-10-15')
        ]
        localStorage.setItem('users', JSON.stringify(seed))
        return seed
    }
    return JSON.parse(saved)
}

function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users))
}

function getMessages() {
    const saved = localStorage.getItem('inbox')
    return saved ? JSON.parse(saved) : []
}

function sendEmail(to, subject, body) {
    const messages = getMessages()
    messages.push({ id: Date.now() + messages.length, to, subject, body })
    localStorage.setItem('inbox', JSON.stringify(messages))
}

export function getCurrentUser() {
    if (!USE_MOCK) {
        const saved = localStorage.getItem('currentUser')
        return saved ? JSON.parse(saved) : null
    }
    const id = Number(localStorage.getItem('currentUserId'))
    return getUsers().find((user) => String(user.id) === String(id)) || null
}

export function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('currentUser')
    localStorage.removeItem('currentUserId')
}

export async function registerUser(username, email, password) {
    if (!USE_MOCK) {
        return request('POST', '/auth/register', { username, email, password })
    }
    await delay(300)
    const users = getUsers()
    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
        throw new Error('Username is already taken')
    }
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('Email is already registered')
    }
    const salt = makeSalt()
    const code = makeCode()
    const newUser = {
        id: Date.now(),
        username,
        email,
        salt,
        passwordHash: hashPassword(password, salt),
        provider: 'email',
        verified: false,
        verificationCode: code,
        bio: '',
        createdAt: new Date().toISOString().slice(0, 10)
    }
    users.push(newUser)
    saveUsers(users)
    sendEmail(email, 'Verify your email', `Your Reddit verification code is ${code}`)
    return newUser
}

export async function verifyEmail(email, code) {
    if (!USE_MOCK) {
        return request('POST', '/auth/verify', { email, code })
    }
    await delay(300)
    const users = getUsers()
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
    if (!user) {
        throw new Error('No account found for this email')
    }
    if (user.verificationCode !== code.trim()) {
        throw new Error('Wrong verification code')
    }
    user.verified = true
    user.verificationCode = ''
    saveUsers(users)
    return user
}

export async function resendCode(email) {
    if (!USE_MOCK) {
        return request('POST', '/auth/resend', { email })
    }
    await delay(300)
    const users = getUsers()
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
    if (!user || user.verified) {
        throw new Error('Nothing to verify for this email')
    }
    user.verificationCode = makeCode()
    saveUsers(users)
    sendEmail(email, 'Verify your email', `Your Reddit verification code is ${user.verificationCode}`)
}

export async function getInbox(email) {
    if (!USE_MOCK) {
        return []
    }
    await delay(100)
    return getMessages()
        .filter((m) => m.to.toLowerCase() === email.toLowerCase())
        .reverse()
}

export async function loginUser(identifier, password) {
    if (!USE_MOCK) {
        const data = await request('POST', '/auth/login', { identifier, password })
        saveSession(data)
        return data.user
    }
    await delay(300)
    const text = identifier.toLowerCase()
    const user = getUsers().find(
        (u) => u.email.toLowerCase() === text || u.username.toLowerCase() === text
    )
    if (!user) {
        throw new Error('Wrong email, username or password')
    }
    if (user.provider === 'google') {
        throw new Error('This account uses Google. Use Continue with Google')
    }
    if (user.passwordHash !== hashPassword(password, user.salt)) {
        throw new Error('Wrong email, username or password')
    }
    if (!user.verified) {
        const error = new Error('Please verify your email first')
        error.needsVerification = true
        error.email = user.email
        throw error
    }
    localStorage.setItem('currentUserId', user.id)
    return user
}

export async function googleSignIn(account) {
    if (!USE_MOCK) {
        const data = await request('POST', '/auth/google', { credential: account })
        saveSession(data)
        return data.user
    }
    await delay(500)
    const users = getUsers()
    let user = users.find((u) => u.email.toLowerCase() === account.email.toLowerCase())
    if (!user) {
        const base = account.name.toLowerCase().replace(/\s+/g, '_')
        let username = base
        let number = 1
        while (users.some((u) => u.username.toLowerCase() === username)) {
            number++
            username = `${base}${number}`
        }
        user = {
            id: Date.now(),
            username,
            email: account.email,
            salt: '',
            passwordHash: '',
            provider: 'google',
            verified: true,
            verificationCode: '',
            bio: '',
            createdAt: new Date().toISOString().slice(0, 10)
        }
        users.push(user)
        saveUsers(users)
    }
    localStorage.setItem('currentUserId', user.id)
    return user
}

export async function getUserById(id) {
    if (!USE_MOCK) {
        try {
            return await request('GET', `/users/${id}`)
        } catch {
            return null
        }
    }
    await delay(200)
    return getUsers().find((user) => String(user.id) === String(id)) || null
}

export async function updateUser(id, username, bio) {
    if (!USE_MOCK) {
        const user = await request('PUT', `/users/${id}`, { username, bio })
        const current = getCurrentUser()
        if (current && current.id === user.id) {
            localStorage.setItem('currentUser', JSON.stringify(user))
        }
        return user
    }
    await delay(300)
    const users = getUsers()
    const taken = users.some(
        (u) => u.id !== id && u.username.toLowerCase() === username.toLowerCase()
    )
    if (taken) {
        throw new Error('Username is already taken')
    }
    const user = users.find((u) => u.id === id)
    user.username = username
    user.bio = bio
    saveUsers(users)
    return user
}

export async function searchUsers(query) {
    if (!USE_MOCK) {
        return request('GET', `/users?search=${encodeURIComponent(query)}`)
    }
    await delay(200)
    const text = query.trim().toLowerCase()
    return getUsers().filter(
        (user) => user.verified && user.username.toLowerCase().includes(text)
    )
}
