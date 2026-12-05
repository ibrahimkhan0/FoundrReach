
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  Columns3,
  Mail,
  UserRound,
  Settings,
  Send,
  X,
} from "lucide-react";

const navigation = [
  {
    label: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Discover",
    path: "/discover",
    icon: Users,
  },
  {
    label: "Startups",
    path: "/startups",
    icon: Building2,
  },
  {
    label: "Pipeline",
    path: "/pipeline",
    icon: Columns3,
  },
  {
    label: "Messages",
    path: "/messages",
    icon: Mail,
  },
  {
    label: "My Profile",
    path: "/profile",
    icon: UserRound,
  },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  isOpen,
  onClose,
}: SidebarProps) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50 flex h-dvh w-64
          flex-col border-r border-gray-200 bg-white
          transition-transform duration-200
          lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Brand */}
        <div className="flex h-20 items-center gap-3 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
            <Send size={20} />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight">
              FoundrReach
            </h1>
            <p className="text-xs text-muted">
              Startup outreach
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="ml-auto lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-6">
          <p className="mb-4 px-3 text-xs font-semibold tracking-wider text-gray-400">
            WORKSPACE
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-3
                    text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-indigo-50 text-primary"
                        : "text-gray-600 hover:bg-gray-100"
                    }`
                  }
                >
                  <Icon size={19} strokeWidth={1.8} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="my-6 border-t border-gray-100" />

          <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-gray-400">
            PREFERENCES
          </p>

          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${
                isActive
                  ? "bg-indigo-50 text-primary"
                  : "text-gray-600 hover:bg-gray-100"
              }`
            }
          >
            <Settings size={19} strokeWidth={1.8} />
            Settings
          </NavLink>
        </div>

        {/* Account */}
        <div className="border-t border-gray-200 p-4">
          <NavLink
            to="/profile"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl p-2 hover:bg-gray-50"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-primary">
              <UserRound size={20} />
            </div>

            <div>
              <p className="text-sm font-semibold">
                My Account
              </p>
              <p className="text-xs text-muted">
                Manage your profile
              </p>
            </div>
          </NavLink>
        </div>
      </aside>
    </>
  );
}
