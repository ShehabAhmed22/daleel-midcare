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
import { useLang } from "../../app/providers/I18nProvider";

const translations = {
  en: {
    adminPanel: "Admin Panel",
    Dashboard: "Dashboard",
    Users: "Users",
    Categories: "Categories",
    Things: "Things",
    Services: "Services",
    Medicines: "Medicines",
    Advertisments: "Advertisments",
    Profile: "Profile",
  },
  ar: {
    adminPanel: "لوحة التحكم",
    Dashboard: "الرئيسية",
    Users: "المستخدمون",
    Categories: "الفئات",
    Things: "الأماكن",
    Services: "مقدمو الخدمة",
    Medicines: "الأدوية",
    Advertisments: "الإعلانات",
    Profile: "الملف الشخصي",
  },
};

export default function Sidebar() {
  const location = useLocation();
  const { lang } = useLang();
  const t = translations[lang];

  const menu = [
    { key: "Dashboard", path: "/", icon: LayoutDashboard },
    { key: "Users", path: "/users", icon: Users },
    { key: "Categories", path: "/categories", icon: Grid3X3 },
    { key: "Things", path: "/things", icon: Hospital },
    { key: "Services", path: "/services", icon: Layers },
    { key: "Medicines", path: "/medicine", icon: BriefcaseMedical },
    { key: "Advertisments", path: "/advertisment", icon: Megaphone },
    { key: "Profile", path: "/profile", icon: User },
  ];

  return (
    <aside className="w-64 h-screen bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 p-4">
      {/* Logo */}
      <div className="text-xl font-bold mb-8 text-gray-900 dark:text-white">
        {t.adminPanel}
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
              {t[item.key]}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
