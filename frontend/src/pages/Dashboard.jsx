import React from 'react'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { Outlet } from 'react-router-dom'

function Dashboard() {
  return (
    <div className='flex'>
      <div className='w-1/5'>
        <Sidebar />
      </div>
      <div className='w-4/5 h-lvh'>
        <Navbar />
        <Outlet />
      </div>
    </div>
  )
}

export default Dashboard