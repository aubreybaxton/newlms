
import { useState } from "react";
import Navbar from "../Components/Navbar";
import Sidebar from "../Components/Sidebar";

const DashboardLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  return (
    <div className="min-h-screen w-full flex bg-[#F4F6FC]">

      <Sidebar isSidebarOpen={isSidebarOpen} />

      <div className="flex-1 min-w-0 flex flex-col">

        <Navbar onMenuClick={toggleSidebar} />

        <div className="flex-1 min-w-0">
          {children}
        </div>

      </div>

    </div>
  );
};

export default DashboardLayout;
