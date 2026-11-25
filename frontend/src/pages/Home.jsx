
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import './Home.css'

function Home() {
    return (
        <div>
            <Navbar />

            <div className="dashboard">
                <Sidebar />

                <main className="main-content">
                    <h2>Home Feed</h2>
                    <p>Welcome to Reddit!</p>
                </main>
            </div>
        </div>
    )
}

export default Home
