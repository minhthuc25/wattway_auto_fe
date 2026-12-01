import { Link } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import SalesReport from '../components/SalesReport.jsx'
import UsageReport from '../components/UsageReport.jsx'

export default function Admin() {
    const { user, checkingLogin } = useAuth()

    if (checkingLogin) {
        return <section className="page-wrap"><div className="state-card"><span className="loading-dot" /><p>Checking admin access...</p></div></section>
    }
    if (!user) {
        return (
            <section className="page-wrap admin-page">
                <div className="state-card">
                    <p className="eyebrow eyebrow-dark">WattWay Auto</p>
                    <h1>Admin access only<span className="lime-period">.</span></h1>
                    <p>Log in with an administrator account to view store reports.</p>
                    <Link className="button button-dark" to="/login">Log in <span aria-hidden="true">↗</span></Link>
                </div>
            </section>
        )
    }
    if (user.role !== 'admin') { // the server also blocks non-admins from the admin APIs
        return (
            <section className="page-wrap admin-page">
                <div className="state-card">
                    <p className="eyebrow eyebrow-dark">WattWay Auto</p>
                    <h1>Admin access only<span className="lime-period">.</span></h1>
                    <p>Your account doesn’t have permission to view store reports.</p>
                    <Link className="text-link" to="/">Back to vehicles</Link>
                </div>
            </section>
        )
    }

    return (
        <section className="page-wrap admin-page">
            <div className="page-heading">
                <p className="eyebrow eyebrow-dark">Store overview</p>
                <h1>Dashboard<span className="lime-period">.</span></h1>
            </div>
            <SalesReport />
            <UsageReport />
        </section>
    )
}
