import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import './Login.css'
import { USE_MOCK, GOOGLE_CLIENT_ID, GOOGLE_ACCOUNTS, googleSignIn } from '../api'

function GoogleSignIn() {

    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    async function handleChoose(account) {
        setLoading(true)
        await googleSignIn(account)
        navigate('/')
    }

    useEffect(() => {
        if (USE_MOCK) return

        async function handleCredential(response) {
            try {
                await googleSignIn(response.credential)
                navigate('/')
            } catch (err) {
                setError(err.message)
            }
        }

        const script = document.createElement('script')
        script.src = 'https://accounts.google.com/gsi/client'
        script.onload = () => {
            window.google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: handleCredential
            })
            window.google.accounts.id.renderButton(
                document.getElementById('googleButton'),
                { theme: 'outline', size: 'large', width: 320 }
            )
        }
        document.body.appendChild(script)

        return () => {
            document.body.removeChild(script)
        }
    }, [navigate])

    return (
        <div className="login-page">

            <div className="login-container">

                <h2 className="login-title">Sign in with Google</h2>

                {USE_MOCK ? (
                    <>
                        <p className="login-description">
                            Choose an account to continue to Reddit
                            <br />
                            (dummy accounts, this is not the real Google)
                        </p>

                        {GOOGLE_ACCOUNTS.map((account) => (
                            <button
                                key={account.email}
                                className="google-account"
                                disabled={loading}
                                onClick={() => handleChoose(account)}
                            >
                                <span className="google-g">{account.name[0]}</span>
                                <span>
                                    <strong>{account.name}</strong>
                                    <br />
                                    {account.email}
                                </span>
                            </button>
                        ))}
                    </>
                ) : (
                    <>
                        <p className="login-description">
                            Continue to Reddit with your Google account
                        </p>
                        <div id="googleButton"></div>
                        {error && <p className="form-error">{error}</p>}
                    </>
                )}

                <p className="signup-text">
                    <Link to="/login">Back to Log In</Link>
                </p>

            </div>

        </div>
    )
}

export default GoogleSignIn
