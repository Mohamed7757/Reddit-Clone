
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

    async function fetchPosts() {
        try {
            const response = await fetch(
                'http://localhost:5000/communities/community1/posts'
            )

            const data = await response.json()

            setPosts(data)

        } catch (error) {
            console.error('Error fetching posts:', error)
        }
    }

    useEffect(() => {
        fetchPosts()
    }, [])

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
                    <Sidebar onHomeClick={() => {
                        setShowCreatePost(false)
                        setShowProfile(false)
                        fetchPosts()
                    }} />
                </div>

                <main className="main-content">
                    {showProfile ? (
                        <Profile />
                    ) : showCreatePost ? (
                        <CreatePost />
                    ) : (
                        <>
                            {posts.map(post => (
                                <PostCard key={post.id} post={post} />
                            ))}
                        </>
                    )}
                </main>

            </div>
        </div>
    )
}

export default Home
