import { useState, useCallback } from "react";
import { useTheme } from "../../app/providers/ThemeProvider";
import { useLang } from "../../app/providers/I18nProvider";
import {
  Moon,
  Sun,
  Globe,
  Plus,
  ChevronDown,
  ChevronRight,
  Edit2,
  Trash2,
  FolderPlus,
  Loader2,
  X,
  AlertTriangle,
  Layers,
  Package,
  User,
  Search,
  RefreshCw,
  Upload,
} from "lucide-react";
import {
  useRootCategories,
  useExpandCategory,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "../categories/category.query";
import upload from "../../upload";

// ─── i18n ──────────────────────────────────────────────────────────────────────
const translations = {
  en: {
    title: "Categories",
    addCategory: "Add Category",
    search: "Search...",
    subCategories: "Sub-categories",
    things: "Things",
    providers: "Providers",
    noCategories: "No categories found",
    loadingChildren: "Loading...",
    editCategory: "Edit Category",
    deleteCategory: "Delete Category",
    addSubCategory: "Add Sub-category",
    createCategory: "Create Category",
    name: "Name",
    description: "Description",
    image: "Image",
    parentCategory: "Parent Category",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    confirmDelete: "Are you sure you want to delete",
    cannotUndo: "This action cannot be undone.",
    active: "Active",
    inactive: "Inactive",
    noItems: "Nothing here yet",
    refresh: "Refresh",
    required: "Name is required",
    uploading: "Uploading...",
    clickUpload: "Click to upload image",
    removeImage: "Remove",
  },
  ar: {
    title: "الفئات",
    addCategory: "إضافة فئة",
    search: "بحث...",
    subCategories: "الفئات الفرعية",
    things: "الأماكن",
    providers: "مقدمو الخدمات",
    noCategories: "لا توجد فئات",
    loadingChildren: "جاري التحميل...",
    editCategory: "تعديل الفئة",
    deleteCategory: "حذف الفئة",
    addSubCategory: "إضافة فئة فرعية",
    createCategory: "إنشاء فئة",
    name: "الاسم",
    description: "الوصف",
    image: "الصورة",
    parentCategory: "الفئة الأم",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    confirmDelete: "هل أنت متأكد من حذف",
    cannotUndo: "لا يمكن التراجع عن هذا الإجراء.",
    active: "نشط",
    inactive: "غير نشط",
    noItems: "لا يوجد شيء هنا بعد",
    refresh: "تحديث",
    required: "الاسم مطلوب",
    uploading: "جاري الرفع...",
    clickUpload: "انقر لرفع صورة",
    removeImage: "إزالة",
  },
};

// ─── Helpers ───────────────────────────────────────────────────────────────────
const Avatar = ({ src, name, size = 36 }) => {
  if (src)
    return (
      <img
        src={src}
        alt={name}
        style={{ width: size, height: size }}
        className="rounded-lg object-cover shrink-0"
      />
    );
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-lg flex items-center justify-center text-xs font-bold shrink-0
        bg-[var(--accent)] text-white"
    >
      {name?.[0]?.toUpperCase() ?? "?"}
    </div>
  );
};

const Badge = ({ count, label, icon: Icon, color = "default" }) => {
  const colors = {
    default: "bg-[var(--badge-bg)] text-[var(--badge-text)]",
    blue: "bg-blue-500/10 text-blue-400",
    green: "bg-emerald-500/10 text-emerald-400",
    purple: "bg-purple-500/10 text-purple-400",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${colors[color]}`}
    >
      {Icon && <Icon size={11} />}
      {count} {label}
    </span>
  );
};

const ActionBtn = ({ icon: Icon, color, onClick, title }) => {
  const colors = {
    emerald:
      "hover:bg-emerald-500/15 hover:text-emerald-400 text-[var(--muted)]",
    blue: "hover:bg-blue-500/15 hover:text-blue-400 text-[var(--muted)]",
    red: "hover:bg-red-500/15 hover:text-red-400 text-[var(--muted)]",
  };
  return (
    <button
      title={title}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`p-1.5 rounded-lg transition ${colors[color]}`}
    >
      <Icon size={14} />
    </button>
  );
};

// ─── Modal ─────────────────────────────────────────────────────────────────────
function Modal({ open, onClose, title, isDark, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      {/* Panel — fully opaque, never transparent */}
      <div
        className="relative z-10 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
        style={{
          backgroundColor: isDark ? "#1e2736" : "#ffffff",
          border: isDark ? "1px solid #2d3a4f" : "1px solid #e2e8f0",
        }}
      >
        {/* Modal header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{
            borderColor: isDark ? "#2d3a4f" : "#e2e8f0",
            backgroundColor: isDark ? "#1a2133" : "#f8fafc",
          }}
        >
          <h2
            className="text-base font-semibold"
            style={{ color: isDark ? "#e8eaf0" : "#1e293b" }}
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: isDark ? "#6b7280" : "#64748b" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = isDark
                ? "rgba(255,255,255,0.08)"
                : "rgba(0,0,0,0.06)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            <X size={18} />
          </button>
        </div>
        {/* Modal body */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ─── Image Upload Field ────────────────────────────────────────────────────────
function ImageUploadField({ value, onChange, t, isDark }) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const url = await upload(file);
      if (url) onChange(url);
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
      // reset input so same file can be re-selected
      e.target.value = "";
    }
  };

  const inputId = `cat-img-${Math.random().toString(36).slice(2)}`;

  return (
    <div>
      <label
        className="block text-sm font-medium mb-1.5"
        style={{ color: isDark ? "#9ca3af" : "#475569" }}
      >
        {t.image}
      </label>

      {/* Preview */}
      {value && (
        <div className="mb-3 flex items-end gap-3">
          <img
            src={value}
            alt="preview"
            className="w-full h-36 rounded-xl object-cover"
            style={{
              border: `2px solid ${isDark ? "#3b82f6" : "#3b82f6"}`,
            }}
          />
          <button
            type="button"
            onClick={() => onChange("")}
            className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{
              backgroundColor: isDark
                ? "rgba(239,68,68,0.15)"
                : "rgba(239,68,68,0.1)",
              color: isDark ? "#f87171" : "#dc2626",
            }}
          >
            {t.removeImage}
          </button>
        </div>
      )}

      {/* Upload trigger */}
      <input
        type="file"
        accept="image/*"
        id={inputId}
        className="hidden"
        onChange={handleFile}
        disabled={uploading}
      />
      <label
        htmlFor={inputId}
        className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl
          border-2 border-dashed cursor-pointer transition-colors text-sm select-none"
        style={{
          borderColor: isDark ? "#374151" : "#cbd5e1",
          color: isDark ? "#6b7280" : "#64748b",
          opacity: uploading ? 0.6 : 1,
          cursor: uploading ? "not-allowed" : "pointer",
        }}
        onMouseEnter={(e) => {
          if (!uploading) {
            e.currentTarget.style.borderColor = "#3b82f6";
            e.currentTarget.style.backgroundColor = isDark
              ? "rgba(59,130,246,0.08)"
              : "rgba(59,130,246,0.05)";
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = isDark ? "#374151" : "#cbd5e1";
          e.currentTarget.style.backgroundColor = "transparent";
        }}
      >
        {uploading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            {t.uploading}
          </>
        ) : (
          <>
            <Upload size={16} />
            {t.clickUpload}
          </>
        )}
      </label>
    </div>
  );
}

// ─── Category Form ─────────────────────────────────────────────────────────────
function CategoryForm({
  initial = {},
  onSubmit,
  onCancel,
  loading,
  t,
  parentLabel,
  isDark,
}) {
  const [form, setForm] = useState({
    name: initial.name ?? "",
    desc: initial.desc ?? "",
    image: initial.image ?? "",
  });
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError(t.required);
      return;
    }
    setError("");
    onSubmit(form);
  };

  const inputStyle = {
    backgroundColor: isDark ? "#111827" : "#f8fafc",
    borderColor: isDark ? "#2d3a4f" : "#e2e8f0",
    color: isDark ? "#e8eaf0" : "#1e293b",
  };

  const labelStyle = {
    color: isDark ? "#9ca3af" : "#475569",
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {parentLabel && (
        <div
          className="px-3 py-2 rounded-lg text-sm"
          style={{
            backgroundColor: isDark
              ? "rgba(59,130,246,0.12)"
              : "rgba(59,130,246,0.08)",
            color: "#3b82f6",
          }}
        >
          {t.parentCategory}: <strong>{parentLabel}</strong>
        </div>
      )}

      {/* Name */}
      <div>
        <label className="block text-sm font-medium mb-1.5" style={labelStyle}>
          {t.name} *
        </label>
        <input
          className="w-full px-3 py-2 rounded-lg border outline-none transition text-sm
            focus:ring-2 focus:ring-blue-500/40"
          style={inputStyle}
          value={form.name}
          onChange={set("name")}
          placeholder={t.name}
        />
        {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium mb-1.5" style={labelStyle}>
          {t.description}
        </label>
        <textarea
          rows={3}
          className="w-full px-3 py-2 rounded-lg border outline-none transition text-sm resize-none
            focus:ring-2 focus:ring-blue-500/40"
          style={inputStyle}
          value={form.desc}
          onChange={set("desc")}
          placeholder={t.description}
        />
      </div>

      {/* Image Upload */}
      <ImageUploadField
        value={form.image}
        onChange={(url) => setForm((f) => ({ ...f, image: url }))}
        t={t}
        isDark={isDark}
      />

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl
            font-semibold transition disabled:opacity-50"
          style={{
            backgroundColor: "#3b82f6",
            color: "#fff",
          }}
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          {t.save}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-xl font-medium transition"
          style={{
            backgroundColor: isDark ? "#252d3d" : "#f1f5f9",
            color: isDark ? "#e8eaf0" : "#1e293b",
            border: `1px solid ${isDark ? "#2d3a4f" : "#e2e8f0"}`,
          }}
        >
          {t.cancel}
        </button>
      </div>
    </form>
  );
}

// ─── Delete Confirm ────────────────────────────────────────────────────────────
function DeleteConfirm({ name, onConfirm, onCancel, loading, t, isDark }) {
  return (
    <div className="space-y-4">
      <div className="flex gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
        <AlertTriangle size={20} className="text-red-400 shrink-0 mt-0.5" />
        <p
          className="text-sm"
          style={{ color: isDark ? "#e8eaf0" : "#1e293b" }}
        >
          {t.confirmDelete} <strong>"{name}"</strong>? {t.cannotUndo}
        </p>
      </div>
      <div className="flex gap-3">
        <button
          onClick={onConfirm}
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl
            bg-red-500 text-white font-semibold hover:bg-red-600 transition disabled:opacity-50"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          {t.delete}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-xl font-medium transition"
          style={{
            backgroundColor: isDark ? "#252d3d" : "#f1f5f9",
            color: isDark ? "#e8eaf0" : "#1e293b",
            border: `1px solid ${isDark ? "#2d3a4f" : "#e2e8f0"}`,
          }}
        >
          {t.cancel}
        </button>
      </div>
    </div>
  );
}

// ─── Expanded Children Panel ───────────────────────────────────────────────────
function ExpandedPanel({
  categoryId,
  t,
  depth = 1,
  onAddSub,
  onEdit,
  onDelete,
}) {
  const { data, isLoading, isError, refetch } = useExpandCategory(categoryId);
  const [openSubs, setOpenSubs] = useState({});

  const toggle = (id) => setOpenSubs((prev) => ({ ...prev, [id]: !prev[id] }));

  if (isLoading)
    return (
      <div className="flex items-center gap-2 py-3 px-4 text-[var(--muted)] text-sm">
        <Loader2 size={14} className="animate-spin" /> {t.loadingChildren}
      </div>
    );

  if (isError)
    return (
      <div className="py-3 px-4">
        <button
          onClick={refetch}
          className="flex items-center gap-2 text-red-400 text-sm hover:underline"
        >
          <RefreshCw size={13} /> {t.refresh}
        </button>
      </div>
    );

  const { children = [], things = [], serviceProviders = [] } = data ?? {};
  const hasAnything =
    children.length || things.length || serviceProviders.length;
  const indent = depth * 20;

  return (
    <div className="border-l-2 border-[var(--border)] ml-4">
      {!hasAnything && (
        <p className="text-[var(--muted)] text-xs py-3 px-4">{t.noItems}</p>
      )}

      {children.map((child) => (
        <div key={child.id}>
          <div
            className="flex items-center gap-3 py-2.5 px-4 hover:bg-[var(--hover)] transition group"
            style={{ paddingLeft: indent + 16 }}
          >
            <button
              onClick={() => toggle(child.id)}
              className="p-0.5 text-[var(--muted)] hover:text-[var(--text)] transition"
            >
              {openSubs[child.id] ? (
                <ChevronDown size={14} />
              ) : (
                <ChevronRight size={14} />
              )}
            </button>
            <Avatar src={child.image} name={child.name} size={28} />
            <span className="flex-1 text-sm font-medium text-[var(--text)]">
              {child.name}
            </span>
            <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition">
              <Badge
                count={child._count.children}
                label={t.subCategories}
                color="blue"
              />
              <Badge
                count={child._count.things}
                label={t.things}
                color="green"
              />
              <Badge
                count={child._count.serviceProviders}
                label={t.providers}
                color="purple"
              />
            </div>
            <div className="flex items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition">
              <ActionBtn
                icon={FolderPlus}
                color="emerald"
                onClick={() => onAddSub(child)}
                title={t.addSubCategory}
              />
              <ActionBtn
                icon={Edit2}
                color="blue"
                onClick={() => onEdit(child)}
                title={t.editCategory}
              />
              <ActionBtn
                icon={Trash2}
                color="red"
                onClick={() => onDelete(child)}
                title={t.deleteCategory}
              />
            </div>
          </div>
          {openSubs[child.id] && (
            <ExpandedPanel
              categoryId={child.id}
              t={t}
              depth={depth + 1}
              onAddSub={onAddSub}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          )}
        </div>
      ))}

      {things.length > 0 && (
        <div style={{ paddingLeft: indent + 16 }} className="py-1">
          <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-1 flex items-center gap-1">
            <Package size={11} /> {t.things}
          </p>
          {things.map((thing) => (
            <div
              key={thing.id}
              className="flex items-center gap-3 py-2 hover:bg-[var(--hover)] px-2 rounded-lg transition"
            >
              <Avatar src={thing.image} name={thing.name} size={26} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--text)] truncate">
                  {thing.name}
                </p>
                {thing.address && (
                  <p className="text-xs text-[var(--muted)] truncate">
                    {thing.address}
                  </p>
                )}
              </div>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${thing.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-[var(--badge-bg)] text-[var(--muted)]"}`}
              >
                {thing.isActive ? t.active : t.inactive}
              </span>
            </div>
          ))}
        </div>
      )}

      {serviceProviders.length > 0 && (
        <div style={{ paddingLeft: indent + 16 }} className="py-1">
          <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-1 flex items-center gap-1">
            <User size={11} /> {t.providers}
          </p>
          {serviceProviders.map((sp) => (
            <div
              key={sp.id}
              className="flex items-center gap-3 py-2 hover:bg-[var(--hover)] px-2 rounded-lg transition"
            >
              <Avatar src={sp.profilePic} name={sp.name} size={26} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--text)] truncate">
                  {sp.name}
                </p>
                {sp.serviceType && (
                  <p className="text-xs text-[var(--muted)]">
                    {sp.serviceType.name}
                  </p>
                )}
              </div>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${sp.status === "ACCEPTED" ? "bg-emerald-500/10 text-emerald-400" : sp.status === "PENDING" ? "bg-amber-500/10 text-amber-400" : "bg-red-500/10 text-red-400"}`}
              >
                {sp.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Root Category Row ─────────────────────────────────────────────────────────
function RootCategoryRow({ category, t, onAddSub, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div
        className="flex items-center gap-3 px-4 py-3.5 cursor-pointer group hover:bg-[var(--hover)] transition"
        onClick={() => setExpanded((v) => !v)}
      >
        <button className="p-1 text-[var(--muted)] hover:text-[var(--text)] transition shrink-0">
          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
        <Avatar src={category.image} name={category.name} size={36} />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-[var(--text)] truncate">
            {category.name}
          </p>
          {category.desc && (
            <p className="text-xs text-[var(--muted)] truncate">
              {category.desc}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Badge
            count={category._count.children}
            label={t.subCategories}
            color="blue"
          />
          <Badge
            count={category._count.things}
            label={t.things}
            color="green"
          />
          <Badge
            count={category._count.serviceProviders}
            label={t.providers}
            color="purple"
          />
        </div>
        <div
          className="flex items-center gap-1 ml-1 opacity-0 group-hover:opacity-100 transition shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <ActionBtn
            icon={FolderPlus}
            color="emerald"
            onClick={() => onAddSub(category)}
            title={t.addSubCategory}
          />
          <ActionBtn
            icon={Edit2}
            color="blue"
            onClick={() => onEdit(category)}
            title={t.editCategory}
          />
          <ActionBtn
            icon={Trash2}
            color="red"
            onClick={() => onDelete(category)}
            title={t.deleteCategory}
          />
        </div>
      </div>

      {expanded && (
        <ExpandedPanel
          categoryId={category.id}
          t={t}
          depth={1}
          onAddSub={onAddSub}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
    </div>
  );
}

// ─── MAIN PAGE ─────────────────────────────────────────────────────────────────
function Medicine() {
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang } = useLang();
  const isDark = theme === "dark";
  const t = translations[lang] ?? translations.en;
  const isRtl = lang === "ar";

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const handleSearch = useCallback((val) => {
    setSearch(val);
    clearTimeout(window.__searchTimer);
    window.__searchTimer = setTimeout(() => setDebouncedSearch(val), 400);
  }, []);

  const [modal, setModal] = useState(null);
  const openCreate = () => setModal({ type: "create" });
  const openEdit = (cat) => setModal({ type: "edit", data: cat });
  const openDelete = (cat) => setModal({ type: "delete", data: cat });
  const openAddSub = (parent) => setModal({ type: "addSub", data: parent });
  const closeModal = () => setModal(null);

  const { data: roots = [], isLoading } = useRootCategories(
    debouncedSearch ? { search: debouncedSearch } : {},
  );

  const createMut = useCreateCategory();
  const updateMut = useUpdateCategory();
  const deleteMut = useDeleteCategory();

  const handleCreate = async (form) => {
    await createMut.mutateAsync(form);
    closeModal();
  };
  const handleAddSub = async (form) => {
    await createMut.mutateAsync({ ...form, parentId: modal.data.id });
    closeModal();
  };
  const handleEdit = async (form) => {
    await updateMut.mutateAsync({ id: modal.data.id, ...form });
    closeModal();
  };
  const handleDelete = async () => {
    await deleteMut.mutateAsync(modal.data.id);
    closeModal();
  };

  return (
    <>
      <style>{`
        :root { --accent: #3b82f6; --accent-fg: #fff; }
        .theme-dark {
          --bg: #0f1117; --surface: #161b27; --card: #1a2133;
          --border: #252d3d; --text: #e8eaf0; --muted: #6b7280;
          --hover: rgba(255,255,255,0.04); --input: #1a2133;
          --badge-bg: rgba(255,255,255,0.07); --badge-text: #9ca3af;
        }
        .theme-light {
          --bg: #f0f4f8; --surface: #ffffff; --card: #ffffff;
          --border: #e2e8f0; --text: #1e293b; --muted: #64748b;
          --hover: rgba(0,0,0,0.03); --input: #f8fafc;
          --badge-bg: rgba(0,0,0,0.06); --badge-text: #64748b;
        }
      `}</style>

      <div
        className={`min-h-screen bg-[var(--bg)] transition-colors duration-300
          ${isDark ? "theme-dark" : "theme-light"}`}
        dir={isRtl ? "rtl" : "ltr"}
      >
        <div className="max-w-5xl mx-auto px-4 py-8">
          {/* ── Top Bar ── */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-500/10">
                <Layers size={22} className="text-blue-500" />
              </div>
              <h1 className="text-2xl font-bold text-[var(--text)]">
                {t.title}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleLang}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border)]
                  bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--hover)]
                  transition text-sm font-medium"
              >
                <Globe size={15} />
                {lang === "ar" ? "EN" : "ع"}
              </button>
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)]
                  text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--hover)] transition"
              >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button
                onClick={openCreate}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-500
                  text-white font-semibold hover:bg-blue-600 transition shadow-lg shadow-blue-500/20 text-sm"
              >
                <Plus size={16} />
                {t.addCategory}
              </button>
            </div>
          </div>

          {/* ── Search ── */}
          <div className="relative mb-6">
            <Search
              size={16}
              className="absolute top-1/2 -translate-y-1/2 text-[var(--muted)]"
              style={{ [isRtl ? "right" : "left"]: 14 }}
            />
            <input
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder={t.search}
              className="w-full py-3 rounded-xl border border-[var(--border)] bg-[var(--card)]
                text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:ring-2
                focus:ring-blue-500/40 transition text-sm"
              style={{
                [isRtl ? "paddingRight" : "paddingLeft"]: 42,
                [isRtl ? "paddingLeft" : "paddingRight"]: 16,
              }}
            />
          </div>

          {/* ── List ── */}
          {isLoading ? (
            <div className="flex items-center justify-center py-24 text-[var(--muted)]">
              <Loader2 size={28} className="animate-spin" />
            </div>
          ) : roots.length === 0 ? (
            <div className="text-center py-24">
              <Layers
                size={40}
                className="text-[var(--muted)] mx-auto mb-3 opacity-40"
              />
              <p className="text-[var(--muted)]">{t.noCategories}</p>
              <button
                onClick={openCreate}
                className="mt-4 flex items-center gap-2 mx-auto px-4 py-2 rounded-xl
                  bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition"
              >
                <Plus size={14} /> {t.addCategory}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {roots.map((cat) => (
                <RootCategoryRow
                  key={cat.id}
                  category={cat}
                  t={t}
                  onAddSub={openAddSub}
                  onEdit={openEdit}
                  onDelete={openDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Create Modal ── */}
      <Modal
        open={modal?.type === "create"}
        onClose={closeModal}
        title={t.createCategory}
        isDark={isDark}
      >
        <CategoryForm
          t={t}
          isDark={isDark}
          loading={createMut.isPending}
          onSubmit={handleCreate}
          onCancel={closeModal}
        />
      </Modal>

      {/* ── Add Sub Modal ── */}
      <Modal
        open={modal?.type === "addSub"}
        onClose={closeModal}
        title={t.addSubCategory}
        isDark={isDark}
      >
        <CategoryForm
          t={t}
          isDark={isDark}
          loading={createMut.isPending}
          parentLabel={modal?.data?.name}
          onSubmit={handleAddSub}
          onCancel={closeModal}
        />
      </Modal>

      {/* ── Edit Modal ── */}
      <Modal
        open={modal?.type === "edit"}
        onClose={closeModal}
        title={t.editCategory}
        isDark={isDark}
      >
        <CategoryForm
          t={t}
          isDark={isDark}
          initial={modal?.data ?? {}}
          loading={updateMut.isPending}
          onSubmit={handleEdit}
          onCancel={closeModal}
        />
      </Modal>

      {/* ── Delete Modal ── */}
      <Modal
        open={modal?.type === "delete"}
        onClose={closeModal}
        title={t.deleteCategory}
        isDark={isDark}
      >
        <DeleteConfirm
          name={modal?.data?.name}
          t={t}
          isDark={isDark}
          loading={deleteMut.isPending}
          onConfirm={handleDelete}
          onCancel={closeModal}
        />
      </Modal>
    </>
  );
}

export default Medicine;
