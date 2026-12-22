import { API_BASE } from '../config'

import './PostCard.css'
import { UpArrow, DownArrow } from './VoteArrows'
import { FaRegCommentAlt } from 'react-icons/fa'
import { HiOutlineSparkles } from 'react-icons/hi'
import { FiMoreHorizontal } from 'react-icons/fi'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import Comments from './comments'
import {
    getCommunityById,
    joinCommunity,
    leaveCommunity,
    summarizePost
} from '../communityApi'
import { getCurrentUser } from '../api'

function PostCard({ post, communityName, isModerator }) {
    const navigate = useNavigate()

    const postId = post._id || post.id

    const currentUser = getCurrentUser()
    const currentUserId = currentUser
        ? String(currentUser.id || currentUser._id)
        : null

    const isOwner = currentUserId !== null &&
        String(post.userId) === currentUserId

    const [votes, setVotes] = useState(post.score || 0)
    const [userVote, setUserVote] = useState(
        post.votes?.find(
            vote => String(vote.userId) === currentUserId
        )?.value || 0
    )

    const [menuOpen, setMenuOpen] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [commentsOpen, setCommentsOpen] = useState(false)

    const [editTitle, setEditTitle] = useState(post.title || '')
    const [editContent, setEditContent] = useState(post.content || '')

    const [displayTitle, setDisplayTitle] = useState(post.title || '')
    const [displayContent, setDisplayContent] = useState(post.content || '')

    const [community, setCommunity] = useState(null)

    const [summary, setSummary] = useState('')
    const [summaryError, setSummaryError] = useState('')
    const [summaryLoading, setSummaryLoading] = useState(false)

    useEffect(() => {
        setVotes(post.score || 0)

        setUserVote(
            post.votes?.find(
                vote => String(vote.userId) === currentUserId
            )?.value || 0
        )

        setDisplayTitle(post.title || '')
        setDisplayContent(post.content || '')
        setEditTitle(post.title || '')
        setEditContent(post.content || '')
    }, [post, currentUserId])

    useEffect(() => {
        let isMounted = true

        getCommunityById(post.communityId)
            .then(data => {
                if (isMounted) {
                    setCommunity(data)
                }
            })
            .catch(error => {
                console.error('Load community error:', error)
                if (isMounted) {
                    setCommunity(null)
                }
            })

        return () => {
            isMounted = false
        }
    }, [post.communityId])

    async function handleJoinLeave() {
        if (!currentUser) {
            navigate('/login')
            return
        }

        if (!community) return

        try {
            if (community.isMember) {
                await leaveCommunity(community.name)
            } else {
                await joinCommunity(community.name)
            }

            const updatedCommunity = await getCommunityById(
                post.communityId
            )

            setCommunity(updatedCommunity)
        } catch (error) {
            console.error('Join/Leave error:', error)
        }
    }

    async function handleSummarize() {
        if (!currentUser) {
            navigate('/login')
            return
        }

        if (summary) {
            setSummary('')
            return
        }

        setSummaryLoading(true)
        setSummaryError('')

        try {
            const data = await summarizePost(postId)
            setSummary(data.summary)
        } catch (error) {
            setSummaryError(
                error.needsKey
                    ? 'AI is not set up yet. Add your Gemini key on the Create Community page.'
                    : error.message
            )
        } finally {
            setSummaryLoading(false)
        }
    }

    async function handleVote(value) {
        if (!currentUser) {
            navigate('/login')
            return
        }

        try {
            const token = localStorage.getItem('token')

            const response = await fetch(
                `${API_BASE}/posts/${postId}/vote`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ value })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Voting failed')
            }

            setVotes(data.score)
            setUserVote(data.userVote)
        } catch (error) {
            console.error('Voting error:', error)
        }
    }

    async function handleEdit() {
        try {
            const token = localStorage.getItem('token')

            const response = await fetch(
                `${API_BASE}/posts/${postId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        title: editTitle,
                        content: editContent
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not edit post')
            }

            setDisplayTitle(data.post.title)
            setDisplayContent(data.post.content)

            setEditTitle(data.post.title)
            setEditContent(data.post.content)

            setIsEditing(false)
        } catch (error) {
            console.error('Edit post error:', error)
        }
    }

    async function handleDelete() {
        const confirmed = window.confirm(
            'Are you sure you want to delete this post?'
        )

        if (!confirmed) return

        try {
            const token = localStorage.getItem('token')

            const response = await fetch(
                `${API_BASE}/posts/${postId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not delete post')
            }

            window.location.reload()
        } catch (error) {
            console.error('Delete post error:', error)
        }
    }

    function handleUpvote() {
        handleVote(1)
    }

    function handleDownvote() {
        handleVote(-1)
    }

    return (
        <div className="post-card">

            <div className="post-header">

                <div className="community-icon">
                    {community
                        ? community.name[0].toUpperCase()
                        : 'P'}
                </div>

                <div className="post-info">

                    <div className="community-row">

                        <span
                            className="community-name"
                            style={{
                                cursor: community ? 'pointer' : 'default'
                            }}
                            onClick={() => {
                                if (community) {
                                    navigate(`/r/${community.name}`)
                                }
                            }}
                        >
                            r/{community ? community.name : 'unknown'}
                        </span>

                        {community && (
                            community.isModerator ? (
                                <span
                                    style={{
                                        color: '#1a7f37',
                                        fontWeight: 700,
                                        fontSize: '13px'
                                    }}
                                >
                                    Moderator
                                </span>
                            ) : (
                                <button
                                    className="join-btn"
                                    onClick={handleJoinLeave}
                                >
                                    {community.isMember ? 'Joined' : 'Join'}
                                </button>
                            )
                        )}

                    </div>

                </div>

                {isOwner && (
                    <div className="post-menu-container">

                        <button
                            className="post-menu-btn"
                            onClick={() => setMenuOpen(!menuOpen)}
                        >
                            <FiMoreHorizontal />
                        </button>

                        {menuOpen && (
                            <div className="post-menu">

                                <button
                                    className="menu-item"
                                    onClick={() => {
                                        setIsEditing(true)
                                        setMenuOpen(false)
                                    }}
                                >
                                    Edit Post
                                </button>

                                <button
                                    className="menu-item"
                                    onClick={handleDelete}
                                >
                                    Delete Post
                                </button>

                            </div>
                        )}

                    </div>
                )}

            </div>

            {isEditing ? (

                <div className="edit-post-form">

                    <input
                        type="text"
                        value={editTitle}
                        onChange={e => setEditTitle(e.target.value)}
                        placeholder="Post title"
                    />

                    <textarea
                        value={editContent}
                        onChange={e => setEditContent(e.target.value)}
                        placeholder="Post content"
                    />

                    <div className="edit-post-buttons">

                        <button
                            onClick={() => {
                                setEditTitle(displayTitle)
                                setEditContent(displayContent)
                                setIsEditing(false)
                            }}
                        >
                            Cancel
                        </button>

                        <button onClick={handleEdit}>
                            Save
                        </button>

                    </div>

                </div>

            ) : (

                <>
                    <h3 className="post-title">
                        {displayTitle}
                    </h3>

                    <p className="post-content">
                        {displayContent}
                    </p>
                </>

            )}

            <div className="post-footer">

                <div
                    className={`post-votes ${userVote === 1
                        ? 'upvoted'
                        : userVote === -1
                            ? 'downvoted'
                            : ''
                        }`}
                >

                    <button
                        className="vote-btn upvote-btn"
                        onClick={handleUpvote}
                    >
                        <UpArrow filled={userVote === 1} />
                    </button>

                    <span className="vote-count">
                        {votes}
                    </span>

                    <button
                        className="vote-btn downvote-btn"
                        onClick={handleDownvote}
                    >
                        <DownArrow filled={userVote === -1} />
                    </button>

                </div>

                <button
                    className="comments-btn"
                    onClick={() => setCommentsOpen(!commentsOpen)}
                >
                    <FaRegCommentAlt />
                    <span>
                        {commentsOpen ? 'Hide comments' : 'Comments'}
                    </span>
                </button>

                {displayContent.trim() && (
                    <button
                        className="comments-btn summary-btn"
                        onClick={handleSummarize}
                        disabled={summaryLoading}
                    >
                        <HiOutlineSparkles />
                        <span>
                            {summaryLoading
                                ? 'Summarizing...'
                                : summary
                                    ? 'Hide summary'
                                    : 'Summarize with AI'}
                        </span>
                    </button>
                )}

            </div>

            {summary && (
                <div className="post-summary">
                    <div className="post-summary-label">
                        <HiOutlineSparkles /> AI summary
                    </div>
                    <p>{summary}</p>
                </div>
            )}

            {summaryError && (
                <p className="post-summary-error">{summaryError}</p>
            )}

            {commentsOpen && (
                <Comments
                    postId={postId}
                    communityName={community ? community.name : communityName}
                    isModerator={community ? !!community.isModerator : !!isModerator}
                />
            )}

        </div>
    )
}

export default PostCard
