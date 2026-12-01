import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

const REFRESH_SECONDS = 10 // how often the report updates itself

// share of visitors who bought the vehicle, e.g. 2 purchases from 50 visitors -> "4%"
function conversion(row) {
    if (row.visitors === 0) {
        return '-'
    }
    return Math.round(row.purchases / row.visitors * 100) + '%'
}

export default function UsageReport() {
    const [rows, setRows] = useState(null)
    const [error, setError] = useState('')
    const [updatedAt, setUpdatedAt] = useState(null)

    useEffect(() => {
        function fetchUsage() {
            api('GET', '/api/analytics/usage')
            .then((json) => {
                setRows(json.data)
                setError('')
                setUpdatedAt(new Date())
            })
            .catch((err) => setError(err.message))
        }

        fetchUsage()
        // fetch again every few seconds so new visits show up without reloading the page
        const timer = setInterval(fetchUsage, REFRESH_SECONDS * 1000)
        return () => clearInterval(timer) // stop when the admin leaves the page
    }, [])

    let results = <p>Loading...</p>
    if (error) {
        results = <p>{error}</p>
    } else if (rows && rows.length === 0) {
        results = <p>No visits recorded yet</p>
    } else if (rows) {
        results = (
            <table border="1" cellPadding="4">
                <thead>
                    <tr>
                        <th>Vehicle</th>
                        <th>Views</th>
                        <th>Added to cart</th>
                        <th>Purchases</th>
                        <th>Visitors</th>
                        <th>Conversion</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.vehicleId}>
                            <td><Link to={'/vehicles/' + row.vehicleId}>{row.year} {row.make} {row.model}</Link></td>
                            <td>{row.views}</td>
                            <td>{row.cartAdds}</td>
                            <td>{row.purchases}</td>
                            <td>{row.visitors}</td>
                            <td>{conversion(row)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        )
    }

    return (
        <section>
            <h3>Website usage report</h3>
            {updatedAt && <p>Updated at {updatedAt.toLocaleTimeString()} (refreshes every {REFRESH_SECONDS} seconds)</p>}
            {results}
			<p>Visitors = Views with unique IPs</p>
			<p>Conversion = Purchases / Visitors</p>
        </section>
    )
}
