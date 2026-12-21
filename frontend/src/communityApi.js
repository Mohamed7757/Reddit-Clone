import { API_BASE } from './config'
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
        throw new Error(data.message || 'Something went wrong')
    }
    return data
}

const enc = encodeURIComponent

export function createCommunity(name, description) {
    return request('POST', '/communities', { name, description })
}

// AI writes a description from the community name
export function generateDescription(name) {
    return request('POST', '/ai/community-description', { name })
}

export function getCommunity(name) {
    return request('GET', `/communities/${enc(name)}`)
}
export function getCommunityById(id) {
    return request('GET', `/communities/by-id/${id}`)
}

export function listCommunities(page = 1) {
    return request('GET', `/communities?page=${page}`)
}

export function searchCommunities(query) {
    return request('GET', `/communities/search?q=${enc(query)}`)
}

export function joinCommunity(name) {
    return request('POST', `/communities/${enc(name)}/join`)
}

export function leaveCommunity(name) {
    return request('DELETE', `/communities/${enc(name)}/leave`)
}

export function removePostAsModerator(name, postId) {
    return request('DELETE', `/communities/${enc(name)}/posts/${postId}`)
}

// Member 4 can use this one for the moderator "Remove" button on comments
export function removeCommentAsModerator(name, commentId) {
    return request('DELETE', `/communities/${enc(name)}/comments/${commentId}`)
}

// posts are served by Member 3's route, which lives outside /api

export async function getCommunityPosts(
    communityId,
    sort = 'new',
    page = 1,
    limit = 10
) {
    const params = new URLSearchParams({
        sort,
        page,
        limit
    })

    const response = await fetch(
        `${API_BASE}/communities/${communityId}/posts?${params}`
    )

    const data = await response.json()

    if (!response.ok) {
        throw new Error(data.message || 'Could not load posts')
    }

    return data
}

export function getMyCommunities() {
    return request('GET', '/communities/mine')
}