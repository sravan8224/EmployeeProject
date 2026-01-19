import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../data/mockUsers'

function roleLabel(role) {
  switch (role) {
    case ROLES.ADMIN:
      return 'Admin/Owner'
    case ROLES.TEAM_LEAD:
      return 'Team Lead'
    case ROLES.EMPLOYEE:
      return 'Employee'
    default:
      return 'User'
  }
}

export default function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const links = [
    { to: '/dashboard', label: 'Dashboard', roles: [ROLES.ADMIN, ROLES.TEAM_LEAD, ROLES.EMPLOYEE], end: true },
    { to: '/attendance', label: 'Attendance', roles: [ROLES.ADMIN, ROLES.TEAM_LEAD, ROLES.EMPLOYEE] },
    { to: '/leave', label: 'Leave', roles: [ROLES.ADMIN, ROLES.TEAM_LEAD, ROLES.EMPLOYEE] },
    { to: '/holiday-calendar', label: 'Holiday & Calendar', roles: [ROLES.ADMIN, ROLES.TEAM_LEAD, ROLES.EMPLOYEE] },
    { to: '/salary', label: 'Salary', roles: [ROLES.ADMIN, ROLES.TEAM_LEAD, ROLES.EMPLOYEE] },
  ]

  const visibleLinks = links.filter((l) => l.roles.includes(user?.role))

  return (
    <div className="app-shell">
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand fw-semibold" to="/dashboard">
            EMS
          </Link>
          <div className="d-flex align-items-center gap-3">
            <div className="text-white-50 small d-none d-sm-block">
              {user?.name} · {roleLabel(user?.role)}
            </div>
            <button
              className="btn btn-outline-light btn-sm"
              onClick={() => {
                logout()
                navigate('/login', { replace: true })
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container py-4">
        <div className="row g-4">
          <aside className="col-12 col-lg-3">
            <div className="card shadow-sm">
              <div className="card-body">
                <div className="fw-semibold mb-2">Menu</div>
                <div className="nav nav-pills flex-column gap-1">
                  {visibleLinks.map((l) => (
                    <NavLink
                      key={l.to}
                      to={l.to}
                      end={Boolean(l.end)}
                      className={({ isActive }) =>
                        `nav-link ${isActive ? 'active' : 'link-dark'}`
                      }
                    >
                      {l.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <main className="col-12 col-lg-9">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}


