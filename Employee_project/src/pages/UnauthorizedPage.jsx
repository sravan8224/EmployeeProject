import { Link } from 'react-router-dom'

export default function UnauthorizedPage() {
  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <h1 className="h5 mb-2">Unauthorized</h1>
        <p className="text-muted mb-3">
          You don’t have permission to view that page.
        </p>
        <Link className="btn btn-outline-primary btn-sm" to="/dashboard">
          Go to dashboard
        </Link>
      </div>
    </div>
  )
}


