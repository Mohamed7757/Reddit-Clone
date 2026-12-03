
import './PostCard.css'
import { FiArrowUp, FiArrowDown } from 'react-icons/fi'
import { FaRegCommentAlt } from 'react-icons/fa'
import { useState } from 'react'

function PostCard({ post }) {
    const [votes, setVotes] = useState(0)
    const [userVote, setUserVote] = useState(0)   // 1 for upvote, -1 for downvote, 0 for no vote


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
                    <span className="community-name">r/programming</span>
                    <span className="post-time">2 hours ago</span>
                </div>

                <button className="join-btn">Join</button>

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
                        <FiArrowUp />
                    </button>

                    <span className="vote-count">{votes}</span>

                    <button className="vote-btn downvote-btn" onClick={handleDownvote}>
                        <FiArrowDown />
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
