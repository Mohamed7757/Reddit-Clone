
import './PostCard.css'
import { FiArrowUp, FiArrowDown } from 'react-icons/fi'
import { FaRegCommentAlt } from 'react-icons/fa'

function PostCard() {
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

                <div className="post-votes">
                    <button className="vote-btn upvote-btn">
                        <FiArrowUp />
                    </button>

                    <span className="vote-count">125</span>

                    <button className="vote-btn downvote-btn">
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
