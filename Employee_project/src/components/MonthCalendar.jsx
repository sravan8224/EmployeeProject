import { daysInMonth, pad2, startOfMonth } from '../utils/date'

function dayLabel(i) {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i] || ''
}

export default function MonthCalendar({ monthKey, markersByDate }) {
  const [y, m] = String(monthKey).split('-').map((x) => Number(x))
  const monthDate = new Date(y, (m || 1) - 1, 1)
  const start = startOfMonth(monthDate)
  const firstDow = start.getDay()
  const dim = daysInMonth(monthDate)

  const cells = []
  for (let i = 0; i < firstDow; i++) cells.push(null)
  for (let d = 1; d <= dim; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)

  return (
    <div className="border rounded bg-white">
      <div className="row g-0 border-bottom">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="col text-center small fw-semibold py-2">
            {dayLabel(i)}
          </div>
        ))}
      </div>

      {Array.from({ length: cells.length / 7 }).map((_, rowIdx) => (
        <div className="row g-0 border-bottom" key={rowIdx}>
          {cells.slice(rowIdx * 7, rowIdx * 7 + 7).map((day, colIdx) => {
            const iso =
              day == null ? null : `${monthKey}-${pad2(day)}`
            const marks = iso ? markersByDate?.[iso] || [] : []
            return (
              <div
                key={colIdx}
                className="col border-end"
                style={{ minHeight: 84 }}
              >
                <div className="p-2">
                  <div className="small text-muted">{day ?? ''}</div>
                  <div className="d-flex flex-column gap-1 mt-1">
                    {marks.slice(0, 2).map((m2) => (
                      <div
                        key={m2.id}
                        className={`badge text-start text-wrap ${m2.kind === 'rh' ? 'text-bg-info' : 'text-bg-primary'}`}
                        style={{ width: '100%' }}
                        title={m2.label}
                      >
                        {m2.label}
                      </div>
                    ))}
                    {marks.length > 2 ? (
                      <div className="small text-muted">+{marks.length - 2} more</div>
                    ) : null}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}


