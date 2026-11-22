
import { CircleCheck, X, Percent } from "lucide-react";

const AStats = ({ summary }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-5">
        <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0">
          <CircleCheck size={32} />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {summary.present}
          </h2>
          <p className="text-sm text-slate-500">Present</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-5">
        <div className="w-14 h-14 rounded-full bg-red-50 text-red-500 flex items-center justify-center shrink-0">
          <X size={34} strokeWidth={3} />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {summary.absent}
          </h2>
          <p className="text-sm text-slate-500">Absent</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-5">
        <div className="w-14 h-14 rounded-full bg-purple-50 text-purple-500 flex items-center justify-center shrink-0">
          <Percent size={32} />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {summary.percentage}%
          </h2>
          <p className="text-sm text-slate-500">Attendance Rate</p>
        </div>
      </div>

    </div>
  );
};

export default AStats;
