import React from 'react'
import { GraduationCap, ShieldUser, House, CalendarCheck, BookOpen, Users } from 'lucide-react'
import { NavLink } from 'react-router-dom'

function Sidebar() {
  return (
    <>
        <div className='h-lvh flex flex-col justify-between bg-(--sidebar_primary) text-white'>

            <div className='flex flex-col gap-10 m-1'>

                <div className='flex gap-2 px-4 py-2 font-semibold items-center'>
                    <GraduationCap size={36} />
                    <p className='text-xl'>NewLMS</p>
                </div>
    
                <nav className='flex flex-col gap-5'>
                    <div className='flex gap-2 px-4 py-2 hover:bg-(--sidebar_secondary) rounded-lg'>
                        <House />
                        <NavLink to='/admin/dashboard'>Dashboard</NavLink>
                    </div>

                    <div className='flex gap-2 px-4 py-2 hover:bg-(--sidebar_secondary) rounded-lg'>
                        <CalendarCheck />
                        <NavLink to='/admin/dashboard/attendance'>Attendance</NavLink>
                    </div>

                    <div className='flex gap-2 px-4 py-2 hover:bg-(--sidebar_secondary) rounded-lg'>
                        <BookOpen />
                        <NavLink to='/admin/dashboard/courses'>Courses</NavLink>
                    </div>

                    <div className='flex gap-2 px-4 py-2 hover:bg-(--sidebar_secondary) rounded-lg'>
                        <Users />
                        <NavLink to='/admin/dashboard/students'>Students</NavLink>
                    </div>
                </nav>
            </div>

            <div className='flex px-4 py-2 bg-(--sidebar_secondary)'>
                <ShieldUser />
                <div>
                    <p>Admin Panel</p>
                    <p>v1.0.0</p>
                </div>
            </div>

        </div>
    
    </>
  )
}

export default Sidebar