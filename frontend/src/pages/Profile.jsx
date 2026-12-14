import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router'
import Navbar from '../components/Navbar'
import './Users.css'
import { getCurrentUser, getUserById, updateUser } from '../api'

function Profile() {

    const { id } = useParams()
    const navigate = useNavigate()
    const currentUser = getCurrentUser()
    const profileId = id ? id : currentUser ? currentUser.id : null

    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [editing, setEditing] = useState(false)
    const [username, setUsername] = useState('')
    const [bio, setBio] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        if (profileId === null) {
            navigate('/login')
            return
        }
        getUserById(profileId).then((data) => {
            setUser(data)
            setLoading(false)
        })
    }, [profileId, navigate])

    const isOwner = currentUser !== null && user !== null && currentUser.id === user.id

    function startEdit() {
        setUsername(user.username)
        setBio(user.bio)
        setError('')
        setEditing(true)
    }

    async function handleSave(event) {
        event.preventDefault()

        if (!/^[A-Za-z0-9_]{3,20}$/.test(username.trim())) {
            setError('Username must be 3 to 20 letters, numbers or underscores')
            return
        }

        try {
            const updated = await updateUser(user.id, username.trim(), bio.trim())
            setUser({ ...updated })
            setEditing(false)
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <div>
            <Navbar />

            <main className="page-content">

                {loading && <p className="muted-text">Loading...</p>}

                {!loading && !user && <p className="muted-text">User not found</p>}

                {!loading && user && (
                    <div className="user-card profile-card">
                        <div className="avatar">{user.username[0].toUpperCase()}</div>
                        <h2>u/{user.username}</h2>
                        {isOwner && <p className="muted-text">{user.email}</p>}
                        <p className="profile-bio">{user.bio || 'No bio yet'}</p>
                        <p className="muted-text">Joined {user.createdAt}</p>

                        {isOwner && !editing && (
                            <button className="primary-btn" onClick={startEdit}>
                                Edit Profile
                            </button>
                        )}
                    </div>
                )}

                {editing && (
                    <form className="user-card edit-form" onSubmit={handleSave}>
                        <h2>Edit Profile</h2>

                        <label>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />

                        <label>Bio</label>
                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                        />

                        {error && <p className="form-error">{error}</p>}

                        <div className="button-row">
                            <button type="submit" className="primary-btn">Save</button>
                            <button
                                type="button"
                                className="secondary-btn"
                                onClick={() => setEditing(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}

            </main>
        </div>
    )
}

export default Profile
