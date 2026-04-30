import { useState } from "react";
import { useLogin } from "./auth.query";
import { useNavigate, Link } from "react-router-dom";
import { useTheme } from "../../app/providers/ThemeProvider";
import { useLang } from "../../app/providers/I18nProvider";
import { Moon, Sun, Globe, Eye, EyeOff } from "lucide-react";

const translations = {
  en: {
    welcome: "Welcome back",
    subtitle: "Sign in to your account",
    phone: "Phone Number",
    password: "Password",
    confirmPassword: "Confirm Password",
    passwordMismatch: "Passwords do not match.",
    signingIn: "Signing in...",
    signIn: "Sign in",
    loginFailed: "Login failed. Please try again.",
    forgotPassword: "Forgot password?",
    noAccount: "Don't have an account?",
    createOne: "Create one",
  },
  ar: {
    welcome: "مرحباً بعودتك",
    subtitle: "سجّل الدخول إلى حسابك",
    phone: "رقم الهاتف",
    password: "كلمة المرور",
    confirmPassword: "تأكيد كلمة المرور",
    passwordMismatch: "كلمتا المرور غير متطابقتين.",
    signingIn: "جارٍ تسجيل الدخول...",
    signIn: "تسجيل الدخول",
    loginFailed: "فشل تسجيل الدخول. يرجى المحاولة مرة أخرى.",
    forgotPassword: "نسيت كلمة المرور؟",
    noAccount: "ليس لديك حساب؟",
    createOne: "إنشاء حساب",
  },
};

export default function Login() {
  const [form, setForm] = useState({ phoneNumber: "", password: "" });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmError, setConfirmError] = useState("");

  const login = useLogin();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang } = useLang();
  const t = translations[lang];

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();

    if (form.password !== confirmPassword) {
      setConfirmError(t.passwordMismatch);
      return;
    }

    setConfirmError("");
    login.mutate(form, {
      onSuccess: () => navigate("/"),
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      {/* Top bar */}
      <header className="h-14 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 flex items-center justify-end px-6 gap-3">
        <button
          onClick={toggleTheme}
          className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button
          onClick={toggleLang}
          className="flex items-center gap-1 text-sm px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300"
        >
          <Globe size={16} />
          {lang.toUpperCase()}
        </button>
      </header>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm p-8">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">
              {t.welcome}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              {t.subtitle}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t.phone}
                </label>
                <input
                  name="phoneNumber"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  placeholder="+1 234 567 8900"
                  required
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                    className="w-full px-3 py-2 pe-10 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t.confirmPassword}
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setConfirmError("");
                    }}
                    placeholder="••••••••"
                    required
                    className={`w-full px-3 py-2 pe-10 text-sm rounded-lg border bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 ${
                      confirmError
                        ? "border-red-400 dark:border-red-500"
                        : "border-gray-300 dark:border-gray-700"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((p) => !p)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {confirmError && (
                  <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                    {confirmError}
                  </p>
                )}
              </div>

              {/* API Error */}
              {login.isError && (
                <p className="text-sm text-red-500 dark:text-red-400">
                  {login.error?.response?.data?.error ?? t.loginFailed}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={login.isPending}
                className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
              >
                {login.isPending ? t.signingIn : t.signIn}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
              <Link
                to="/forgot-password"
                className="text-red-600 dark:text-red-400 hover:underline text-sm"
              >
                {t.forgotPassword}
              </Link>
            </p>

            <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
              {t.noAccount}{" "}
              <Link
                to="/register"
                className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
              >
                {t.createOne}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
