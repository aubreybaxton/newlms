import { Navigate, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Hero from './components/Hero'
import Dashboard from './pages/Dashboard'
import Attendance from './pages/Attendance'
import Courses from './pages/Courses'
import Users from './pages/Users'
import StudentDashboard from './pages/StudentDashboard'
import StudentOverview from './pages/StudentOverview'
import StudentAttendance from './pages/StudentAttendance'
import StudentCourses from './pages/StudentCourses'
import TeacherDashboard from './pages/TeacherDashboard'
import TeacherOverview from './pages/TeacherOverview'
import TeacherCourses from './pages/TeacherCourses'
import RequireRole from './components/RequireRole'
import Batches from './pages/Batches'
import MeetingRoom from './pages/meet/MeetingRoom'



function App() {
  return (
      <Routes>
        <Route path='/' element={<Login />}/>
        <Route path='/meeting/:meetingId' element={<MeetingRoom />}/>
        <Route path='/admin/dashboard' element={<RequireRole allowedRoles={['admin', 'superadmin']}><Dashboard /></RequireRole>}>
          <Route index element={<Hero />}/>
          <Route path='attendance' element={<Attendance />}/>
          <Route path='courses' element={<Courses />}/>
          <Route path='users' element={<Users />}/>
          <Route path='students' element={<Navigate to='/admin/dashboard/users' replace />}/>
          <Route path='batches' element={<RequireRole allowedRoles={['superadmin']}><Batches /></RequireRole>}/>
        </Route>
        <Route path='/student/dashboard' element={<RequireRole allowedRoles={['student']}><StudentDashboard /></RequireRole>}>
          <Route index element={<StudentOverview />}/>
          <Route path='attendance' element={<StudentAttendance />}/>
          <Route path='courses' element={<StudentCourses />}/>
        </Route>
        <Route path='/teacher/dashboard' element={<RequireRole allowedRoles={['teacher']}><TeacherDashboard /></RequireRole>}>
          <Route index element={<TeacherOverview />}/>
          <Route path='courses' element={<TeacherCourses />}/>
        </Route>
      </Routes>
  )
}

export default App