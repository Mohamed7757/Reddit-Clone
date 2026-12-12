import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import './Login.css'
import redditIcon from '../assets/reddit-icon.png'
import { loginUser } from '../api'

function Login() {

    const navigate = useNavigate()
    const [identifier, setIdentifier] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [verifyEmail, setVerifyEmail] = useState('')

    async function handleSubmit(event) {
        event.preventDefault()

        if (!identifier.trim() || !password) {
            setError('Please fill in all fields')
            return
        }

        setLoading(true)
        try {
            await loginUser(identifier.trim(), password)
            navigate('/')
        } catch (err) {
            setError(err.message)
            setVerifyEmail(err.needsVerification ? err.email : '')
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

                <h2 className="login-title">Log In</h2>

                <p className="login-description">
                    Welcome back! Log in to your account.
                </p>

                <form className="login-form" onSubmit={handleSubmit}>

                    <label>Email or username</label>
                    <input
                        type="text"
                        placeholder="Enter your email or username"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    {error && <p className="form-error">{error}</p>}

                    {verifyEmail && (
                        <p className="form-error">
                            <Link to={`/verify?email=${encodeURIComponent(verifyEmail)}`}>
                                Verify your email now
                            </Link>
                        </p>
                    )}

                    <button type="submit" className="login-btn" disabled={loading}>
                        {loading ? 'Logging in...' : 'Log In'}
                    </button>

                </form>

                <div className="divider">or</div>

                <button className="google-btn" onClick={() => navigate('/google')}>
                    <span className="google-g">G</span> Continue with Google
                </button>

                <p className="signup-text">
                    New to Reddit? <Link to="/register">Sign Up</Link>
                </p>

            </div>

        </div>
    )
}

export default Login
