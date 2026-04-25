import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Grid3X3,
  Layers,
  Hospital,
  User,
  Megaphone,
  BriefcaseMedical,
} from "lucide-react";

export default function Sidebar() {
  const location = useLocation();

  const menu = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Users", path: "/users", icon: Users },
    { name: "Categories", path: "/categories", icon: Grid3X3 },
    { name: "Things", path: "/things", icon: Hospital },
    { name: "Services", path: "/services", icon: Layers },
    { name: "Medicines", path: "/medicine", icon: BriefcaseMedical },
    { name: "Advertisments", path: "/advertisment", icon: Megaphone },
    { name: "Profile", path: "/profile", icon: User },
  ];

  return (
    <aside className="w-64 h-screen bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 p-4">
      {/* Logo */}
      <div className="text-xl font-bold mb-8 text-gray-900 dark:text-white">
        Admin Panel
      </div>

      {/* Menu */}
      <nav className="space-y-2">
        {menu.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition
                ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                }
              `}
            >
              <Icon size={18} />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
