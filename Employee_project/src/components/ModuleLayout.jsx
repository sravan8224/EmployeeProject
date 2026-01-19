import { NavLink, Outlet } from 'react-router-dom'

export default function ModuleLayout({ title, subtitle, tabs }) {
  return (
    <div className="d-grid gap-3">
      <div>
        <h1 className="h4 mb-1">{title}</h1>
        {subtitle ? <div className="text-muted">{subtitle}</div> : null}
      </div>

      {Array.isArray(tabs) && tabs.length > 0 ? (
        <ul className="nav nav-tabs">
          {tabs.map((t) => (
            <li className="nav-item" key={t.to}>
              <NavLink
                to={t.to}
                end={t.end}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {t.label}
              </NavLink>
            </li>
          ))}
        </ul>
      ) : null}

      <Outlet />
    </div>
  )
}


