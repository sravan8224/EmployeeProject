import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <h1 className="h5 mb-2">Page not found</h1>
        <p className="text-muted mb-3">The page you’re looking for doesn’t exist.</p>
        <Link className="btn btn-outline-primary btn-sm" to="/dashboard">
          Go to dashboard
        </Link>
      </div>
    </div>
  )
}


