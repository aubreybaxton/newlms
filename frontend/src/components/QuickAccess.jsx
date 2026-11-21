import React from 'react'
import { CalendarDays, ChevronRight, BookOpen, Users } from 'lucide-react'

function QuickAccess() {
  return (
    <div>
        <div className='grid gap-5 bg-(--card_white) p-5'>
            <p className='font-semibold'>Quick Access</p>

            <div className='flex justify-start gap-10'>
                <div className='flex justify-between items-center gap-2 border bg-blue-50 rounded-md border-gray-300 p-1'>
                    <CalendarDays color='#00008B'/>
                    <span className='text-blue-900 text-sm'>View Attendance</span>
                    <ChevronRight color='#00008B'/>
                </div>

                <div className='flex justify-between items-center gap-2 border bg-blue-50 rounded-md border-gray-300 p-1'>
                    <BookOpen color='#00008B'/>
                    <span className='text-blue-900 text-sm'>Manage Courses</span>
                    <ChevronRight color='#00008B'/>
                </div>

                <div className='flex justify-between items-center gap-2 border bg-blue-50 rounded-md border-gray-300 p-1'>
                    <Users color='#00008B'/>
                    <span className='text-blue-900 text-sm'>Manage Students</span>
                    <ChevronRight color='#00008B'/>
                </div>
            </div>
        </div>
    </div>
  )
}

export default QuickAccess