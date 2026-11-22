
import { Menu, ChevronDown } from "lucide-react";
import { students } from "../../DummyData/Student";


const Navbar = ({ onMenuClick }) => {
  return (
    <nav className="h-12 w-full bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">

      <button
        onClick={onMenuClick}
        className="text-slate-700 hover:text-blue-600 transition"
      >
        <Menu size={23} />
      </button>

      <div className="flex items-center gap-3 cursor-pointer">

        <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center">
          <span className="text-sm font-medium">
            {students.name.charAt(0)}
          </span>
        </div>

        <span className="text-sm font-medium text-slate-800">
          {students.name}
        </span>

        <ChevronDown size={16} className="text-slate-500" />

      </div>

    </nav>
  );
};

export default Navbar;
