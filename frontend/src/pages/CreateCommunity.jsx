import { useState } from 'react'
import { useNavigate } from 'react-router'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { getCurrentUser } from '../api'
import { createCommunity, generateDescription } from '../communityApi'
import './Home.css'
import './CreateCommunity.css'

function CreateCommunity() {
    const navigate = useNavigate()
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [aiLoading, setAiLoading] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()

        if (!getCurrentUser()) {
            navigate('/login')
            return
        }
        if (!/^[A-Za-z0-9_]{3,21}$/.test(name.trim())) {
            setError('Name must be 3-21 letters, numbers or underscores')
            return
        }

        setLoading(true)
        try {
            const community = await createCommunity(name.trim(), description.trim())
            navigate(`/r/${community.name}`)
        } catch (err) {
            setError(err.message)
            setLoading(false)
        }
    }

    async function handleGenerate() {
        if (!getCurrentUser()) {
            navigate('/login')
            return
        }
        if (!/^[A-Za-z0-9_]{3,21}$/.test(name.trim())) {
            setError('Type a valid name first, then the AI can describe it')
            return
        }

        setError('')
        setAiLoading(true)
        try {
            const data = await generateDescription(name.trim())
            setDescription(data.description)
        } catch (err) {
            setError(err.message)
        }
        setAiLoading(false)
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
                    <form className="create-community-card" onSubmit={handleSubmit}>
                        <h2>Create a community</h2>

                        <label>Name</label>
                        <div className="create-community-name">
                            <span>r/</span>
                            <input
                                type="text"
                                maxLength={21}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="community_name"
                            />
                        </div>
                        <small>3-21 letters, numbers or underscores. It cannot be changed later.</small>

                        <div className="create-community-desc-row">
                            <label>Description</label>
                            <button
                                type="button"
                                className="cc-ai"
                                onClick={handleGenerate}
                                disabled={aiLoading}
                            >
                                {aiLoading ? 'Writing...' : '✨ Generate with AI'}
                            </button>
                        </div>
                        <textarea
                            maxLength={500}
                            rows={4}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="What is this community about?"
                        />

                        {error && <p className="create-community-error">{error}</p>}

                        <div className="create-community-buttons">
                            <button type="button" className="cc-cancel" onClick={() => navigate('/')}>
                                Cancel
                            </button>
                            <button type="submit" className="cc-submit" disabled={loading}>
                                {loading ? 'Creating...' : 'Create Community'}
                            </button>
                        </div>
                    </form>
                </main>
            </div>
        </div>
    )
}

export default CreateCommunity