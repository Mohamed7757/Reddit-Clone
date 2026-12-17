import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import './Navbar.css'
import './SearchDropdown.css'
import redditIcon from '../assets/reddit-icon.png'
import { getCurrentUser, logout } from '../api'
import { searchCommunities } from '../communityApi'

function Navbar(props) {
    const navigate = useNavigate()
    const user = getCurrentUser()
    const [query, setQuery] = useState('')
    const [results, setResults] = useState([])
    const [showResults, setShowResults] = useState(false)

    // wait 300ms after the person stops typing, then search communities
    useEffect(() => {
        const text = query.trim()
        if (!text) return
        let cancelled = false
        const timer = setTimeout(() => {
            searchCommunities(text)
                .then((data) => {
                    if (!cancelled) setResults(data)
                })
                .catch(() => {
                    if (!cancelled) setResults([])
                })
        }, 300)
        return () => {
            cancelled = true
            clearTimeout(timer)
        }
    }, [query])

    const visibleResults = query.trim() ? results : []

    function handleSearch(event) {
        event.preventDefault()
        if (!query.trim()) return
        setShowResults(false)
        navigate(`/search?q=${encodeURIComponent(query.trim())}`)
    }

    function openCommunity(name) {
        setShowResults(false)
        setQuery('')
        navigate(`/r/${name}`)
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

            <form
                className="navbar-search"
                onSubmit={handleSearch}
                style={{ position: 'relative' }}
            >
                <input
                    type="text"
                    placeholder="Search Reddit"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setShowResults(true)}
                    onBlur={() => setShowResults(false)}
                />

                {showResults && visibleResults.length > 0 && (
                    <div className="search-dropdown">
                        <p className="search-dropdown-title">Communities</p>
                        {visibleResults.map((c) => (
                            <div
                                key={c._id}
                                className="search-dropdown-item"
                                onMouseDown={() => openCommunity(c.name)}
                            >
                                <span>r/{c.name}</span>
                                <small>{c.memberCount} members</small>
                            </div>
                        ))}
                    </div>
                )}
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
                            onClick={props.onProfile}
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