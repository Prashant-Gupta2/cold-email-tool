import { NavLink } from "react-router-dom";

import {
  Rocket,
  LayoutDashboard,
  UserRound,
  Users,
  Mail,
  ChartNoAxesColumn,
  LogOut,
  X
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigation = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard
  },
  {
    name: "My Profile",
    path: "/profile",
    icon: UserRound
  },
  {
    name: "Discover Founders",
    path: "/discover",
    icon: Users
  },
  {
    name: "Email Drafts",
    path: "/emails",
    icon: Mail
  },
  {
    name: "Outreach History",
    path: "/outreach",
    icon: ChartNoAxesColumn
  }
];

export default function Sidebar({ open, onClose }) {

  const { logout } = useAuth();

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
        />
      )}

      <aside className={`
        fixed top-0 left-0 h-screen w-64
        bg-white border-r border-slate-200
        z-40 flex flex-col p-4
        transition-transform duration-300
        lg:translate-x-0
        ${open ? "translate-x-0" : "-translate-x-full"}
      `}>

        {/* Logo */}

        <div className="flex items-center gap-3 px-2 py-4">

          <Rocket
            size={34}
            className="text-indigo-600 shrink-0"
          />

          <div>
            <h1 className="text-xl font-bold">
              StartupConnect
            </h1>

            <p className="text-xs text-slate-500">
              Find · Connect · Grow
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden"
          >
            <X size={20} />
          </button>

        </div>

        {/* Navigation */}

        <nav className="mt-8 space-y-2">

          {navigation.map(item => {

            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) => `
                  flex items-center gap-3
                  px-4 py-3 rounded-xl
                  text-sm font-medium transition
                  ${isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100"
                  }
                `}
              >
                <Icon size={20} />

                {item.name}

              </NavLink>
            );

          })}

        </nav>

        {/* Bottom section */}

        <div className="mt-auto">

          <div className="bg-indigo-50 rounded-2xl p-4 mb-5">

            <Mail
              size={28}
              className="text-indigo-600 mb-3"
            />

            <h3 className="font-semibold">
              Personalized Outreach
            </h3>

            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Find relevant startup founders and
              make your next connection count.
            </p>

          </div>

          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-600 hover:bg-red-50"
          >
            <LogOut size={20} />

            Logout

          </button>

        </div>

      </aside>
    </>
  );
}