import { useEffect, useMemo, useState } from 'react'
import { getMyRhSelections, listHolidays, listRestrictedHolidays } from '../../api/mockApi'
import MonthCalendar from '../../components/MonthCalendar'
import { useAuth } from '../../context/AuthContext'
import { monthKeyFromDate, parseISODate, todayISO } from '../../utils/date'

export default function CalendarPage() {
  const { user } = useAuth()
  const [monthKey, setMonthKey] = useState(monthKeyFromDate(parseISODate(todayISO())))
  const [holidays, setHolidays] = useState([])
  const [rh, setRh] = useState([])
  const [myRhIds, setMyRhIds] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      setIsLoading(true)
      const [h, r, sel] = await Promise.all([
        listHolidays(),
        listRestrictedHolidays(),
        getMyRhSelections(user.id),
      ])
      setHolidays(h)
      setRh(r)
      setMyRhIds(sel)
      setIsLoading(false)
    })()
  }, [user.id])

  const markersByDate = useMemo(() => {
    const map = {}
    for (const h of holidays) {
      map[h.date] = map[h.date] || []
      map[h.date].push({ id: h.id, kind: 'holiday', label: h.name })
    }
    const rhById = new Map(rh.map((x) => [x.id, x]))
    for (const id of myRhIds) {
      const item = rhById.get(id)
      if (!item) continue
      map[item.date] = map[item.date] || []
      map[item.date].push({ id: item.id, kind: 'rh', label: `RH: ${item.name}` })
    }
    return map
  }, [holidays, rh, myRhIds])

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-4">
            <label className="form-label mb-1">Month</label>
            <input className="form-control" type="month" value={monthKey} onChange={(e) => setMonthKey(e.target.value)} />
          </div>
          <div className="col-12 col-md-8">
            <div className="text-muted small">
              Holidays are shown in <span className="badge text-bg-primary">blue</span>. Your selected RH appear in{' '}
              <span className="badge text-bg-info">cyan</span>.
            </div>
          </div>
        </div>

        <hr />

        {isLoading ? (
          <div className="d-flex align-items-center gap-2 text-muted">
            <div className="spinner-border spinner-border-sm" role="status" aria-label="Loading" />
            Loading…
          </div>
        ) : (
          <MonthCalendar monthKey={monthKey} markersByDate={markersByDate} />
        )}
      </div>
    </div>
  )
}


