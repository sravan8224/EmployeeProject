import { useState } from 'react'
import { createLeaveRequest } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'
import { todayISO } from '../../utils/date'

export default function LeaveApplyPage() {
  const { user } = useAuth()
  const [fromDate, setFromDate] = useState(todayISO())
  const [toDate, setToDate] = useState(todayISO())
  const [type, setType] = useState('Casual')
  const [reason, setReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (toDate < fromDate) {
      setError('To date cannot be earlier than From date.')
      return
    }
    if (!reason.trim()) {
      setError('Please enter a reason.')
      return
    }

    setIsSubmitting(true)
    try {
      await createLeaveRequest({ userId: user.id, fromDate, toDate, type, reason: reason.trim() })
      setSuccess('Leave request submitted (mock).')
      setReason('')
    } catch (e2) {
      setError(e2?.message || 'Failed to submit')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        {error ? (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        ) : null}
        {success ? (
          <div className="alert alert-success py-2" role="alert">
            {success}
          </div>
        ) : null}

        <form onSubmit={onSubmit} className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label">From</label>
            <input className="form-control" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label">To</label>
            <input className="form-control" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label">Type</label>
            <select className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
              <option>Casual</option>
              <option>Sick</option>
              <option>Earned</option>
              <option>Work From Home</option>
            </select>
          </div>

          <div className="col-12">
            <label className="form-label">Reason</label>
            <textarea className="form-control" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>

          <div className="col-12 d-flex gap-2 align-items-center">
            <button className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting…' : 'Submit request'}
            </button>
            <div className="text-muted small">Stored in localStorage (mock).</div>
          </div>
        </form>
      </div>
    </div>
  )
}


