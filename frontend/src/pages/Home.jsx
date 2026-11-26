
import { useState } from 'react'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import PostCard from '../components/PostCard'
import './Home.css'

function Home() {

    const [sidebarOpen, setSidebarOpen] = useState(true)

    return (
        <div>
            <Navbar
                toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            />

            <div className="dashboard">

                <div className={`sidebar-wrapper ${sidebarOpen ? 'open' : 'closed'}`}>
                    <Sidebar />
                </div>

                <main className="main-content">
                    <PostCard />
                    <PostCard />
                    <PostCard />
                    <PostCard />
                    <PostCard />
                </main>

            </div>
        </div>
    )
}

export default Home
