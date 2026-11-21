import React from 'react'
import { CalendarDays, Users, CircleCheckBig, X, Download, Eye } from 'lucide-react'

import StudentData from '../utility/student'

function Attendance() {
  const currentDate = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });


  return (
    <div className='border p-5 bg-(--background) grid gap-5'>

      <div className='flex justify-between gap-2'>
        <div>
          <h2 className='text-3xl font-semibold'>Attendance</h2>
          <p className='font-light text-gray-500'>View and manage attendance of all students.</p>
        </div>


        <div className='flex items-center gap-2 p-2 bg-(--card_white) rounded-xl text-xs'>
          <CalendarDays size={15} />
          <span>{currentDate}</span>
        </div>
      </div>

      <div className='grid grid-cols-3 gap-5'>

        <div className='rounded-lg flex gap-2 p-5 items-start bg-(--card_white)'>
          <div className='p-1.5 rounded-full bg-blue-100'>
            <Users className='fill-blue-900' />
          </div>
          <div>
            <p className='font-bold text-lg'>60</p>
            <p className='text-xs font-extralight text-gray-600'>Total Students</p>
          </div>
        </div>

        <div className='rounded-lg flex gap-2 p-5 items-start bg-(--card_white)'>
          <div className='p-1.5 rounded-full bg-green-100'>
            <CircleCheckBig className='fill-green-900' color='#FFFFFF' />
          </div>
          <div>
            <p className='font-bold text-lg'>52</p>
            <p className='text-xs font-extralight text-gray-600'>Present Today</p>
          </div>
        </div>

        <div className='rounded-lg flex gap-2 p-5 items-start bg-(--card_white)'>
          <div className='p-1.5 rounded-full bg-red-200'>
            <X color='#FF0000' />
          </div>
          <div>
            <p className='font-bold text-lg'>8</p>
            <p className='text-xs font-extralight text-gray-600'>Absent Today</p>
          </div>
        </div>

      </div>

      <div>

        <div className='flex justify-between text-(--sidebar_primary) p-2'>
          <div className='flex gap-2'>
            <Users fill='--sidebar_primary'/>
            <h2 className='font-semibold'>Students Attendance</h2>
          </div>

          <div className='flex gap-2 items-center text-(--sidebar_primary) border px-2 py-0.5 rounded-2xl border-gray-400'>
            <Download size={20}/>
            <p className='text-sm'>Export CSV</p>
          </div>
        </div>

        <table className='table-fixed'>
          <tr className='border border-gray-200 bg-(--background)'>
            <th className='w-1/6 p-1'>#</th>
            <th className='w-1/6'>Roll No.</th>
            <th className='w-1/6'>Name</th>
            <th className='w-1/6'>Course</th>
            <th className='w-1/6'>Class</th>
            <th className='w-1/6'>Attendance(Today)</th>
            <th className='w-1/6'>Status</th>
            <th className='w-1/6'>Action</th>
          </tr>

          {
            StudentData.map((item, index)=>
              <tr className='border border-gray-200 bg-(--card_white)'>
                <td className='w-1/6 text-center p-1'>{index}</td>
                <td className='w-1/6 text-center'>{item.id}</td>
                <td className='w-1/6 text-center'>{item.name}</td>
                <td className='w-1/6 text-center'>{item.course}</td>
                <td className='w-1/6 text-center'>{item.batch}</td>
                <td className='w-1/6 text-center'>{item.status}</td>
                <td className='w-1/6 text-center'><Eye /></td>
              </tr>
            )
          }

        </table>

      </div>

    </div>
  )
}

export default Attendance