
import { CalendarDays } from "lucide-react";

const AHistory = ({ records }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4">

      <div className="flex items-center gap-3 mb-4">
        <CalendarDays size={23} className="text-blue-600" />

        <h2 className="text-lg font-bold text-slate-800">
          Attendance History
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">

          <thead>
            <tr className="bg-slate-50 text-slate-800">
              <th className="px-4 py-3 border border-slate-200">
                Date
              </th>

              <th className="px-4 py-3 border border-slate-200">
                Status
              </th>

              <th className="px-4 py-3 border border-slate-200">
                Remarks
              </th>
            </tr>
          </thead>

          <tbody>
            {records.map((record, index) => (
              <tr key={index} className="hover:bg-slate-50">

                <td className="px-4 py-2 border border-slate-200 text-slate-700 whitespace-nowrap">
                  {record.date}
                </td>

                <td className="px-4 py-2 border border-slate-200">
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                    record.status === "Present"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-red-100 text-red-600"
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${
                      record.status === "Present"
                        ? "bg-emerald-500"
                        : "bg-red-500"
                    }`} />

                    {record.status}
                  </span>
                </td>

                <td className="px-4 py-2 border border-slate-200 text-slate-700">
                  {record.remarks}
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </div>
  );
};

export default AHistory;
