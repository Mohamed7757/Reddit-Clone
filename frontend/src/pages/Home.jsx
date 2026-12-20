import { API_BASE } from '../config'

import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import PostCard from '../components/PostCard'
import CreatePost from './CreatePost'
import Profile from './Profile'
import './Home.css'

function Home() {

    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [showCreatePost, setShowCreatePost] = useState(false)
    const [showProfile, setShowProfile] = useState(false)

    const [posts, setPosts] = useState([])
    const [sort, setSort] = useState('new')
    const [page, setPage] = useState(1)
    const [pagination, setPagination] = useState(null)

    async function fetchPosts(sortOption = sort, pageNumber = page) {
        try {
            const response = await fetch(
                `${API_BASE}/posts?sort=${sortOption}&page=${pageNumber}&limit=10`
            )

            if (!response.ok) {
                throw new Error('Failed to fetch posts')
            }

            const data = await response.json()

            setPosts(data.posts || [])
            setPagination(data.pagination)

        } catch (error) {
            console.error('Error fetching posts:', error)
        }
    }

    useEffect(() => {
        fetchPosts('new', 1)
    }, [])

    function handleSortChange(newSort) {
        setSort(newSort)
        setPage(1)
        fetchPosts(newSort, 1)
    }

    function handlePageChange(newPage) {
        setPage(newPage)
        fetchPosts(sort, newPage)
    }

    return (
        <div>
            <Navbar
                toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
                onCreatePost={() => {
                    setShowCreatePost(true)
                    setShowProfile(false)
                }}
                onProfile={() => {
                    setShowProfile(true)
                    setShowCreatePost(false)
                }}
            />

            <div className="dashboard">

                <div className={`sidebar-wrapper ${sidebarOpen ? 'open' : 'closed'}`}>
                    <Sidebar
                        onHomeClick={() => {
                            setShowCreatePost(false)
                            setShowProfile(false)
                            setSort('new')
                            setPage(1)
                            fetchPosts('new', 1)
                        }}
                    />
                </div>

                <main className="main-content">

                    {showProfile ? (
                        <Profile />
                    ) : showCreatePost ? (
                        <CreatePost />
                    ) : (
                        <>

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
                            {posts.length > 0 ? (
                                posts.map(post => (
                                    <PostCard
                                        key={post._id || post.id}
                                        post={post}
                                    />
                                ))
                            ) : (
                                <p>No posts found.</p>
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

export default Home
