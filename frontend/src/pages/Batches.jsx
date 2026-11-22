import { useEffect, useState } from 'react'
import { CalendarClock, Layers, Plus, ShieldCheck } from 'lucide-react'
import { apiRequest } from '../utility/api'
import courseCatalog from '../utility/course'

const emptyForm = {
  course: '',
  batch: '',
  scheduledAt: '',
  qrExpiresAt: '',
}

function Batches() {
  const [batches, setBatches] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [now] = useState(() => new Date())

  useEffect(() => {
    let active = true
    apiRequest('/superadmin/batches')
      .then(({ batches: batchList }) => {
        if (active) setBatches(batchList)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSaving(true)

    try {
      const { batch } = await apiRequest('/superadmin/batches', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          scheduledAt: new Date(form.scheduledAt).toISOString(),
          qrExpiresAt: new Date(form.qrExpiresAt).toISOString(),
        }),
      })
      setBatches((current) => [batch, ...current])
      setForm(emptyForm)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }

  const activeBatches = batches.filter((item) =>
    item.isActive
    && new Date(item.scheduledAt) <= now
    && new Date(item.qrExpiresAt) > now,
  ).length

  return (
    <div className="page-stack">
      <div className="page-heading page-heading-row">
        <div><p className="eyebrow">SUPERADMIN</p><h1>Course batches</h1><p>Create and schedule batches for any course in the catalog.</p></div>
        <div className="readonly-note"><ShieldCheck size={16} /><span>Superadmin only</span></div>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="batch-layout">
        <section className="content-card">
          <div className="section-heading">
            <div><span className="section-icon"><Plus size={18} /></span><h2>Create a batch</h2></div>
          </div>
          <form className="batch-form" onSubmit={handleSubmit}>
            <label className="form-control form-span">
              <span>Course</span>
              <select
                className="text-field"
                value={form.course}
                onChange={(event) => setForm({ ...form, course: event.target.value })}
                required
              >
                <option value="" disabled>Select a course</option>
                {courseCatalog.map((course) => <option key={course.id} value={course.courseName}>{course.courseName}</option>)}
              </select>
            </label>
            <label className="form-control form-span">
              <span>Batch name</span>
              <input
                className="text-field"
                placeholder="e.g. MERN-2026-Morning"
                value={form.batch}
                onChange={(event) => setForm({ ...form, batch: event.target.value })}
                required
              />
            </label>
            <label className="form-control">
              <span>Scheduled start</span>
              <input
                className="text-field"
                type="datetime-local"
                value={form.scheduledAt}
                onChange={(event) => setForm({ ...form, scheduledAt: event.target.value })}
                required
              />
            </label>
            <label className="form-control">
              <span>QR expires at</span>
              <input
                className="text-field"
                type="datetime-local"
                value={form.qrExpiresAt}
                onChange={(event) => setForm({ ...form, qrExpiresAt: event.target.value })}
                required
              />
            </label>
            <p className="subtle-text form-span">The QR expiry must be later than the scheduled start.</p>
            <button className="primary-button form-span" type="submit" disabled={isSaving}>
              <Plus size={17} />{isSaving ? 'Creating…' : 'Create batch'}
            </button>
          </form>
        </section>

        <section className="content-card">
          <div className="section-heading">
            <div><span className="section-icon section-icon-violet"><Layers size={18} /></span><h2>Batch schedule</h2></div>
            <span className="subtle-text">{activeBatches} active</span>
          </div>
          {isLoading ? (
            <div className="empty-state" role="status">Loading batches…</div>
          ) : batches.length === 0 ? (
            <div className="empty-state">No batches yet. Create one for any course to get started.</div>
          ) : (
            <div className="batch-list">
              {batches.map((item) => {
                const isExpired = !item.isActive || new Date(item.qrExpiresAt) <= now
                const isScheduled = !isExpired && new Date(item.scheduledAt) > now
                const status = isExpired ? 'Expired' : isScheduled ? 'Scheduled' : 'Active'
                return (
                  <article className="batch-list-item" key={item._id}>
                    <span className="batch-list-icon"><CalendarClock size={18} /></span>
                    <div className="batch-list-info">
                      <strong>{item.batch}</strong>
                      <span>{item.course}</span>
                      <small>{new Date(item.scheduledAt).toLocaleString()} · QR until {new Date(item.qrExpiresAt).toLocaleString()}</small>
                    </div>
                    <span className={`status-pill ${status === 'Active' ? 'status-present' : 'status-neutral'}`}>{status}</span>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Batches
