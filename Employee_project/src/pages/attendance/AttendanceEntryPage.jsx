import { useEffect, useMemo, useState } from 'react'
import { clockIn, clockOut, getMyTodayAttendance } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'
import { formatTimeHHMM, todayISO } from '../../utils/date'

function fmt(isoString) {
  if (!isoString) return '—'
  const d = new Date(isoString)
  return formatTimeHHMM(d)
}

export default function AttendanceEntryPage() {
  const { user } = useAuth()
  const [record, setRecord] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isWorking, setIsWorking] = useState(false)
  const [error, setError] = useState('')

  const canClockIn = useMemo(() => !record?.inTime, [record])
  const canClockOut = useMemo(() => Boolean(record?.inTime && !record?.outTime), [record])

  async function refresh() {
    setIsLoading(true)
    setError('')
    try {
      const r = await getMyTodayAttendance(user.id)
      setRecord(r)
    } catch (e) {
      setError(e?.message || 'Failed to load')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function onClockIn() {
    setIsWorking(true)
    setError('')
    try {
      const r = await clockIn(user.id)
      setRecord(r)
    } catch (e) {
      setError(e?.message || 'Clock-in failed')
    } finally {
      setIsWorking(false)
    }
  }

  async function onClockOut() {
    setIsWorking(true)
    setError('')
    try {
      const r = await clockOut(user.id)
      setRecord(r)
    } catch (e) {
      setError(e?.message || 'Clock-out failed')
    } finally {
      setIsWorking(false)
    }
  }

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex align-items-start justify-content-between gap-3">
          <div>
            <div className="text-muted small">Today</div>
            <div className="h5 mb-0">{todayISO()}</div>
          </div>
          <button className="btn btn-outline-secondary btn-sm" onClick={refresh} disabled={isLoading}>
            Refresh
          </button>
        </div>

        <hr />

        {error ? (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className="d-flex align-items-center gap-2 text-muted">
            <div className="spinner-border spinner-border-sm" role="status" aria-label="Loading" />
            Loading…
          </div>
        ) : (
          <>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <div className="border rounded p-3 bg-light">
                  <div className="text-muted small">In time</div>
                  <div className="h4 mb-0">{fmt(record?.inTime)}</div>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="border rounded p-3 bg-light">
                  <div className="text-muted small">Out time</div>
                  <div className="h4 mb-0">{fmt(record?.outTime)}</div>
                </div>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2 mt-3">
              <button className="btn btn-primary" onClick={onClockIn} disabled={!canClockIn || isWorking}>
                {isWorking && canClockIn ? 'Clocking in…' : 'Clock in'}
              </button>
              <button className="btn btn-success" onClick={onClockOut} disabled={!canClockOut || isWorking}>
                {isWorking && canClockOut ? 'Clocking out…' : 'Clock out'}
              </button>
              <div className="text-muted small align-self-center">
                Tip: This is stored in localStorage (mock).
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}


