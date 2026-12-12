import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import './Login.css'
import redditIcon from '../assets/reddit-icon.png'
import { registerUser } from '../api'

function Register() {

    const navigate = useNavigate()
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()

        if (!username.trim() || !email.trim() || !password || !confirmPassword) {
            setError('Please fill in all fields')
            return
        }
        if (!/^[A-Za-z0-9_]{3,20}$/.test(username.trim())) {
            setError('Username must be 3 to 20 letters, numbers or underscores')
            return
        }
        if (!email.includes('@')) {
            setError('Please enter a valid email')
            return
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters')
            return
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match')
            return
        }

        setLoading(true)
        try {
            await registerUser(username.trim(), email.trim(), password)
            navigate(`/verify?email=${encodeURIComponent(email.trim())}`)
        } catch (err) {
            setError(err.message)
            setLoading(false)
        }
    }

    return (
        <div className="login-page">

            <div className="login-container">

                <div className="login-logo">
                    <img src={redditIcon} alt="Reddit Logo" />
                    <h2>reddit</h2>
                </div>

                <h2 className="login-title">Sign Up</h2>

                <p className="login-description">
                    Create your account to join the community.
                </p>

                <form className="login-form" onSubmit={handleSubmit}>

                    <label>Username</label>
                    <input
                        type="text"
                        placeholder="Choose a username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />

                    <label>Email</label>
                    <input
                        type="text"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <label>Confirm password</label>
                    <input
                        type="password"
                        placeholder="Repeat your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />

                    {error && <p className="form-error">{error}</p>}

                    <button type="submit" className="login-btn" disabled={loading}>
                        {loading ? 'Creating account...' : 'Sign Up'}
                    </button>

                </form>

                <div className="divider">or</div>

                <button className="google-btn" onClick={() => navigate('/google')}>
                    <span className="google-g">G</span> Sign up with Google
                </button>

                <p className="signup-text">
                    Already a redditor? <Link to="/login">Log In</Link>
                </p>

            </div>

        </div>
    )
}

export default Register
