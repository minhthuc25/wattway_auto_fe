import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { formatPrice, formatDateTime } from '../format.js'
import { PROVINCES } from '../provinces.js'

const TEST_DRIVE_TYPES = { at_home: 'At home', virtual: 'Virtual' }

export default function Account() {
    const [orders, setOrders] = useState([])
    const [testDrives, setTestDrives] = useState([])
    const [testDriveError, setTestDriveError] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [fullName, setFullName] = useState('')
    const [role, setRole] = useState('')
    const [street, setStreet] = useState('')
    const [city, setCity] = useState('')
    const [province, setProvince] = useState('')
    const [postalCode, setPostalCode] = useState('')
    const [addressError, setAddressError] = useState('')
    const [addressMessage, setAddressMessage] = useState('')

    useEffect(() => {
        Promise.all([api('GET', '/api/users/me'), api('GET', '/api/orders'), api('GET', '/api/test-drives')])
        .then(([userJson, ordersJson, testDrivesJson]) => {
            setFullName(userJson.data.firstName + ' ' + userJson.data.lastName)
            setRole(userJson.data.role)
            const shipping = userJson.data.defaultShipping
            if (shipping) {
                setStreet(shipping.street || '')
                setCity(shipping.city || '')
                setProvince(PROVINCES.some((p) => p.code === shipping.province) ? shipping.province : '')
                setPostalCode(shipping.postalCode || '')
            }
            setOrders(ordersJson.data)
            setTestDrives(testDrivesJson.data)
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false))
    }, [])

    async function handleSaveAddress(e) {
        e.preventDefault()
        setAddressError('')
        setAddressMessage('Saving...')
        try {
            await api('PATCH', '/api/users/me', { defaultShipping: { street, city, province, country: 'Canada', postalCode } })
            setAddressMessage('Address saved')
        } catch (err) {
            setAddressMessage('')
            setAddressError(err.message)
        }
    }

    async function handleCancelTestDrive(id) {
        setTestDriveError('')
        try {
            await api('PATCH', '/api/test-drives/' + id, { status: 'CANCELLED' })
            const json = await api('GET', '/api/test-drives') // reload so the list shows the new status
            setTestDrives(json.data)
        } catch (err) {
            setTestDriveError(err.message)
        }
    }

    if (loading) {
        return <section className="page-wrap"><div className="state-card"><span className="loading-dot" /><p>Loading your account...</p></div></section>
    }
    if (error) {
        return <section className="page-wrap"><div className="state-card error-state" role="alert"><p className="eyebrow eyebrow-dark">We hit a bump</p><h2>We couldn’t load your account.</h2><p>{error}</p></div></section>
    }

    return (
        <section className="page-wrap account-data-page">
            <div className="page-heading">
                <h1>Your account<span className="lime-period">.</span></h1>
            </div>
            <div className="account-profile">
                <p className="eyebrow eyebrow-dark">Profile</p>
                <p><span>Name</span><strong>{fullName}</strong></p>
                <p><span>Role</span><strong>{role}</strong></p>
            </div>

            <div className="account-data-card">
                <h2>Default shipping address</h2>
                <form className="account-form account-address-form" onSubmit={handleSaveAddress}>
                    <p>
                        <label htmlFor="account-street">Street</label>
                        <input id="account-street" autoComplete="street-address" value={street} onChange={(e) => setStreet(e.target.value)} />
                    </p>
                    <p>
                        <label htmlFor="account-city">City</label>
                        <input id="account-city" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} />
                    </p>
                    <p>
                        <label htmlFor="account-province">Province</label>
                        <select id="account-province" autoComplete="address-level1" value={province} onChange={(e) => setProvince(e.target.value)}>
                            <option value="">Choose a province</option>
                            {PROVINCES.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
                        </select>
                    </p>
                    <p>
                        <label htmlFor="account-country">Country</label>
                        <input id="account-country" value="Canada" readOnly />
                    </p>
                    <p>
                        <label htmlFor="account-postal">Postal code</label>
                        <input id="account-postal" autoComplete="postal-code" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                    </p>
                    <button type="submit">Save address</button>
                    {addressError && <p className="form-message is-error" role="alert">{addressError}</p>}
                    {addressMessage && <p className="form-message is-success" role="status">{addressMessage}</p>}
                </form>
            </div>

            <div className="account-data-card">
                <h2>Order history</h2>
                {orders.length === 0 && <p className="account-empty-state">You have no orders yet.</p>}
                {orders.length > 0 && (
                    <div className="account-table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>Vehicles</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <tr key={order.id}>
                                        <td>{order.id}</td>
                                        <td>{new Date(order.createdAt).toLocaleDateString('en-CA')}</td>
                                        <td><span className="account-status">{order.status}</span></td>
                                        <td>
                                            {order.items.map((item) => (
                                                <div key={item.vehicleId}>
                                                    {item.quantity} × {item.vehicle.year} {item.vehicle.make} {item.vehicle.model} {item.vehicle.trim}
                                                </div>
                                            ))}
                                        </td>
                                        <td>{formatPrice(order.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            <div className="account-data-card">
                <h2>Test drives</h2>
                {testDrives.length === 0 && <p className="account-empty-state">You have no test drives booked.</p>}
                {testDrives.length > 0 && (
                    <div className="account-table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Vehicle</th>
                                    <th>Date and time</th>
                                    <th>Type</th>
                                    <th>Address</th>
                                    <th>Status</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {testDrives.map((testDrive) => (
                                    <tr key={testDrive.id}>
                                        <td><Link to={'/vehicles/' + testDrive.vehicleId}>{testDrive.vehicleName}</Link></td>
                                        <td>{formatDateTime(testDrive.scheduledAt)}</td>
                                        <td>{TEST_DRIVE_TYPES[testDrive.type]}</td>
                                        <td>{testDrive.address}</td>
                                        <td><span className="account-status">{testDrive.status}</span></td>
                                        <td>
                                            {testDrive.status === 'SCHEDULED' && (
                                                <button className="table-action" onClick={() => handleCancelTestDrive(testDrive.id)}>Cancel</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {testDriveError && <p className="form-message is-error" role="alert">{testDriveError}</p>}
            </div>
        </section>
    )
}
