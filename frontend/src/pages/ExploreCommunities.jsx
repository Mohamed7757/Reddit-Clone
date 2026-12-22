import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { listCommunities } from '../communityApi'
import './Home.css'
import './ExploreCommunities.css'

function ExploreCommunities() {
    const navigate = useNavigate()
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [communities, setCommunities] = useState([])
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Load the communities of the current page every time the page changes
    useEffect(() => {
        listCommunities(page)
            .then((data) => {
                setCommunities(data.communities)
                setTotalPages(data.totalPages)
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [page])

    function changePage(newPage) {
        setLoading(true)
        setError('')
        setPage(newPage)
        window.scrollTo(0, 0)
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
                    <h2 className="explore-title">Explore communities</h2>

                    {error && <p className="explore-error">{error}</p>}

                    {loading ? (
                        <p className="explore-empty">Loading...</p>
                    ) : communities.length === 0 ? (
                        <p className="explore-empty">No communities yet.</p>
                    ) : (
                        <div className="explore-list">
                            {communities.map((c) => (
                                <div
                                    key={c._id}
                                    className="explore-card"
                                    onClick={() => navigate(`/r/${c.name}`)}
                                >
                                    <div className="explore-avatar">r/</div>
                                    <div className="explore-text">
                                        <h3>r/{c.name}</h3>
                                        <p className="explore-members">
                                            {c.memberCount} {c.memberCount === 1 ? 'member' : 'members'}
                                        </p>
                                        {c.description && (
                                            <p className="explore-description">{c.description}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {totalPages > 1 && (
                        <div className="pagination">
                            <button
                                onClick={() => changePage(page - 1)}
                                disabled={page <= 1 || loading}
                            >
                                Previous
                            </button>

                            <span>Page {page} of {totalPages}</span>

                            <button
                                onClick={() => changePage(page + 1)}
                                disabled={page >= totalPages || loading}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    )
}

export default ExploreCommunities
