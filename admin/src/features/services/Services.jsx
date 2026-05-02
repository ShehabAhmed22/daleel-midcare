import { useState, useEffect, useRef } from "react";
import { useTheme } from "../../app/providers/ThemeProvider";
import { useLang } from "../../app/providers/I18nProvider";
import { useAuth } from "../../app/providers/AuthProvider";
import {
  useServiceTypes,
  useCreateServiceType,
  useUpdateServiceType,
  useDeleteServiceType,
  useServiceProviders,
  useCreateServiceProvider,
  useUpdateServiceProvider,
  useDeleteServiceProvider,
} from "./service.query";
import { useCategories } from "../categories/category.query";
import {
  Plus,
  Edit2,
  Trash2,
  Loader,
  Upload,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Briefcase,
  Tag,
  ShieldCheck,
  ShieldOff,
  Phone,
  MapPin,
  Clock3,
  Calendar,
  X,
  Loader2,
} from "lucide-react";
import clsx from "clsx";
import upload from "../../upload";
import ReviewsSection from "../review/ReviewsSection";

// ── Tab keys ───────────────────────────────────────────────────────────────────
const TABS = ["providers", "types"];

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

// ── Day helpers ────────────────────────────────────────────────────────────────
const parseDays = (str) =>
  str
    ? str
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean)
    : [];

const formatDays = (arr) => arr.join(",");

// ── Empty forms ────────────────────────────────────────────────────────────────
const EMPTY_TYPE_FORM = { name: "", image: "" };
const EMPTY_PROVIDER_FORM = {
  name: "",
  serviceTypeId: "",
  categoryId: "",
  phoneNumber: "",
  whatsPhoneNumber: "",
  age: "",
  address: "",
  profilePic: "",
  days: "",
  openedAt: "",
  closedAt: "",
};

// ── Status config ──────────────────────────────────────────────────────────────
const STATUS_META = {
  PENDING: {
    colorDark: "bg-yellow-600/20 text-yellow-300",
    colorLight: "bg-yellow-100 text-yellow-700",
    icon: Clock,
  },
  ACCEPTED: {
    colorDark: "bg-emerald-600/20 text-emerald-300",
    colorLight: "bg-emerald-100 text-emerald-700",
    icon: CheckCircle,
  },
  REJECTED: {
    colorDark: "bg-red-600/20 text-red-300",
    colorLight: "bg-red-100 text-red-700",
    icon: XCircle,
  },
};

// ── Safe data extractors ───────────────────────────────────────────────────────
const extractList = (res) => {
  if (!res) return [];
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data?.data)) return res.data.data;
  return [];
};
const extractMeta = (res) => {
  if (!res) return {};
  if (res.meta) return res.meta;
  if (res.data?.meta) return res.data.meta;
  return {};
};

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

// ─── CategorySearchInput ───────────────────────────────────────────────────────
function CategorySearchInput({ value, onChange, isDark, lang, placeholder }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(id);
  }, [query]);

  const { data: catData = {}, isFetching } = useCategories({
    search: debouncedQuery || undefined,
    limit: 30,
  });

  const categories = catData.categories ?? catData.data ?? [];

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Reset query when value cleared externally
  useEffect(() => {
    if (!value) setQuery("");
  }, [value]);

  const handleSelect = (cat) => {
    onChange(String(cat.id));
    setQuery(cat.name);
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
    onChange("");
    setOpen(true);
  };

  const noResults = lang === "ar" ? "لا نتائج" : "No results";
  const allCategoriesLabel = lang === "ar" ? "كل الفئات" : "All Categories";

  return (
    <div ref={ref} className="relative">
      <div
        className={clsx(
          "flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors cursor-text text-sm",
          open
            ? isDark
              ? "border-blue-500 bg-slate-700"
              : "border-blue-500 bg-white"
            : isDark
              ? "border-slate-600 bg-slate-700 text-slate-100"
              : "border-slate-300 bg-slate-50 text-slate-900",
        )}
        onClick={() => setOpen(true)}
      >
        <Tag size={13} className="text-slate-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => setOpen(true)}
          placeholder={placeholder ?? allCategoriesLabel}
          className="flex-1 bg-transparent outline-none text-sm min-w-0"
        />
        {isFetching ? (
          <Loader2 size={13} className="animate-spin text-slate-400 shrink-0" />
        ) : query || value ? (
          <button type="button" onClick={handleClear} className="shrink-0">
            <X
              size={13}
              className={
                isDark
                  ? "text-slate-500 hover:text-slate-300"
                  : "text-slate-400 hover:text-slate-600"
              }
            />
          </button>
        ) : null}
      </div>

      {open && (
        <div
          className={clsx(
            "absolute z-50 mt-1 w-full min-w-[200px] rounded-xl border shadow-xl overflow-hidden",
            isDark
              ? "bg-slate-800 border-slate-700"
              : "bg-white border-slate-200",
          )}
        >
          {categories.length === 0 ? (
            <p
              className={clsx(
                "text-xs px-3 py-3 text-center",
                isDark ? "text-slate-500" : "text-slate-400",
              )}
            >
              {noResults}
            </p>
          ) : (
            <ul className="max-h-56 overflow-y-auto py-1">
              {categories.map((c) => {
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

export default function ServicesPage() {
  const { theme } = useTheme();
  const { lang } = useLang();
  const { user: me } = useAuth();
  const isDark = theme === "dark";
  const isAdmin = me?.role === "ADMIN";

  // ── Tabs ───────────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState("providers");

  // ── Filters ────────────────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  // ── Modals — Service Type ──────────────────────────────────────────────────
  const [typeModal, setTypeModal] = useState(false);
  const [editingTypeId, setEditingTypeId] = useState(null);
  const [typeForm, setTypeForm] = useState(EMPTY_TYPE_FORM);
  const [typeImageUploading, setTypeImageUploading] = useState(false);

  // ── Modals — Service Provider ──────────────────────────────────────────────
  const [providerModal, setProviderModal] = useState(false);
  const [editingProviderId, setEditingProviderId] = useState(null);
  const [providerForm, setProviderForm] = useState(EMPTY_PROVIDER_FORM);
  const [providerPicUploading, setProviderPicUploading] = useState(false);

  // ── Delete confirm ─────────────────────────────────────────────────────────
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // ── Queries ────────────────────────────────────────────────────────────────
  const { data: typesRaw, isLoading: typesLoading } = useServiceTypes({
    search: activeTab === "types" ? search : undefined,
    page,
    limit: 10,
    withCount: "true",
  });

  const { data: providersRaw, isLoading: providersLoading } =
    useServiceProviders({
      search: activeTab === "providers" ? search : undefined,
      categoryId: categoryFilter || undefined,
      serviceTypeId: typeFilter || undefined,
      status:
        activeTab === "providers" && isAdmin && statusFilter
          ? statusFilter
          : undefined,
      page,
      limit: 10,
    });

  // ── Extract arrays & meta ──────────────────────────────────────────────────
  const typesData = extractList(typesRaw);
  const typesMeta = extractMeta(typesRaw);
  const providersData = extractList(providersRaw);
  const providersMeta = extractMeta(providersRaw);

  // ── Select data ────────────────────────────────────────────────────────────
  const { data: allTypesRaw } = useServiceTypes({ limit: 100 });
  const allTypes = extractList(allTypesRaw);

  // ── Mutations ──────────────────────────────────────────────────────────────
  const createTypeMutation = useCreateServiceType();
  const updateTypeMutation = useUpdateServiceType();
  const deleteTypeMutation = useDeleteServiceType();

  const createProviderMutation = useCreateServiceProvider();
  const updateProviderMutation = useUpdateServiceProvider();
  const deleteProviderMutation = useDeleteServiceProvider();

  // ── i18n ───────────────────────────────────────────────────────────────────
  const t = (key) =>
    ({
      services: lang === "ar" ? "الخدمات" : "Services",
      providers: lang === "ar" ? "مقدمو الخدمة" : "Service Providers",
      types: lang === "ar" ? "أنواع الخدمات" : "Service Types",
      add: lang === "ar" ? "إضافة" : "Add",
      edit: lang === "ar" ? "تعديل" : "Edit",
      delete: lang === "ar" ? "حذف" : "Delete",
      save: lang === "ar" ? "حفظ" : "Save",
      cancel: lang === "ar" ? "إلغاء" : "Cancel",
      search: lang === "ar" ? "بحث..." : "Search...",
      name: lang === "ar" ? "الاسم" : "Name",
      image: lang === "ar" ? "الصورة" : "Image",
      category: lang === "ar" ? "الفئة" : "Category",
      serviceType: lang === "ar" ? "نوع الخدمة" : "Service Type",
      status: lang === "ar" ? "الحالة" : "Status",
      ACCEPTED: lang === "ar" ? "مقبول" : "Accepted",
      PENDING: lang === "ar" ? "قيد الانتظار" : "Pending",
      REJECTED: lang === "ar" ? "مرفوض" : "Rejected",
      all: lang === "ar" ? "الكل" : "All",
      allCategories: lang === "ar" ? "كل الفئات" : "All Categories",
      allTypes: lang === "ar" ? "كل الأنواع" : "All Types",
      noData: lang === "ar" ? "لا توجد بيانات" : "No data found",
      loading: lang === "ar" ? "جاري التحميل..." : "Loading...",
      previous: lang === "ar" ? "السابق" : "Previous",
      next: lang === "ar" ? "التالي" : "Next",
      uploading: lang === "ar" ? "جاري الرفع..." : "Uploading...",
      clickUpload: lang === "ar" ? "انقر لرفع صورة" : "Click to upload image",
      remove: lang === "ar" ? "إزالة" : "Remove",
      confirmDelete:
        lang === "ar"
          ? "هل أنت متأكد من الحذف؟"
          : "Are you sure you want to delete this?",
      addProvider: lang === "ar" ? "إضافة مقدم خدمة" : "Add Provider",
      addType: lang === "ar" ? "إضافة نوع خدمة" : "Add Service Type",
      providers_cnt: lang === "ar" ? "مزودون" : "Providers",
      adminOnly: lang === "ar" ? "للمدير فقط" : "Admin only",
      approveProvider: lang === "ar" ? "قبول المزود" : "Approve",
      rejectProvider: lang === "ar" ? "رفض المزود" : "Reject",
      phoneNumber: lang === "ar" ? "رقم الهاتف" : "Phone Number",
      whatsPhoneNumber: lang === "ar" ? "واتساب" : "WhatsApp",
      age: lang === "ar" ? "العمر" : "Age",
      address: lang === "ar" ? "العنوان" : "Address",
      profilePic: lang === "ar" ? "صورة الملف الشخصي" : "Profile Picture",
      openedAt: lang === "ar" ? "وقت الفتح" : "Opens At",
      closedAt: lang === "ar" ? "وقت الإغلاق" : "Closes At",
      days: lang === "ar" ? "أيام العمل" : "Working Days",
      workingHours: lang === "ar" ? "ساعات العمل" : "Working Hours",
    })[key] ?? key;

  // ── Helpers ────────────────────────────────────────────────────────────────
  const resetPage = () => setPage(1);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearch("");
    setCategoryFilter("");
    setTypeFilter("");
    setStatusFilter("");
    resetPage();
  };

  // ── Service Type handlers ──────────────────────────────────────────────────
  const openTypeModal = (st = null) => {
    if (st) {
      setEditingTypeId(st.id);
      setTypeForm({ name: st.name, image: st.image ?? "" });
    } else {
      setEditingTypeId(null);
      setTypeForm(EMPTY_TYPE_FORM);
    }
    setTypeModal(true);
  };
  const closeTypeModal = () => {
    setTypeModal(false);
    setEditingTypeId(null);
    setTypeForm(EMPTY_TYPE_FORM);
  };
  const handleTypeSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTypeId)
        await updateTypeMutation.mutateAsync({
          id: editingTypeId,
          ...typeForm,
        });
      else await createTypeMutation.mutateAsync(typeForm);
      closeTypeModal();
    } catch (err) {
      console.error(err);
    }
  };
  const handleTypeImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setTypeImageUploading(true);
      const url = await upload(file);
      if (url) setTypeForm((f) => ({ ...f, image: url }));
    } finally {
      setTypeImageUploading(false);
    }
  };

  // ── Service Provider handlers ──────────────────────────────────────────────
  const openProviderModal = (sp = null) => {
    if (sp) {
      setEditingProviderId(sp.id);
      setProviderForm({
        name: sp.name ?? "",
        serviceTypeId: String(sp.serviceTypeId ?? sp.serviceType?.id ?? ""),
        categoryId: String(sp.categoryId ?? sp.category?.id ?? ""),
        phoneNumber: sp.phoneNumber ?? "",
        whatsPhoneNumber: sp.whatsPhoneNumber ?? "",
        age: sp.age ? String(sp.age) : "",
        address: sp.address ?? "",
        profilePic: sp.profilePic ?? "",
        days: sp.days ?? "",
        openedAt: sp.openedAt ?? "",
        closedAt: sp.closedAt ?? "",
      });
    } else {
      setEditingProviderId(null);
      setProviderForm(EMPTY_PROVIDER_FORM);
    }
    setProviderModal(true);
  };
  const closeProviderModal = () => {
    setProviderModal(false);
    setEditingProviderId(null);
    setProviderForm(EMPTY_PROVIDER_FORM);
  };
  const handleProviderSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...providerForm,
        serviceTypeId: Number(providerForm.serviceTypeId),
        categoryId: Number(providerForm.categoryId),
        age: providerForm.age ? Number(providerForm.age) : undefined,
      };
      if (editingProviderId)
        await updateProviderMutation.mutateAsync({
          id: editingProviderId,
          ...payload,
        });
      else await createProviderMutation.mutateAsync(payload);
      closeProviderModal();
    } catch (err) {
      console.error(err);
    }
  };
  const handleProviderPicUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setProviderPicUploading(true);
      const url = await upload(file);
      if (url) setProviderForm((f) => ({ ...f, profilePic: url }));
    } finally {
      setProviderPicUploading(false);
    }
  };

  // ── Admin: change provider status ──────────────────────────────────────────
  const handleStatusChange = async (provider, newStatus) => {
    if (!isAdmin) return;
    try {
      await updateProviderMutation.mutateAsync({
        id: provider.id,
        status: newStatus,
      });
    } catch (err) {
      console.error(err);
    }
  };

  // ── Generic delete ─────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      if (deleteConfirm.type === "type")
        await deleteTypeMutation.mutateAsync(deleteConfirm.id);
      if (deleteConfirm.type === "provider")
        await deleteProviderMutation.mutateAsync(deleteConfirm.id);
      setDeleteConfirm(null);
    } catch (err) {
      console.error(err);
    }
  };

  // ── Styles ─────────────────────────────────────────────────────────────────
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

  const metaFor =
    { types: typesMeta, providers: providersMeta }[activeTab] ?? {};

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div
      className={clsx(
        "min-h-screen transition-colors",
        isDark ? "bg-slate-900 text-slate-100" : "bg-white text-slate-900",
      )}
    >
      <div className="max-w-7xl mx-auto p-6">
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">{t("services")}</h1>
          {activeTab === "types" && isAdmin && (
            <button
              onClick={() => openTypeModal()}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-blue-500 hover:bg-blue-600 text-white transition-colors"
            >
              <Plus size={18} /> {t("addType")}
            </button>
          )}
          {activeTab === "providers" && (
            <button
              onClick={() => openProviderModal()}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-blue-500 hover:bg-blue-600 text-white transition-colors"
            >
              <Plus size={18} /> {t("addProvider")}
            </button>
          )}
        </div>

        {/* ── Tabs ── */}
        <div
          className={clsx(
            "flex gap-1 mb-6 p-1 rounded-lg w-fit",
            isDark ? "bg-slate-800" : "bg-slate-100",
          )}
        >
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => switchTab(tab)}
              className={clsx(
                "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                activeTab === tab
                  ? isDark
                    ? "bg-slate-700 text-slate-100 shadow"
                    : "bg-white text-slate-900 shadow"
                  : isDark
                    ? "text-slate-400 hover:text-slate-200"
                    : "text-slate-500 hover:text-slate-700",
              )}
            >
              {t(tab)}
              {tab === "types" && !isAdmin && (
                <span
                  className={clsx(
                    "ml-1.5 text-xs",
                    isDark ? "text-slate-500" : "text-slate-400",
                  )}
                >
                  ({t("adminOnly")})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Filters ── */}
        {activeTab === "providers" && (
          <div className="flex flex-wrap gap-3 mb-6">
            {/* Name search */}
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPage();
              }}
              placeholder={t("search")}
              className={clsx(
                "px-3 py-2 rounded-lg border outline-none text-sm",
                isDark
                  ? "border-slate-600 bg-slate-800 text-slate-100"
                  : "border-slate-300 bg-slate-50 text-slate-900",
              )}
            />

            {/* Category — searchable ─────────────────────────────────── */}
            <CategorySearchInput
              value={categoryFilter}
              onChange={(id) => {
                setCategoryFilter(id);
                resetPage();
              }}
              isDark={isDark}
              lang={lang}
              placeholder={t("allCategories")}
            />

            {/* Service type select */}
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                resetPage();
              }}
              className={clsx(
                "px-3 py-2 rounded-lg border outline-none text-sm",
                isDark
                  ? "border-slate-600 bg-slate-800 text-slate-100"
                  : "border-slate-300 bg-slate-50 text-slate-900",
              )}
            >
              <option value="">{t("allTypes")}</option>
              {allTypes.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </select>

            {isAdmin && (
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  resetPage();
                }}
                className={clsx(
                  "px-3 py-2 rounded-lg border outline-none text-sm",
                  isDark
                    ? "border-slate-600 bg-slate-800 text-slate-100"
                    : "border-slate-300 bg-slate-50 text-slate-900",
                )}
              >
                <option value="">{t("all")}</option>
                <option value="PENDING">{t("PENDING")}</option>
                <option value="ACCEPTED">{t("ACCEPTED")}</option>
                <option value="REJECTED">{t("REJECTED")}</option>
              </select>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            SERVICE TYPES
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === "types" &&
          (typesLoading ? (
            <LoadingRow t={t} />
          ) : typesData.length === 0 ? (
            <EmptyRow t={t} isDark={isDark} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {typesData.map((st) => (
                <div
                  key={st.id}
                  className={clsx(
                    "rounded-xl border overflow-hidden flex flex-col transition-shadow hover:shadow-md",
                    isDark
                      ? "border-slate-700 bg-slate-800"
                      : "border-slate-200 bg-white",
                  )}
                >
                  {st.image ? (
                    <img
                      src={st.image}
                      alt={st.name}
                      className="w-full h-28 object-cover"
                    />
                  ) : (
                    <div
                      className={clsx(
                        "w-full h-28 flex items-center justify-center text-3xl font-bold",
                        isDark
                          ? "bg-slate-700 text-slate-500"
                          : "bg-slate-100 text-slate-300",
                      )}
                    >
                      {st.name[0]?.toUpperCase()}
                    </div>
                  )}
                  <div className="p-3 flex-1 flex flex-col gap-1">
                    <p className="font-semibold capitalize truncate">
                      {st.name}
                    </p>
                    {st._count && (
                      <p
                        className={clsx(
                          "text-xs",
                          isDark ? "text-slate-400" : "text-slate-500",
                        )}
                      >
                        {st._count.serviceProviders} {t("providers_cnt")}
                      </p>
                    )}
                  </div>
                  {isAdmin && (
                    <div
                      className={clsx(
                        "flex border-t",
                        isDark ? "border-slate-700" : "border-slate-100",
                      )}
                    >
                      <button
                        onClick={() => openTypeModal(st)}
                        className={clsx(
                          "flex-1 py-2 flex items-center justify-center gap-1 text-xs font-medium transition-colors",
                          isDark
                            ? "hover:bg-blue-600/20 text-blue-400"
                            : "hover:bg-blue-50 text-blue-600",
                        )}
                      >
                        <Edit2 size={13} /> {t("edit")}
                      </button>
                      <div
                        className={clsx(
                          "w-px",
                          isDark ? "bg-slate-700" : "bg-slate-100",
                        )}
                      />
                      <button
                        onClick={() =>
                          setDeleteConfirm({ type: "type", id: st.id })
                        }
                        className={clsx(
                          "flex-1 py-2 flex items-center justify-center gap-1 text-xs font-medium transition-colors",
                          isDark
                            ? "hover:bg-red-600/20 text-red-400"
                            : "hover:bg-red-50 text-red-600",
                        )}
                      >
                        <Trash2 size={13} /> {t("delete")}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}

        {/* ══════════════════════════════════════════════════════════════════
            SERVICE PROVIDERS
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === "providers" &&
          (providersLoading ? (
            <LoadingRow t={t} />
          ) : providersData.length === 0 ? (
            <EmptyRow t={t} isDark={isDark} />
          ) : (
            <div
              className={clsx(
                "rounded-xl border overflow-hidden",
                isDark ? "border-slate-700" : "border-slate-200",
              )}
            >
              {/* thead */}
              <div
                className={clsx(
                  "grid gap-4 px-4 py-3 text-xs font-semibold uppercase tracking-wide",
                  isAdmin
                    ? "grid-cols-[2fr_1fr_1fr_1fr_auto_auto]"
                    : "grid-cols-[2fr_1fr_1fr_auto]",
                  isDark
                    ? "bg-slate-700/60 text-slate-400"
                    : "bg-slate-50 text-slate-500",
                )}
              >
                <span>{t("name")}</span>
                <span>{t("serviceType")}</span>
                <span>{t("category")}</span>
                {isAdmin && <span>{t("status")}</span>}
                <span></span>
              </div>

              {providersData.map((sp) => {
                const statusMeta =
                  STATUS_META[sp.status] ?? STATUS_META.PENDING;
                const StatusIcon = statusMeta.icon;
                return (
                  <div
                    key={sp.id}
                    className={clsx(
                      "grid gap-4 items-center px-4 py-3 border-t transition-colors",
                      isAdmin
                        ? "grid-cols-[2fr_1fr_1fr_1fr_auto_auto]"
                        : "grid-cols-[2fr_1fr_1fr_auto]",
                      isDark
                        ? "border-slate-700 hover:bg-slate-700/40"
                        : "border-slate-100 hover:bg-slate-50",
                    )}
                  >
                    {/* Name + meta */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {sp.profilePic ? (
                          <img
                            src={sp.profilePic}
                            alt={sp.name}
                            className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                          />
                        ) : (
                          <div
                            className={clsx(
                              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                              isDark
                                ? "bg-slate-600 text-slate-300"
                                : "bg-slate-200 text-slate-600",
                            )}
                          >
                            {sp.name[0]?.toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium truncate">{sp.name}</p>
                          <div
                            className={clsx(
                              "flex items-center gap-2 mt-0.5",
                              isDark ? "text-slate-400" : "text-slate-500",
                            )}
                          >
                            {sp.user && (
                              <span className="text-xs flex items-center gap-0.5">
                                <User size={9} /> {sp.user.username}
                              </span>
                            )}
                            {sp.phoneNumber && (
                              <span className="text-xs flex items-center gap-0.5">
                                <Phone size={9} /> {sp.phoneNumber}
                              </span>
                            )}
                          </div>
                          {sp.address && (
                            <p
                              className={clsx(
                                "text-xs flex items-center gap-0.5 mt-0.5",
                                isDark ? "text-slate-500" : "text-slate-400",
                              )}
                            >
                              <MapPin size={9} /> {sp.address}
                            </p>
                          )}
                          {(sp.openedAt || sp.closedAt) && (
                            <p
                              className={clsx(
                                "text-xs flex items-center gap-0.5 mt-0.5",
                                isDark ? "text-slate-500" : "text-slate-400",
                              )}
                            >
                              <Clock3 size={9} /> {sp.openedAt} – {sp.closedAt}
                            </p>
                          )}
                          {/* ── Days badge in the row ── */}
                          {sp.days && (
                            <div className="mt-1">
                              <DaysBadge
                                days={sp.days}
                                lang={lang}
                                isDark={isDark}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Service type */}
                    <span
                      className={clsx(
                        "text-xs px-2 py-1 rounded-full font-medium inline-flex items-center gap-1 w-fit",
                        isDark
                          ? "bg-purple-600/20 text-purple-300"
                          : "bg-purple-100 text-purple-700",
                      )}
                    >
                      <Briefcase size={10} /> {sp.serviceType?.name}
                    </span>

                    {/* Category */}
                    <span
                      className={clsx(
                        "text-xs px-2 py-1 rounded-full font-medium inline-flex items-center gap-1 w-fit",
                        isDark
                          ? "bg-blue-600/20 text-blue-300"
                          : "bg-blue-100 text-blue-700",
                      )}
                    >
                      <Tag size={10} /> {sp.category?.name}
                    </span>

                    {/* Status + Admin toggle */}
                    {isAdmin && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={clsx(
                            "text-xs px-2 py-0.5 rounded-full font-medium inline-flex items-center gap-1",
                            isDark
                              ? statusMeta.colorDark
                              : statusMeta.colorLight,
                          )}
                        >
                          <StatusIcon size={10} /> {t(sp.status)}
                        </span>
                        {sp.status !== "ACCEPTED" && (
                          <button
                            onClick={() => handleStatusChange(sp, "ACCEPTED")}
                            disabled={updateProviderMutation.isPending}
                            title={t("approveProvider")}
                            className={clsx(
                              "p-1 rounded text-xs transition-colors disabled:opacity-50",
                              isDark
                                ? "hover:bg-emerald-600/20 text-emerald-400"
                                : "hover:bg-emerald-50 text-emerald-600",
                            )}
                          >
                            <ShieldCheck size={13} />
                          </button>
                        )}
                        {sp.status !== "REJECTED" && (
                          <button
                            onClick={() => handleStatusChange(sp, "REJECTED")}
                            disabled={updateProviderMutation.isPending}
                            title={t("rejectProvider")}
                            className={clsx(
                              "p-1 rounded text-xs transition-colors disabled:opacity-50",
                              isDark
                                ? "hover:bg-red-600/20 text-red-400"
                                : "hover:bg-red-50 text-red-600",
                            )}
                          >
                            <ShieldOff size={13} />
                          </button>
                        )}
                        {sp.status !== "PENDING" && (
                          <button
                            onClick={() => handleStatusChange(sp, "PENDING")}
                            disabled={updateProviderMutation.isPending}
                            title="Set Pending"
                            className={clsx(
                              "p-1 rounded text-xs transition-colors disabled:opacity-50",
                              isDark
                                ? "hover:bg-yellow-600/20 text-yellow-400"
                                : "hover:bg-yellow-50 text-yellow-600",
                            )}
                          >
                            <Clock size={13} />
                          </button>
                        )}
                      </div>
                    )}

                    {/* Edit / Delete */}
                    <div className="flex gap-1">
                      {(isAdmin || sp.user?.id === me?.id) && (
                        <button
                          onClick={() => openProviderModal(sp)}
                          className={clsx(
                            "p-2 rounded transition-colors",
                            isDark
                              ? "hover:bg-blue-600/20 text-blue-400"
                              : "hover:bg-blue-100 text-blue-600",
                          )}
                        >
                          <Edit2 size={14} />
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          onClick={() =>
                            setDeleteConfirm({ type: "provider", id: sp.id })
                          }
                          className={clsx(
                            "p-2 rounded transition-colors",
                            isDark
                              ? "hover:bg-red-600/20 text-red-400"
                              : "hover:bg-red-100 text-red-600",
                          )}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    <ReviewsSection
                      serviceProviderId={sp.id}
                      isDark={isDark}
                      lang={lang}
                      currentUser={me}
                    />
                  </div>
                );
              })}
            </div>
          ))}

        {/* ── Pagination ── */}
        {metaFor?.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between">
            <p
              className={clsx(
                "text-sm",
                isDark ? "text-slate-400" : "text-slate-600",
              )}
            >
              {lang === "ar"
                ? `الصفحة ${page} من ${metaFor.totalPages}`
                : `Page ${page} of ${metaFor.totalPages}`}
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
                  { length: metaFor.totalPages },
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
                  setPage((p) => Math.min(metaFor.totalPages, p + 1))
                }
                disabled={page === metaFor.totalPages}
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

      {/* ═══════════════════════════════════════════════════════════════════════
          MODALS
      ═══════════════════════════════════════════════════════════════════════ */}

      {/* Service Type Modal */}
      {typeModal && isAdmin && (
        <Modal onClose={closeTypeModal} isDark={isDark}>
          <h2 className="text-xl font-bold mb-5">
            {editingTypeId ? t("edit") : t("addType")}
          </h2>
          <form onSubmit={handleTypeSubmit} className="space-y-4">
            <div>
              <label className={labelCls}>{t("name")} *</label>
              <input
                type="text"
                value={typeForm.name}
                onChange={(e) =>
                  setTypeForm((f) => ({ ...f, name: e.target.value }))
                }
                className={inputCls}
                placeholder="e.g. Plumber"
                required
                minLength={3}
              />
            </div>
            <div>
              <label className={labelCls}>{t("image")}</label>
              {typeForm.image && (
                <div className="mb-3 flex items-end gap-3">
                  <img
                    src={typeForm.image}
                    alt="preview"
                    className="w-16 h-16 rounded-lg object-cover border-2 border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setTypeForm((f) => ({ ...f, image: "" }))}
                    className={clsx(
                      "px-3 py-1 rounded text-sm font-medium",
                      isDark
                        ? "bg-red-600/20 text-red-400"
                        : "bg-red-100 text-red-600",
                    )}
                  >
                    {t("remove")}
                  </button>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleTypeImageUpload}
                disabled={typeImageUploading}
                className="hidden"
                id="type-img"
              />
              <label
                htmlFor="type-img"
                className={clsx(
                  "flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg border-2 border-dashed cursor-pointer transition-colors text-sm",
                  typeImageUploading && "opacity-60 cursor-not-allowed",
                  isDark
                    ? "border-slate-600 hover:border-blue-500 hover:bg-blue-500/10"
                    : "border-slate-300 hover:border-blue-500 hover:bg-blue-50",
                )}
              >
                {typeImageUploading ? (
                  <>
                    <Loader size={16} className="animate-spin" />{" "}
                    {t("uploading")}
                  </>
                ) : (
                  <>
                    <Upload size={16} /> {t("clickUpload")}
                  </>
                )}
              </label>
            </div>
            <ModalActions
              onCancel={closeTypeModal}
              isPending={
                createTypeMutation.isPending || updateTypeMutation.isPending
              }
              t={t}
              isDark={isDark}
            />
          </form>
        </Modal>
      )}

      {/* Service Provider Modal */}
      {providerModal && (
        <Modal onClose={closeProviderModal} isDark={isDark}>
          <h2 className="text-xl font-bold mb-5">
            {editingProviderId ? t("edit") : t("addProvider")}
          </h2>
          <form onSubmit={handleProviderSubmit} className="space-y-4">
            {/* Profile pic */}
            <div>
              <label className={labelCls}>{t("profilePic")}</label>
              {providerForm.profilePic && (
                <div className="mb-3 flex items-end gap-3">
                  <img
                    src={providerForm.profilePic}
                    alt="preview"
                    className="w-16 h-16 rounded-full object-cover border-2 border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setProviderForm((f) => ({ ...f, profilePic: "" }))
                    }
                    className={clsx(
                      "px-3 py-1 rounded text-sm font-medium",
                      isDark
                        ? "bg-red-600/20 text-red-400"
                        : "bg-red-100 text-red-600",
                    )}
                  >
                    {t("remove")}
                  </button>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleProviderPicUpload}
                disabled={providerPicUploading}
                className="hidden"
                id="provider-pic"
              />
              <label
                htmlFor="provider-pic"
                className={clsx(
                  "flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg border-2 border-dashed cursor-pointer transition-colors text-sm",
                  providerPicUploading && "opacity-60 cursor-not-allowed",
                  isDark
                    ? "border-slate-600 hover:border-blue-500 hover:bg-blue-500/10"
                    : "border-slate-300 hover:border-blue-500 hover:bg-blue-50",
                )}
              >
                {providerPicUploading ? (
                  <>
                    <Loader size={16} className="animate-spin" />{" "}
                    {t("uploading")}
                  </>
                ) : (
                  <>
                    <Upload size={16} /> {t("clickUpload")}
                  </>
                )}
              </label>
            </div>

            {/* Name */}
            <div>
              <label className={labelCls}>{t("name")} *</label>
              <input
                type="text"
                value={providerForm.name}
                onChange={(e) =>
                  setProviderForm((f) => ({ ...f, name: e.target.value }))
                }
                className={inputCls}
                placeholder="Business name"
                required
              />
            </div>

            {/* Service Type */}
            <div>
              <label className={labelCls}>{t("serviceType")} *</label>
              <select
                value={providerForm.serviceTypeId}
                onChange={(e) =>
                  setProviderForm((f) => ({
                    ...f,
                    serviceTypeId: e.target.value,
                  }))
                }
                className={inputCls}
                required
              >
                <option value="">— {t("serviceType")} —</option>
                {allTypes.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Category — searchable ─────────────────────────────────── */}
            <div>
              <label className={labelCls}>{t("category")} *</label>
              <CategorySearchInput
                value={providerForm.categoryId}
                onChange={(id) =>
                  setProviderForm((f) => ({ ...f, categoryId: id }))
                }
                isDark={isDark}
                lang={lang}
                placeholder={`— ${t("category")} —`}
              />
            </div>

            {/* Phone */}
            <div>
              <label className={labelCls}>{t("phoneNumber")} *</label>
              <input
                type="tel"
                value={providerForm.phoneNumber}
                onChange={(e) =>
                  setProviderForm((f) => ({
                    ...f,
                    phoneNumber: e.target.value,
                  }))
                }
                className={inputCls}
                placeholder="+1234567890"
                required
              />
            </div>

            {/* WhatsApp */}
            <div>
              <label className={labelCls}>{t("whatsPhoneNumber")}</label>
              <input
                type="tel"
                value={providerForm.whatsPhoneNumber}
                onChange={(e) =>
                  setProviderForm((f) => ({
                    ...f,
                    whatsPhoneNumber: e.target.value,
                  }))
                }
                className={inputCls}
                placeholder="+1234567890"
              />
            </div>

            {/* Age + Address side by side */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>{t("age")}</label>
                <input
                  type="number"
                  min="18"
                  max="100"
                  value={providerForm.age}
                  onChange={(e) =>
                    setProviderForm((f) => ({ ...f, age: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{t("address")}</label>
                <input
                  type="text"
                  value={providerForm.address}
                  onChange={(e) =>
                    setProviderForm((f) => ({ ...f, address: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>
            </div>

            {/* Working Days ──────────────────────────────────────────── */}
            <div>
              <label className={labelCls}>
                <span className="flex items-center gap-1.5">
                  <Calendar size={14} />
                  {t("days")}
                </span>
              </label>
              <DaysPicker
                value={providerForm.days}
                onChange={(val) =>
                  setProviderForm((f) => ({ ...f, days: val }))
                }
                lang={lang}
                isDark={isDark}
              />
            </div>

            {/* Working Hours ─────────────────────────────────────────── */}
            <div>
              <label className={labelCls}>
                <span className="flex items-center gap-1.5">
                  <Clock3 size={14} />
                  {t("workingHours")}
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
                    {t("openedAt")}
                  </p>
                  <input
                    type="time"
                    value={providerForm.openedAt}
                    onChange={(e) =>
                      setProviderForm((f) => ({
                        ...f,
                        openedAt: e.target.value,
                      }))
                    }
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
                    {t("closedAt")}
                  </p>
                  <input
                    type="time"
                    value={providerForm.closedAt}
                    onChange={(e) =>
                      setProviderForm((f) => ({
                        ...f,
                        closedAt: e.target.value,
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <ModalActions
              onCancel={closeProviderModal}
              isPending={
                createProviderMutation.isPending ||
                updateProviderMutation.isPending
              }
              t={t}
              isDark={isDark}
            />
          </form>
        </Modal>
      )}

      {/* Delete Confirm */}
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
            <h2 className="text-lg font-bold mb-1">{t("delete")}?</h2>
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
                onClick={handleDelete}
                disabled={
                  deleteTypeMutation.isPending ||
                  deleteProviderMutation.isPending
                }
                className="flex-1 py-2 rounded-lg font-medium bg-red-500 hover:bg-red-600 text-white transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {(deleteTypeMutation.isPending ||
                  deleteProviderMutation.isPending) && (
                  <Loader size={15} className="animate-spin" />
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

// ── Reusable components ────────────────────────────────────────────────────────
function Modal({ onClose, isDark, children }) {
  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className={clsx(
          "w-full max-w-md rounded-xl p-6 shadow-xl max-h-[90vh] overflow-y-auto",
          isDark ? "bg-slate-800" : "bg-white",
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
function ModalActions({ onCancel, isPending, t, isDark }) {
  return (
    <div className="flex gap-2 pt-2">
      <button
        type="submit"
        disabled={isPending}
        className="flex-1 py-2 rounded-lg font-medium bg-blue-500 hover:bg-blue-600 text-white transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isPending && <Loader size={15} className="animate-spin" />} {t("save")}
      </button>
      <button
        type="button"
        onClick={onCancel}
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
  );
}
function LoadingRow({ t }) {
  return (
    <div className="flex items-center justify-center h-48 gap-2">
      <Loader size={20} className="animate-spin" />{" "}
      <span className="text-sm">{t("loading")}</span>
    </div>
  );
}
function EmptyRow({ t, isDark }) {
  return (
    <div
      className={clsx(
        "text-center py-16 text-sm",
        isDark ? "text-slate-400" : "text-slate-500",
      )}
    >
      {t("noData")}
    </div>
  );
}
