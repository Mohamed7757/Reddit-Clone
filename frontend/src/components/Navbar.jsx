
import { useState } from 'react'
import { useNavigate } from 'react-router'
import './Navbar.css'
import redditIcon from '../assets/reddit-icon.png'
import { getCurrentUser, logout } from '../api'

function Navbar(props) {
    const navigate = useNavigate()
    const user = getCurrentUser()
    const [query, setQuery] = useState('')

    function handleSearch(event) {
        event.preventDefault()
        if (!query.trim()) return
        navigate(`/search?q=${encodeURIComponent(query.trim())}`)
    }

    function handleLogout() {
        logout()
        navigate('/login')
    }

    return (
        <nav className="navbar">
            {props.toggleSidebar && (
                <button className="menu-btn" onClick={props.toggleSidebar}>
                    ☰
                </button>
            )}

            <div className="navbar-logo" onClick={() => navigate('/')}>
                <img src={redditIcon} alt="Reddit Logo" />
                <h2>reddit</h2>
            </div>

            <form className="navbar-search" onSubmit={handleSearch}>
                <input
                    type="text"
                    placeholder="Search Reddit"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </form>

            <div className="navbar-buttons">
                <button
                    className="create-post-btn"
                    onClick={props.onCreatePost}
                >
                    + Create Post
                </button>

                {user ? (
                    <>
                        <button
                            className="nav-login-btn"
                            onClick={() => navigate('/profile')}
                        >
                            {user.username}
                        </button>

                        <button className="signup-btn" onClick={handleLogout}>
                            Log Out
                        </button>
                    </>
                ) : (
                    <>
                        <button
                            className="nav-login-btn"
                            onClick={() => navigate('/login')}
                        >
                            Log In
                        </button>

                        <button
                            className="signup-btn"
                            onClick={() => navigate('/register')}
                        >
                            Sign Up
                        </button>
                    </>
                )}
            </div>
        </nav>
    )
}

export default Navbar
