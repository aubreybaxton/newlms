import { useMemo, useState } from 'react'
import { BookOpenCheck, Clock3, Search, Sparkles } from 'lucide-react'
import courses from '../utility/course'

const filters = ['All courses', 'Active', 'Upcoming']

function Courses() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All courses')

  const visibleCourses = useMemo(() => courses.filter((course) => {
    const matchesStatus = filter === 'All courses' || course.status.toLowerCase() === filter.toLowerCase()
    const term = search.trim().toLowerCase()
    const matchesSearch = !term || [course.courseName, ...course.technologies]
      .some((value) => value.toLowerCase().includes(term))
    return matchesStatus && matchesSearch
  }), [filter, search])

  const activeCount = courses.filter((course) => course.status === 'active').length
  const upcomingCount = courses.length - activeCount

  return (
    <div className="page-stack">
      <div className="page-heading page-heading-row">
        <div><p className="eyebrow">LEARNING LIBRARY</p><h1>Courses</h1><p>Browse the programs available in your learning community.</p></div>
        <div className="readonly-note"><Sparkles size={16} /><span>Course catalog</span></div>
      </div>

      <section className="stats-grid course-stats">
        <article className="stat-card"><span className="stat-icon stat-icon-blue"><BookOpenCheck size={20} /></span><div><p className="stat-label">Total courses</p><p className="stat-value">{courses.length}</p></div></article>
        <article className="stat-card"><span className="stat-icon stat-icon-green"><BookOpenCheck size={20} /></span><div><p className="stat-label">Available now</p><p className="stat-value">{activeCount}</p></div></article>
        <article className="stat-card"><span className="stat-icon stat-icon-violet"><Clock3 size={20} /></span><div><p className="stat-label">Coming soon</p><p className="stat-value">{upcomingCount}</p></div></article>
      </section>

      <section className="content-card course-library">
        <div className="section-heading course-toolbar">
          <div className="filter-tabs" role="group" aria-label="Filter courses">
            {filters.map((item) => <button key={item} type="button" className={`filter-tab ${filter === item ? 'filter-tab-active' : ''}`} onClick={() => setFilter(item)}>{item}</button>)}
          </div>
          <label className="search-field"><Search size={17} /><input aria-label="Search courses" placeholder="Search courses…" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        </div>

        {visibleCourses.length === 0 ? <div className="empty-state">No courses match your search.</div> : (
          <div className="course-grid">
            {visibleCourses.map((course, index) => (
              <article className="course-card" key={course.id}>
                <div className={`course-art course-art-${index % 5}`}>
                  <span className="course-art-icon"><BookOpenCheck size={23} /></span>
                  <span className={`status-pill ${course.status === 'active' ? 'status-present' : 'status-neutral'}`}>{course.status}</span>
                </div>
                <div className="course-card-body">
                  <h3>{course.courseName}</h3>
                  <p className="course-duration"><Clock3 size={15} />{course.duration}</p>
                  <div className="tag-list">
                    {course.technologies.slice(0, 4).map((technology) => <span className="technology-tag" key={technology}>{technology}</span>)}
                    {course.technologies.length > 4 && <span className="technology-tag">+{course.technologies.length - 4}</span>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <p className="catalog-note">This catalog is a read-only showcase. Course management is not connected to a backend course service yet.</p>
    </div>
  )
}

export default Courses
