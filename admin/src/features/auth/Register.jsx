import { useState } from "react";
import { useRegister } from "./auth.query";
import { useNavigate, Link } from "react-router-dom";
import { useTheme } from "../../app/providers/ThemeProvider";
import { useLang } from "../../app/providers/I18nProvider";
import {
  Moon,
  Sun,
  Globe,
  Eye,
  EyeOff,
  User,
  Briefcase,
  Check,
} from "lucide-react";

const translations = {
  en: {
    createAccount: "Create account",
    subtitle: "Fill in the details below to get started",
    iAm: "I am a…",
    normalUser: "Normal User",
    normalUserDesc: "Browse & discover services",
    serviceProvider: "Service Provider",
    serviceProviderDesc: "Offer & manage services",
    username: "Username",
    phoneNumber: "Phone Number",
    password: "Password",
    creatingAccount: "Creating account...",
    registerFailed: "Registration failed. Please try again.",
    alreadyHaveAccount: "Already have an account?",
    signIn: "Sign in",
  },
  ar: {
    createAccount: "إنشاء حساب",
    subtitle: "أدخل بياناتك أدناه للبدء",
    iAm: "أنا…",
    normalUser: "مستخدم عادي",
    normalUserDesc: "تصفح واكتشف الخدمات",
    serviceProvider: "مقدم خدمة",
    serviceProviderDesc: "قدّم وأدر خدماتك",
    username: "اسم المستخدم",
    phoneNumber: "رقم الهاتف",
    password: "كلمة المرور",
    creatingAccount: "جارٍ إنشاء الحساب...",
    registerFailed: "فشل إنشاء الحساب. يرجى المحاولة مرة أخرى.",
    alreadyHaveAccount: "لديك حساب بالفعل؟",
    signIn: "تسجيل الدخول",
  },
};

export default function Register() {
  const [form, setForm] = useState({
    username: "",
    phoneNumber: "",
    password: "",
    typeofUser: "NORMAL",
    role: "USER",
  });
  const [showPassword, setShowPassword] = useState(false);

  const register = useRegister();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang } = useLang();
  const t = translations[lang];

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleRoleSelect = (role) => {
    setForm((prev) => ({
      ...prev,
      role,
      typeofUser: role === "SERVICE_PROVIDER" ? "PROVIDER" : "NORMAL",
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    register.mutate(form, {
      onSuccess: () => navigate("/login"),
    });
  };

  const isProvider = form.role === "SERVICE_PROVIDER";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      {/* Top bar */}
      <header className="h-14 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 flex items-center justify-between px-6">
        <span className="text-sm font-semibold text-gray-900 dark:text-white tracking-tight">
          Msa7ly
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 text-sm px-2.5 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
          >
            <Globe size={15} />
            {lang.toUpperCase()}
          </button>
        </div>
      </header>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {t.createAccount}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-7">
              {t.subtitle}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* ── Role Selector ── */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t.iAm}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {/* USER card */}
                  <button
                    type="button"
                    onClick={() => handleRoleSelect("USER")}
                    className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-150 cursor-pointer
                      ${
                        !isProvider
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300"
                          : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                  >
                    {!isProvider && (
                      <span className="absolute top-2 end-2 w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center">
                        <Check
                          size={10}
                          className="text-white"
                          strokeWidth={3}
                        />
                      </span>
                    )}
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center
                        ${!isProvider ? "bg-blue-100 dark:bg-blue-900/50" : "bg-gray-100 dark:bg-gray-700"}`}
                    >
                      <User size={20} />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold leading-tight">
                        {t.normalUser}
                      </p>
                      <p className="text-xs opacity-70 mt-0.5 leading-tight">
                        {t.normalUserDesc}
                      </p>
                    </div>
                  </button>

                  {/* SERVICE_PROVIDER card */}
                  <button
                    type="button"
                    onClick={() => handleRoleSelect("SERVICE_PROVIDER")}
                    className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-150 cursor-pointer
                      ${
                        isProvider
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                          : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                  >
                    {isProvider && (
                      <span className="absolute top-2 end-2 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                        <Check
                          size={10}
                          className="text-white"
                          strokeWidth={3}
                        />
                      </span>
                    )}
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center
                        ${isProvider ? "bg-emerald-100 dark:bg-emerald-900/50" : "bg-gray-100 dark:bg-gray-700"}`}
                    >
                      <Briefcase size={20} />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold leading-tight">
                        {t.serviceProvider}
                      </p>
                      <p className="text-xs opacity-70 mt-0.5 leading-tight">
                        {t.serviceProviderDesc}
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* ── Username ── */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  {t.username}
                </label>
                <input
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="john_doe"
                  required
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-shadow"
                />
              </div>

              {/* ── Phone Number ── */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  {t.phoneNumber}
                </label>
                <input
                  name="phoneNumber"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  placeholder="01012345678"
                  required
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-shadow"
                />
              </div>

              {/* ── Password ── */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  {t.password}
                </label>
                <div className="relative">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                    className="w-full px-3.5 py-2.5 pe-11 text-sm rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-shadow"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute end-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* ── Error ── */}
              {register.isError && (
                <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800">
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {register.error?.response?.data?.error ?? t.registerFailed}
                  </p>
                </div>
              )}

              {/* ── Submit ── */}
              <button
                type="submit"
                disabled={register.isPending}
                className={`w-full py-2.5 px-4 text-white text-sm font-semibold rounded-xl transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed
                  ${
                    isProvider
                      ? "bg-emerald-600 hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500"
                      : "bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-blue-500"
                  }`}
              >
                {register.isPending ? t.creatingAccount : t.createAccount}
              </button>
            </form>

            {/* ── Footer ── */}
            <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
              {t.alreadyHaveAccount}{" "}
              <Link
                to="/login"
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                {t.signIn}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
