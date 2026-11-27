
import './PostCard.css'
import { FiArrowUp, FiArrowDown } from 'react-icons/fi'
import { FaRegCommentAlt } from 'react-icons/fa'
import { useState } from 'react'

function PostCard() {
    const [votes, setVotes] = useState(125)
    const [userVote, setUserVote] = useState(0)   // 1 for upvote, -1 for downvote, 0 for no vote

    function handleUpvote() {
        if (userVote === 1) {
            setVotes(votes - 1)
            setUserVote(0)
        } else if (userVote === -1) {
            setVotes(votes + 2)
            setUserVote(1)
        } else {
            setVotes(votes + 1)
            setUserVote(1)
        }
    }
    function handleDownvote() {
        if (userVote === -1) {
            setVotes(votes + 1)
            setUserVote(0)
        } else if (userVote === 1) {
            setVotes(votes - 2)
            setUserVote(-1)
        } else {
            setVotes(votes - 1)
            setUserVote(-1)
        }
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
                What is your favorite programming language?
            </h3>

            <p className="post-content">
                I've been learning different programming languages
                recently. Which one do you enjoy using the most?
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
