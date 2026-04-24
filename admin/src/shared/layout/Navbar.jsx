import { NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "../../app/providers/ThemeProvider";
import { useLang } from "../../app/providers/I18nProvider";
import { useAuth } from "../../app/providers/AuthProvider";
import { Moon, Sun, Globe, LogOut } from "lucide-react";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang } = useLang();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="h-14 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 flex items-center justify-between px-4 shrink-0">
      {/* Search */}
      <input
        placeholder="Search..."
        className="bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-md w-64 outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
      />

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Theme */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Language */}
        <button
          onClick={toggleLang}
          className="flex items-center gap-1 text-sm px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300"
        >
          <Globe size={16} />
          {lang.toUpperCase()}
        </button>

        {/* Divider */}
        <div className="w-px h-5 bg-gray-200 dark:bg-gray-700 mx-1" />

        {/* Avatar + username */}
        <div className="flex items-center gap-2">
          <NavLink to={"/profile"}>
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold uppercase">
              {user?.username?.[0] ?? "U"}
            </div>
          </NavLink>
          <span className="text-sm text-gray-700 dark:text-gray-300 hidden sm:block">
            {user?.username}
          </span>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="p-2 rounded hover:bg-red-50 dark:hover:bg-red-950 text-red-500 dark:text-red-400"
          title="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
