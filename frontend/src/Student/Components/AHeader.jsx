
import { CalendarDays, ChevronDown } from "lucide-react";

const AHeader = () => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">

      <div>
        <h1 className="text-3xl font-bold text-[#172554]">
          My Attendance
        </h1>

        <p className="text-slate-500 mt-1">
          Track your attendance records.
        </p>
      </div>

      <button className="flex items-center gap-2 bg-white border border-slate-200 rounded-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition">
        <CalendarDays size={17} className="text-blue-600" />
        Aug 2026
        <ChevronDown size={16} />
      </button>

    </div>
  );
};

export default AHeader;
