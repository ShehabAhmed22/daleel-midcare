import { useState, useCallback, useRef, useEffect } from "react";
import { useTheme } from "../../app/providers/ThemeProvider";
import { useLang } from "../../app/providers/I18nProvider";
import {
  useAdvertisements,
  useCreateAdvertisement,
  useUpdateAdvertisement,
  useDeleteAdvertisement,
} from "./advertisement.query";
import { useThings } from "../things/thing.query";
import { useServiceProviders } from "../services/service.query";
import {
  Plus,
  Search,
  X,
  Edit2,
  Trash2,
  Loader2,
  Upload,
  AlertTriangle,
  Megaphone,
  Package,
  User,
  Link2,
  Link2Off,
  ChevronLeft,
  ChevronRight,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
} from "lucide-react";
import clsx from "clsx";
import upload from "../../upload";

// ─── i18n ──────────────────────────────────────────────────────────────────────
const T = {
  en: {
    title: "Advertisements",
    add: "Add Ad",
    edit: "Edit Ad",
    delete: "Delete",
    search: "Search...",
    adTitle: "Title",
    desc: "Description",
    image: "Image",
    linkedTo: "Linked To",
    thing: "Thing",
    provider: "Service Provider",
    none: "None (standalone)",
    status: "Status",
    active: "Active",
    inactive: "Inactive",
    save: "Save",
    cancel: "Cancel",
    confirmDelete: "Are you sure you want to delete",
    cannotUndo: "This action cannot be undone.",
    noAds: "No advertisements found",
    loading: "Loading...",
    previous: "Prev",
    next: "Next",
    uploading: "Uploading...",
    clickUpload: "Click to upload",
    remove: "Remove",
    required: "Title is required",
    page: "Page",
    of: "of",
    selectThing: "Search things...",
    selectProvider: "Search providers...",
    filterAll: "All",
    filterActive: "Active",
    filterInactive: "Inactive",
    colTitle: "Title",
    colLinked: "Linked To",
    colStatus: "Status",
    colActions: "Actions",
    createdAt: "Created",
    standalone: "Standalone",
    noResults: "No results found",
  },
  ar: {
    title: "الإعلانات",
    add: "إضافة إعلان",
    edit: "تعديل الإعلان",
    delete: "حذف",
    search: "بحث...",
    adTitle: "العنوان",
    desc: "الوصف",
    image: "الصورة",
    linkedTo: "مرتبط بـ",
    thing: "مكان",
    provider: "مزود خدمة",
    none: "بدون ربط",
    status: "الحالة",
    active: "نشط",
    inactive: "غير نشط",
    save: "حفظ",
    cancel: "إلغاء",
    confirmDelete: "هل أنت متأكد من حذف",
    cannotUndo: "لا يمكن التراجع عن هذا الإجراء.",
    noAds: "لا توجد إعلانات",
    loading: "جاري التحميل...",
    previous: "السابق",
    next: "التالي",
    uploading: "جاري الرفع...",
    clickUpload: "انقر لرفع صورة",
    remove: "إزالة",
    required: "العنوان مطلوب",
    page: "الصفحة",
    of: "من",
    selectThing: "ابحث عن مكان...",
    selectProvider: "ابحث عن مزود خدمة...",
    filterAll: "الكل",
    filterActive: "النشطة",
    filterInactive: "المعطلة",
    colTitle: "العنوان",
    colLinked: "مرتبط بـ",
    colStatus: "الحالة",
    colActions: "إجراءات",
    createdAt: "تاريخ الإنشاء",
    standalone: "مستقل",
    noResults: "لا توجد نتائج",
  },
};

const EMPTY_FORM = {
  title: "",
  desc: "",
  image: "",
  isActive: true,
  linkType: "none",
  thingId: "",
  serviceProviderId: "",
};

// ─── SearchableSelect ──────────────────────────────────────────────────────────
function SearchableSelect({ options, value, onChange, placeholder, isDark }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const selected = options.find((o) => String(o.id) === String(value));

  const filtered = query.trim()
    ? options.filter((o) => o.name.toLowerCase().includes(query.toLowerCase()))
    : options;

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleOpen = () => {
    setOpen(true);
    setQuery("");
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleSelect = (id) => {
    onChange(id);
    setOpen(false);
    setQuery("");
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange("");
    setOpen(false);
    setQuery("");
  };

  const triggerCls = clsx(
    "w-full flex items-center justify-between px-3 py-2 rounded-lg border",
    "outline-none transition-colors text-sm cursor-pointer select-none",
    isDark
      ? "border-slate-600 bg-slate-700/60 text-slate-100 hover:border-blue-500"
      : "border-slate-300 bg-slate-50 text-slate-900 hover:border-blue-500",
    open && (isDark ? "border-blue-500" : "border-blue-500"),
  );

  const dropdownCls = clsx(
    "absolute z-50 mt-1 w-full rounded-xl border shadow-xl overflow-hidden",
    isDark ? "bg-slate-800 border-slate-600" : "bg-white border-slate-200",
  );

  const searchInputCls = clsx(
    "w-full px-3 py-2 text-sm outline-none border-b",
    isDark
      ? "bg-slate-800 border-slate-600 text-slate-100 placeholder-slate-500"
      : "bg-white border-slate-200 text-slate-900 placeholder-slate-400",
  );

  const optionCls = (isActive) =>
    clsx(
      "flex items-center gap-2 px-3 py-2 text-sm cursor-pointer transition-colors",
      isActive
        ? isDark
          ? "bg-blue-600/20 text-blue-300"
          : "bg-blue-50 text-blue-700"
        : isDark
          ? "text-slate-200 hover:bg-slate-700"
          : "text-slate-800 hover:bg-slate-50",
    );

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger */}
      <div className={triggerCls} onClick={handleOpen}>
        <span
          className={clsx(
            "truncate",
            !selected && (isDark ? "text-slate-500" : "text-slate-400"),
          )}
        >
          {selected ? selected.name : placeholder}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {selected && (
            <button
              type="button"
              onClick={handleClear}
              className={clsx(
                "p-0.5 rounded transition-colors",
                isDark
                  ? "text-slate-400 hover:text-slate-200"
                  : "text-slate-400 hover:text-slate-700",
              )}
            >
              <X size={13} />
            </button>
          )}
          <ChevronDown
            size={14}
            className={clsx(
              "transition-transform",
              isDark ? "text-slate-400" : "text-slate-400",
              open && "rotate-180",
            )}
          />
        </div>
      </div>

      {/* Dropdown */}
      {open && (
        <div className={dropdownCls}>
          {/* Search input */}
          <div className="flex items-center gap-2 px-3">
            <Search
              size={13}
              className={isDark ? "text-slate-500" : "text-slate-400"}
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className={searchInputCls}
            />
            {query && (
              <button type="button" onClick={() => setQuery("")}>
                <X
                  size={12}
                  className={isDark ? "text-slate-400" : "text-slate-400"}
                />
              </button>
            )}
          </div>

          {/* Options list */}
          <div className="max-h-48 overflow-y-auto">
            {filtered.length === 0 ? (
              <p
                className={clsx(
                  "text-center py-4 text-xs",
                  isDark ? "text-slate-500" : "text-slate-400",
                )}
              >
                No results found
              </p>
            ) : (
              filtered.map((o) => (
                <div
                  key={o.id}
                  className={optionCls(String(o.id) === String(value))}
                  onClick={() => handleSelect(String(o.id))}
                >
                  {o.image || o.profilePic ? (
                    <img
                      src={o.image || o.profilePic}
                      className="w-6 h-6 rounded-md object-cover shrink-0"
                      alt=""
                    />
                  ) : (
                    <div
                      className={clsx(
                        "w-6 h-6 rounded-md flex items-center justify-center text-xs font-semibold shrink-0",
                        isDark
                          ? "bg-slate-600 text-slate-300"
                          : "bg-slate-200 text-slate-600",
                      )}
                    >
                      {o.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <span className="truncate">{o.name}</span>
                  {String(o.id) === String(value) && (
                    <span className="ml-auto text-blue-500 text-xs">✓</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Modal ─────────────────────────────────────────────────────────────────────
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

// ─── LinkedBadge ───────────────────────────────────────────────────────────────
function LinkedBadge({ ad, isDark, t }) {
  if (ad.thing) {
    return (
      <div className="flex items-center gap-2">
        {ad.thing.image ? (
          <img
            src={ad.thing.image}
            className="w-7 h-7 rounded-md object-cover"
            alt=""
          />
        ) : (
          <div
            className={clsx(
              "w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold",
              isDark
                ? "bg-slate-600 text-slate-300"
                : "bg-slate-200 text-slate-600",
            )}
          >
            {ad.thing.name?.[0]?.toUpperCase()}
          </div>
        )}
        <div>
          <p className="text-xs font-medium leading-tight">{ad.thing.name}</p>
          <p
            className={clsx(
              "text-xs",
              isDark ? "text-slate-400" : "text-slate-500",
            )}
          >
            <Package size={9} className="inline mr-0.5" />
            {t.thing}
          </p>
        </div>
      </div>
    );
  }

  if (ad.serviceProvider) {
    return (
      <div className="flex items-center gap-2">
        {ad.serviceProvider.profilePic ? (
          <img
            src={ad.serviceProvider.profilePic}
            className="w-7 h-7 rounded-full object-cover"
            alt=""
          />
        ) : (
          <div
            className={clsx(
              "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold",
              isDark
                ? "bg-blue-600/30 text-blue-300"
                : "bg-blue-100 text-blue-600",
            )}
          >
            {ad.serviceProvider.name?.[0]?.toUpperCase()}
          </div>
        )}
        <div>
          <p className="text-xs font-medium leading-tight">
            {ad.serviceProvider.name}
          </p>
          <p
            className={clsx(
              "text-xs",
              isDark ? "text-slate-400" : "text-slate-500",
            )}
          >
            <User size={9} className="inline mr-0.5" />
            {t.provider}
          </p>
        </div>
      </div>
    );
  }

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full",
        isDark ? "bg-slate-700 text-slate-400" : "bg-slate-100 text-slate-500",
      )}
    >
      <Link2Off size={10} />
      {t.standalone}
    </span>
  );
}

// ─── MAIN PAGE ─────────────────────────────────────────────────────────────────
export default function AdvertisementsPage() {
  const { theme } = useTheme();
  const { lang } = useLang();
  const isDark = theme === "dark";
  const t = T[lang] ?? T.en;
  const isRtl = lang === "ar";

  // ── Filters / pagination ───────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [page, setPage] = useState(1);

  const handleSearch = useCallback((val) => {
    setSearch(val);
    clearTimeout(window.__adSearchTimer);
    window.__adSearchTimer = setTimeout(() => {
      setDebouncedSearch(val);
      setPage(1);
    }, 400);
  }, []);

  // ── Modal state ────────────────────────────────────────────────────────────
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageUploading, setImageUploading] = useState(false);
  const [formError, setFormError] = useState("");

  // ── Queries ────────────────────────────────────────────────────────────────
  const { data = { advertisements: [], pagination: {} }, isLoading } =
    useAdvertisements({
      search: debouncedSearch || undefined,
      isActive: activeFilter === "all" ? undefined : activeFilter,
      page,
      limit: 20,
    });

  const { data: thingsData = { things: [] } } = useThings({ limit: 900 });
  const { data: providersData = { serviceProviders: [] } } =
    useServiceProviders({ limit: 900 });

  const createMut = useCreateAdvertisement();
  const updateMut = useUpdateAdvertisement();
  const deleteMut = useDeleteAdvertisement();

  // ── Normalize list data ────────────────────────────────────────────────────
  const thList = thingsData?.things ?? thingsData?.data ?? [];
  const providerList =
    providersData?.serviceProviders ?? providersData?.data ?? [];

  // ── Open modals ────────────────────────────────────────────────────────────
  const openCreate = () => {
    setForm(EMPTY_FORM);
    setFormError("");
    setModal({ type: "create" });
  };

  const openEdit = (ad) => {
    setForm({
      title: ad.title ?? "",
      desc: ad.desc ?? "",
      image: ad.image ?? "",
      isActive: ad.isActive ?? true,
      linkType: ad.thing ? "thing" : ad.serviceProvider ? "provider" : "none",
      thingId: ad.thingId ? String(ad.thingId) : "",
      serviceProviderId: ad.serviceProviderId
        ? String(ad.serviceProviderId)
        : "",
    });
    setFormError("");
    setModal({ type: "edit", data: ad });
  };

  const openDelete = (ad) => setModal({ type: "delete", data: ad });
  const closeModal = () => setModal(null);

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError(t.required);
      return;
    }
    setFormError("");

    const payload = {
      title: form.title,
      desc: form.desc || undefined,
      image: form.image || undefined,
      isActive: form.isActive,
      thingId:
        form.linkType === "thing" && form.thingId ? Number(form.thingId) : null,
      serviceProviderId:
        form.linkType === "provider" && form.serviceProviderId
          ? Number(form.serviceProviderId)
          : null,
    };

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
      console.error(err);
    } finally {
      setImageUploading(false);
    }
  };

  // ── Styles ─────────────────────────────────────────────────────────────────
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
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div
              className={clsx(
                "p-2.5 rounded-xl",
                isDark ? "bg-orange-500/10" : "bg-orange-50",
              )}
            >
              <Megaphone size={20} className="text-orange-500" />
            </div>
            <h1 className="text-2xl font-bold">{t.title}</h1>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500
              hover:bg-orange-600 text-white font-semibold transition-colors
              shadow-lg shadow-orange-500/20 text-sm"
          >
            <Plus size={16} />
            {t.add}
          </button>
        </div>

        {/* ── Toolbar ── */}
        <div className="flex gap-3 mb-5 flex-wrap items-center">
          <div
            className={clsx(
              "flex-1 min-w-[200px] flex items-center gap-2 px-4 py-2.5 rounded-xl border",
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
              <button onClick={() => handleSearch("")}>
                <X size={14} className="text-slate-400" />
              </button>
            )}
          </div>

          <div
            className={clsx(
              "flex rounded-xl border overflow-hidden text-sm font-medium",
              isDark ? "border-slate-700" : "border-slate-200",
            )}
          >
            {[
              { key: "all", label: t.filterAll },
              { key: "true", label: t.filterActive },
              { key: "false", label: t.filterInactive },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => {
                  setActiveFilter(key);
                  setPage(1);
                }}
                className={clsx(
                  "px-4 py-2 transition-colors",
                  activeFilter === key
                    ? "bg-orange-500 text-white"
                    : isDark
                      ? "bg-slate-800 text-slate-400 hover:bg-slate-700"
                      : "bg-white text-slate-600 hover:bg-slate-50",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Table ── */}
        <div
          className={clsx(
            "rounded-2xl border overflow-hidden shadow-sm",
            isDark ? "border-slate-700" : "border-slate-200",
          )}
        >
          <div
            className={clsx(
              "grid grid-cols-[2fr_1.5fr_80px_1fr_100px] gap-4 px-5 py-3 text-xs font-semibold uppercase tracking-wider",
              isDark
                ? "bg-slate-800 text-slate-400 border-b border-slate-700"
                : "bg-slate-50 text-slate-500 border-b border-slate-200",
            )}
          >
            <span>{t.colTitle}</span>
            <span>{t.colLinked}</span>
            <span>{t.colStatus}</span>
            <span>{t.createdAt}</span>
            <span className="text-center">{t.colActions}</span>
          </div>

          {isLoading ? (
            <div
              className={clsx(
                "flex items-center justify-center h-52 gap-2 text-slate-400",
                isDark ? "bg-slate-900" : "bg-white",
              )}
            >
              <Loader2 size={22} className="animate-spin" />
              <span className="text-sm">{t.loading}</span>
            </div>
          ) : data.advertisements?.length === 0 ? (
            <div
              className={clsx(
                "flex flex-col items-center justify-center h-52 gap-3",
                isDark ? "bg-slate-900" : "bg-white",
              )}
            >
              <Megaphone size={36} className="text-slate-400 opacity-30" />
              <p
                className={clsx(
                  "text-sm",
                  isDark ? "text-slate-500" : "text-slate-400",
                )}
              >
                {t.noAds}
              </p>
              <button
                onClick={openCreate}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500
                  text-white text-sm font-medium hover:bg-orange-600 transition"
              >
                <Plus size={14} />
                {t.add}
              </button>
            </div>
          ) : (
            <div className={clsx(isDark ? "bg-slate-900" : "bg-white")}>
              {data.advertisements.map((ad, idx) => (
                <div
                  key={ad.id}
                  className={clsx(
                    "grid grid-cols-[2fr_1.5fr_80px_1fr_100px] gap-4 px-5 py-4 items-center transition-colors",
                    idx !== data.advertisements.length - 1 &&
                      (isDark
                        ? "border-b border-slate-800"
                        : "border-b border-slate-100"),
                    isDark ? "hover:bg-slate-800/50" : "hover:bg-slate-50/60",
                  )}
                >
                  {/* Title + image */}
                  <div className="flex items-center gap-3 min-w-0">
                    {ad.image ? (
                      <img
                        src={ad.image}
                        alt={ad.title}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-700"
                      />
                    ) : (
                      <div
                        className={clsx(
                          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                          isDark ? "bg-orange-500/10" : "bg-orange-50",
                        )}
                      >
                        <Megaphone size={16} className="text-orange-400" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {ad.title}
                      </p>
                      {ad.desc && (
                        <p
                          className={clsx(
                            "text-xs truncate mt-0.5",
                            isDark ? "text-slate-400" : "text-slate-500",
                          )}
                        >
                          {ad.desc}
                        </p>
                      )}
                    </div>
                  </div>

                  <LinkedBadge ad={ad} isDark={isDark} t={t} />

                  <div>
                    <span
                      className={clsx(
                        "inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold",
                        ad.isActive
                          ? isDark
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-emerald-50 text-emerald-600"
                          : isDark
                            ? "bg-slate-700 text-slate-400"
                            : "bg-slate-100 text-slate-500",
                      )}
                    >
                      {ad.isActive ? (
                        <ToggleRight size={12} />
                      ) : (
                        <ToggleLeft size={12} />
                      )}
                      {ad.isActive ? t.active : t.inactive}
                    </span>
                  </div>

                  <p
                    className={clsx(
                      "text-xs",
                      isDark ? "text-slate-400" : "text-slate-500",
                    )}
                  >
                    {new Date(ad.createdAt).toLocaleDateString(
                      lang === "ar" ? "ar-EG" : "en-GB",
                      { day: "2-digit", month: "short", year: "numeric" },
                    )}
                  </p>

                  <div className="flex items-center justify-center gap-1">
                    <button
                      onClick={() => openEdit(ad)}
                      title={t.edit}
                      className={clsx(
                        "p-2 rounded-lg transition-colors",
                        isDark
                          ? "hover:bg-blue-500/15 text-slate-400 hover:text-blue-400"
                          : "hover:bg-blue-50 text-slate-500 hover:text-blue-600",
                      )}
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => openDelete(ad)}
                      title={t.delete}
                      className={clsx(
                        "p-2 rounded-lg transition-colors",
                        isDark
                          ? "hover:bg-red-500/15 text-slate-400 hover:text-red-400"
                          : "hover:bg-red-50 text-slate-500 hover:text-red-600",
                      )}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Pagination ── */}
        {data.pagination?.totalPages > 1 && (
          <div className="mt-5 flex items-center justify-between flex-wrap gap-3">
            <p
              className={clsx(
                "text-sm",
                isDark ? "text-slate-400" : "text-slate-500",
              )}
            >
              {t.page} {page} {t.of} {data.pagination.totalPages}
              <span className="ml-2 opacity-60">
                ({data.pagination.total} total)
              </span>
            </p>
            <div className="flex gap-1.5 items-center">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className={clsx(
                  "p-2 rounded-lg transition-colors disabled:opacity-40",
                  isDark
                    ? "bg-slate-800 hover:bg-slate-700"
                    : "bg-white border border-slate-200 hover:bg-slate-50",
                )}
              >
                <ChevronLeft size={16} />
              </button>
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
                        ? "bg-orange-500 text-white"
                        : isDark
                          ? "bg-slate-800 hover:bg-slate-700"
                          : "bg-white border border-slate-200 hover:bg-slate-50",
                    )}
                  >
                    {p}
                  </button>
                ))}
              <button
                onClick={() =>
                  setPage((p) => Math.min(data.pagination.totalPages, p + 1))
                }
                disabled={page === data.pagination.totalPages}
                className={clsx(
                  "p-2 rounded-lg transition-colors disabled:opacity-40",
                  isDark
                    ? "bg-slate-800 hover:bg-slate-700"
                    : "bg-white border border-slate-200 hover:bg-slate-50",
                )}
              >
                <ChevronRight size={16} />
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
                  className="w-full h-32 rounded-xl object-cover border-2 border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, image: "" }))}
                  className={clsx(
                    "shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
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
              id="ad-image-upload"
            />
            <label
              htmlFor="ad-image-upload"
              className={clsx(
                "flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl",
                "border-2 border-dashed cursor-pointer transition-colors text-sm",
                imageUploading && "opacity-60 cursor-not-allowed",
                isDark
                  ? "border-slate-600 hover:border-orange-500 hover:bg-orange-500/10 text-slate-400"
                  : "border-slate-300 hover:border-orange-500 hover:bg-orange-50 text-slate-500",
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

          {/* Title */}
          <div>
            <label className={labelCls}>{t.adTitle} *</label>
            <input
              type="text"
              value={form.title}
              onChange={setField("title")}
              className={inputCls}
              placeholder="e.g. Summer Sale"
            />
          </div>

          {/* Desc */}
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

          {/* Link type selector */}
          <div>
            <label className={labelCls}>
              <span className="flex items-center gap-1.5">
                <Link2 size={14} />
                {t.linkedTo}
              </span>
            </label>
            <div
              className={clsx(
                "flex rounded-xl border overflow-hidden text-sm font-medium mb-3",
                isDark ? "border-slate-600" : "border-slate-300",
              )}
            >
              {[
                { key: "none", label: t.none, icon: Link2Off },
                { key: "thing", label: t.thing, icon: Package },
                { key: "provider", label: t.provider, icon: User },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      linkType: key,
                      thingId: "",
                      serviceProviderId: "",
                    }))
                  }
                  className={clsx(
                    "flex-1 flex items-center justify-center gap-1.5 py-2 transition-colors",
                    form.linkType === key
                      ? "bg-orange-500 text-white"
                      : isDark
                        ? "bg-slate-700 text-slate-400 hover:bg-slate-600"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100",
                  )}
                >
                  <Icon size={13} />
                  {label}
                </button>
              ))}
            </div>

            {/* ✅ Searchable Thing select */}
            {form.linkType === "thing" && (
              <SearchableSelect
                options={thList}
                value={form.thingId}
                onChange={(val) => setForm((f) => ({ ...f, thingId: val }))}
                placeholder={t.selectThing}
                isDark={isDark}
              />
            )}

            {/* ✅ Searchable Provider select */}
            {form.linkType === "provider" && (
              <SearchableSelect
                options={providerList}
                value={form.serviceProviderId}
                onChange={(val) =>
                  setForm((f) => ({ ...f, serviceProviderId: val }))
                }
                placeholder={t.selectProvider}
                isDark={isDark}
              />
            )}
          </div>

          {/* isActive toggle */}
          <div className="flex items-center justify-between">
            <label
              className={clsx(
                "text-sm font-medium",
                isDark ? "text-slate-300" : "text-slate-700",
              )}
            >
              {t.status}
            </label>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
              className={clsx(
                "relative w-12 h-6 rounded-full transition-colors",
                form.isActive
                  ? "bg-emerald-500"
                  : isDark
                    ? "bg-slate-600"
                    : "bg-slate-300",
              )}
            >
              <span
                className={clsx(
                  "absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all",
                  form.isActive ? "left-7" : "left-1",
                )}
              />
            </button>
          </div>

          {/* Error */}
          {formError && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              <AlertTriangle size={14} />
              {formError}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={createMut.isPending || updateMut.isPending}
              className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white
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
              {t.confirmDelete} <strong>"{modal?.data?.title}"</strong>?{" "}
              {t.cannotUndo}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleDelete}
              disabled={deleteMut.isPending}
              className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white
                font-semibold disabled:opacity-50 flex items-center justify-center gap-2 transition"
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
