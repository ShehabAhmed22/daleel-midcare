import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "../../app/providers/ThemeProvider";
import { useLang } from "../../app/providers/I18nProvider";
import {
  useForgotPassword,
  useVerifyOTP,
  useResetPassword,
} from "./auth.query";
import {
  Moon,
  Sun,
  Globe,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const translations = {
  en: {
    backToSignIn: "Back to sign in",
    steps: ["Phone", "OTP", "New Password"],
    // Step 1
    forgotPassword: "Forgot password?",
    step1Subtitle: "Enter your phone number and we'll send you a 6-digit OTP.",
    phoneNumber: "Phone Number",
    sendingOTP: "Sending OTP...",
    sendOTP: "Send OTP",
    // Step 2
    enterOTP: "Enter OTP",
    step2Subtitle: "We sent a 6-digit code to",
    otpExpires: "OTP expires in",
    resendOTP: "Resend OTP",
    verifying: "Verifying...",
    verifyOTP: "Verify OTP",
    invalidOTP: "Invalid OTP.",
    // Step 3
    newPassword: "New password",
    step3Subtitle: "Choose a strong password — at least 6 characters.",
    newPasswordLabel: "New Password",
    confirmPassword: "Confirm Password",
    passwordMismatch: "Passwords do not match.",
    resetting: "Resetting...",
    resetPassword: "Reset password",
    // Success
    passwordUpdated: "Password updated!",
    successSubtitle:
      "Your password has been reset successfully. You can now sign in.",
    goToSignIn: "Go to sign in",
    // Errors
    genericError: "Something went wrong.",
  },
  ar: {
    backToSignIn: "العودة لتسجيل الدخول",
    steps: ["الهاتف", "الرمز", "كلمة المرور"],
    // Step 1
    forgotPassword: "نسيت كلمة المرور؟",
    step1Subtitle: "أدخل رقم هاتفك وسنرسل لك رمزاً مكوناً من 6 أرقام.",
    phoneNumber: "رقم الهاتف",
    sendingOTP: "جارٍ الإرسال...",
    sendOTP: "إرسال الرمز",
    // Step 2
    enterOTP: "أدخل الرمز",
    step2Subtitle: "أرسلنا رمزاً مكوناً من 6 أرقام إلى",
    otpExpires: "ينتهي الرمز خلال",
    resendOTP: "إعادة إرسال الرمز",
    verifying: "جارٍ التحقق...",
    verifyOTP: "تحقق من الرمز",
    invalidOTP: "رمز غير صحيح.",
    // Step 3
    newPassword: "كلمة المرور الجديدة",
    step3Subtitle: "اختر كلمة مرور قوية — 6 أحرف على الأقل.",
    newPasswordLabel: "كلمة المرور الجديدة",
    confirmPassword: "تأكيد كلمة المرور",
    passwordMismatch: "كلمتا المرور غير متطابقتين.",
    resetting: "جارٍ الإعادة...",
    resetPassword: "إعادة تعيين كلمة المرور",
    // Success
    passwordUpdated: "تم تحديث كلمة المرور!",
    successSubtitle:
      "تمت إعادة تعيين كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول.",
    goToSignIn: "الذهاب لتسجيل الدخول",
    // Errors
    genericError: "حدث خطأ ما.",
  },
};

// ── Step indicator ────────────────────────────────────────────
function Steps({ current, labels }) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {labels.map((label, i) => {
        const idx = i + 1;
        const done = idx < current;
        const active = idx === current;
        return (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all duration-300
                  ${
                    done
                      ? "bg-blue-600 border-blue-600 text-white"
                      : active
                        ? "border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40"
                        : "border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 bg-white dark:bg-gray-800"
                  }`}
              >
                {done ? <CheckCircle2 size={16} /> : idx}
              </div>
              <span
                className={`text-xs font-medium transition-colors duration-300
                  ${active ? "text-blue-600 dark:text-blue-400" : done ? "text-blue-500" : "text-gray-400 dark:text-gray-600"}`}
              >
                {label}
              </span>
            </div>
            {i < labels.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 mb-5 transition-colors duration-500 rounded
                ${done ? "bg-blue-500" : "bg-gray-200 dark:bg-gray-700"}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── OTP input ─────────────────────────────────────────────────
function OTPInput({ value, onChange }) {
  const refs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];
  const digits = value.split("").concat(Array(6).fill("")).slice(0, 6);

  const handleKey = (i, e) => {
    if (e.key === "Backspace") {
      const next = digits
        .map((d, idx) => (idx === i ? "" : d))
        .join("")
        .padEnd(6, "")
        .slice(0, 6);
      onChange(next.trimEnd());
      if (i > 0) refs[i - 1].current?.focus();
      return;
    }
    if (!/^\d$/.test(e.key)) return;
    const next = digits
      .map((d, idx) => (idx === i ? e.key : d))
      .join("")
      .slice(0, 6);
    onChange(next);
    if (i < 5) refs[i + 1].current?.focus();
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    onChange(text);
    refs[Math.min(text.length, 5)].current?.focus();
    e.preventDefault();
  };

  return (
    <div className="flex gap-2 justify-center" dir="ltr">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={refs[i]}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          onChange={() => {}}
          className={`w-11 text-center text-xl font-bold rounded-xl border-2 transition-all duration-150
            bg-white dark:bg-gray-800 text-gray-900 dark:text-white
            focus:outline-none focus:border-blue-500 dark:focus:border-blue-400
            ${digit ? "border-blue-400 dark:border-blue-500" : "border-gray-200 dark:border-gray-700"}`}
          style={{ height: "52px" }}
        />
      ))}
    </div>
  );
}

// ── Countdown ─────────────────────────────────────────────────
function Countdown({ seconds, onResend, canResend, t }) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  return (
    <div className="text-center text-sm text-gray-500 dark:text-gray-400">
      {canResend ? (
        <button
          onClick={onResend}
          className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
        >
          {t.resendOTP}
        </button>
      ) : (
        <>
          {t.otpExpires}{" "}
          <span
            className="font-mono font-semibold text-gray-700 dark:text-gray-300"
            dir="ltr"
          >
            {mins}:{secs}
          </span>
        </>
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────
export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [countdown, setCountdown] = useState(600);
  const [done, setDone] = useState(false);

  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang } = useLang();
  const t = translations[lang];
  const isRTL = lang === "ar";

  const forgotPw = useForgotPassword();
  const verifyOtp = useVerifyOTP();
  const resetPw = useResetPassword();

  useEffect(() => {
    if (step !== 2) return;
    setCountdown(600);
    const id = setInterval(
      () => setCountdown((c) => (c <= 1 ? (clearInterval(id), 0) : c - 1)),
      1000,
    );
    return () => clearInterval(id);
  }, [step]);

  const handleSendOTP = (e) => {
    e.preventDefault();
    forgotPw.mutate({ phoneNumber }, { onSuccess: () => setStep(2) });
  };

  const handleVerifyOTP = (e) => {
    e.preventDefault();
    verifyOtp.mutate(
      { phoneNumber, otp },
      {
        onSuccess: (res) => {
          setResetToken(res.data.resetToken);
          setStep(3);
        },
      },
    );
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return;
    resetPw.mutate(
      { resetToken, newPassword },
      { onSuccess: () => setDone(true) },
    );
  };

  const inputClass =
    "w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-shadow";

  const btnClass =
    "w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors";

  // ── Success screen
  if (done) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2
              size={32}
              className="text-green-600 dark:text-green-400"
            />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            {t.passwordUpdated}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            {t.successSubtitle}
          </p>
          <button onClick={() => navigate("/login")} className={btnClass}>
            {t.goToSignIn}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      {/* Header */}
      <header className="h-14 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 flex items-center justify-between px-6">
        <Link
          to="/login"
          className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          {isRTL ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
          {t.backToSignIn}
        </Link>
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

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm p-8">
            <Steps current={step} labels={t.steps} />

            {/* ── Step 1: Phone number ── */}
            {step === 1 && (
              <>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {t.forgotPassword}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  {t.step1Subtitle}
                </p>
                <form onSubmit={handleSendOTP} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      {t.phoneNumber}
                    </label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="01012345678"
                      required
                      className={inputClass}
                      dir="ltr"
                    />
                  </div>
                  {forgotPw.isError && (
                    <p className="text-sm text-red-500 dark:text-red-400">
                      {forgotPw.error?.response?.data?.error ?? t.genericError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={forgotPw.isPending}
                    className={btnClass}
                  >
                    {forgotPw.isPending ? t.sendingOTP : t.sendOTP}
                  </button>
                </form>
              </>
            )}

            {/* ── Step 2: OTP ── */}
            {step === 2 && (
              <>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {t.enterOTP}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  {t.step2Subtitle}{" "}
                  <span
                    className="font-medium text-gray-900 dark:text-white"
                    dir="ltr"
                  >
                    {phoneNumber}
                  </span>
                  .
                </p>
                <form onSubmit={handleVerifyOTP} className="space-y-5">
                  <OTPInput value={otp} onChange={setOtp} />
                  <Countdown
                    seconds={countdown}
                    canResend={countdown === 0}
                    t={t}
                    onResend={() => {
                      forgotPw.mutate(
                        { phoneNumber },
                        { onSuccess: () => setCountdown(600) },
                      );
                    }}
                  />
                  {verifyOtp.isError && (
                    <p className="text-sm text-red-500 dark:text-red-400 text-center">
                      {verifyOtp.error?.response?.data?.error ?? t.invalidOTP}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={otp.length < 6 || verifyOtp.isPending}
                    className={btnClass}
                  >
                    {verifyOtp.isPending ? t.verifying : t.verifyOTP}
                  </button>
                </form>
              </>
            )}

            {/* ── Step 3: New password ── */}
            {step === 3 && (
              <>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {t.newPassword}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  {t.step3Subtitle}
                </p>
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      {t.newPasswordLabel}
                    </label>
                    <div className="relative">
                      <input
                        type={showNew ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        minLength={6}
                        className={`${inputClass} pe-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew((p) => !p)}
                        className="absolute end-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      {t.confirmPassword}
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirm ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className={`${inputClass} pe-11 ${
                          confirmPassword && confirmPassword !== newPassword
                            ? "border-red-400 dark:border-red-500 focus:ring-red-400"
                            : ""
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((p) => !p)}
                        className="absolute end-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {confirmPassword && confirmPassword !== newPassword && (
                      <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                        {t.passwordMismatch}
                      </p>
                    )}
                  </div>
                  {resetPw.isError && (
                    <p className="text-sm text-red-500 dark:text-red-400">
                      {resetPw.error?.response?.data?.error ?? t.genericError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={
                      resetPw.isPending ||
                      newPassword.length < 6 ||
                      newPassword !== confirmPassword
                    }
                    className={btnClass}
                  >
                    {resetPw.isPending ? t.resetting : t.resetPassword}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
