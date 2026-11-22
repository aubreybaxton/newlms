
import {
  GraduationCap,
  LayoutDashboard,
  ChartNoAxesColumn,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { students } from "../../DummyData/Student";

const Sidebar = ({ isSidebarOpen }) => {
  return (
    <aside
      className={`min-h-screen shrink-0 bg-[#19263D] text-white flex flex-col transition-all duration-300 overflow-hidden ${
        isSidebarOpen ? "w-[212px]" : "w-[72px]"
      }`}
    >
      <div className="h-16 min-w-[212px] flex items-center gap-4 px-4 border-b border-white/10">
        <GraduationCap size={37} />

        {isSidebarOpen && (
          <span className="text-xl font-bold tracking-tight">
            NewLMS
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2 mt-4 px-2 min-w-[212px]">

        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `w-full h-12 px-4 flex items-center gap-5 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? "bg-[#28549B] text-white"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`
          }
        >
          <LayoutDashboard size={25} />
          {isSidebarOpen && <span>Dashboard</span>}
        </NavLink>

        <NavLink
          to="/attendance"
          className={({ isActive }) =>
            `w-full h-12 px-4 flex items-center gap-5 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? "bg-[#28549B] text-white"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`
          }
        >
          <ChartNoAxesColumn size={25} />
          {isSidebarOpen && <span>Attendance</span>}
        </NavLink>

      </div>

      <div className="mt-auto border-t border-white/10 p-4 min-w-[212px] flex items-center gap-3">

        <div className="w-9 h-9 shrink-0 rounded-full bg-slate-300 text-slate-800 flex items-center justify-center font-semibold">
          {students.name.charAt(0)}
        </div>

        {isSidebarOpen && (
          <div>
            <p className="text-sm font-medium">{students.name}</p>
            <p className="text-xs text-slate-400">{students.id}</p>
          </div>
        )}

      </div>
    </aside>
  );
};

export default Sidebar;
