import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'
import { getVehicleImage } from '../vehicleImage.js'
import Reviews from '../components/Reviews.jsx'
import LoanCalculator from '../components/LoanCalculator.jsx'
import SavingsCalculator from '../components/SavingsCalculator.jsx'
import TestDriveForm from '../components/TestDriveForm.jsx'

function formatPrice(price) {
    if (price === undefined || price === null || price === '') {
        return 'Price on request'
    }
    const value = Number(price)
    return Number.isFinite(value)
        ? new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(value)
        : price
}

function formatNumber(value) {
    if (value === undefined || value === null || value === '') {
        return '—'
    }
    const number = Number(value)
    return Number.isFinite(number) ? new Intl.NumberFormat('en-CA').format(number) : value
}

function isAvailable(vehicle) {
    return vehicle.available !== false && Number(vehicle.quantity) > 0
}

export default function VehicleDetails() {
    const { id } = useParams()
    const { user, checkingLogin } = useAuth()
    const [result, setResult] = useState({ id: null, vehicle: null, loading: true, error: '' })
    const [cartMessage, setCartMessage] = useState('')
    const [cartError, setCartError] = useState('')

    useEffect(() => {
        api('GET', '/api/vehicles/' + id)
            .then((json) => setResult({ id, vehicle: json.data, loading: false, error: '' }))
            .catch((err) => setResult({ id, vehicle: null, loading: false, error: err.message }))
    }, [id])

    const loading = result.id !== id || result.loading
    const vehicle = result.id === id ? result.vehicle : null
    const error = result.id === id ? result.error : ''

    if (loading) {
        return <section className="page-wrap"><div className="state-card"><span className="loading-dot" /><p>Finding the details...</p></div></section>
    }
    if (error) {
        return <section className="page-wrap"><div className="state-card error-state" role="alert"><p className="eyebrow eyebrow-dark">We hit a bump</p><h2>Vehicle details aren’t available right now.</h2><p>{error}</p><Link className="text-link" to="/">Back to vehicles</Link></div></section>
    }
    if (!vehicle) {
        return <section className="page-wrap"><div className="state-card"><h2>We couldn’t find that vehicle.</h2><Link className="text-link" to="/">Explore vehicles</Link></div></section>
    }

    async function handleAddToCart() {
        setCartMessage('')
        setCartError('')
        try {
            await api('POST', '/api/cart/items', { vehicleId: vehicle.id, quantity: 1 })
            setCartMessage('Added to your cart.')
        } catch (err) {
            setCartError(err.message)
        }
    }

    const specs = [
        ['Range', `${formatNumber(vehicle.rangeKm)} km`],
        ['Battery', vehicle.batteryKwh ? `${vehicle.batteryKwh} kWh` : '—'],
        ['Mileage', `${formatNumber(vehicle.mileageKm)} km`],
        ['Body type', vehicle.bodyType || '—'],
        ['Colour', vehicle.color || '—'],
        ['Accident history', vehicle.hasAccidents ? 'Reported' : 'No accidents reported'],
        ['Vehicle history', vehicle.historyReport || 'Available on request'],
        ['Availability', isAvailable(vehicle) ? `${vehicle.quantity} in stock` : 'Currently out of stock'],
    ]

    return (
        <section className="detail-page page-wrap">
            <Link className="back-link" to="/">← Back to vehicles</Link>
            <div className="detail-layout">
                <div className="detail-image">
                    <img src={getVehicleImage(vehicle)} alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`} />
                    <span className="vehicle-tag">{vehicle.condition || 'Electric'}</span>
                    {!isAvailable(vehicle) && <span className="availability-tag">Out of stock</span>}
                </div>
                <div className="detail-panel">
                    <p className="eyebrow eyebrow-dark">{vehicle.year} · {vehicle.bodyType || 'Electric vehicle'}</p>
                    <h1>{vehicle.make} {vehicle.model}</h1>
                    {vehicle.trim && <p className="detail-trim">{vehicle.trim}</p>}
                    <p className="detail-description">{vehicle.description || 'A considered electric drive, ready for your next chapter.'}</p>
                    <p className="detail-price">{formatPrice(vehicle.price)} <span>CAD</span></p>
                    {user ? (
                        <button className="button button-dark add-cart-button" disabled={!isAvailable(vehicle)} onClick={handleAddToCart}>
                            {isAvailable(vehicle) ? 'Add to cart' : 'Out of stock'}
                            {isAvailable(vehicle) && <span aria-hidden="true">↗</span>}
                        </button>
                    ) : checkingLogin ? (
                        <button className="button button-dark add-cart-button" disabled>Checking account...</button>
                    ) : (
                        <Link className="button button-dark add-cart-button" to="/login">
                            Log in to add to cart <span aria-hidden="true">↗</span>
                        </Link>
                    )}
                    {cartError && <p className="form-message is-error" role="alert">{cartError}</p>}
                    {cartMessage && <p className="form-message is-success" role="status">{cartMessage} <Link to="/cart">View cart</Link></p>}
                    <div className="spec-grid">
                        {specs.map(([label, value]) => (
                            <div className="spec-item" key={label}>
                                <span>{label}</span>
                                <strong>{value}</strong>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <div className="detail-extras">
                <SavingsCalculator key={'savings-' + vehicle.id} vehicleId={vehicle.id} batteryKwh={vehicle.batteryKwh} rangeKm={vehicle.rangeKm} />
                <LoanCalculator key={vehicle.id} vehiclePrice={vehicle.price} />
                <TestDriveForm key={'test-drive-' + vehicle.id} vehicleId={vehicle.id} />
                <Reviews vehicleId={vehicle.id} />
            </div>
        </section>
    )
}
