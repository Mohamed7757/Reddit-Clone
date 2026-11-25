
import { FaHome, FaFire, FaCompass } from 'react-icons/fa'
import './Sidebar.css'

function Sidebar() {
    return (
        <div className="sidebar">

            <div className="sidebar-section">

                <a href="#">
                    <FaHome />
                    <span>Home</span>
                </a>

                <a href="#">
                    <FaFire />
                    <span>Popular</span>
                </a>

                <a href="#">
                    <FaCompass />
                    <span>Explore</span>
                </a>
            </div>

            <div className="sidebar-section">
                <h3>YOUR COMMUNITIES</h3>
                <a href="#">
                    <span>Create a Community</span>
                </a>
            </div>

        </div>
    )
}

export default Sidebar
