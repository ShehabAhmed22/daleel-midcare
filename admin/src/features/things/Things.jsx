import { useState } from "react";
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
  Loader,
  Upload,
  Clock,
  MapPin,
  Tag,
} from "lucide-react";
import clsx from "clsx";
import upload from "../../upload";

const EMPTY_FORM = {
  name: "",
  address: "",
  openedAt: "",
  closedAt: "",
  desc: "",
  image: "",
  categoryId: "",
};

export default function ThingsPage() {
  const { theme } = useTheme();
  const { lang } = useLang();
  const isDark = theme === "dark";

  // ── State ──────────────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  // ── Hooks ──────────────────────────────────────────────────────────────
  const { data = { things: [], pagination: {} }, isLoading } = useThings({
    search,
    categoryId: categoryFilter || undefined,
    page,
    limit: 10,
  });

  // fetch all categories (no pagination) for the filter + select
  const { data: catData = { categories: [] } } = useCategories({ limit: 100 });

  const createMutation = useCreateThing();
  const updateMutation = useUpdateThing();
  const deleteMutation = useDeleteThing();

  // ── i18n ───────────────────────────────────────────────────────────────
  const t = (key) =>
    ({
      things: lang === "ar" ? "الأماكن" : "Things",
      add: lang === "ar" ? "إضافة مكان" : "Add Thing",
      edit: lang === "ar" ? "تعديل" : "Edit",
      delete: lang === "ar" ? "حذف" : "Delete",
      search: lang === "ar" ? "بحث..." : "Search...",
      name: lang === "ar" ? "الاسم" : "Name",
      address: lang === "ar" ? "العنوان" : "Address",
      openedAt: lang === "ar" ? "يفتح الساعة" : "Opens At",
      closedAt: lang === "ar" ? "يغلق الساعة" : "Closes At",
      desc: lang === "ar" ? "الوصف" : "Description",
      image: lang === "ar" ? "الصورة" : "Image",
      category: lang === "ar" ? "الفئة" : "Category",
      allCategories: lang === "ar" ? "كل الفئات" : "All Categories",
      save: lang === "ar" ? "حفظ" : "Save",
      cancel: lang === "ar" ? "إلغاء" : "Cancel",
      confirmDelete:
        lang === "ar"
          ? "هل أنت متأكد من الحذف؟"
          : "Are you sure you want to delete this?",
      noThings: lang === "ar" ? "لا توجد نتائج" : "No things found",
      loading: lang === "ar" ? "جاري التحميل..." : "Loading...",
      previous: lang === "ar" ? "السابق" : "Previous",
      next: lang === "ar" ? "التالي" : "Next",
      uploading: lang === "ar" ? "جاري الرفع..." : "Uploading...",
      clickUpload: lang === "ar" ? "انقر لرفع صورة" : "Click to upload image",
      remove: lang === "ar" ? "إزالة" : "Remove",
      workingHours: lang === "ar" ? "ساعات العمل" : "Working Hours",
      closed: lang === "ar" ? "مغلق" : "Closed",
    })[key] ?? key;

  // ── Modal ──────────────────────────────────────────────────────────────
  const handleOpenModal = (thing = null) => {
    if (thing) {
      setEditingId(thing.id);
      setForm({
        name: thing.name ?? "",
        address: thing.address ?? "",
        openedAt: thing.openedAt ?? "",
        closedAt: thing.closedAt ?? "",
        desc: thing.desc ?? "",
        image: thing.image ?? "",
        categoryId: thing.categoryId ? String(thing.categoryId) : "",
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
      const payload = {
        ...form,
        categoryId: Number(form.categoryId),
      };
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, ...payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      handleCloseModal();
    } catch (err) {
      console.error("Error saving thing:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMutation.mutateAsync(id);
      setDeleteConfirm(null);
    } catch (err) {
      console.error("Error deleting thing:", err);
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
      if (url) setForm((f) => ({ ...f, image: url }));
    } catch (err) {
      console.error("Image upload failed:", err);
    } finally {
      setImageUploading(false);
    }
  };

  // ── Shared styles ──────────────────────────────────────────────────────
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

  // ── Hours label helper ─────────────────────────────────────────────────
  const HoursLabel = ({ openedAt, closedAt }) => {
    if (!openedAt && !closedAt)
      return (
        <span
          className={clsx(
            "text-xs",
            isDark ? "text-slate-500" : "text-slate-400",
          )}
        >
          —
        </span>
      );
    return (
      <span
        className={clsx(
          "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium",
          isDark
            ? "bg-emerald-600/20 text-emerald-300"
            : "bg-emerald-100 text-emerald-700",
        )}
      >
        <Clock size={10} />
        {openedAt ?? "?"} – {closedAt ?? "?"}
      </span>
    );
  };

  // ── Category pill ──────────────────────────────────────────────────────
  const CategoryPill = ({ category }) => {
    if (!category) return null;
    return (
      <span
        className={clsx(
          "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium",
          isDark ? "bg-blue-600/20 text-blue-300" : "bg-blue-100 text-blue-700",
        )}
      >
        <Tag size={10} />
        {category.parent ? `${category.parent.name} › ` : ""}
        {category.name}
      </span>
    );
  };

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
          <h1 className="text-3xl font-bold">{t("things")}</h1>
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

        {/* Filters */}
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

          {/* Category filter */}
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className={clsx(
              "px-3 py-2 rounded-lg border outline-none text-sm transition-colors",
              isDark
                ? "border-slate-600 bg-slate-800 text-slate-100"
                : "border-slate-300 bg-slate-50 text-slate-900",
            )}
          >
            <option value="">{t("allCategories")}</option>
            {catData.categories?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.parentId ? `  ↳ ${c.name}` : c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Cards grid */}
        {isLoading ? (
          <div className="flex items-center justify-center h-60 gap-2">
            <Loader size={22} className="animate-spin" />
            <span className="text-sm">{t("loading")}</span>
          </div>
        ) : data.things?.length === 0 ? (
          <div
            className={clsx(
              "text-center py-16 text-sm",
              isDark ? "text-slate-400" : "text-slate-500",
            )}
          >
            {t("noThings")}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {data.things?.map((thing) => (
              <div
                key={thing.id}
                className={clsx(
                  "rounded-xl border overflow-hidden flex flex-col transition-shadow hover:shadow-lg",
                  isDark
                    ? "border-slate-700 bg-slate-800"
                    : "border-slate-200 bg-white",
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
                  <h3
                    className={clsx(
                      "font-semibold text-base truncate",
                      isDark ? "text-slate-100" : "text-slate-900",
                    )}
                  >
                    {thing.name}
                  </h3>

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

                  <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                    <CategoryPill category={thing.category} />
                    <HoursLabel
                      openedAt={thing.openedAt}
                      closedAt={thing.closedAt}
                    />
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

                {/* Actions footer */}
                <div
                  className={clsx(
                    "flex border-t",
                    isDark ? "border-slate-700" : "border-slate-100",
                  )}
                >
                  <button
                    onClick={() => handleOpenModal(thing)}
                    className={clsx(
                      "flex-1 py-2.5 flex items-center justify-center gap-1.5 text-sm font-medium transition-colors",
                      isDark
                        ? "hover:bg-blue-600/20 text-blue-400"
                        : "hover:bg-blue-50 text-blue-600",
                    )}
                  >
                    <Edit2 size={14} />
                    {t("edit")}
                  </button>
                  <div
                    className={clsx(
                      "w-px",
                      isDark ? "bg-slate-700" : "bg-slate-100",
                    )}
                  />
                  <button
                    onClick={() => setDeleteConfirm(thing.id)}
                    className={clsx(
                      "flex-1 py-2.5 flex items-center justify-center gap-1.5 text-sm font-medium transition-colors",
                      isDark
                        ? "hover:bg-red-600/20 text-red-400"
                        : "hover:bg-red-50 text-red-600",
                    )}
                  >
                    <Trash2 size={14} />
                    {t("delete")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {data.pagination?.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between">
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
              {/* Image upload */}
              <div>
                <label className={labelCls}>{t("image")}</label>
                {form.image && (
                  <div className="mb-3 flex items-end gap-3">
                    <img
                      src={form.image}
                      alt="preview"
                      className="w-20 h-16 rounded-lg object-cover border-2 border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, image: "" }))}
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
                  id="thing-image-upload"
                />
                <label
                  htmlFor="thing-image-upload"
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

              {/* Name */}
              <div>
                <label className={labelCls}>{t("name")} *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className={inputCls}
                  placeholder="e.g. Cairo Medical Center"
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label className={labelCls}>{t("category")} *</label>
                <select
                  value={form.categoryId}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, categoryId: e.target.value }))
                  }
                  className={inputCls}
                  required
                >
                  <option value="">— {t("category")} —</option>
                  {catData.categories?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.parentId ? `  ↳ ${c.name}` : c.name}
                    </option>
                  ))}
                </select>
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
                  placeholder="e.g. 12 Tahrir St, Cairo"
                />
              </div>

              {/* Working hours — side by side */}
              <div>
                <label className={labelCls}>{t("workingHours")}</label>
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
                      value={form.openedAt}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, openedAt: e.target.value }))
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
                      value={form.closedAt}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, closedAt: e.target.value }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className={labelCls}>{t("desc")}</label>
                <textarea
                  value={form.desc}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, desc: e.target.value }))
                  }
                  className={clsx(inputCls, "resize-none")}
                  rows="3"
                  placeholder="Short description..."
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
