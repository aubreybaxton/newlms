import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Hero from './components/Hero'
import Dashboard from './pages/Dashboard'
import Attendance from './pages/Attendance'
import Courses from './pages/Courses'
import Student from './pages/Student'



function App() {
  return (
    <div>
      <Routes>
        <Route path='/' element={<Login />}/>
        <Route path='/admin/dashboard' element={<Dashboard />}>
          <Route index element={<Hero />}/>
          <Route path='attendance' element={<Attendance />}/>
          <Route path='courses' element={<Courses />}/>
          <Route path='students' element={<Student />}/>
        </Route>
        
      </Routes>
    
    </div>
  )
}

export default App