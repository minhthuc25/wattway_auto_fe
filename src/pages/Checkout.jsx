import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { formatPrice } from '../format.js'
import { PROVINCES } from '../provinces.js'

export default function Checkout() {
    const [cart, setCart] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [street, setStreet] = useState('')
    const [city, setCity] = useState('')
    const [province, setProvince] = useState('')
    const [postalCode, setPostalCode] = useState('')
    const [cardNumber, setCardNumber] = useState('')
    const [expiry, setExpiry] = useState('')
    const [cvv, setCvv] = useState('')
    const [orderError, setOrderError] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [order, setOrder] = useState(null)
    const [message, setMessage] = useState('')
    const [denied, setDenied] = useState('') // the server's message when the payment is declined

    useEffect(() => {
        Promise.all([api('GET', '/api/cart'), api('GET', '/api/users/me')])
        .then(([cartJson, userJson]) => {
            setCart(cartJson.data)
            const shipping = userJson.data.defaultShipping
            if (shipping) {
                setStreet(shipping.street || '')
                setCity(shipping.city || '')
                setProvince(PROVINCES.some((p) => p.code === shipping.province) ? shipping.province : '')
                setPostalCode(shipping.postalCode || '')
            }
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false))
    }, [])

    async function handleSubmit(e) {
        e.preventDefault()
        setOrderError('')
        setSubmitting(true) // disables the button so that a double click cannot place two orders
        try {
            const json = await api('POST', '/api/orders', {
                shipping: { street, city, province, country: 'Canada', postalCode },
                card: { number: cardNumber, expiry, cvv },
            })
            setOrder(json.data)
            setMessage(json.message)
        } catch (err) {
            if (err.status === 402) { // payment denied, user must re-enter card
                setDenied(err.message)
                setCardNumber('')
                setExpiry('')
                setCvv('')
            } else {
                setOrderError(err.message)
            }
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) {
        return <section className="page-wrap"><div className="state-card"><span className="loading-dot" /><p>Getting checkout ready...</p></div></section>
    }
    if (error) {
        return <section className="page-wrap"><div className="state-card error-state" role="alert"><p className="eyebrow eyebrow-dark">We hit a bump</p><h2>Checkout isn’t available right now.</h2><p>{error}</p><Link className="text-link" to="/cart">Back to cart</Link></div></section>
    }
    if (order) {
        return (
            <section className="page-wrap checkout-page">
                <div className="order-success state-card">
                    <span className="empty-cart-mark" aria-hidden="true">✓</span>
                    <h1>{message}<span className="lime-period">.</span></h1>
                    <p>Order number: <strong>{order.id}</strong></p>
                    <p>Total: <strong>{formatPrice(order.total)}</strong></p>
                    <div className="checkout-success-links">
                        <Link className="button button-dark" to="/account">View your orders</Link>
                        <Link className="text-link" to="/#inventory">Back to vehicles</Link>
                    </div>
                </div>
            </section>
        )
    }
    if (denied) {
        return (
            <section className="page-wrap checkout-page">
                <div className="order-success state-card" role="alert">
                    <span className="empty-cart-mark denied-mark" aria-hidden="true">✕</span>
                    <h1>{denied}<span className="lime-period">.</span></h1>
                    <p>Your card wasn’t charged, and your vehicles are still in your cart.</p>
                    <div className="checkout-success-links">
                        <button className="button button-dark" type="button" onClick={() => setDenied('')}>Try again</button>
                        <Link className="text-link" to="/account">View your orders</Link>
                    </div>
                </div>
            </section>
        )
    }
    if (cart.items.length === 0) {
        return (
            <section className="page-wrap checkout-page">
                <div className="state-card">
                    <h2>Your cart is empty.</h2>
                    <p>Add a vehicle before heading to checkout.</p>
                    <Link className="button button-dark" to="/#inventory">Explore vehicles</Link>
                </div>
            </section>
        )
    }

    const taxRate = PROVINCES.find((p) => p.code === province)?.taxRate ?? null
    const tax = taxRate === null ? 0 : Math.round(cart.total * taxRate)

    return (
        <section className="page-wrap checkout-page">
            <div className="page-heading">
                <h1>Checkout<span className="lime-period">.</span></h1>
            </div>
            <div className="checkout-layout">
                <form className="checkout-form" onSubmit={handleSubmit}>
                    <section className="checkout-form-section">
                        <p className="eyebrow eyebrow-dark">01 · Delivery</p>
                        <div className="form-row">
                            <div>
                                <label htmlFor="checkout-street">Street address</label>
                                <input id="checkout-street" autoComplete="street-address" value={street} onChange={(e) => setStreet(e.target.value)} required />
                            </div>
                            <div>
                                <label htmlFor="checkout-city">City</label>
                                <input id="checkout-city" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} required />
                            </div>
                            <div>
                                <label htmlFor="checkout-province">Province</label>
                                <select id="checkout-province" autoComplete="address-level1" value={province} onChange={(e) => setProvince(e.target.value)} required>
                                    <option value="">Choose a province</option>
                                    {PROVINCES.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="checkout-country">Country</label>
                                <input id="checkout-country" value="Canada" disabled />
                            </div>
                            <div>
                                <label htmlFor="checkout-postal">Postal code</label>
                                <input id="checkout-postal" autoComplete="postal-code" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required />
                            </div>
                        </div>
                    </section>
                    <section className="checkout-form-section">
                        <p className="eyebrow eyebrow-dark">02 · Payment</p>
                        <div className="form-row">
                            <div className="form-field-wide">
                                <label htmlFor="checkout-card-number">Card number</label>
                                <input id="checkout-card-number" inputMode="numeric" autoComplete="off" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} required />
                            </div>
                            <div>
                                <label htmlFor="checkout-expiry">Expiry (MM/YY)</label>
                                <input id="checkout-expiry" autoComplete="off" placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(e.target.value)} required />
                            </div>
                            <div>
                                <label htmlFor="checkout-cvv">CVV</label>
                                <input id="checkout-cvv" inputMode="numeric" autoComplete="off" value={cvv} onChange={(e) => setCvv(e.target.value)} required />
                            </div>
                        </div>
                    </section>
                    {orderError && <p className="form-message is-error" role="alert">{orderError}</p>}
                    <button className="button button-dark checkout-submit" type="submit" disabled={submitting}>
                        {submitting ? 'Placing order...' : 'Confirm order'} <span aria-hidden="true">↗</span>
                    </button>
                </form>
                <aside className="order-summary checkout-summary">
                    <p className="eyebrow eyebrow-dark">Your order</p>
                    {cart.items.map((item) => (
                        <div className="checkout-item" key={item.vehicleId}>
                            <span>{item.quantity} × {item.vehicle.year} {item.vehicle.make} {item.vehicle.model}</span>
                            <strong>{formatPrice(item.lineTotal)}</strong>
                        </div>
                    ))}
                    <div className="summary-row"><span>Subtotal</span><strong>{formatPrice(cart.total)}</strong></div>
                    {taxRate === null ? (
                        <div className="summary-row"><span>Tax</span><span>Choose a province</span></div>
                    ) : (
                        <div className="summary-row"><span>Tax ({+(taxRate * 100).toFixed(3)}%)</span><strong>{formatPrice(tax)}</strong></div>
                    )}
                    <div className="summary-row summary-total"><span>Total</span><strong>{formatPrice(cart.total + tax)}</strong></div>
                    <Link className="summary-link" to="/cart">Edit cart</Link>
                </aside>
            </div>
        </section>
    )
}
