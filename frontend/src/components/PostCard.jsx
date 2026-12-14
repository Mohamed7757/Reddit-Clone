
import './PostCard.css'
import { UpArrow, DownArrow } from './VoteArrows'
import { FaRegCommentAlt } from 'react-icons/fa'
import { FiMoreHorizontal } from 'react-icons/fi'
import { useState } from 'react'

function PostCard({ post }) {
    const [votes, setVotes] = useState(0)
    const [userVote, setUserVote] = useState(0)   // 1 for upvote, -1 for downvote, 0 for no vote
    const [menuOpen, setMenuOpen] = useState(false)


    async function handleVote(value) {

        try {
            const response = await fetch(
                `http://localhost:5000/posts/${post.id}/vote`,
                {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({
                        userId: 'user1',
                        value: value
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setVotes(data.score);

            setUserVote(currentVote =>
                currentVote === value ? 0 : value
            );

        } catch (error) {
            console.error('Voting error:', error);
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
                                onClick={() => setMenuOpen(false)}
                            >
                                Edit Post
                            </button>

                            <button
                                className="menu-item"
                                onClick={() => setMenuOpen(false)}
                            >
                                Delete Post
                            </button>
                        </div>
                    )}
                </div>

            </div>

            <h3 className="post-title">
                {post.title}
            </h3>

            <p className="post-content">
                {post.content}
            </p>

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
