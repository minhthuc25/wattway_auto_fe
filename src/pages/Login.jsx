import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, setToken } from '../api.js'
import { useAuth } from '../Auth.jsx'
import EyeIcon from '../components/EyeIcon.jsx'

export default function Login() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const { user, setUser, checkingLogin } = useAuth()

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        setMessage('Logging in...')
        try {
            const result = await api('POST', '/api/sessions', { username, password })
            setToken(result.data.token)
            setUser(result.data.user) // the page then switches to the logged-in view below
        } catch (err) {
            setMessage('')
            setError(err.message)
        }
    }

    if (checkingLogin) {
        return <section className="page-wrap"><div className="state-card"><span className="loading-dot" /><p>Checking your account...</p></div></section>
    }
    if (user) {
        return (
            <section className="page-wrap login-success-page">
                <div className="login-success-card">
                    <span className="empty-cart-mark" aria-hidden="true">✓</span>
                    <h1>You’re logged in<span className="lime-period">.</span></h1>
                    <p className="login-success-copy">Welcome back, <strong>{user.firstName}</strong>.</p>
                    <div className="login-success-actions">
                        <Link className="button button-dark" to="/account">Go to my account <span aria-hidden="true">↗</span></Link>
                        <Link className="text-link" to="/#inventory">Explore vehicles</Link>
                    </div>
                </div>
            </section>
        )
    }

    return (
        <section className="account-page page-wrap">
            <div className="account-card">
                <h1>Log in<span className="lime-period">.</span></h1>
                <p className="account-intro">Pick up right where you left off.</p>
                <form className="account-form" onSubmit={handleSubmit}>
                    <label htmlFor="login-username">Username</label>
                    <input id="login-username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
                    <label htmlFor="login-password">Password</label>
                    <div className="password-field">
                        <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        <button className="password-toggle" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                            <EyeIcon open={showPassword} />
                        </button>
                    </div>
                    <button className="button button-dark" type="submit">Log in <span aria-hidden="true">↗</span></button>
                    {error && <p className="form-message is-error" role="alert">{error}</p>}
                    {message && <p className="form-message is-success" role="status">{message}</p>}
                </form>
                <p className="account-switch">New to WattWay? <Link to="/register">Create an account</Link></p>
            </div>
            <div className="account-image" aria-hidden="true">
                <img src="/images/wattway-hero.png" alt="" />
            </div>
        </section>
    )
}
