import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import PostCard from '../components/PostCard'
import { getCurrentUser } from '../api'
import {
    getCommunity,
    joinCommunity,
    leaveCommunity,
    getCommunityPosts,
    removePostAsModerator
} from '../communityApi'
import './Home.css'
import './CommunityPage.css'

function CommunityPage() {
    const { name } = useParams()
    const navigate = useNavigate()
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [community, setCommunity] = useState(null)
    const [posts, setPosts] = useState([])
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const loggedIn = !!getCurrentUser()

    async function loadPage() {
        try {
            const data = await getCommunity(name)
            setCommunity(data)
            setPosts(await getCommunityPosts(data._id))
            setError('')
        } catch (err) {
            setError(err.message)
        }
    }

    useEffect(() => {
        loadPage()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [name])

    async function handleJoinLeave() {
        if (!loggedIn) {
            navigate('/login')
            return
        }
        setBusy(true)
        try {
            if (community.isMember) {
                await leaveCommunity(name)
            } else {
                await joinCommunity(name)
            }
            await loadPage()
        } catch (err) {
            setError(err.message)
        }
        setBusy(false)
    }

    async function handleRemovePost(postId) {
        if (!window.confirm('Remove this post?')) return
        try {
            await removePostAsModerator(name, postId)
            setPosts(posts.filter((post) => (post._id || post.id) !== postId))
        } catch (err) {
            setError(err.message)
        }
    }

    function renderHeader() {
        return (
            <div className="community-header">
                <div className="community-banner"></div>
                <div className="community-info">
                    <div className="community-avatar">r/</div>
                    <div className="community-titles">
                        <h1>r/{community.name}</h1>
                        <p className="community-members">{community.memberCount} members</p>
                    </div>
                    {community.isModerator ? (
                        <span className="community-mod-badge">Moderator</span>
                    ) : (
                        <button
                            className={`community-btn ${community.isMember ? 'joined' : ''}`}
                            onClick={handleJoinLeave}
                            disabled={busy}
                        >
                            {community.isMember ? 'Joined' : 'Join'}
                        </button>
                    )}
                </div>
                {community.description && (
                    <p className="community-description">{community.description}</p>
                )}
            </div>
        )
    }

    return (
        <div>
            <Navbar
                toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
                onCreatePost={() => navigate('/')}
                onProfile={() => navigate('/profile')}
            />

            <div className="dashboard">
                <div className={`sidebar-wrapper ${sidebarOpen ? 'open' : 'closed'}`}>
                    <Sidebar onHomeClick={() => navigate('/')} />
                </div>

                <main className="main-content">
                    {error && <p className="community-error">{error}</p>}

                    {community && (
                        <>
                            {renderHeader()}

                            {posts.length === 0 && (
                                <p className="community-empty">No posts in r/{community.name} yet.</p>
                            )}

                            {posts.map((post) => {
                                const postId = post._id || post.id
                                return (
                                    <div key={postId} className="community-post-wrap">
                                        <PostCard post={post} />
                                        {community.isModerator && (
                                            <button
                                                className="community-remove-btn"
                                                onClick={() => handleRemovePost(postId)}
                                            >
                                                Remove (moderator)
                                            </button>
                                        )}
                                    </div>
                                )
                            })}
                        </>
                    )}
                </main>
            </div>
        </div>
    )
}

export default CommunityPage