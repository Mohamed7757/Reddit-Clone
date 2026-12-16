
import './PostCard.css'
import { UpArrow, DownArrow } from './VoteArrows'
import { FaRegCommentAlt } from 'react-icons/fa'
import { FiMoreHorizontal } from 'react-icons/fi'
import { useState } from 'react'
import { getCurrentUser } from '../api'

function PostCard({ post }) {
    const [votes, setVotes] = useState(post.score || 0)
    const [menuOpen, setMenuOpen] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [editTitle, setEditTitle] = useState(post.title)
    const [editContent, setEditContent] = useState(post.content)
    const [displayTitle, setDisplayTitle] = useState(post.title)
    const [displayContent, setDisplayContent] = useState(post.content)

    // Get the logged-in user
    const currentUser = getCurrentUser()
    const currentUserId = String(currentUser?.id || currentUser?._id)
    const isOwner = String(post.userId) === currentUserId

    // Get this user's vote for this post
    const [userVote, setUserVote] = useState(
        post.votes?.find(
            vote => String(vote.userId) === currentUserId
        )?.value || 0
    )


    async function handleVote(value) {
        try {
            const token = localStorage.getItem('token')

            const response = await fetch(
                `http://localhost:5000/posts/${post.id}/vote`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        value: value
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message)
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
                `http://localhost:5000/posts/${post.id}`,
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
                throw new Error(data.message)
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
        try {
            const token = localStorage.getItem('token')

            const response = await fetch(
                `http://localhost:5000/posts/${post.id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message)
            }

            window.location.reload()

        } catch (error) {
            console.error('Delete post error:', error)
        }
    }


    function handleUpvote() {
        handleVote(1);
    }

    function handleDownvote() {
        handleVote(-1);
    }




    return (
        <div className="post-card">

            <div className="post-header">

                <div className="community-icon">
                    P
                </div>

                <div className="post-info">
                    <div className="community-row">
                        <span className="community-name">r/programming</span>
                        <button className="join-btn">Join</button>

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
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Post title"
                    />

                    <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        placeholder="Post content"
                    />

                    <div className="edit-post-buttons">
                        <button onClick={() => setIsEditing(false)}>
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

                <div className={`post-votes ${userVote === 1 ? 'upvoted' : userVote === -1 ? 'downvoted' : ''}`}>
                    <button className="vote-btn upvote-btn" onClick={handleUpvote}>
                        <UpArrow filled={userVote === 1} />
                    </button>

                    <span className="vote-count">{votes}</span>

                    <button className="vote-btn downvote-btn" onClick={handleDownvote}>
                        <DownArrow filled={userVote === -1} />
                    </button>
                </div>

                <button className="comments-btn">
                    <FaRegCommentAlt />
                    <span>24</span>
                </button>
            </div>

        </div>
    )
}

export default PostCard
