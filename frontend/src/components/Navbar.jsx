import { Menu, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Navbar({ onMenuClick }) {

  const { user } = useAuth();

  return (
    <header className="h-18 bg-white border-b border-slate-200 flex items-center justify-between px-5 md:px-8">

      <button
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="lg:hidden text-slate-700"
      >
        <Menu size={25} />
      </button>

      <div className="hidden lg:block">

        <p className="text-sm text-slate-500">
          Your professional outreach workspace
        </p>

      </div>

      <Link
        to="/profile"
        className="flex items-center gap-3"
      >

        <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
          {user?.name?.charAt(0).toUpperCase() || "U"}
        </div>

        <div className="hidden sm:block">
          <p className="font-semibold text-sm">
            {user?.name}
          </p>

          <p className="text-xs text-slate-500">
            Candidate
          </p>
        </div>

        <ChevronDown
          size={16}
          className="text-slate-500"
        />

      </Link>

    </header>
  );
}