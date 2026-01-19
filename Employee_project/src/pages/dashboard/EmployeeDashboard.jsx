import { useEffect, useMemo, useState } from 'react'
import { getLeaveSummary, getSalaryForMonth } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'
import { currencyINR } from '../salary/salaryUtils'
import { monthKeyFromDate, parseISODate, todayISO } from '../../utils/date'

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const [salary, setSalary] = useState(null)
  const [leaveSummary, setLeaveSummary] = useState(null)

  const today = useMemo(() => todayISO(), [])
  const monthKey = useMemo(() => monthKeyFromDate(parseISODate(today)), [today])
  const year = useMemo(() => Number(String(today).slice(0, 4)), [today])

  useEffect(() => {
    ;(async () => {
      const [s, l] = await Promise.all([
        getSalaryForMonth({ userId: user.id, monthKey }),
        getLeaveSummary({ userId: user.id, year }),
      ])
      setSalary(s)
      setLeaveSummary(l)
    })()
  }, [user.id, monthKey, year])

  const totalAvailableLeaves = (leaveSummary?.available?.casual || 0) + (leaveSummary?.available?.sick || 0)

  return (
    <div className="d-grid gap-3">
      <div>
        <h1 className="h4 mb-1">Employee Dashboard</h1>
        <div className="text-muted">Your quick overview</div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="text-muted small">Personal attendance (this month)</div>
              <div className="h4 mb-0">
                {salary ? `${salary.presentDays} / ${salary.workingDays} days` : '—'}
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="text-muted small">Leave balance (this year)</div>
              <div className="h4 mb-0">{leaveSummary ? `${totalAvailableLeaves} days` : '—'}</div>
              {leaveSummary ? (
                <div className="text-muted small mt-1">
                  Casual: {leaveSummary.available.casual} · Sick: {leaveSummary.available.sick}
                </div>
              ) : null}
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="text-muted small">Salary (net, this month)</div>
              <div className="h4 mb-0">{salary ? currencyINR(salary.netPay) : '—'}</div>
              {salary ? (
                <div className="text-muted small mt-1">Gross: {currencyINR(salary.earnings.gross)}</div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="fw-semibold mb-2">Reminders</div>
          <ul className="mb-0">
            <li>Clock in/out daily to keep attendance accurate</li>
            <li>Apply leaves early so your manager can approve</li>
            <li>Download payslip from Salary → Payslip</li>
          </ul>
        </div>
      </div>
    </div>
  )
}


