import { API_BASE } from '../config'

import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router'
import { getCurrentUser } from '../api'
import './comments.css'

const API_URL = API_BASE

function CommentItem({
    comment,
    replies,
    currentUserId,
    postId,
    onRefresh,
    communityName,
    isModerator
}) {
    const navigate = useNavigate()

    const [replying, setReplying] = useState(false)
    const [replyContent, setReplyContent] = useState('')

    const [editing, setEditing] = useState(false)
    const [editContent, setEditContent] = useState(comment.content)

    const [error, setError] = useState('')

    const isOwner = currentUserId !== null &&
        String(comment.userId) === currentUserId

    async function sendRequest(url, method, body) {
        const token = localStorage.getItem('token')

        const response = await fetch(`${API_URL}${url}`, {
            method,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: body ? JSON.stringify(body) : undefined
        })

        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.message || 'Request failed')
        }

        return data
    }

    async function handleReply() {
        if (!replyContent.trim()) return

        if (!currentUserId) {
            navigate('/login')
            return
        }

        try {
            setError('')

            await sendRequest(
                `/posts/${postId}/comments/${comment._id}/replies`,
                'POST',
                { content: replyContent }
            )

            setReplyContent('')
            setReplying(false)
            await onRefresh()
        } catch (error) {
            setError(error.message || 'Could not add reply')
        }
    }

    async function handleEdit() {
        if (!editContent.trim()) return

        try {
            setError('')

            await sendRequest(
                `/comments/${comment._id}`,
                'PUT',
                { content: editContent }
            )

            setEditing(false)
            await onRefresh()
        } catch (error) {
            setError(error.message || 'Could not edit comment')
        }
    }

    async function handleDelete() {
        const confirmed = window.confirm(
            'Are you sure you want to delete this comment?'
        )

        if (!confirmed) return

        try {
            setError('')

                        if (!isOwner && isModerator) {
                // a moderator removing someone else's comment
                await sendRequest(
                    `/api/communities/${communityName}/comments/${comment._id}`,
                    'DELETE'
                )
            } else {
                // the author deleting their own comment
                await sendRequest(
                    `/comments/${comment._id}`,
                    'DELETE'
                )
            }

            await onRefresh()
        } catch (error) {
            setError(error.message || 'Could not delete comment')
        }
    }

    return (
        <div className="comment-item">

            <div className="comment-body">

                {comment.isDeleted ? (
                    <p className="deleted-comment">
                        This comment has been deleted.
                    </p>
                ) : (
                    editing ? (
                        <div className="comment-edit-form">
                            <textarea
                                value={editContent}
                                onChange={e => setEditContent(e.target.value)}
                            />

                            <button onClick={handleEdit}>
                                Save
                            </button>

                            <button onClick={() => {
                                setEditContent(comment.content)
                                setEditing(false)
                                setError('')
                            }}>
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <p className="comment-content">
                            {comment.content}
                        </p>
                    )
                )}

                {error && (
                    <p className="comment-error" role="alert">
                        {error}
                    </p>
                )}

                <div className="comment-actions">

                    {!comment.isDeleted && (
                        <button onClick={() => {
                            if (!currentUserId) {
                                navigate('/login')
                                return
                            }

                            setError('')
                            setReplying(!replying)
                        }}>
                            Reply
                        </button>
                    )}

                    {isOwner && !comment.isDeleted && (
                        <button onClick={() => {
                            setEditContent(comment.content)
                            setEditing(true)
                            setError('')
                        }}>
                            Edit
                        </button>
                    )}

                    {(isOwner || isModerator) && !comment.isDeleted && (
                        <button onClick={handleDelete}>
                            Delete
                        </button>
                    )}

                </div>

                {replying && (
                    <div className="reply-form">
                        <textarea
                            value={replyContent}
                            onChange={e => setReplyContent(e.target.value)}
                            placeholder="Write a reply..."
                        />

                        <button onClick={handleReply}>
                            Reply
                        </button>

                        <button onClick={() => {
                            setReplyContent('')
                            setReplying(false)
                            setError('')
                        }}>
                            Cancel
                        </button>
                    </div>
                )}

            </div>

            {replies.length > 0 && (
                <div className="comment-replies">
                    {replies.map(reply => (
                        <CommentItem
                            key={reply._id}
                            comment={reply}
                            replies={reply.children || []}
                            currentUserId={currentUserId}
                            postId={postId}
                            onRefresh={onRefresh}
                            communityName={communityName}
                            isModerator={isModerator}
                        />
                    ))}
                </div>
            )}

        </div>
    )
}

function Comments({ postId, communityName, isModerator }) {
    const navigate = useNavigate()


    const currentUser = getCurrentUser()
    const currentUserId = currentUser
        ? String(currentUser.id || currentUser._id)
        : null

    const [comments, setComments] = useState([])
    const [newComment, setNewComment] = useState('')
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const [addError, setAddError] = useState('')

    const fetchComments = useCallback(async () => {
        try {
            setLoadError('')

            const response = await fetch(
                `${API_URL}/posts/${postId}/comments`
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not load comments')
            }

            setComments(data)
        } catch (error) {
            setLoadError(error.message || 'Could not load comments')
        } finally {
            setLoading(false)
        }
    }, [postId])

    useEffect(() => {
        setLoading(true)
        fetchComments()
    }, [fetchComments])

    // Convert flat comments into nested comments
    function buildCommentTree(allComments) {
        const commentMap = {}
        const rootComments = []

        allComments.forEach(comment => {
            commentMap[comment._id] = {
                ...comment,
                children: []
            }
        })

        allComments.forEach(comment => {
            const currentComment = commentMap[comment._id]

            if (
                comment.parentCommentId &&
                commentMap[comment.parentCommentId]
            ) {
                commentMap[comment.parentCommentId]
                    .children.push(currentComment)
            } else {
                rootComments.push(currentComment)
            }
        })

        return rootComments
    }

    const commentTree = buildCommentTree(comments)

    async function handleAddComment() {
        if (!newComment.trim()) return

        if (!currentUserId) {
            navigate('/login')
            return
        }

        try {
            setAddError('')

            const token = localStorage.getItem('token')

            const response = await fetch(
                `${API_URL}/posts/${postId}/comments`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        content: newComment
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not add comment')
            }

            setNewComment('')
            await fetchComments()
        } catch (error) {
            setAddError(error.message || 'Could not add comment')
        }
    }

    if (loading) {
        return <p>Loading comments...</p>
    }

    return (
        <div className="comments-section">

            <h3>
                Comments ({comments.length})
            </h3>

            {loadError && (
                <p className="comment-error" role="alert">
                    {loadError}
                    <button onClick={fetchComments}>
                        Try again
                    </button>
                </p>
            )}

            <div className="new-comment-form">

                <textarea
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                />

                <button onClick={handleAddComment}>
                    Comment
                </button>

                {addError && (
                    <p className="comment-error" role="alert">
                        {addError}
                    </p>
                )}

            </div>

            <div className="comments-list">

                {commentTree.length === 0 && !loadError ? (
                    <p className="no-comments">
                        No comments yet. Be the first to comment!
                    </p>
                ) : (
                    commentTree.map(comment => (
                        <CommentItem
                            key={comment._id}
                            comment={comment}
                            replies={comment.children}
                            currentUserId={currentUserId}
                            postId={postId}
                            onRefresh={fetchComments}
                            communityName={communityName}
                            isModerator={isModerator}
                        />
                    ))
                )}

            </div>

        </div>
    )
}

export default Comments
