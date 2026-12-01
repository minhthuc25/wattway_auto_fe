import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { Link } from 'react-router-dom'
import { formatPrice, formatBodyType } from '../format.js'
import BoltIcon from '../components/BoltIcon.jsx'

const NO_FILTERS = { search: '', make: '', bodyType: '', condition: '', year: '', hasAccidents: '', available: '', sort: '' }
const BODY_TYPES = [['', 'All vehicles'], ['sedan', 'Sedan'], ['suv', 'SUV'], ['hatchback', 'Hatchback'], ['truck', 'Truck']] // [value, label]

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

// the id of the in-stock vehicle that goes furthest on a charge
function bestRangeId(vehicles) {
    let best = null
    for (const vehicle of vehicles) {
        if (vehicle.available && (!best || vehicle.rangeKm > best.rangeKm)) {
            best = vehicle
        }
    }
    if (!best) {
        return null
    }
    return best.id
}

export default function Catalog() {
    const [vehicles, setVehicles] = useState([])
    const [makes, setMakes] = useState([])
    const [inStock, setInStock] = useState(null)
    const [bestRange, setBestRange] = useState(null)
    const [filters, setFilters] = useState(NO_FILTERS)
    const [loading, setLoading] = useState(true) // only for the first load; later the old results stay until new ones arrive
    const [error, setError] = useState('')

    useEffect(() => {
        const params = new URLSearchParams()
        for (const [name, value] of Object.entries(filters)) {
            if (name !== 'sort' && value !== '') {
                params.set(name, value)
            }
        }
        if (filters.sort) {
            const [sort, order] = filters.sort.split('-') // e.g. "price-desc"
            params.set('sort', sort)
            params.set('order', order)
        }

        let outdated = false // set when the filters change again before this response arrives
        api('GET', '/api/vehicles?' + params)
        .then((res) => {
            if (outdated) {
                return
            }
            setVehicles(res.data)
            // the make list, stock count and best range come from the first, unfiltered load so they don't change while filtering
            setMakes((current) => (current.length > 0 ? current : [...new Set(res.data.map((v) => v.make))].sort()))
            setInStock((current) => current ?? res.data.filter((v) => v.available).length)
            setBestRange((current) => current ?? bestRangeId(res.data))
        })
        .catch((err) => {
            if (!outdated) {
                setError(err.message)
            }
        })
        .finally(() => {
            if (!outdated) {
                setLoading(false)
            }
        })
        return () => {
            outdated = true
        }
    }, [filters])

    function changeFilters(newFilters) {
        setFilters(newFilters)
        setError('')
    }

    function handleChange(e) {
        changeFilters({ ...filters, [e.target.name]: e.target.value })
    }

    return (
        <>
            <section className="hero-section">
                <div className="hero-visual" aria-hidden="true" />
                <div className="hero-content">
                    <p className="eyebrow"><span className="eyebrow-bolt" aria-hidden="true"><BoltIcon /></span> The electric road, reimagined</p>
                    <h1>Drive what’s next<span className="lime-period">.</span></h1>
                    <p className="hero-copy">Discover new and used electric vehicles, see what each one could save you, and find the one that moves you.</p>
                    <a className="button button-lime" href="#inventory">
                        Explore inventory <span aria-hidden="true">↗</span>
                    </a>
                </div>
            </section>

            <section className="intro-strip" aria-label="What WattWay offers">
                {inStock !== null && (
                    <>
                        <p>{inStock} vehicles in stock</p>
                        <span className="strip-divider" />
                    </>
                )}
                <p>New and used</p>
                <span className="strip-divider" />
                <p>Home or virtual test drives</p>
                <span className="strip-divider" />
                <p>Loan and savings calculators</p>
                <span className="strip-divider" />
                <p>Ask our AI assistant</p>
            </section>

            <section className="inventory-section" id="inventory">
                <div className="section-heading">
                    <div>
                        <h2>Our <span>vehicles.</span></h2>
                    </div>
                    <p className="section-description">A considered collection of electric vehicles, picked for the way you want to go.</p>
                </div>

                <div className="inventory-toolbar">
                    <div className="filter-list" aria-label="Filter by vehicle type">
                        {BODY_TYPES.map(([value, label]) => (
                            <button
                                className={`filter-chip${filters.bodyType === value ? ' is-active' : ''}`}
                                key={label}
                                type="button"
                                onClick={() => changeFilters({ ...filters, bodyType: value })}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <label className="search-field">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
                        <input
                            type="search"
                            name="search"
                            value={filters.search}
                            onChange={handleChange}
                            placeholder="Search vehicles"
                            aria-label="Search vehicles"
                        />
                    </label>
                </div>

                <div className="filter-selects">
                    <label>
                        Make
                        <select name="make" value={filters.make} onChange={handleChange}>
                            <option value="">Any</option>
                            {makes.map((make) => (
                                <option key={make} value={make}>{make}</option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Model year
                        <input type="number" name="year" placeholder="Any" value={filters.year} onChange={handleChange} />
                    </label>
                    <label>
                        Condition
                        <select name="condition" value={filters.condition} onChange={handleChange}>
                            <option value="">Any</option>
                            <option value="new">New</option>
                            <option value="used">Used</option>
                        </select>
                    </label>
                    <label>
                        Vehicle history
                        <select name="hasAccidents" value={filters.hasAccidents} onChange={handleChange}>
                            <option value="">Any</option>
                            <option value="false">No reported accidents</option>
                            <option value="true">Reported accidents</option>
                        </select>
                    </label>
                    <label>
                        Availability
                        <select name="available" value={filters.available} onChange={handleChange}>
                            <option value="">Any</option>
                            <option value="true">In stock</option>
                            <option value="false">Sold out</option>
                        </select>
                    </label>
                    <label>
                        Sort by
                        <select name="sort" value={filters.sort} onChange={handleChange}>
                            <option value="">Default</option>
                            <option value="price-asc">Price: low to high</option>
                            <option value="price-desc">Price: high to low</option>
                            <option value="mileageKm-asc">Mileage: low to high</option>
                            <option value="mileageKm-desc">Mileage: high to low</option>
                        </select>
                    </label>
                    <button className="filter-chip" type="button" onClick={() => changeFilters(NO_FILTERS)}>Clear filters</button>
                </div>

                {loading && <div className="state-card"><span className="loading-dot" /><p>Finding your next ride...</p></div>}
                {!loading && error && (
                    <div className="state-card error-state" role="alert">
                        <p className="eyebrow eyebrow-dark">We hit a bump</p>
                        <h3>Vehicles aren’t available right now.</h3>
                        <p>{error}</p>
                    </div>
                )}
                {!loading && !error && vehicles.length === 0 && (
                    <div className="state-card">
                        <h3>No vehicles match these filters.</h3>
                        <p>Try a different search, or clear the filters.</p>
                    </div>
                )}

                {!loading && !error && vehicles.length > 0 && (
                    <div className="vehicle-grid">
                        {vehicles.map((vehicle, index) => (
                            <article className={`vehicle-card${isAvailable(vehicle) ? '' : ' is-unavailable'}`} key={vehicle.id}>
                                <Link className={`vehicle-card-image vehicle-image-${index % 3}`} to={`/vehicles/${vehicle.id}`} aria-label={`View ${vehicle.year} ${vehicle.make} ${vehicle.model}`}>
                                    {vehicle.imageUrl && <img src={vehicle.imageUrl} alt="" loading="lazy" />}
                                    <span className="vehicle-tag">{vehicle.condition}</span>
                                    {vehicle.id === bestRange && <span className="best-range-tag">Best range</span>}
                                    {!isAvailable(vehicle) && <span className="availability-tag">Out of stock</span>}
                                    <span className="image-arrow" aria-hidden="true">↗</span>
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
                                    <div className="vehicle-specs">
                                        <span>{formatNumber(vehicle.rangeKm)} <small>km range</small></span>
                                        <span>{formatNumber(vehicle.mileageKm)} <small>km driven</small></span>
                                        {vehicle.color && <span>{vehicle.color}</span>}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
                {!loading && !error && vehicles.length > 0 && (
                    <p className="inventory-count">Showing {vehicles.length} vehicles</p>
                )}
            </section>

            <section className="closing-banner">
                <span className="closing-spark" aria-hidden="true"><BoltIcon /></span>
                <div>
                    <p className="eyebrow">Your next chapter is electric</p>
                    <h2>Ready when <em>you are.</em></h2>
                </div>
                <a className="button button-outline-light" href="#inventory">Find your vehicle <span aria-hidden="true">↗</span></a>
            </section>
        </>
    )
}
