
import { useState } from 'react'
import './Navbar.css'
import redditIcon from '../assets/reddit-icon.png'

function Navbar(props) {



    return (
        <nav className="navbar">
            <button className="menu-btn" onClick={props.toggleSidebar}>
                ☰
            </button>

            <div className="navbar-logo">
                <img src={redditIcon} alt="Reddit Logo" />
                <h2>reddit</h2>
            </div>

            <div className="navbar-search">
                <input
                    type="text"
                    placeholder="Search Reddit"

                />
            </div>

            <div className="navbar-buttons">
                <button className="create-post-btn" onClick={props.onCreatePost}>
                    + Create Post
                </button>
            </div>




        </nav>
    )
}

export default Navbar
