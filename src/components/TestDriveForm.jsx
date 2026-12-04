import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../Auth.jsx'
import { formatDateTime } from '../format.js'

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17] // test drives start on the hour, from 9 AM to 5 PM

// turns the chosen date and hour (in the customer's time zone) into the format the API expects
function toScheduledAt(date, hour) {
    const local = new Date(date + 'T' + String(hour).padStart(2, '0') + ':00')
    return local.toISOString().slice(0, 19) + 'Z'
}

// returns the hours that can still be booked on a date: not already booked, and for today, not already passed
function availableHours(date, bookedTimes) {
    const now = new Date()
    const isToday = date === now.toLocaleDateString('en-CA')
    return HOURS.filter((h) => {
        if (isToday && h <= now.getHours()) {
            return false
        }
        return !date || !bookedTimes.has(new Date(toScheduledAt(date, h)).getTime())
    })
}

export default function TestDriveForm({ vehicleId }) {
    const { user } = useAuth()
    const [type, setType] = useState('virtual')
    const [date, setDate] = useState('')
    const [hour, setHour] = useState('10')
    const [address, setAddress] = useState('')
    const [error, setError] = useState('')
    const [booked, setBooked] = useState(null) // the booked test drive
    const [bookedTimes, setBookedTimes] = useState(new Set()) // slots other bookings have taken, as timestamps

    function loadBookedSlots() {
        api('GET', '/api/vehicles/' + vehicleId + '/booked-slots')
            .then((json) => setBookedTimes(new Set(json.data.map((slot) => new Date(slot).getTime()))))
            .catch(() => setBookedTimes(new Set())) // the server still rejects a taken slot
    }

    useEffect(loadBookedSlots, [vehicleId])

    const hours = availableHours(date, bookedTimes)
    // if the chosen hour isn't available on this date, use the first one left
    const selectedHour = hours.includes(Number(hour)) ? hour : String(hours[0] ?? '')

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        setBooked(null)
        if (!date) {
            setError('Choose a date')
            return
        }
        if (!selectedHour) {
            setError('Choose a time')
            return
        }

        const body = { vehicleId, type, scheduledAt: toScheduledAt(date, selectedHour) }
        if (type === 'at_home') {
            body.address = address // only at-home test drives have an address
        }
        try {
            const json = await api('POST', '/api/test-drives', body)
            setBooked(json.data)
        } catch (err) {
            setError(err.message)
        }
        loadBookedSlots()
    }

    if (!user) {
        return (
            <section>
                <h3>Book a test drive</h3>
                <p><Link to="/login">Log in</Link> to book a test drive.</p>
            </section>
        )
    }

    let addressInput = null
    if (type === 'at_home') {
        addressInput = (
            <p>
                <label>Address </label>
                <input value={address} onChange={(e) => setAddress(e.target.value)} />
            </p>
        )
    }

    let timeInput = (
        <select value={selectedHour} onChange={(e) => setHour(e.target.value)}>
            {hours.map((h) => (
                <option key={h} value={h}>{h}:00</option>
            ))}
        </select>
    )
    if (hours.length === 0) {
        timeInput = <span>No times left on this date, choose another date</span>
    }

    let result = null
    if (booked) {
        result = <p>Test drive booked for {formatDateTime(booked.scheduledAt)} (<Link to="/account">view your test drives</Link>)</p>
    }

    return (
        <section>
            <h3>Book a test drive</h3>
            <form onSubmit={handleSubmit}>
                <p>
                    <label>Type </label>
                    <select value={type} onChange={(e) => setType(e.target.value)}>
                        <option value="virtual">Virtual</option>
                        <option value="at_home">At home</option>
                    </select>
                </p>
                <p>
                    <label>Date </label>
                    <input type="date" min={new Date().toLocaleDateString('en-CA')} value={date} onChange={(e) => setDate(e.target.value)} />
                </p>
                <p>
                    <label>Time </label>
                    {timeInput}
                </p>
                {addressInput}
                <button type="submit">Book test drive</button>
            </form>
            <p>{error}</p>
            {result}
        </section>
    )
}
