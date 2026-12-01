import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { formatPrice, formatDateTime } from '../format.js'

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
    const [country, setCountry] = useState('')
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
                setStreet(shipping.street)
                setCity(shipping.city)
                setProvince(shipping.province)
                setCountry(shipping.country)
                setPostalCode(shipping.postalCode)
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
            await api('PATCH', '/api/users/me', { defaultShipping: { street, city, province, country, postalCode } })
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
        return <p>Loading...</p>
    }
    if (error) {
        return <p>{error}</p>
    }

    return (
        <section>
            <h2>Your account</h2>
            <p>Name: {fullName}</p>
            <p>Role: {role}</p>

            <h3>Default shipping address</h3>
            <form onSubmit={handleSaveAddress}>
                <p>
                    <label>Street </label>
                    <input value={street} onChange={(e) => setStreet(e.target.value)} />
                </p>
                <p>
                    <label>City </label>
                    <input value={city} onChange={(e) => setCity(e.target.value)} />
                </p>
                <p>
                    <label>Province </label>
                    <input value={province} onChange={(e) => setProvince(e.target.value)} />
                </p>
                <p>
                    <label>Country </label>
                    <input value={country} onChange={(e) => setCountry(e.target.value)} />
                </p>
                <p>
                    <label>Postal code </label>
                    <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                </p>
                <button type="submit">Save address</button>
                <p>{addressError}</p>
                <p>{addressMessage}</p>
            </form>

            <h3>Order history</h3>
            {orders.length === 0 && <p>You have no orders yet</p>}
            {orders.length > 0 && (
                <table border="1" cellPadding="4">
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
                                <td>{order.status}</td>
                                <td>
                                    {order.items.map((item) => (
                                        <div key={item.vehicleId}>
                                            {item.quantity} x {item.vehicle.year} {item.vehicle.make} {item.vehicle.model} {item.vehicle.trim}
                                        </div>
                                    ))}
                                </td>
                                <td>{formatPrice(order.total)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            <h3>Test drives</h3>
            {testDrives.length === 0 && <p>You have no test drives booked</p>}
            {testDrives.length > 0 && (
                <table border="1" cellPadding="4">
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
                                <td>{testDrive.status}</td>
                                <td>
                                    {testDrive.status === 'SCHEDULED' && (
                                        <button onClick={() => handleCancelTestDrive(testDrive.id)}>Cancel</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            <p>{testDriveError}</p>
        </section>
    )
}
