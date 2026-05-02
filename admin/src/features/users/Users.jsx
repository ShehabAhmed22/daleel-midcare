import { useState } from "react";
import { useTheme } from "../../app/providers/ThemeProvider";
import { useLang } from "../../app/providers/I18nProvider";
import {
  useUsers,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
} from "./users.query";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  X,
  Loader,
  Upload,
  Shield,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import clsx from "clsx";
import upload from "../../upload";

const ROLE_OPTIONS = ["USER", "ADMIN"];
const TYPE_OPTIONS = ["NORMAL", "SERVICE_PROVIDER"];

const EMPTY_FORM = {
  username: "",
  email: "",
  password: "",
  profilePic: "",
  phoneNumber: "",
  whatsAppNumber: "",
  address: "",
  typeofUser: "NORMAL",
  role: "USER",
};

export default function UsersPage() {
  const { theme } = useTheme();
  const { lang } = useLang();
  const isDark = theme === "dark";

  // ── State ──────────────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  // ── Hooks ──────────────────────────────────────────────────────────────
  const { data = { users: [], pagination: {} }, isLoading } = useUsers({
    search,
    role: roleFilter || undefined,
    page,
    limit: 10,
  });
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const deleteMutation = useDeleteUser();

  // ── Helpers ────────────────────────────────────────────────────────────
  const f = (key, ar, en) => (lang === "ar" ? ar : en);

  const t = (key) =>
    ({
      users: f(key, "المستخدمون", "Users"),
      add: f(key, "إضافة مستخدم", "Add User"),
      edit: f(key, "تعديل", "Edit"),
      delete: f(key, "حذف", "Delete"),
      search: f(key, "بحث...", "Search..."),
      username: f(key, "اسم المستخدم", "Username"),
      email: f(key, "البريد الإلكتروني", "Email"),
      password: f(key, "كلمة المرور", "Password"),
      phone: f(key, "رقم الهاتف", "Phone Number"),
      whatsapp: f(key, "واتساب", "WhatsApp"),
      address: f(key, "العنوان", "Address"),
      typeofUser: f(key, "نوع المستخدم", "User Type"),
      role: f(key, "الصلاحية", "Role"),
      profilePic: f(key, "صورة الملف الشخصي", "Profile Picture"),
      save: f(key, "حفظ", "Save"),
      cancel: f(key, "إلغاء", "Cancel"),
      confirmDelete: f(
        key,
        "هل أنت متأكد من الحذف؟",
        "Are you sure you want to delete this user?",
      ),
      noUsers: f(key, "لا يوجد مستخدمون", "No users found"),
      loading: f(key, "جاري التحميل...", "Loading..."),
      allRoles: f(key, "كل الصلاحيات", "All Roles"),
      uploading: f(key, "جاري الرفع...", "Uploading..."),
      clickUpload: f(key, "انقر لرفع صورة", "Click to upload image"),
      remove: f(key, "إزالة", "Remove"),
      previous: f(key, "السابق", "Previous"),
      next: f(key, "التالي", "Next"),
      leaveBlank: f(
        key,
        "اتركه فارغاً لعدم التغيير",
        "Leave blank to keep current",
      ),
    })[key] ?? key;

  // ── Modal ──────────────────────────────────────────────────────────────
  const handleOpenModal = (user = null) => {
    if (user) {
      setEditingId(user.id);
      setForm({
        username: user.username ?? "",
        email: user.email ?? "",
        password: "", // never pre-fill password
        profilePic: user.profilePic ?? "",
        phoneNumber: user.phoneNumber ?? "",
        whatsAppNumber: user.whatsAppNumber ?? "",
        address: user.address ?? "",
        typeofUser: user.typeofUser ?? "NORMAL",
        role: user.role ?? "USER",
      });
    } else {
      setEditingId(null);
      setForm(EMPTY_FORM);
    }
    setIsOpen(true);
  };

  const handleCloseModal = () => {
    setIsOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      // don't send empty password on update
      if (editingId && !payload.password) delete payload.password;

      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, ...payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      handleCloseModal();
    } catch (err) {
      console.error("Error saving user:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMutation.mutateAsync(id);
      setDeleteConfirm(null);
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImageUploading(true);
      const url = await upload(file);
      if (url) setForm((f) => ({ ...f, profilePic: url }));
    } catch (err) {
      console.error("Image upload failed:", err);
    } finally {
      setImageUploading(false);
    }
  };

  // ── Shared input classes ───────────────────────────────────────────────
  const inputCls = clsx(
    "w-full px-3 py-2 rounded-lg border outline-none transition-colors text-sm",
    isDark
      ? "border-slate-600 bg-slate-700 text-slate-100 focus:border-blue-500"
      : "border-slate-300 bg-slate-50 text-slate-900 focus:border-blue-500",
  );
  const labelCls = clsx(
    "block text-sm font-medium mb-1",
    isDark ? "text-slate-300" : "text-slate-700",
  );

  // ── Role badge ─────────────────────────────────────────────────────────
  const RoleBadge = ({ role }) => (
    <span
      className={clsx(
        "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium",
        role === "ADMIN"
          ? isDark
            ? "bg-purple-600/20 text-purple-300"
            : "bg-purple-100 text-purple-700"
          : isDark
            ? "bg-slate-600 text-slate-300"
            : "bg-slate-100 text-slate-600",
      )}
    >
      {role === "ADMIN" && <Shield size={10} />}
      {role}
    </span>
  );

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div
      className={clsx(
        "min-h-screen transition-colors",
        isDark ? "bg-slate-900 text-slate-100" : "bg-white text-slate-900",
      )}
    >
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">{t("users")}</h1>
          <button
            onClick={() => handleOpenModal()}
            className={clsx(
              "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors",
              isDark
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-blue-500 hover:bg-blue-600 text-white",
            )}
          >
            <Plus size={20} />
            {t("add")}
          </button>
        </div>

        {/* Filters row */}
        <div className="flex gap-3 mb-6 flex-wrap">
          {/* Search */}
          <div
            className={clsx(
              "flex-1 min-w-[200px] flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors",
              isDark
                ? "border-slate-600 bg-slate-800"
                : "border-slate-300 bg-slate-50",
            )}
          >
            <Search size={18} className="text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder={t("search")}
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm"
            />
            {search && (
              <button
                onClick={() => handleSearch("")}
                className="p-1 hover:bg-slate-600/20 rounded"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Role filter */}
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className={clsx(
              "px-3 py-2 rounded-lg border outline-none text-sm transition-colors",
              isDark
                ? "border-slate-600 bg-slate-800 text-slate-100"
                : "border-slate-300 bg-slate-50 text-slate-900",
            )}
          >
            <option value="">{t("allRoles")}</option>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div
          className={clsx(
            "rounded-lg border overflow-hidden",
            isDark ? "border-slate-700" : "border-slate-200",
          )}
        >
          {/* Table header */}
          <div
            className={clsx(
              "grid grid-cols-[auto_1fr_1fr_auto_auto_auto] gap-4 items-center px-4 py-3 text-xs font-semibold uppercase tracking-wide",
              isDark
                ? "bg-slate-700/60 text-slate-400"
                : "bg-slate-50 text-slate-500",
            )}
          >
            <span></span>
            <span>
              {t("username")} / {t("email")}
            </span>
            <span>{t("phone")}</span>
            <span>{t("typeofUser")}</span>
            <span>{t("role")}</span>
            <span></span>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center h-40 gap-2">
              <Loader size={20} className="animate-spin" />
              <span className="text-sm">{t("loading")}</span>
            </div>
          ) : data.users?.length === 0 ? (
            <div
              className={clsx(
                "text-center py-12 text-sm",
                isDark ? "text-slate-400" : "text-slate-500",
              )}
            >
              {t("noUsers")}
            </div>
          ) : (
            data.users?.map((user) => (
              <div
                key={user.id}
                className={clsx(
                  "grid grid-cols-[auto_1fr_1fr_auto_auto_auto] gap-4 items-center px-4 py-3 border-t transition-colors",
                  isDark
                    ? "border-slate-700 hover:bg-slate-700/40"
                    : "border-slate-100 hover:bg-slate-50",
                )}
              >
                {/* Avatar */}
                {user.profilePic ? (
                  <img
                    src={user.profilePic}
                    alt={user.username}
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div
                    className={clsx(
                      "w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-sm font-bold",
                      isDark
                        ? "bg-slate-700 text-slate-400"
                        : "bg-slate-200 text-slate-600",
                    )}
                  >
                    {user.username?.[0]?.toUpperCase()}
                  </div>
                )}

                {/* Username + email */}
                <div className="min-w-0">
                  <p
                    className={clsx(
                      "font-medium truncate",
                      isDark ? "text-slate-100" : "text-slate-900",
                    )}
                  >
                    {user.username}
                  </p>
                  <p
                    className={clsx(
                      "text-xs truncate flex items-center gap-1",
                      isDark ? "text-slate-400" : "text-slate-500",
                    )}
                  >
                    <Mail size={11} />
                    {user.email}
                  </p>
                </div>

                {/* Phone */}
                <div className="min-w-0">
                  <p
                    className={clsx(
                      "text-sm flex items-center gap-1 truncate",
                      isDark ? "text-slate-300" : "text-slate-700",
                    )}
                  >
                    <Phone size={12} />
                    {user.phoneNumber}
                  </p>
                  {user.address && (
                    <p
                      className={clsx(
                        "text-xs truncate flex items-center gap-1 mt-0.5",
                        isDark ? "text-slate-400" : "text-slate-500",
                      )}
                    >
                      <MapPin size={11} />
                      {user.address}
                    </p>
                  )}
                </div>

                {/* Type */}
                <span
                  className={clsx(
                    "text-xs px-2 py-1 rounded font-medium whitespace-nowrap",
                    isDark
                      ? "bg-slate-700 text-slate-300"
                      : "bg-slate-100 text-slate-600",
                  )}
                >
                  {user.typeofUser}
                </span>

                {/* Role */}
                <RoleBadge role={user.role} />

                {/* Actions */}
                {/* <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleOpenModal(user)}
                    className={clsx(
                      "p-2 rounded transition-colors",
                      isDark
                        ? "hover:bg-blue-600/20 text-blue-400"
                        : "hover:bg-blue-100 text-blue-600",
                    )}
                    title={t("edit")}
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(user.id)}
                    className={clsx(
                      "p-2 rounded transition-colors",
                      isDark
                        ? "hover:bg-red-600/20 text-red-400"
                        : "hover:bg-red-100 text-red-600",
                    )}
                    title={t("delete")}
                  >
                    <Trash2 size={15} />
                  </button>
                </div> */}
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {data.pagination?.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <p
              className={clsx(
                "text-sm",
                isDark ? "text-slate-400" : "text-slate-600",
              )}
            >
              {lang === "ar"
                ? `الصفحة ${page} من ${data.pagination.totalPages}`
                : `Page ${page} of ${data.pagination.totalPages}`}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className={clsx(
                  "px-4 py-2 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                  isDark
                    ? "bg-slate-700 hover:bg-slate-600 text-slate-100"
                    : "bg-slate-200 hover:bg-slate-300 text-slate-900",
                )}
              >
                {t("previous")}
              </button>
              <div className="flex gap-1">
                {Array.from(
                  { length: data.pagination.totalPages },
                  (_, i) => i + 1,
                ).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={clsx(
                      "w-9 h-9 rounded-lg text-sm font-medium transition-colors",
                      page === p
                        ? "bg-blue-500 text-white"
                        : isDark
                          ? "bg-slate-700 hover:bg-slate-600 text-slate-100"
                          : "bg-slate-200 hover:bg-slate-300 text-slate-900",
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                onClick={() =>
                  setPage((p) => Math.min(data.pagination.totalPages, p + 1))
                }
                disabled={page === data.pagination.totalPages}
                className={clsx(
                  "px-4 py-2 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                  isDark
                    ? "bg-slate-700 hover:bg-slate-600 text-slate-100"
                    : "bg-slate-200 hover:bg-slate-300 text-slate-900",
                )}
              >
                {t("next")}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Create / Edit Modal ──────────────────────────────────────────── */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
          onClick={handleCloseModal}
        >
          <div
            className={clsx(
              "w-full max-w-lg rounded-xl p-6 shadow-xl max-h-[90vh] overflow-y-auto",
              isDark ? "bg-slate-800" : "bg-white",
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold mb-5">
              {editingId ? t("edit") : t("add")}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Profile picture */}
              <div>
                <label className={labelCls}>{t("profilePic")}</label>
                {form.profilePic && (
                  <div className="mb-3 flex items-end gap-3">
                    <img
                      src={form.profilePic}
                      alt="preview"
                      className="w-16 h-16 rounded-full object-cover border-2 border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, profilePic: "" }))}
                      className={clsx(
                        "px-3 py-1 rounded text-sm font-medium transition-colors",
                        isDark
                          ? "bg-red-600/20 hover:bg-red-600/30 text-red-400"
                          : "bg-red-100 hover:bg-red-200 text-red-600",
                      )}
                    >
                      {t("remove")}
                    </button>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={imageUploading}
                  className="hidden"
                  id="avatar-upload"
                />
                <label
                  htmlFor="avatar-upload"
                  className={clsx(
                    "flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg border-2 border-dashed cursor-pointer transition-colors text-sm",
                    imageUploading && "opacity-60 cursor-not-allowed",
                    isDark
                      ? "border-slate-600 hover:border-blue-500 hover:bg-blue-500/10"
                      : "border-slate-300 hover:border-blue-500 hover:bg-blue-50",
                  )}
                >
                  {imageUploading ? (
                    <>
                      <Loader size={18} className="animate-spin" />
                      {t("uploading")}
                    </>
                  ) : (
                    <>
                      <Upload size={18} />
                      {t("clickUpload")}
                    </>
                  )}
                </label>
              </div>

              {/* 2-col grid for short fields */}
              <div className="grid grid-cols-2 gap-4">
                {/* Username */}
                <div>
                  <label className={labelCls}>{t("username")} *</label>
                  <input
                    type="text"
                    value={form.username}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, username: e.target.value }))
                    }
                    className={inputCls}
                    placeholder="john_doe"
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label className={labelCls}>{t("email")} *</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                    className={inputCls}
                    placeholder="john@example.com"
                    required
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className={labelCls}>{t("phone")} *</label>
                  <input
                    type="text"
                    value={form.phoneNumber}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, phoneNumber: e.target.value }))
                    }
                    className={inputCls}
                    placeholder="+201234567890"
                    required
                  />
                </div>

                {/* WhatsApp */}
                <div>
                  <label className={labelCls}>{t("whatsapp")}</label>
                  <input
                    type="text"
                    value={form.whatsAppNumber}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, whatsAppNumber: e.target.value }))
                    }
                    className={inputCls}
                    placeholder="+201234567890"
                  />
                </div>

                {/* User Type */}
                <div>
                  <label className={labelCls}>{t("typeofUser")} *</label>
                  <select
                    value={form.typeofUser}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, typeofUser: e.target.value }))
                    }
                    className={inputCls}
                    required
                  >
                    {TYPE_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Role */}
                <div>
                  <label className={labelCls}>{t("role")}</label>
                  <select
                    value={form.role}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, role: e.target.value }))
                    }
                    className={inputCls}
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className={labelCls}>
                  {t("password")}{" "}
                  {editingId && (
                    <span
                      className={clsx(
                        "font-normal text-xs",
                        isDark ? "text-slate-400" : "text-slate-500",
                      )}
                    >
                      — {t("leaveBlank")}
                    </span>
                  )}
                  {!editingId && " *"}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                  className={inputCls}
                  placeholder="••••••••"
                  required={!editingId}
                />
              </div>

              {/* Address */}
              <div>
                <label className={labelCls}>{t("address")}</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, address: e.target.value }))
                  }
                  className={inputCls}
                  placeholder="Cairo, Egypt"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                  className={clsx(
                    "flex-1 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2",
                    isDark
                      ? "bg-blue-600 hover:bg-blue-700 text-white"
                      : "bg-blue-500 hover:bg-blue-600 text-white",
                  )}
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader size={16} className="animate-spin" />
                  )}
                  {t("save")}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className={clsx(
                    "flex-1 py-2 rounded-lg font-medium transition-colors",
                    isDark
                      ? "bg-slate-700 hover:bg-slate-600 text-slate-100"
                      : "bg-slate-200 hover:bg-slate-300 text-slate-900",
                  )}
                >
                  {t("cancel")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ───────────────────────────────────────────────── */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
          onClick={() => setDeleteConfirm(null)}
        >
          <div
            className={clsx(
              "w-full max-w-sm rounded-xl p-6 shadow-xl",
              isDark ? "bg-slate-800" : "bg-white",
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={clsx(
                "w-12 h-12 rounded-full flex items-center justify-center mb-4",
                isDark ? "bg-red-600/20" : "bg-red-100",
              )}
            >
              <Trash2
                size={22}
                className={isDark ? "text-red-400" : "text-red-600"}
              />
            </div>
            <h2
              className={clsx(
                "text-lg font-bold mb-1",
                isDark ? "text-slate-100" : "text-slate-900",
              )}
            >
              {t("delete")}?
            </h2>
            <p
              className={clsx(
                "mb-5 text-sm",
                isDark ? "text-slate-400" : "text-slate-600",
              )}
            >
              {t("confirmDelete")}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleteMutation.isPending}
                className={clsx(
                  "flex-1 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2",
                  isDark
                    ? "bg-red-600 hover:bg-red-700 text-white"
                    : "bg-red-500 hover:bg-red-600 text-white",
                )}
              >
                {deleteMutation.isPending && (
                  <Loader size={16} className="animate-spin" />
                )}
                {t("delete")}
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className={clsx(
                  "flex-1 py-2 rounded-lg font-medium transition-colors",
                  isDark
                    ? "bg-slate-700 hover:bg-slate-600 text-slate-100"
                    : "bg-slate-200 hover:bg-slate-300 text-slate-900",
                )}
              >
                {t("cancel")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
