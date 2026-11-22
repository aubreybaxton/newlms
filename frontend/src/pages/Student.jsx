import { useEffect, useMemo, useState } from 'react'
import { Download, Plus, Search, UserRoundPlus, UsersRound, X } from 'lucide-react'
import { apiRequest } from '../utility/api'
import { downloadCsv } from '../utility/csv'
import courseCatalog from '../utility/course'
import { getStudentCourses } from '../utility/studentCourses'

const blankForm = { name: '', email: '', password: '', contact: '', gender: '', courses: [], batch: '' }

function Student() {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(blankForm)
  const [editingStudent, setEditingStudent] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/admin/students')
      .then((result) => {
        if (active) {
          setStudents(result.students)
          setError('')
        }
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

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return students
    return students.filter((student) =>
      [student.name, student.email, ...getStudentCourses(student.cours), student.batch]
        .some((value) => value?.toLowerCase().includes(term)),
    )
  }, [search, students])

  function openCreateForm() {
    setEditingStudent(null)
    setForm(blankForm)
    setError('')
    setIsModalOpen(true)
  }

  function openEditForm(student) {
    setEditingStudent(student)
    setForm({
      name: student.name ?? '',
      email: student.email ?? '',
      password: '',
      contact: student.contact ?? '',
      gender: student.gender ?? '',
      courses: getStudentCourses(student.cours),
      batch: student.batch ?? '',
    })
    setError('')
    setIsModalOpen(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (form.courses.length === 0) {
      setError('Select at least one course for this student.')
      return
    }
    setIsSaving(true)
    setError('')
    const { password, ...details } = form

    try {
      if (editingStudent) {
        const { student } = await apiRequest(`/admin/students/${editingStudent._id}`, {
          method: 'PATCH',
          body: JSON.stringify(details),
        })
        setStudents((current) => current.map((item) => item._id === student._id ? student : item))
      } else {
        const { student } = await apiRequest('/admin/students', {
          method: 'POST',
          body: JSON.stringify({ ...details, password }),
        })
        setStudents((current) => [...current, student].sort((a, b) => a.name.localeCompare(b.name)))
      }
      setIsModalOpen(false)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(student) {
    if (!window.confirm(`Remove ${student.name} from the student list?`)) return
    setError('')
    try {
      await apiRequest(`/admin/students/${student._id}`, { method: 'DELETE' })
      setStudents((current) => current.filter((item) => item._id !== student._id))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function exportStudents() {
    const rows = [
      ['Name', 'Email', 'Contact', 'Courses', 'Batch'],
      ...filteredStudents.map((student) => [
        student.name, student.email, student.contact, getStudentCourses(student.cours).join('; '), student.batch,
      ]),
    ]
    downloadCsv('newlms-students.csv', rows)
  }

  return (
    <div className="page-stack">
      <div className="page-heading page-heading-row">
        <div><p className="eyebrow">PEOPLE</p><h1>Students</h1><p>Keep student details organized and up to date.</p></div>
        <button className="primary-button" type="button" onClick={openCreateForm}><Plus size={18} /> Add student</button>
      </div>

      <section className="content-card">
        <div className="section-heading student-list-heading">
          <div><span className="section-icon"><UsersRound size={18} /></span><div><h2>Student directory</h2><p className="subtle-text">{students.length} enrolled</p></div></div>
          <div className="table-actions">
            <label className="search-field">
              <Search size={17} />
              <input aria-label="Search students" placeholder="Search students…" value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
            <button className="secondary-button" type="button" onClick={exportStudents} disabled={!filteredStudents.length}><Download size={17} /><span>Export</span></button>
          </div>
        </div>

        {error && !isModalOpen && <p className="form-error" role="alert">{error}</p>}
        {isLoading ? <div className="empty-state" role="status">Loading students…</div> : (
          filteredStudents.length === 0 ? (
            <div className="empty-state">{search ? 'No students match your search.' : 'No students yet. Add your first student to get started.'}</div>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th>Student</th><th>Courses</th><th>Batch</th><th>Contact</th><th>Actions</th></tr></thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student._id}>
                      <td><div className="student-cell"><span className="table-avatar">{student.name?.slice(0, 1)?.toUpperCase()}</span><div><strong>{student.name}</strong><span>{student.email}</span></div></div></td>
                      <td>{getStudentCourses(student.cours).join(', ') || <span className="subtle-text">Not assigned</span>}</td>
                      <td>{student.batch || <span className="subtle-text">Not assigned</span>}</td>
                      <td>{student.contact || '—'}</td>
                      <td><div className="row-actions"><button className="text-button" type="button" onClick={() => openEditForm(student)}>Edit</button><button className="text-button text-button-danger" type="button" onClick={() => handleDelete(student)}>Remove</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </section>

      {isModalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isSaving) setIsModalOpen(false)
        }}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="student-form-title">
            <div className="modal-heading">
              <div><span className="section-icon"><UserRoundPlus size={18} /></span><div><h2 id="student-form-title">{editingStudent ? 'Edit student' : 'Add a student'}</h2><p>Enter the student’s account and class details.</p></div></div>
              <button className="icon-button" aria-label="Close dialog" type="button" onClick={() => setIsModalOpen(false)}><X size={19} /></button>
            </div>
            <form className="student-form" onSubmit={handleSubmit}>
              <label className="form-control"><span>Full name</span><input className="text-field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
              <label className="form-control"><span>Email address</span><input className="text-field" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
              {!editingStudent && <label className="form-control"><span>Temporary password</span><input className="text-field" type="password" minLength="8" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /><small>Must be at least 8 characters.</small></label>}
              <label className="form-control"><span>Contact number</span><input className="text-field" inputMode="numeric" value={form.contact} onChange={(event) => setForm({ ...form, contact: event.target.value })} /></label>
              <fieldset className="course-picker form-span">
                <legend>Assign courses</legend>
                <p>Select one or more courses from the catalog.</p>
                <div className="course-picker-list">
                  {[...new Set([
                    ...form.courses.filter((selected) => !courseCatalog.some((course) => course.courseName === selected)),
                    ...courseCatalog.map((course) => course.courseName),
                  ])].map((courseName) => (
                    <label className="course-picker-option" key={courseName}>
                      <input
                        type="checkbox"
                        checked={form.courses.includes(courseName)}
                        onChange={(event) => setForm((current) => ({
                          ...current,
                          courses: event.target.checked
                            ? [...current.courses, courseName]
                            : current.courses.filter((item) => item !== courseName),
                        }))}
                      />
                      <span>{courseName}</span>
                    </label>
                  ))}
                </div>
                <small>{form.courses.length} selected</small>
              </fieldset>
              <label className="form-control"><span>Batch</span><input className="text-field" value={form.batch} onChange={(event) => setForm({ ...form, batch: event.target.value })} /></label>
              <label className="form-control"><span>Gender</span><select className="text-field" value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Non-binary</option></select></label>
              {error && <p className="form-error form-span" role="alert">{error}</p>}
              <div className="modal-actions form-span"><button className="secondary-button" type="button" onClick={() => setIsModalOpen(false)} disabled={isSaving}>Cancel</button><button className="primary-button" type="submit" disabled={isSaving}>{isSaving ? 'Saving…' : editingStudent ? 'Save changes' : 'Add student'}</button></div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default Student
