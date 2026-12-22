import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { FaHome, FaCompass } from 'react-icons/fa'
import { getCurrentUser } from '../api'
import { getMyCommunities } from '../communityApi'
import './Sidebar.css'

function Sidebar(props) {
    const navigate = useNavigate()
    const [myCommunities, setMyCommunities] = useState([])

    useEffect(() => {
        if (!getCurrentUser()) return
        getMyCommunities()
            .then(setMyCommunities)
            .catch(() => setMyCommunities([]))
    }, [])

    return (
        <div className="sidebar">

            <div className="sidebar-section">

                <a
                    href="#"
                    onClick={(e) => {
                        e.preventDefault()
                        props.onHomeClick()
                    }}
                >
                    <FaHome />
                    <span>Home</span>
                </a>

                <a
                    href="#"
                    onClick={(e) => {
                        e.preventDefault()
                        navigate('/communities')
                    }}
                >
                    <FaCompass />
                    <span>Explore communities</span>
                </a>
            </div>

            <div className="sidebar-section">
                <h3>YOUR COMMUNITIES</h3>

                <a
                    href="#"
                    onClick={(e) => {
                        e.preventDefault()
                        navigate('/create-community')
                    }}
                >
                    <span>+ Create a Community</span>
                </a>

                {myCommunities.map((c) => (
                    <a
                        key={c._id}
                        href="#"
                        onClick={(e) => {
                            e.preventDefault()
                            navigate(`/r/${c.name}`)
                        }}
                    >
                        <span>r/{c.name}</span>
                    </a>
                ))}
            </div>

        </div>
    )
}

export default Sidebar