import { useState, useCallback, useEffect, useRef } from "react";
import { useTheme } from "../../app/providers/ThemeProvider";
import { useLang } from "../../app/providers/I18nProvider";
import {
  useThings,
  useCreateThing,
  useUpdateThing,
  useDeleteThing,
} from "./thing.query";
import { useCategories } from "../categories/category.query";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  X,
  Loader2,
  Upload,
  Clock,
  MapPin,
  Tag,
  Calendar,
  AlertTriangle,
  ImageOff,
} from "lucide-react";
import clsx from "clsx";
import upload from "../../upload";
import ReviewsSection from "../review/ReviewsSection";
import { useAuth } from "../../app/providers/AuthProvider";

// ─── Constants ────────────────────────────────────────────────────────────────
const ALL_DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

const DAY_LABELS = {
  en: {
    Sat: "Sat",
    Sun: "Sun",
    Mon: "Mon",
    Tue: "Tue",
    Wed: "Wed",
    Thu: "Thu",
    Fri: "Fri",
  },
  ar: {
    Sat: "سبت",
    Sun: "أحد",
    Mon: "اثن",
    Tue: "ثلاث",
    Wed: "أربع",
    Thu: "خميس",
    Fri: "جمعة",
  },
};

const EMPTY_FORM = {
  name: "",
  address: "",
  openedAt: "",
  closedAt: "",
  desc: "",
  image: "",
  days: "",
  categoryId: "",
};

// ─── i18n ─────────────────────────────────────────────────────────────────────
const T = {
  en: {
    title: "Things",
    add: "Add Thing",
    edit: "Edit Thing",
    delete: "Delete",
    search: "Search...",
    name: "Name",
    address: "Address",
    openedAt: "Opens At",
    closedAt: "Closes At",
    desc: "Description",
    image: "Image",
    category: "Category",
    allCategories: "All Categories",
    days: "Working Days",
    save: "Save",
    cancel: "Cancel",
    confirmDelete: "Are you sure you want to delete",
    cannotUndo: "This action cannot be undone.",
    noThings: "No things found",
    loading: "Loading...",
    previous: "Previous",
    next: "Next",
    uploading: "Uploading...",
    clickUpload: "Click to upload image",
    remove: "Remove",
    workingHours: "Working Hours",
    active: "Active",
    inactive: "Inactive",
    page: "Page",
    of: "of",
    required: "Name and category are required",
    selectDays: "Select working days",
    allDay: "All week",
    noDays: "Days not set",
    noResults: "No results",
    searchCategory: "Search category...",
  },
  ar: {
    title: "الأماكن",
    add: "إضافة مكان",
    edit: "تعديل المكان",
    delete: "حذف",
    search: "بحث...",
    name: "الاسم",
    address: "العنوان",
    openedAt: "يفتح الساعة",
    closedAt: "يغلق الساعة",
    desc: "الوصف",
    image: "الصورة",
    category: "الفئة",
    allCategories: "كل الفئات",
    days: "أيام العمل",
    save: "حفظ",
    cancel: "إلغاء",
    confirmDelete: "هل أنت متأكد من حذف",
    cannotUndo: "لا يمكن التراجع عن هذا الإجراء.",
    noThings: "لا توجد نتائج",
    loading: "جاري التحميل...",
    previous: "السابق",
    next: "التالي",
    uploading: "جاري الرفع...",
    clickUpload: "انقر لرفع صورة",
    remove: "إزالة",
    workingHours: "ساعات العمل",
    active: "نشط",
    inactive: "غير نشط",
    page: "الصفحة",
    of: "من",
    required: "الاسم والفئة مطلوبان",
    selectDays: "اختر أيام العمل",
    allDay: "كل الأسبوع",
    noDays: "الأيام غير محددة",
    noResults: "لا نتائج",
    searchCategory: "ابحث عن فئة...",
  },
};

// ─── Day helpers ───────────────────────────────────────────────────────────────
const parseDays = (str) =>
  str
    ? str
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean)
    : [];

const formatDays = (arr) => arr.join(",");

// ─── DaysPicker ───────────────────────────────────────────────────────────────
function DaysPicker({ value, onChange, lang, isDark }) {
  const selected = parseDays(value);
  const labels = DAY_LABELS[lang] ?? DAY_LABELS.en;

  const toggle = (day) => {
    const next = selected.includes(day)
      ? selected.filter((d) => d !== day)
      : [...selected, day];
    onChange(formatDays(ALL_DAYS.filter((d) => next.includes(d))));
  };

  return (
    <div className="flex flex-wrap gap-2">
      {ALL_DAYS.map((day) => {
        const active = selected.includes(day);
        return (
          <button
            key={day}
            type="button"
            onClick={() => toggle(day)}
            className={clsx(
              "px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all select-none",
              active
                ? "bg-blue-500 border-blue-500 text-white shadow-sm shadow-blue-500/30"
                : isDark
                  ? "border-slate-600 bg-slate-700 text-slate-300 hover:border-blue-500/50"
                  : "border-slate-300 bg-slate-50 text-slate-600 hover:border-blue-400",
            )}
          >
            {labels[day]}
          </button>
        );
      })}
    </div>
  );
}

// ─── DaysBadge (display only) ─────────────────────────────────────────────────
function DaysBadge({ days, lang, isDark }) {
  const list = parseDays(days);
  if (!list.length) return null;
  const labels = DAY_LABELS[lang] ?? DAY_LABELS.en;
  const isFullWeek = list.length === 7;

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium",
        isDark
          ? "bg-violet-600/20 text-violet-300"
          : "bg-violet-100 text-violet-700",
      )}
    >
      <Calendar size={10} />
      {isFullWeek
        ? lang === "ar"
          ? "كل الأسبوع"
          : "All week"
        : list.map((d) => labels[d]).join(" · ")}
    </span>
  );
}

// ─── Modal wrapper ─────────────────────────────────────────────────────────────
function Modal({ open, onClose, title, isDark, children }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className={clsx(
          "w-full max-w-lg rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto",
          isDark ? "bg-slate-800 text-slate-100" : "bg-white text-slate-900",
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={clsx(
            "flex items-center justify-between px-6 py-4 border-b sticky top-0 z-10",
            isDark
              ? "border-slate-700 bg-slate-800"
              : "border-slate-100 bg-white",
          )}
        >
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            onClick={onClose}
            className={clsx(
              "p-1.5 rounded-lg transition-colors",
              isDark
                ? "hover:bg-slate-700 text-slate-400"
                : "hover:bg-slate-100 text-slate-500",
            )}
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ─── CategorySearchInput ───────────────────────────────────────────────────────
// A reusable searchable dropdown for categories.
// Props:
//   value       – currently selected category id (string) or ""
//   onChange    – (id: string) => void   ← called with "" to clear
//   isDark      – boolean
//   t           – translation object
//   lang        – "en" | "ar"
//   placeholder – optional override
function CategorySearchInput({
  value,
  onChange,
  isDark,
  t,
  lang,
  placeholder,
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Debounced query sent to the API
  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(id);
  }, [query]);

  const { data: catData = { categories: [] }, isFetching } = useCategories({
    search: debouncedQuery || undefined,
    limit: 30,
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // When value is cleared externally, reset query text
  useEffect(() => {
    if (!value) setQuery("");
  }, [value]);

  const handleSelect = (cat) => {
    onChange(String(cat.id));
    setQuery(cat.parentId ? `${cat.name}` : cat.name);
    setOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange("");
    setQuery("");
    setOpen(false);
  };

  const handleInputChange = (e) => {
    setQuery(e.target.value);
    onChange(""); // clear selection while typing
    setOpen(true);
  };

  return (
    <div ref={ref} className="relative">
      {/* Input */}
      <div
        className={clsx(
          "flex items-center gap-2 px-3 py-2.5 rounded-xl border transition-colors cursor-text",
          open
            ? isDark
              ? "border-blue-500 bg-slate-800"
              : "border-blue-500 bg-white"
            : isDark
              ? "border-slate-700 bg-slate-800"
              : "border-slate-200 bg-white",
        )}
        onClick={() => {
          setOpen(true);
        }}
      >
        <Tag size={14} className="text-slate-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => setOpen(true)}
          placeholder={placeholder ?? t.allCategories}
          className="flex-1 bg-transparent outline-none text-sm min-w-0"
        />
        {isFetching ? (
          <Loader2 size={13} className="animate-spin text-slate-400 shrink-0" />
        ) : query || value ? (
          <button
            type="button"
            onClick={handleClear}
            className={clsx(
              "shrink-0 transition-colors",
              isDark
                ? "text-slate-500 hover:text-slate-300"
                : "text-slate-400 hover:text-slate-600",
            )}
          >
            <X size={13} />
          </button>
        ) : null}
      </div>

      {/* Dropdown */}
      {open && (
        <div
          className={clsx(
            "absolute z-50 mt-1 w-full min-w-[220px] rounded-xl border shadow-xl overflow-hidden",
            isDark
              ? "bg-slate-800 border-slate-700"
              : "bg-white border-slate-200",
          )}
        >
          {catData.categories.length === 0 ? (
            <p
              className={clsx(
                "text-xs px-3 py-3 text-center",
                isDark ? "text-slate-500" : "text-slate-400",
              )}
            >
              {t.noResults}
            </p>
          ) : (
            <ul className="max-h-56 overflow-y-auto py-1">
              {catData.categories.map((c) => {
                const isSelected = String(c.id) === value;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(c)}
                      className={clsx(
                        "w-full text-start px-3 py-2 text-sm transition-colors flex items-center gap-2",
                        isSelected
                          ? isDark
                            ? "bg-blue-600/30 text-blue-300"
                            : "bg-blue-50 text-blue-700"
                          : isDark
                            ? "hover:bg-slate-700 text-slate-200"
                            : "hover:bg-slate-50 text-slate-800",
                      )}
                    >
                      {c.parentId && (
                        <span
                          className={clsx(
                            "text-xs shrink-0",
                            isDark ? "text-slate-500" : "text-slate-400",
                          )}
                        >
                          ↳
                        </span>
                      )}
                      <span className="truncate">
                        {c.parent ? (
                          <>
                            <span
                              className={clsx(
                                "font-normal",
                                isDark ? "text-slate-400" : "text-slate-500",
                              )}
                            >
                              {c.parent.name} ›{" "}
                            </span>
                            {c.name}
                          </>
                        ) : (
                          <span className="font-medium">{c.name}</span>
                        )}
                      </span>
                      {isSelected && (
                        <span className="ms-auto text-blue-500 text-xs shrink-0">
                          ✓
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

// ─── MAIN PAGE ─────────────────────────────────────────────────────────────────
export default function ThingsPage() {
  const { theme } = useTheme();
  const { lang } = useLang();
  const { user: currentUser } = useAuth();
  const isDark = theme === "dark";
  const t = T[lang] ?? T.en;
  const isRtl = lang === "ar";

  // ── State ──────────────────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);

  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageUploading, setImageUploading] = useState(false);
  const [formError, setFormError] = useState("");

  // ── Debounce search ────────────────────────────────────────────────────────
  const handleSearch = useCallback((val) => {
    setSearch(val);
    clearTimeout(window.__thingSearchTimer);
    window.__thingSearchTimer = setTimeout(() => {
      setDebouncedSearch(val);
      setPage(1);
    }, 400);
  }, []);

  // ── Queries ────────────────────────────────────────────────────────────────
  const { data = { things: [], pagination: {} }, isLoading } = useThings({
    search: debouncedSearch,
    categoryId: categoryFilter || undefined,
    page,
    limit: 12,
  });

  const createMut = useCreateThing();
  const updateMut = useUpdateThing();
  const deleteMut = useDeleteThing();

  // ── Modal helpers ──────────────────────────────────────────────────────────
  const openCreate = () => {
    setForm(EMPTY_FORM);
    setFormError("");
    setModal({ type: "create" });
  };

  const openEdit = (thing) => {
    setForm({
      name: thing.name ?? "",
      address: thing.address ?? "",
      openedAt: thing.openedAt ?? "",
      closedAt: thing.closedAt ?? "",
      desc: thing.desc ?? "",
      image: thing.image ?? "",
      days: thing.days ?? "",
      categoryId: thing.categoryId ? String(thing.categoryId) : "",
    });
    setFormError("");
    setModal({ type: "edit", data: thing });
  };

  const openDelete = (thing) => setModal({ type: "delete", data: thing });
  const closeModal = () => setModal(null);

  // ── Form submit ────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.categoryId) {
      setFormError(t.required);
      return;
    }
    setFormError("");
    const payload = { ...form, categoryId: Number(form.categoryId) };
    try {
      if (modal?.type === "edit") {
        await updateMut.mutateAsync({ id: modal.data.id, ...payload });
      } else {
        await createMut.mutateAsync(payload);
      }
      closeModal();
    } catch (err) {
      setFormError(err?.response?.data?.message ?? "Something went wrong");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMut.mutateAsync(modal.data.id);
      closeModal();
    } catch (err) {
      console.error(err);
    }
  };

  // ── Image upload ───────────────────────────────────────────────────────────
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImageUploading(true);
      const url = await upload(file);
      if (url) setForm((f) => ({ ...f, image: url }));
    } catch (err) {
      console.error("Image upload failed:", err);
    } finally {
      setImageUploading(false);
    }
  };

  // ── Shared input style ─────────────────────────────────────────────────────
  const inputCls = clsx(
    "w-full px-3 py-2 rounded-lg border outline-none transition-colors text-sm",
    isDark
      ? "border-slate-600 bg-slate-700/60 text-slate-100 focus:border-blue-500 placeholder-slate-500"
      : "border-slate-300 bg-slate-50 text-slate-900 focus:border-blue-500 placeholder-slate-400",
  );
  const labelCls = clsx(
    "block text-sm font-medium mb-1.5",
    isDark ? "text-slate-300" : "text-slate-700",
  );

  const setField = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className={clsx(
        "min-h-screen transition-colors",
        isDark ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-900",
      )}
    >
      <div className="max-w-7xl mx-auto p-6">
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">{t.title}</h1>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-500
              hover:bg-blue-600 text-white font-semibold transition-colors shadow-lg
              shadow-blue-500/20 text-sm"
          >
            <Plus size={16} />
            {t.add}
          </button>
        </div>

        {/* ── Filters ── */}
        <div className="flex gap-3 mb-6 flex-wrap">
          {/* Name search */}
          <div
            className={clsx(
              "flex-1 min-w-[200px] flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-colors",
              isDark
                ? "border-slate-700 bg-slate-800"
                : "border-slate-200 bg-white",
            )}
          >
            <Search size={15} className="text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder={t.search}
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm"
            />
            {search && (
              <button
                onClick={() => handleSearch("")}
                className="p-0.5 hover:text-slate-300"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Category search */}
          <CategorySearchInput
            value={categoryFilter}
            onChange={(id) => {
              setCategoryFilter(id);
              setPage(1);
            }}
            isDark={isDark}
            t={t}
            lang={lang}
          />
        </div>

        {/* ── Grid ── */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64 gap-2 text-slate-400">
            <Loader2 size={24} className="animate-spin" />
            <span className="text-sm">{t.loading}</span>
          </div>
        ) : data.things?.length === 0 ? (
          <div className="text-center py-20">
            <ImageOff
              size={40}
              className="mx-auto mb-3 text-slate-400 opacity-40"
            />
            <p
              className={clsx(
                "text-sm",
                isDark ? "text-slate-400" : "text-slate-500",
              )}
            >
              {t.noThings}
            </p>
            <button
              onClick={openCreate}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl
                bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition"
            >
              <Plus size={14} /> {t.add}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {data.things.map((thing) => (
              <>
                <ThingCard
                  key={thing.id}
                  thing={thing}
                  isDark={isDark}
                  lang={lang}
                  t={t}
                  onEdit={() => openEdit(thing)}
                  onDelete={() => openDelete(thing)}
                />

                <ReviewsSection
                  thingId={thing.id}
                  isDark={isDark}
                  lang={lang}
                  currentUser={currentUser}
                />
              </>
            ))}
          </div>
        )}

        {/* ── Pagination ── */}
        {data.pagination?.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between flex-wrap gap-3">
            <p
              className={clsx(
                "text-sm",
                isDark ? "text-slate-400" : "text-slate-500",
              )}
            >
              {t.page} {page} {t.of} {data.pagination.totalPages}
            </p>
            <div className="flex gap-2 items-center">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className={clsx(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-40",
                  isDark
                    ? "bg-slate-700 hover:bg-slate-600"
                    : "bg-slate-200 hover:bg-slate-300",
                )}
              >
                {t.previous}
              </button>
              <div className="flex gap-1">
                {Array.from(
                  { length: data.pagination.totalPages },
                  (_, i) => i + 1,
                )
                  .filter((p) => Math.abs(p - page) <= 2)
                  .map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={clsx(
                        "w-9 h-9 rounded-lg text-sm font-medium transition-colors",
                        page === p
                          ? "bg-blue-500 text-white"
                          : isDark
                            ? "bg-slate-700 hover:bg-slate-600"
                            : "bg-slate-200 hover:bg-slate-300",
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
                  "px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-40",
                  isDark
                    ? "bg-slate-700 hover:bg-slate-600"
                    : "bg-slate-200 hover:bg-slate-300",
                )}
              >
                {t.next}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Create / Edit Modal ── */}
      <Modal
        open={modal?.type === "create" || modal?.type === "edit"}
        onClose={closeModal}
        title={modal?.type === "edit" ? t.edit : t.add}
        isDark={isDark}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Image upload */}
          <div>
            <label className={labelCls}>{t.image}</label>
            {form.image && (
              <div className="mb-3 flex items-end gap-3">
                <img
                  src={form.image}
                  alt="preview"
                  className="w-24 h-18 rounded-xl object-cover border-2 border-blue-500"
                  style={{ height: 72 }}
                />
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, image: "" }))}
                  className={clsx(
                    "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    isDark
                      ? "bg-red-600/20 hover:bg-red-600/30 text-red-400"
                      : "bg-red-100 hover:bg-red-200 text-red-600",
                  )}
                >
                  {t.remove}
                </button>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={imageUploading}
              className="hidden"
              id="thing-image-upload"
            />
            <label
              htmlFor="thing-image-upload"
              className={clsx(
                "flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl",
                "border-2 border-dashed cursor-pointer transition-colors text-sm",
                imageUploading && "opacity-60 cursor-not-allowed",
                isDark
                  ? "border-slate-600 hover:border-blue-500 hover:bg-blue-500/10 text-slate-400"
                  : "border-slate-300 hover:border-blue-500 hover:bg-blue-50 text-slate-500",
              )}
            >
              {imageUploading ? (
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

          {/* Name */}
          <div>
            <label className={labelCls}>{t.name} *</label>
            <input
              type="text"
              value={form.name}
              onChange={setField("name")}
              className={inputCls}
              placeholder="e.g. Cairo Medical Center"
            />
          </div>

          {/* Category — searchable inside the modal too */}
          <div>
            <label className={labelCls}>{t.category} *</label>
            <CategorySearchInput
              value={form.categoryId}
              onChange={(id) => setForm((f) => ({ ...f, categoryId: id }))}
              isDark={isDark}
              t={t}
              lang={lang}
              placeholder={`— ${t.category} —`}
            />
          </div>

          {/* Address */}
          <div>
            <label className={labelCls}>{t.address}</label>
            <input
              type="text"
              value={form.address}
              onChange={setField("address")}
              className={inputCls}
              placeholder="e.g. 12 Tahrir St, Cairo"
            />
          </div>

          {/* Working Days */}
          <div>
            <label className={labelCls}>
              <span className="flex items-center gap-1.5">
                <Calendar size={14} />
                {t.days}
              </span>
            </label>
            <DaysPicker
              value={form.days}
              onChange={(val) => setForm((f) => ({ ...f, days: val }))}
              lang={lang}
              isDark={isDark}
            />
          </div>

          {/* Working Hours */}
          <div>
            <label className={labelCls}>
              <span className="flex items-center gap-1.5">
                <Clock size={14} />
                {t.workingHours}
              </span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p
                  className={clsx(
                    "text-xs mb-1",
                    isDark ? "text-slate-400" : "text-slate-500",
                  )}
                >
                  {t.openedAt}
                </p>
                <input
                  type="time"
                  value={form.openedAt}
                  onChange={setField("openedAt")}
                  className={inputCls}
                />
              </div>
              <div>
                <p
                  className={clsx(
                    "text-xs mb-1",
                    isDark ? "text-slate-400" : "text-slate-500",
                  )}
                >
                  {t.closedAt}
                </p>
                <input
                  type="time"
                  value={form.closedAt}
                  onChange={setField("closedAt")}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className={labelCls}>{t.desc}</label>
            <textarea
              value={form.desc}
              onChange={setField("desc")}
              className={clsx(inputCls, "resize-none")}
              rows={3}
              placeholder="Short description..."
            />
          </div>

          {/* Error */}
          {formError && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              <AlertTriangle size={15} />
              {formError}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={createMut.isPending || updateMut.isPending}
              className="flex-1 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white
                font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {(createMut.isPending || updateMut.isPending) && (
                <Loader2 size={15} className="animate-spin" />
              )}
              {t.save}
            </button>
            <button
              type="button"
              onClick={closeModal}
              className={clsx(
                "flex-1 py-2.5 rounded-xl font-semibold transition-colors",
                isDark
                  ? "bg-slate-700 hover:bg-slate-600 text-slate-100"
                  : "bg-slate-200 hover:bg-slate-300 text-slate-900",
              )}
            >
              {t.cancel}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Delete Modal ── */}
      <Modal
        open={modal?.type === "delete"}
        onClose={closeModal}
        title={t.delete}
        isDark={isDark}
      >
        <div className="space-y-4">
          <div className="flex gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
            <AlertTriangle size={20} className="text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm">
              {t.confirmDelete} <strong>"{modal?.data?.name}"</strong>?{" "}
              {t.cannotUndo}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleDelete}
              disabled={deleteMut.isPending}
              className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white
                font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {deleteMut.isPending && (
                <Loader2 size={15} className="animate-spin" />
              )}
              {t.delete}
            </button>
            <button
              onClick={closeModal}
              className={clsx(
                "flex-1 py-2.5 rounded-xl font-semibold transition-colors",
                isDark
                  ? "bg-slate-700 hover:bg-slate-600 text-slate-100"
                  : "bg-slate-200 hover:bg-slate-300 text-slate-900",
              )}
            >
              {t.cancel}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ─── ThingCard ─────────────────────────────────────────────────────────────────
function ThingCard({ thing, isDark, lang, t, onEdit, onDelete }) {
  return (
    <div
      className={clsx(
        "rounded-2xl border overflow-hidden flex flex-col transition-all hover:shadow-lg hover:-translate-y-0.5",
        isDark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-white",
      )}
    >
      {/* Thumbnail */}
      {thing.image ? (
        <img
          src={thing.image}
          alt={thing.name}
          className="w-full h-40 object-cover"
        />
      ) : (
        <div
          className={clsx(
            "w-full h-40 flex items-center justify-center text-4xl font-bold",
            isDark
              ? "bg-slate-700 text-slate-500"
              : "bg-slate-100 text-slate-300",
          )}
        >
          {thing.name?.[0]?.toUpperCase()}
        </div>
      )}

      {/* Body */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="font-semibold text-base truncate">{thing.name}</h3>

        {thing.address && (
          <p
            className={clsx(
              "text-xs flex items-center gap-1 truncate",
              isDark ? "text-slate-400" : "text-slate-500",
            )}
          >
            <MapPin size={11} className="shrink-0" />
            {thing.address}
          </p>
        )}

        {/* Badges */}
        <div className="flex flex-wrap gap-1.5 mt-auto pt-1">
          {/* Category */}
          {thing.category && (
            <span
              className={clsx(
                "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium",
                isDark
                  ? "bg-blue-600/20 text-blue-300"
                  : "bg-blue-100 text-blue-700",
              )}
            >
              <Tag size={10} />
              {thing.category.parent ? `${thing.category.parent.name} › ` : ""}
              {thing.category.name}
            </span>
          )}

          {/* Days */}
          <DaysBadge days={thing.days} lang={lang} isDark={isDark} />

          {/* Hours */}
          {(thing.openedAt || thing.closedAt) && (
            <span
              className={clsx(
                "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium",
                isDark
                  ? "bg-emerald-600/20 text-emerald-300"
                  : "bg-emerald-100 text-emerald-700",
              )}
            >
              <Clock size={10} />
              {thing.openedAt ?? "?"} – {thing.closedAt ?? "?"}
            </span>
          )}

          {/* Active status */}
          <span
            className={clsx(
              "inline-flex items-center text-xs px-2 py-0.5 rounded-full font-medium",
              thing.isActive
                ? isDark
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-emerald-50 text-emerald-600"
                : isDark
                  ? "bg-slate-600/30 text-slate-400"
                  : "bg-slate-100 text-slate-500",
            )}
          >
            {thing.isActive ? t.active : t.inactive}
          </span>
        </div>

        {thing.desc && (
          <p
            className={clsx(
              "text-xs line-clamp-2 mt-1",
              isDark ? "text-slate-400" : "text-slate-500",
            )}
          >
            {thing.desc}
          </p>
        )}
      </div>

      {/* Actions */}
      <div
        className={clsx(
          "flex border-t",
          isDark ? "border-slate-700" : "border-slate-100",
        )}
      >
        <button
          onClick={onEdit}
          className={clsx(
            "flex-1 py-2.5 flex items-center justify-center gap-1.5 text-sm font-medium transition-colors",
            isDark
              ? "hover:bg-blue-600/20 text-blue-400"
              : "hover:bg-blue-50 text-blue-600",
          )}
        >
          <Edit2 size={13} />
          {t.edit}
        </button>
        <div
          className={clsx("w-px", isDark ? "bg-slate-700" : "bg-slate-100")}
        />
        <button
          onClick={onDelete}
          className={clsx(
            "flex-1 py-2.5 flex items-center justify-center gap-1.5 text-sm font-medium transition-colors",
            isDark
              ? "hover:bg-red-600/20 text-red-400"
              : "hover:bg-red-50 text-red-600",
          )}
        >
          <Trash2 size={13} />
          {t.delete}
        </button>
      </div>
    </div>
  );
}
