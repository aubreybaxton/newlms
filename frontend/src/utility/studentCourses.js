export function getStudentCourses(value) {
  const courses = Array.isArray(value) ? value : [value]
  return [...new Set(courses
    .filter((course) => typeof course === 'string')
    .map((course) => course.trim())
    .filter(Boolean))]
}
