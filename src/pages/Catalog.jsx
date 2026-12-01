import { useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'
import { Link } from 'react-router-dom'
import { getVehicleImage } from '../vehicleImage.js'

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

export default function Catalog() {
    const [vehicles, setVehicles] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')
    const [activeType, setActiveType] = useState('All vehicles')

    useEffect(() => {
        api('GET', '/api/vehicles')
            .then((res) => setVehicles(res.data))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [])

    const vehicleTypes = useMemo(() => (
        ['All vehicles', ...new Set(vehicles.map((vehicle) => vehicle.bodyType).filter(Boolean))]
    ), [vehicles])

    const filteredVehicles = useMemo(() => {
        const query = search.trim().toLowerCase()
        return vehicles.filter((vehicle) => {
            const name = `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim}`.toLowerCase()
            const matchesSearch = !query || name.includes(query)
            const matchesType = activeType === 'All vehicles' || vehicle.bodyType === activeType
            return matchesSearch && matchesType
        })
    }, [activeType, search, vehicles])

    return (
        <>
            <section className="hero-section">
                <div className="hero-visual" aria-hidden="true" />
                <div className="hero-content">
                    <p className="eyebrow"><span className="eyebrow-dot" /> The electric road, reimagined</p>
                    <h1>Drive<br />what’s next<span className="lime-period">.</span></h1>
                    <p className="hero-copy">Discover exceptional electric vehicles, compare what matters, and find the one that moves you.</p>
                    <a className="button button-lime" href="#inventory">
                        Explore inventory <span aria-hidden="true">↗</span>
                    </a>
                    <div className="hero-proof">
                        <span className="proof-star" aria-hidden="true">✳</span>
                        <span>Thoughtfully selected.<br /><strong>Ready for what’s ahead.</strong></span>
                    </div>
                </div>
                <div className="hero-image-credit">THE FUTURE LOOKS GOOD ON YOU</div>
            </section>

            <section className="intro-strip" aria-label="WattWay benefits">
                <p>GOOD FOR YOUR DRIVE.</p>
                <span className="strip-divider" />
                <p>BETTER FOR WHAT’S NEXT.</p>
                <span className="strip-spark" aria-hidden="true">✳</span>
            </section>

            <section className="inventory-section" id="inventory">
                <div className="section-heading">
                    <div>
                        <p className="eyebrow eyebrow-dark">Find your kind of electric</p>
                        <h2>Meet your next <span>move.</span></h2>
                    </div>
                    <p className="section-description">A considered collection of electric vehicles, picked for the way you want to go.</p>
                </div>

                <div className="inventory-toolbar">
                    <div className="filter-list" aria-label="Filter by vehicle type">
                        {vehicleTypes.map((type) => (
                            <button
                                className={`filter-chip${activeType === type ? ' is-active' : ''}`}
                                key={type}
                                type="button"
                                onClick={() => setActiveType(type)}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                    <label className="search-field">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search vehicles"
                            aria-label="Search vehicles"
                        />
                    </label>
                </div>

                {loading && <div className="state-card"><span className="loading-dot" /><p>Finding your next ride...</p></div>}
                {!loading && error && (
                    <div className="state-card error-state" role="alert">
                        <p className="eyebrow eyebrow-dark">We hit a bump</p>
                        <h3>Vehicles aren’t available right now.</h3>
                        <p>{error}</p>
                    </div>
                )}
                {!loading && !error && filteredVehicles.length === 0 && (
                    <div className="state-card">
                        <h3>{vehicles.length ? 'No vehicles match that search.' : 'The garage is getting ready.'}</h3>
                        <p>{vehicles.length ? 'Try another name or choose a different vehicle type.' : 'Check back soon for our latest electric vehicles.'}</p>
                    </div>
                )}

                {!loading && !error && filteredVehicles.length > 0 && (
                    <div className="vehicle-grid">
                        {filteredVehicles.map((vehicle, index) => (
                            <article className={`vehicle-card${isAvailable(vehicle) ? '' : ' is-unavailable'}`} key={vehicle.id}>
                                <Link className={`vehicle-card-image vehicle-image-${index % 3}`} to={`/vehicles/${vehicle.id}`} aria-label={`View ${vehicle.year} ${vehicle.make} ${vehicle.model}`}>
                                    <img src={getVehicleImage(vehicle)} alt="" loading="lazy" />
                                    <span className="vehicle-tag">{vehicle.condition || 'Electric'}</span>
                                    {!isAvailable(vehicle) && <span className="availability-tag">Out of stock</span>}
                                    <span className="image-arrow" aria-hidden="true">↗</span>
                                </Link>
                                <div className="vehicle-card-content">
                                    <div className="vehicle-card-title">
                                        <div>
                                            <p className="vehicle-meta">{vehicle.year} · {vehicle.bodyType || 'Electric vehicle'}</p>
                                            <h3><Link to={`/vehicles/${vehicle.id}`}>{vehicle.make} {vehicle.model}</Link></h3>
                                            {vehicle.trim && <p className="vehicle-trim">{vehicle.trim}</p>}
                                        </div>
                                        <p className="vehicle-price">{formatPrice(vehicle.price)}</p>
                                    </div>
                                    <div className="vehicle-specs">
                                        <span>{formatNumber(vehicle.rangeKm)} <small>km range</small></span>
                                        <span>{formatNumber(vehicle.mileageKm)} <small>km driven</small></span>
                                        <span>{vehicle.color || 'Explore'}</span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
                {!loading && !error && vehicles.length > 0 && (
                    <p className="inventory-count">Showing {filteredVehicles.length} of {vehicles.length} vehicles</p>
                )}
            </section>

            <section className="closing-banner">
                <span className="closing-spark" aria-hidden="true">✳</span>
                <div>
                    <p className="eyebrow">Your next chapter is electric</p>
                    <h2>Ready when <em>you are.</em></h2>
                </div>
                <a className="button button-outline-light" href="#inventory">Find your vehicle <span aria-hidden="true">↗</span></a>
            </section>
        </>
    )
}
