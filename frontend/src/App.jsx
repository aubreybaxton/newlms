import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Hero from './components/Hero'
import Dashboard from './pages/Dashboard'
import Attendance from './pages/Attendance'
import Courses from './pages/Courses'
import Student from './pages/Student'
import StudentDashboard from './pages/StudentDashboard'
import RequireRole from './components/RequireRole'
import Batches from './pages/Batches'



function App() {
  return (
    <div>
      <Routes>
        <Route path='/' element={<Login />}/>
        <Route path='/admin/dashboard' element={<RequireRole allowedRoles={['admin', 'superadmin']}><Dashboard /></RequireRole>}>
          <Route index element={<Hero />}/>
          <Route path='attendance' element={<Attendance />}/>
          <Route path='courses' element={<Courses />}/>
          <Route path='students' element={<Student />}/>
          <Route path='batches' element={<RequireRole allowedRoles={['superadmin']}><Batches /></RequireRole>}/>
        </Route>
        <Route path='/student/dashboard' element={<RequireRole allowedRoles={['student']}><StudentDashboard /></RequireRole>}/>
      </Routes>
    
    </div>
  )
}

export default App