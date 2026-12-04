import { useEffect, useState } from 'react'
import { Routes, Route, Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import Catalog from './pages/Catalog.jsx'
import Register from './pages/Register.jsx'
import Login from './pages/Login.jsx'
import { useAuth } from './Auth.jsx'
import { api, setToken } from './api.js'
import VehicleDetails from './pages/VehicleDetails.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import Account from './pages/Account.jsx'
import Admin from './pages/Admin.jsx'
import Match from './pages/Match.jsx'
import ChatBox from './components/ChatBox.jsx'

function ProtectedPage({ children }) {
  const { user, checkingLogin } = useAuth()

  if (checkingLogin) {
    return <section className="page-wrap"><div className="state-card"><span className="loading-dot" /><p>Checking your account...</p></div></section>
  }
  if (!user) {
    return (
      <section className="page-wrap">
        <div className="state-card">
          <h1>Sign in to continue<span className="lime-period">.</span></h1>
          <p>Your WattWay account keeps your cart, orders, and test drives together.</p>
          <Link className="button button-dark" to="/login">Log in <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    )
  }
  return children
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 1.9-1.4L21 8H6" />
      <circle cx="10" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
    </svg>
  )
}

export default function App() {
  const { user, setUser } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    if (!user) {
      return
    }

    function loadCartCount() {
      api('GET', '/api/cart')
        .then((json) => setCartCount(json.data.itemCount))
        .catch(() => setCartCount(0))
    }
    loadCartCount()
    window.addEventListener('cart-changed', loadCartCount)
    return () => window.removeEventListener('cart-changed', loadCartCount)
  }, [user])

  const shownCartCount = user ? cartCount : 0

  // on every link click, go to the #section in the address or to the top of the page
  // (the back and forward buttons keep the browser's own scroll position)
  useEffect(() => {
    if (!location.hash && navigationType === 'POP') {
      return
    }

    const frame = window.requestAnimationFrame(() => {
      if (location.hash) {
        document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'smooth' })
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    })
    return () => window.cancelAnimationFrame(frame)
  }, [location.key, location.hash, navigationType])

  async function handleLogout() {
    try {
      await api('DELETE', '/api/sessions/current')
    } catch (err) {
      console.error('Unable to end session', err)
    }
    setToken(null)
    setUser(null)
    setMenuOpen(false)
    navigate('/')
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" onClick={closeMenu} aria-label="WattWay Auto home">
            <span className="brand-mark">W</span>
            <span className="brand-name">WATTWAY<br />AUTO</span>
          </Link>
          <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
            <Link to="/#inventory" onClick={closeMenu}>Vehicles</Link>
            <Link to="/match" onClick={closeMenu}>Find my match</Link>
            {user ? (
              <>
                <Link to="/account" onClick={closeMenu}>My account</Link>
                {user.role === 'admin' && <Link to="/admin" onClick={closeMenu}>Admin</Link>}
                <button className="nav-text-button" onClick={handleLogout}>Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMenu}>Log in</Link>
                <Link className="nav-register" to="/register" onClick={closeMenu}>Get started</Link>
              </>
            )}
          </nav>
          <div className="header-actions">
            {user && <span className="welcome-name">Hi, {user.firstName}</span>}
            <Link className="icon-button cart-link" to="/cart" aria-label={shownCartCount > 0 ? `View cart, ${shownCartCount} ${shownCartCount === 1 ? 'item' : 'items'}` : 'View cart'}>
              <CartIcon />
              {shownCartCount > 0 && <span className="cart-count" aria-hidden="true">{shownCartCount > 9 ? '9+' : shownCartCount}</span>}
            </Link>
            <button
              className="icon-button menu-toggle"
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/vehicles/:id" element={<VehicleDetails />} />
          <Route path="/cart" element={<ProtectedPage><Cart /></ProtectedPage>} />
          <Route path="/checkout" element={<ProtectedPage><Checkout /></ProtectedPage>} />
          <Route path="/account" element={<ProtectedPage><Account /></ProtectedPage>} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/match" element={<Match />} />
          <Route path="*" element={<section className="page-wrap"><div className="state-card error-state"><p className="eyebrow eyebrow-dark">We hit a bump</p><h1>Page not found<span className="lime-period">.</span></h1><p>This page doesn’t exist. It may have moved, or the address may be mistyped.</p><Link className="button button-dark" to="/#inventory">Back to vehicles</Link></div></section>} />
        </Routes>
      </main>

      <ChatBox />

      <footer className="site-footer">
        <Link className="brand footer-brand" to="/">
          <span className="brand-mark">W</span>
          <span className="brand-name">WATTWAY<br />AUTO</span>
        </Link>
        <p>A better way to find your next electric ride.</p>
        <span className="footer-note">© {new Date().getFullYear()} WattWay Auto</span>
      </footer>
    </div>
  )
}
