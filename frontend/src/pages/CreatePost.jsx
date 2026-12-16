import './CreatePost.css'
import { useState } from 'react'

function CreatePost() {


    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [message, setMessage] = useState('')

    async function handleSubmit(event) {
        event.preventDefault();

        try {
            const response = await fetch('http://localhost:5000/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    communityId: 'community1',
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


        } catch (error) {
            console.error('Error creating post:', error);
            setMessage('Failed to create post.');
        }
    }

    return (
        <div className="community-page">

            <div className="community-header">
                <h1>r/programming</h1>
                <p>A community for programming.</p>
            </div>


            <form className="create-post-form" onSubmit={handleSubmit}>

                <h2>Create a Post</h2>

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