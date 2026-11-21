import React from 'react'
import courses from '../utility/course'
import { BookOpen, Users, Play, Pause } from 'lucide-react'


function Courses() {
    return (
        <div className='p-5 bg-(--background) grid gap-5'>

            <div className='flex justify-between'>
                <div>
                    <h2 className='text-3xl font-semibold'>Courses</h2>
                    <p className='font-light text-gray-400'>Manage and organize all available courses.</p>
                </div>

                <div className='flex gap-2'>
                    <div>
                        <input type="search" name="" id="" placeholder='Search courses...' className='outline-gray-400 outline rounded-2xl px-2 py-1' />
                    </div>
                    <div>
                        <button type="submit" className='border rounded-2xl px-2 py-1 text-white bg-(--primary_blue)'>+ Add Course</button>
                    </div>
                </div>
            </div>

            <div className='grid grid-cols-4 gap-5'>

                <div className='rounded-lg flex gap-2 p-5 items-start bg-(--card_white)'>
                    <div className='p-1.5 rounded-full bg-blue-100'>
                        <BookOpen className='fill-blue-900' />
                    </div>
                    <div>
                        <p className='font-bold text-lg'>6</p>
                        <p className='text-xs font-extralight text-gray-600'>Total Courses</p>
                    </div>
                </div>

                <div className='rounded-lg flex gap-2 p-5 items-start bg-(--card_white)'>
                    <div className='p-1.5 rounded-full bg-green-100'>
                        <Users className='fill-green-900' color='' />
                    </div>
                    <div>
                        <p className='font-bold text-lg'>342</p>
                        <p className='text-xs font-extralight text-gray-600'>Total Enrollments</p>
                    </div>
                </div>

                <div className='rounded-lg flex gap-2 p-5 items-start bg-(--card_white)'>
                    <div className='p-1.5 rounded-full bg-purple-400'>
                        <Play color='#800080' />
                    </div>
                    <div>
                        <p className='font-bold text-lg'>5</p>
                        <p className='text-xs font-extralight text-gray-600'>Active Courses</p>
                    </div>
                </div>

                <div className='rounded-lg flex gap-2 p-5 items-start bg-(--card_white)'>
                    <div className='p-1.5 rounded-full bg-red-200'>
                        <Pause color='#FF0000' />
                    </div>
                    <div>
                        <p className='font-bold text-lg'>1</p>
                        <p className='text-xs font-extralight text-gray-600'>Upcoming Courses</p>
                    </div>
                </div>

            </div>

            <div className='flex justify-between items-center text-md'>
                <ul className='flex gap-2 font-semibold'>
                    <li>All Courses</li>
                    <li>Active</li>
                    <li>Upcoming</li>
                    <li>Archieved</li>
                </ul>

                <div>
                    <label htmlFor="">Sort by: </label>
                    <select className='outline-gray-400 outline rounded-2xl'>
                        <option value="Newest First">Newest First</option>
                        <option value="Oldest First">Oldest First</option>
                    </select>
                </div>
            </div>

            <div className='grid grid-cols-3 gap-5'>
                {
                    courses.map((item, index) =>
                        <div key={index} className='flex gap-2 bg-(--card_white) rounded-xl p-2'>
                            <div className=''>
                                <img src={item.image} alt="" className='object-cover rounded-2xl w-30 h-30'/>
                            </div>

                            <div className=''>
                                <p>{item.courseName}</p>
                                <p>{item.technologies[0]}</p>
                                <p>{item.status}</p>
                                <p>{item.duration}</p>
                            </div>
                        </div>
                    )
                }
            </div>

        </div>
    )
}

export default Courses