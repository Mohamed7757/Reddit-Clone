import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import './Login.css'
import redditIcon from '../assets/reddit-icon.png'
import { USE_MOCK, verifyEmail, resendCode, getInbox } from '../api'

function Verify() {

    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const email = searchParams.get('email') || ''
    const [code, setCode] = useState('')
    const [inbox, setInbox] = useState([])
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        getInbox(email).then((data) => setInbox(data))
    }, [email])

    async function handleSubmit(event) {
        event.preventDefault()

        if (!code.trim()) {
            setError('Please enter the code')
            return
        }

        try {
            await verifyEmail(email, code)
            setError('')
            setSuccess('Email verified! Redirecting to login...')
            setTimeout(() => navigate('/login'), 1500)
        } catch (err) {
            setError(err.message)
        }
    }

    async function handleResend() {
        try {
            await resendCode(email)
            setInbox(await getInbox(email))
            setError('')
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <div className="login-page">

            <div className="login-container">

                <div className="login-logo">
                    <img src={redditIcon} alt="Reddit Logo" />
                    <h2>reddit</h2>
                </div>

                <h2 className="login-title">Verify your email</h2>

                <p className="login-description">
                    Enter the 6 digit code sent to {email}
                </p>

                {USE_MOCK && (
                    <div className="dummy-inbox">
                        <strong>Dummy inbox (no real email is sent)</strong>
                        {inbox.length === 0 && <p>No messages</p>}
                        {inbox.map((message) => (
                            <p key={message.id}>{message.body}</p>
                        ))}
                    </div>
                )}

                <form className="login-form" onSubmit={handleSubmit}>

                    <label>Verification code</label>
                    <input
                        type="text"
                        placeholder="Enter the code"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                    />

                    {error && <p className="form-error">{error}</p>}
                    {success && <p className="form-success">{success}</p>}

                    <button type="submit" className="login-btn">
                        Verify
                    </button>

                </form>

                <p className="signup-text">
                    Did not get a code?{' '}
                    <a href="#" onClick={(e) => { e.preventDefault(); handleResend() }}>
                        Resend
                    </a>
                </p>

                <p className="signup-text">
                    <Link to="/login">Back to Log In</Link>
                </p>

            </div>

        </div>
    )
}

export default Verify
