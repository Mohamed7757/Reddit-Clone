
import './Login.css'
import redditIcon from '../assets/reddit-icon.png'

function Login() {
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

                <form className="login-form">

                    <label>Email or username</label>
                    <input
                        type="text"
                        placeholder="Enter your email or username"
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                    />

                    <a href="#" className="forgot-password">
                        Forgot password?
                    </a>

                    <button type="submit" className="login-btn">
                        Log In
                    </button>

                </form>

                <p className="signup-text">
                    New to Reddit? <a href="#">Sign Up</a>
                </p>

            </div>

        </div>
    )
}

export default Login
