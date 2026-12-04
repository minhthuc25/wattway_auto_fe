import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../Auth.jsx'
import EyeIcon from '../components/EyeIcon.jsx'

export default function Register() {
    const { user, checkingLogin } = useAuth()
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [error, setError] = useState('')
    const [registered, setRegistered] = useState(false)

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        try {
            await api('POST', '/api/users', { username, password, firstName, lastName })
            setRegistered(true)
        } catch (err) {
            setError(err.message)
        }
    }

    if (checkingLogin) {
        return <section className="page-wrap"><div className="state-card"><span className="loading-dot" /><p>Checking your account...</p></div></section>
    }
    if (user) {
        return <Navigate to="/account" replace /> // already logged in, so redirect the user to their account
    }
    if (registered) {
        return (
            <section className="page-wrap login-success-page">
                <div className="login-success-card">
                    <span className="empty-cart-mark" aria-hidden="true">✓</span>
                    <h1>Account created<span className="lime-period">.</span></h1>
                    <p className="login-success-copy">Log in to get started.</p>
                    <div className="login-success-actions">
                        <Link className="button button-dark" to="/login">Log in <span aria-hidden="true">↗</span></Link>
                        <Link className="text-link" to="/#inventory">Explore vehicles</Link>
                    </div>
                </div>
            </section>
        )
    }

    return (
        <section className="account-page page-wrap">
            <div className="account-card">
                <h1>Create an account<span className="lime-period">.</span></h1>
                <p className="account-intro">Join WattWay to book a test drive, bring your next EV home, and tell others how it drives.</p>
                <form className="account-form" onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div>
                            <label htmlFor="register-first-name">First name</label>
                            <input id="register-first-name" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                        </div>
                        <div>
                            <label htmlFor="register-last-name">Last name</label>
                            <input id="register-last-name" autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                        </div>
                    </div>
                    <label htmlFor="register-username">Username</label>
                    <input id="register-username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
                    <label htmlFor="register-password">Password</label>
                    <div className="password-field">
                        <input id="register-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        <button className="password-toggle" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                            <EyeIcon open={showPassword} />
                        </button>
                    </div>
                    <button className="button button-dark" type="submit">Create account <span aria-hidden="true">↗</span></button>
                    {error && <p className="form-message is-error" role="alert">{error}</p>}
                </form>
                <p className="account-switch">Already with us? <Link to="/login">Log in</Link></p>
            </div>
            <div className="account-image" aria-hidden="true">
                <img src="/images/wattway-hero.png" alt="" />
            </div>
        </section>
    )
}
