
import SDashboardLayout from "../Layouts/SDashboardLayout";

import AHeader from "../Components/AHeader";
import AStats from "../Components/AStats";
import AHistory from "../Components/AHistory";

import {
  attendanceRecords,
  attendanceSummary
} from "../../DummyData/Attendance";

const SAttendance = () => {
  return (
    <SDashboardLayout>

      <main className="flex-1 min-w-0 min-h-full bg-[#F4F6FC] p-6 md:p-8">

        <AHeader />

        <AStats summary={attendanceSummary} />

        <AHistory records={attendanceRecords} />

      </main>

    </SDashboardLayout>
  );
};

export default SAttendance;
