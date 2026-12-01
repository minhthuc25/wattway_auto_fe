import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { formatPrice, formatBodyType } from '../format.js'

const NOTES_LENGTH = 200 // same limit as the API

export default function Match() {
    const [commuteKm, setCommuteKm] = useState('')
    const [homeCharging, setHomeCharging] = useState('yes')
    const [drivingStyle, setDrivingStyle] = useState('mixed')
    const [budget, setBudget] = useState('')
    const [bodyType, setBodyType] = useState('')
    const [passengers, setPassengers] = useState('')
    const [priority, setPriority] = useState('')
    const [notes, setNotes] = useState('')
    const [matches, setMatches] = useState(null)
    const [error, setError] = useState('')
    const [searching, setSearching] = useState(false)

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        setMatches(null)

        // the optional answers are only sent when filled in
        const body = { commuteKm: Number(commuteKm), homeCharging, drivingStyle }
        if (budget) {
            body.budget = Number(budget)
        }
        if (bodyType) {
            body.bodyType = bodyType
        }
        if (passengers) {
            body.passengers = passengers
        }
        if (priority) {
            body.priority = priority
        }
        if (notes.trim()) {
            body.notes = notes.trim()
        }

        setSearching(true)
        try {
            const json = await api('POST', '/api/match', body)
            setMatches(json.data)
        } catch (err) {
            setError(err.message)
        } finally {
            setSearching(false)
        }
    }

    let results = null
    if (searching) {
        results = <div className="state-card"><span className="loading-dot" /><p>Finding your match...</p></div>
    } else if (matches && matches.length === 0) {
        results = (
            <div className="state-card">
                <h2>We couldn’t find a vehicle that matches.</h2>
                <p>None of our vehicles in stock can cover your daily driving on one charge within your budget and body type. Try changing your answers.</p>
            </div>
        )
    } else if (matches) {
        results = (
            <div className="vehicle-grid">
                {matches.map(({ vehicle, reason }, index) => (
                    <article className="vehicle-card" key={vehicle.id}>
                        <Link className={`vehicle-card-image vehicle-image-${index % 3}`} to={`/vehicles/${vehicle.id}`} aria-label={`View ${vehicle.year} ${vehicle.make} ${vehicle.model}`}>
                            {vehicle.imageUrl && <img src={vehicle.imageUrl} alt="" />}
                            <span className="vehicle-tag">Match {index + 1}</span>
                        </Link>
                        <div className="vehicle-card-content">
                            <div className="vehicle-card-title">
                                <div>
                                    <p className="vehicle-meta">{vehicle.year} · {formatBodyType(vehicle.bodyType)}</p>
                                    <h3><Link to={`/vehicles/${vehicle.id}`}>{vehicle.make} {vehicle.model}</Link></h3>
                                    {vehicle.trim && <p className="vehicle-trim">{vehicle.trim}</p>}
                                </div>
                                <p className="vehicle-price">{formatPrice(vehicle.price)}</p>
                            </div>
                            <p className="match-reason">{reason}</p>
                        </div>
                    </article>
                ))}
            </div>
        )
    }

    return (
        <section className="page-wrap match-page">
            <div className="page-heading">
                <h1>Find my match<span className="lime-period">.</span></h1>
                <p className="match-intro">Tell us how you drive, and our AI will pick the electric vehicles that suit you best.</p>
            </div>
            <div className="account-data-card match-form">
                <form onSubmit={handleSubmit}>
                    <p>
                        <label htmlFor="match-commute">Daily driving (km)</label>
                        <input id="match-commute" type="number" min="1" max="1000" placeholder="e.g. 60" value={commuteKm} onChange={(e) => setCommuteKm(e.target.value)} required />
                    </p>
                    <p>
                        <label htmlFor="match-charging">Can you charge at home?</label>
                        <select id="match-charging" value={homeCharging} onChange={(e) => setHomeCharging(e.target.value)}>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                        </select>
                    </p>
                    <p>
                        <label htmlFor="match-style">Where do you mostly drive?</label>
                        <select id="match-style" value={drivingStyle} onChange={(e) => setDrivingStyle(e.target.value)}>
                            <option value="city">City</option>
                            <option value="rural">Rural</option>
                            <option value="highway">Highway</option>
                            <option value="mixed">A mix of all three</option>
                        </select>
                    </p>
                    <p>
                        <label htmlFor="match-passengers">Passengers you usually carry</label>
                        <select id="match-passengers" value={passengers} onChange={(e) => setPassengers(e.target.value)}>
                            <option value="">No preference</option>
                            <option value="1-2">1–2</option>
                            <option value="3-4">3–4</option>
                            <option value="5+">5 or more</option>
                        </select>
                    </p>
                    <p>
                        <label htmlFor="match-priority">What matters most?</label>
                        <select id="match-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                            <option value="">No preference</option>
                            <option value="comfort">Comfort</option>
                            <option value="performance">Performance</option>
                            <option value="cost">Lowest cost</option>
                            <option value="emissions">Lowest emissions</option>
                        </select>
                    </p>
                    <p>
                        <label htmlFor="match-budget">Budget ($, optional)</label>
                        <input id="match-budget" type="number" min="1" placeholder="Any" value={budget} onChange={(e) => setBudget(e.target.value)} />
                    </p>
                    <p>
                        <label htmlFor="match-body">Body type</label>
                        <select id="match-body" value={bodyType} onChange={(e) => setBodyType(e.target.value)}>
                            <option value="">Any</option>
                            <option value="sedan">Sedan</option>
                            <option value="suv">SUV</option>
                            <option value="hatchback">Hatchback</option>
                            <option value="truck">Truck</option>
                        </select>
                    </p>
                    <p className="match-notes">
                        <label htmlFor="match-notes">Anything else we should know? (optional)</label>
                        <textarea id="match-notes" maxLength={NOTES_LENGTH} placeholder="e.g. Two big dogs, ski trips most weekends" value={notes} onChange={(e) => setNotes(e.target.value)} />
                    </p>
                    <button type="submit" disabled={searching}>Find my match</button>
                </form>
                {error && <p className="form-message is-error" role="alert">{error}</p>}
            </div>
            {results}
        </section>
    )
}
