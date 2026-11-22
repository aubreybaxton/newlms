import React from 'react'
import { Users, CircleCheck, X, GraduationCap, Download, Eye} from 'lucide-react'
import StudentData from '../utility/student'

function Student() {
    return (
        <div className='border p-5 bg-(--background) grid gap-5'>

            <div className='flex justify-between'>
                <div>
                    <h2 className='text-3xl font-semibold'>Students</h2>
                    <p className='font-light text-gray-400'>View and manage all enrolled students.</p>
                </div>

                <div className='flex gap-2'>
                    <div>
                        <input type="search" name="" id="" placeholder='Search courses...' className='outline-gray-400 outline rounded-2xl px-2 py-1' />
                    </div>
                    <div>
                        <button type="submit" className='border rounded-2xl px-2 py-1 text-white bg-(--primary_blue)'>+ Add Student</button>
                    </div>
                </div>
            </div>

            <div className='grid grid-cols-4 gap-5'>

                <div className='rounded-lg flex gap-2 p-5 items-start bg-(--card_white)'>
                    <div className='p-1.5 rounded-full bg-blue-100'>
                        <Users className='fill-blue-900' />
                    </div>
                    <div>
                        <p className='font-bold text-lg'>6</p>
                        <p className='text-xs font-extralight text-gray-600'>Total Courses</p>
                    </div>
                </div>

                <div className='rounded-lg flex gap-2 p-5 items-start bg-(--card_white)'>
                    <div className='p-1.5 rounded-full bg-green-100'>
                        <CircleCheck className='fill-green-900' color='#FFFFFF' />
                    </div>
                    <div>
                        <p className='font-bold text-lg'>342</p>
                        <p className='text-xs font-extralight text-gray-600'>Total Enrollments</p>
                    </div>
                </div>

                <div className='rounded-lg flex gap-2 p-5 items-start bg-(--card_white)'>
                    <div className='p-1.5 rounded-full bg-red-200'>
                        <X color='#FF0000' />
                    </div>
                    <div>
                        <p className='font-bold text-lg'>5</p>
                        <p className='text-xs font-extralight text-gray-600'>Active Courses</p>
                    </div>
                </div>

                <div className='rounded-lg flex gap-2 p-5 items-start bg-(--card_white)'>
                    <div className='p-1.5 rounded-full bg-purple-300'>
                        <GraduationCap color='#800080 ' />
                    </div>
                    <div>
                        <p className='font-bold text-lg'>1</p>
                        <p className='text-xs font-extralight text-gray-600'>Upcoming Courses</p>
                    </div>
                </div>

            </div>

            <div className='grid gap-5'>

                <div className='flex justify-between text-(--sidebar_primary) bg-(--card_white) p-2'>
                    <div className='flex gap-2'>
                        <Users fill='--sidebar_primary' />
                        <h2 className='font-semibold'>Students List</h2>
                    </div>

                    <div className='flex gap-2 items-center text-(--sidebar_primary) border px-2 py-0.5 rounded-2xl border-gray-400'>
                        <Download size={20} />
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
                        StudentData.map((item, index) =>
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

export default Student