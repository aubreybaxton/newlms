
import { GraduationCap, CalendarDays, BookOpen, UserRound, Mail, CircleCheck} from "lucide-react";
import { students } from "../../DummyData/Student";


const Hero = () => {
  return (
    <main className="flex-1 min-w-0 min-h-full bg-[#F4F6FC] p-6 md:p-8">

    
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#172554]">
          Welcome back, {students.name}!
        </h1>

        <p className="text-slate-500 mt-1">
          Here's your learning overview.
        </p>
      </div>


      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">

        
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-center gap-5">

          <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <GraduationCap size={35} />
          </div>

          <div>
            <p className="text-sm text-slate-500">Your Course</p>

            <h2 className="text-xl font-bold text-slate-800 mt-1">
              {students.course} Development
            </h2>

            <p className="text-sm text-blue-600 mt-1">
              {students.batch}
            </p>
          </div>

        </div>


        {/* Enrollment Date */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-center gap-5">

          <div className="w-16 h-16 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <CalendarDays size={32} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Enrollment Date
            </p>

            <h2 className="text-xl font-bold text-slate-800 mt-1">
              {students.enrollmentDate}
            </h2>
          </div>

        </div>

      </div>


      {/* Student Information */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">

        <h2 className="text-lg font-bold text-slate-800 mb-6">
          Your Profile Overview
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Student ID */}
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <UserRound size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Student ID</p>
              <p className="font-semibold text-slate-800">
                {students.id}
              </p>
            </div>
          </div>


          {/* Email */}
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
              <Mail size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Email Address</p>
              <p className="font-semibold text-slate-800 break-all">
                {students.email}
              </p>
            </div>
          </div>


          {/* Course */}
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center">
              <BookOpen size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Enrolled Course</p>
              <p className="font-semibold text-slate-800">
                {students.course}
              </p>
            </div>
          </div>


          {/* Attendance Status */}
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
              <CircleCheck size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Today's Status</p>

              <span className="inline-flex items-center gap-2 text-sm font-semibold text-green-600">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                {students.status}
              </span>
            </div>
          </div>

        </div>

      </div>

    </main>
  );
};

export default Hero;
