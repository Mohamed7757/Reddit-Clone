import { API_BASE } from '../config'
import './CreatePost.css'
import { useState, useEffect } from 'react'
import { getMyCommunities } from '../communityApi'
import { useNavigate } from 'react-router'



function CreatePost() {
    const navigate = useNavigate()


    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [message, setMessage] = useState('')
    const [communities, setCommunities] = useState([])
    const [loadingCommunities, setLoadingCommunities] = useState(true)
    const [selectedCommunity, setSelectedCommunity] = useState('')

    useEffect(() => {
        async function loadCommunities() {
            try {
                const data = await getMyCommunities()
                setCommunities(data)
            } catch (error) {
                console.error('Error loading communities:', error)
            } finally {
                setLoadingCommunities(false)
            }
        }

        loadCommunities()
    }, [])



    async function handleSubmit(event) {
        event.preventDefault();

        if (!selectedCommunity) {
            setMessage('Please select a community.')
            return
        }

        try {
            const response = await fetch(API_BASE + '/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    communityId: selectedCommunity,
                    title: title,
                    content: content,
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage('Post created successfully!');

            setTitle('');
            setContent('');

            const selectedCommunityData = communities.find(
                (community) => community._id === selectedCommunity
            )

            if (selectedCommunityData) {
                navigate(`/r/${selectedCommunityData.name}`)
            }

        } catch (error) {
            console.error('Error creating post:', error);
            setMessage('Failed to create post.');
        }
    }

    return (
        <div className="community-page">

            <form className="create-post-form" onSubmit={handleSubmit}>

                <h1>Create a Post</h1>

                {loadingCommunities ? (
                    <p>Loading your communities...</p>
                ) : communities.length === 0 ? (
                    <p>You haven't joined any communities yet.</p>
                ) : (
                    <select
                        value={selectedCommunity}
                        onChange={(event) => setSelectedCommunity(event.target.value)}
                        required
                    >
                        <option value="">Select a community</option>

                        {communities.map((community) => (
                            <option key={community._id} value={community._id}>
                                r/{community.name}
                            </option>
                        ))}
                    </select>
                )}

                <input
                    type="text"
                    placeholder="Post title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    required
                />

                <textarea
                    placeholder="Write your post..."
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    required
                />

                <button type="submit">Submit Post</button>

            </form>

            {message && <p>{message}</p>}

        </div>
    )
}

export default CreatePost