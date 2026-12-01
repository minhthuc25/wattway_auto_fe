import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { getVehicleImage } from '../vehicleImage.js'

function formatPrice(price) {
    if (price === undefined || price === null || price === '') {
        return '—'
    }
    const value = Number(price)
    return Number.isFinite(value)
        ? new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(value)
        : price
}

export default function Cart() {
    const [cart, setCart] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [actionError, setActionError] = useState('')
    const [updating, setUpdating] = useState(false)

    useEffect(() => {
        api('GET', '/api/cart')
            .then((json) => setCart(json.data))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [])

    async function refreshCart() {
        const json = await api('GET', '/api/cart')
        setCart(json.data)
    }

    async function updateCart(method, path, body) {
        setActionError('')
        setUpdating(true)
        try {
            const json = await api(method, path, body)
            if (json && json.data) {
                setCart(json.data)
            } else {
                await refreshCart()
            }
        } catch (err) {
            setActionError(err.message)
        } finally {
            setUpdating(false)
        }
    }

    function changeQuantity(vehicleId, quantity) {
        return updateCart('PATCH', '/api/cart/items/' + encodeURIComponent(vehicleId), { quantity })
    }

    function removeItem(vehicleId) {
        return updateCart('DELETE', '/api/cart/items/' + encodeURIComponent(vehicleId))
    }

    function emptyCart() {
        return updateCart('DELETE', '/api/cart')
    }

    if (loading) {
        return <section className="page-wrap"><div className="state-card"><span className="loading-dot" /><p>Opening your garage...</p></div></section>
    }
    if (error) {
        return <section className="page-wrap"><div className="state-card error-state" role="alert"><p className="eyebrow eyebrow-dark">Your garage</p><h2>We couldn’t load your cart.</h2><p>{error}</p></div></section>
    }
    if (!cart || cart.items.length === 0) {
        return (
            <section className="page-wrap cart-page">
                <div className="page-heading">
                    <p className="eyebrow eyebrow-dark">Your shortlist</p>
                    <h1>Your cart<span className="lime-period">.</span></h1>
                </div>
                <div className="empty-cart">
                    <span className="empty-cart-mark" aria-hidden="true">✳</span>
                    <h2>Nothing in the garage just yet.</h2>
                    <p>Your next electric ride is out there. Take a look around.</p>
                    <Link className="button button-dark" to="/">Explore vehicles <span aria-hidden="true">↗</span></Link>
                </div>
            </section>
        )
    }

    return (
        <section className="page-wrap cart-page">
            <div className="page-heading cart-heading">
                <div>
                    <p className="eyebrow eyebrow-dark">Your shortlist</p>
                    <h1>Your cart<span className="lime-period">.</span></h1>
                </div>
                <button className="text-button" disabled={updating} onClick={emptyCart}>Empty cart</button>
            </div>
            {actionError && <p className="form-message is-error" role="alert">{actionError}</p>}
            <div className="cart-layout">
                <div className="cart-items">
                    {cart.items.map((item) => (
                        <article className="cart-item" key={item.vehicleId}>
                            <Link className="cart-item-image" to={`/vehicles/${item.vehicleId}`}>
                                <img src={getVehicleImage(item.vehicle)} alt="" />
                            </Link>
                            <div className="cart-item-info">
                                <p className="vehicle-meta">{item.vehicle.year} · {item.vehicle.bodyType || 'Electric vehicle'}</p>
                                <h2><Link to={`/vehicles/${item.vehicleId}`}>{item.vehicle.make} {item.vehicle.model}</Link></h2>
                                <p className="vehicle-trim">{item.vehicle.trim}</p>
                                <div className="quantity-control" aria-label="Change quantity">
                                    <button disabled={updating || item.quantity === 1} onClick={() => changeQuantity(item.vehicleId, item.quantity - 1)} aria-label={'Decrease quantity of ' + item.vehicle.make + ' ' + item.vehicle.model}>−</button>
                                    <span>{item.quantity}</span>
                                    <button disabled={updating} onClick={() => changeQuantity(item.vehicleId, item.quantity + 1)} aria-label={'Increase quantity of ' + item.vehicle.make + ' ' + item.vehicle.model}>+</button>
                                </div>
                            </div>
                            <div className="cart-item-price">
                                <strong>{formatPrice(item.lineTotal)}</strong>
                                <span>{formatPrice(item.vehicle.price)} each</span>
                                <button className="remove-button" disabled={updating} onClick={() => removeItem(item.vehicleId)}>Remove</button>
                            </div>
                        </article>
                    ))}
                </div>
                <aside className="order-summary">
                    <p className="eyebrow eyebrow-dark">The numbers</p>
                    <div className="summary-row"><span>Vehicles</span><strong>{cart.itemCount}</strong></div>
                    <div className="summary-row summary-total"><span>Total</span><strong>{formatPrice(cart.total)}</strong></div>
                    <p className="summary-note">Taxes and any applicable fees are calculated separately.</p>
                    <Link className="button button-dark summary-button" to="/checkout">Proceed to checkout <span aria-hidden="true">↗</span></Link>
                    <Link className="summary-link" to="/">Keep exploring</Link>
                </aside>
            </div>
        </section>
    )
}
