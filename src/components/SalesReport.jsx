import { useState, useEffect } from 'react'
import { api } from '../api.js'
import { formatPrice } from '../format.js'

const THIS_YEAR = new Date().getFullYear()

async function fetchSales(year) {
    const json = await api('GET', '/api/analytics/sales?year=' + encodeURIComponent(year))
    return { year: Number(year), rows: json.data } // keep the year shown with its results
}

function monthName(year, month) {
    return new Date(year, month - 1).toLocaleString('en-CA', { month: 'long' }) // month is 1-12
}

export default function SalesReport() {
    const [year, setYear] = useState(String(THIS_YEAR))
    const [report, setReport] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchSales(THIS_YEAR)
        .then((data) => setReport(data))
        .catch((err) => setError(err.message))
    }, [])

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        setReport(null)
        try {
            setReport(await fetchSales(year))
        } catch (err) {
            setError(err.message)
        }
    }

    let results = null
    if (!report && !error) {
        results = <p>Loading...</p>
    } else if (report && report.rows.length === 0) {
        results = <p>No vehicles sold in {report.year}</p>
    } else if (report) {
        const months = [...new Set(report.rows.map((row) => row.month))] // rows come sorted by month
        let yearQuantity = 0
        let yearRevenue = 0
        results = (
            <div className="report-table-wrap">
            <table className="report-table">
                <thead>
                    <tr>
                        <th>Month</th>
                        <th>Vehicle</th>
                        <th>Sold</th>
                        <th>Revenue</th>
                    </tr>
                </thead>
                <tbody>
                    {months.map((month) => {
                        const rows = report.rows.filter((row) => row.month === month)
                        const monthQuantity = rows.reduce((sum, row) => sum + row.quantity, 0)
                        const monthRevenue = rows.reduce((sum, row) => sum + row.revenue, 0)
                        yearQuantity += monthQuantity
                        yearRevenue += monthRevenue
                        return [
                            ...rows.map((row) => (
                                <tr key={month + '-' + row.vehicleId}>
                                    <td>{monthName(report.year, month)}</td>
                                    <td>{row.year} {row.make} {row.model}</td>
                                    <td>{row.quantity}</td>
                                    <td>{formatPrice(row.revenue)}</td>
                                </tr>
                            )),
                            <tr className="report-total" key={month + '-total'}>
                                <td colSpan="2"><strong>{monthName(report.year, month)} total</strong></td>
                                <td><strong>{monthQuantity}</strong></td>
                                <td><strong>{formatPrice(monthRevenue)}</strong></td>
                            </tr>,
                        ]
                    })}
                    <tr className="report-total report-year-total">
                        <td colSpan="2"><strong>{report.year} total</strong></td>
                        <td><strong>{yearQuantity}</strong></td>
                        <td><strong>{formatPrice(yearRevenue)}</strong></td>
                    </tr>
                </tbody>
            </table>
            </div>
        )
    }

    return (
        <section className="report-panel">
            <div className="report-heading">
                <div>
                    <p className="eyebrow eyebrow-dark">Revenue overview</p>
                    <h3>Sales report</h3>
                </div>
                <form className="report-filter" onSubmit={handleSubmit}>
                    <label htmlFor="sales-report-year">Year</label>
                    <input id="sales-report-year" type="number" min="2000" value={year} onChange={(e) => setYear(e.target.value)} />
                    <button className="button button-dark" type="submit">Show</button>
                </form>
            </div>
            {error && <p className="form-message is-error" role="alert">{error}</p>}
            {!report && !error && <p className="report-status"><span className="loading-dot" />Loading sales report...</p>}
            {report && report.rows.length === 0 && <p className="report-status">No vehicles sold in {report.year}</p>}
            {report && report.rows.length > 0 && results}
        </section>
    )
}
