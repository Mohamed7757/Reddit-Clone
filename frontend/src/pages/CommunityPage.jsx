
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

    // Sorting and Pagination
    const [sort, setSort] = useState('new')
    const [page, setPage] = useState(1)
    const [pagination, setPagination] = useState(null)

    async function loadPage(
        sortOption = sort,
        pageNumber = page
    ) {
        try {
            const data = await getCommunity(name)
            setCommunity(data)

            const postsData = await getCommunityPosts(
                data._id,
                sortOption,
                pageNumber,
                10
            )

            setPosts(postsData.posts || [])
            setPagination(postsData.pagination)
            setError('')
        } catch (err) {
            setError(err.message)
        }
    }

    useEffect(() => {
        setSort('new')
        setPage(1)
        loadPage('new', 1)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [name])

    function handleSortChange(newSort) {
        setSort(newSort)
        setPage(1)
        loadPage(newSort, 1)
    }

    function handlePageChange(newPage) {
        setPage(newPage)
        loadPage(sort, newPage)
    }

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

            await loadPage(sort, page)
        } catch (err) {
            setError(err.message)
        }

        setBusy(false)
    }

    async function handleRemovePost(postId) {
        if (!window.confirm('Remove this post?')) return

        try {
            await removePostAsModerator(name, postId)

            // Reload current page after removing the post
            await loadPage(sort, page)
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
                        <p className="community-members">
                            {community.memberCount} members
                        </p>
                    </div>

                    {community.isModerator ? (
                        <span className="community-mod-badge">
                            Moderator
                        </span>
                    ) : (
                        <button
                            className={`community-btn ${community.isMember ? 'joined' : ''}`}
                            onClick={handleJoinLeave}
                            disabled={busy}
                        >
                            {community.isMember ? 'Leave' : 'Join'}
                        </button>
                    )}
                </div>

                {community.description && (
                    <p className="community-description">
                        {community.description}
                    </p>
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

                    {error && (
                        <p className="community-error">{error}</p>
                    )}

                    {community && (
                        <>
                            {renderHeader()}

                            {/* Sorting Buttons */}
                            <div className="feed-controls">

                                <button
                                    className={sort === 'new' ? 'active' : ''}
                                    onClick={() => handleSortChange('new')}
                                >
                                    New
                                </button>

                                <button
                                    className={sort === 'top' ? 'active' : ''}
                                    onClick={() => handleSortChange('top')}
                                >
                                    Top
                                </button>

                            </div>

                            {/* Posts */}
                            {posts.length === 0 ? (
                                <p className="community-empty">
                                    No posts in r/{community.name} yet.
                                </p>
                            ) : (
                                posts.map((post) => {
                                    const postId = post._id || post.id

                                    return (
                                        <div
                                            key={postId}
                                            className="community-post-wrap"
                                        >
                                            <PostCard
                                                post={post}
                                                communityName={community.name}
                                                isModerator={community.isModerator}
                                            />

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
                                })
                            )}

                            {/* Pagination */}
                            {pagination && pagination.totalPages > 1 && (
                                <div className="pagination">

                                    <button
                                        onClick={() => handlePageChange(page - 1)}
                                        disabled={!pagination.hasPreviousPage}
                                    >
                                        Previous
                                    </button>

                                    <span>
                                        Page {pagination.currentPage} of {pagination.totalPages}
                                    </span>

                                    <button
                                        onClick={() => handlePageChange(page + 1)}
                                        disabled={!pagination.hasNextPage}
                                    >
                                        Next
                                    </button>

                                </div>
                            )}

                        </>
                    )}

                </main>
            </div>
        </div>
    )
}

export default CommunityPage
