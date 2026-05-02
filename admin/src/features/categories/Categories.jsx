import { useState, useMemo } from "react";
import { useTheme } from "../../app/providers/ThemeProvider";
import { useLang } from "../../app/providers/I18nProvider";
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "./category.query";
import {
  Plus,
  Edit2,
  Trash2,
  ChevronDown,
  Search,
  X,
  Loader,
  Upload,
  FolderPlus,
} from "lucide-react";
import clsx from "clsx";
import upload from "../../upload";

export default function CategoriesPage() {
  const { theme } = useTheme();
  const { lang } = useLang();

  // ── State ──────────────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [expandedParents, setExpandedParents] = useState(new Set());
  const [imageUploading, setImageUploading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    image: "",
    desc: "",
    parentId: "",
  });

  // ── API Hooks ──────────────────────────────────────────────────────────
  const { data = { categories: [], pagination: {} }, isLoading } =
    useCategories({ search, page, limit: 600 });
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  // ── Modal Handlers ─────────────────────────────────────────────────────
  const handleOpenModal = (category = null, parentCategory = null) => {
    if (category) {
      // Edit mode
      setEditingId(category.id);
      setForm({
        name: category.name || "",
        image: category.image || "",
        desc: category.desc || "",
        parentId: category.parentId || "",
      });
    } else {
      // Create mode — optionally pre-fill parentId when adding a child
      setEditingId(null);
      setForm({
        name: "",
        image: "",
        desc: "",
        parentId: parentCategory ? String(parentCategory.id) : "",
      });
    }
    setIsOpen(true);
  };

  const handleCloseModal = () => {
    setIsOpen(false);
    setEditingId(null);
    setForm({ name: "", image: "", desc: "", parentId: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          ...form,
          parentId: form.parentId ? Number(form.parentId) : null,
        });
      } else {
        await createMutation.mutateAsync({
          ...form,
          parentId: form.parentId ? Number(form.parentId) : null,
        });
      }
      handleCloseModal();
    } catch (error) {
      console.error("Error saving category:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMutation.mutateAsync(id);
      setDeleteConfirm(null);
    } catch (error) {
      console.error("Error deleting category:", error);
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const toggleParent = (id) => {
    setExpandedParents((prev) => {
      const newSet = new Set(prev);
      newSet.has(id) ? newSet.delete(id) : newSet.add(id);
      return newSet;
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImageUploading(true);
      const imageUrl = await upload(file);
      if (imageUrl) setForm((f) => ({ ...f, image: imageUrl }));
    } catch (error) {
      console.error("Image upload failed:", error);
    } finally {
      setImageUploading(false);
    }
  };

  // ── Recursive Tree Builder ─────────────────────────────────────────────
  const categoryTree = useMemo(() => {
    const categories = data.categories || [];
    const rootCategories = categories.filter((cat) => !cat.parentId);
    const buildTree = (parent) => {
      const children = categories.filter((cat) => cat.parentId === parent.id);
      return {
        ...parent,
        children: children.length > 0 ? children.map(buildTree) : [],
      };
    };
    return rootCategories.map(buildTree);
  }, [data.categories]);

  // ── i18n ───────────────────────────────────────────────────────────────
  const t = (key) => {
    const texts = {
      categories: lang === "ar" ? "الفئات" : "Categories",
      add: lang === "ar" ? "إضافة فئة" : "Add Category",
      addChild: lang === "ar" ? "إضافة فئة فرعية" : "Add Sub-category",
      edit: lang === "ar" ? "تعديل" : "Edit",
      delete: lang === "ar" ? "حذف" : "Delete",
      search: lang === "ar" ? "بحث..." : "Search...",
      name: lang === "ar" ? "الاسم" : "Name",
      image: lang === "ar" ? "الصورة" : "Image",
      desc: lang === "ar" ? "الوصف" : "Description",
      parent: lang === "ar" ? "الفئة الأب" : "Parent Category",
      save: lang === "ar" ? "حفظ" : "Save",
      cancel: lang === "ar" ? "إلغاء" : "Cancel",
      confirmDelete:
        lang === "ar"
          ? "هل أنت متأكد من حذف هذه الفئة؟"
          : "Are you sure you want to delete this category?",
      noCategories: lang === "ar" ? "لا توجد فئات" : "No categories found",
      loading: lang === "ar" ? "جاري التحميل..." : "Loading...",
      subCategories: lang === "ar" ? "فئات فرعية" : "Sub-categories",
      childOf: lang === "ar" ? "فئة فرعية من" : "Child of",
      previous: lang === "ar" ? "السابق" : "Previous",
      next: lang === "ar" ? "التالي" : "Next",
      uploading: lang === "ar" ? "جاري الرفع..." : "Uploading...",
      clickUpload: lang === "ar" ? "انقر لرفع صورة" : "Click to upload image",
      remove: lang === "ar" ? "إزالة" : "Remove",
    };
    return texts[key] || key;
  };

  const isDark = theme === "dark";

  // ── Category Row ───────────────────────────────────────────────────────
  const CategoryItem = ({ category, level = 0 }) => {
    const hasChildren = category.children?.length > 0;

    return (
      <div
        className={clsx(
          "border-b",
          isDark ? "border-slate-700" : "border-slate-200",
        )}
      >
        <div
          style={{ paddingLeft: `${16 + level * 24}px` }}
          className={clsx(
            "flex items-center gap-3 pr-4 py-3 transition-colors",
            isDark ? "hover:bg-slate-700/50" : "hover:bg-slate-50",
          )}
        >
          {/* Expand toggle */}
          <button
            onClick={() => hasChildren && toggleParent(category.id)}
            className={clsx(
              "p-1 rounded transition-transform shrink-0",
              hasChildren
                ? isDark
                  ? "hover:bg-slate-600 text-slate-300"
                  : "hover:bg-slate-200 text-slate-600"
                : "opacity-0 pointer-events-none",
              expandedParents.has(category.id) && "rotate-180",
            )}
          >
            <ChevronDown size={16} />
          </button>

          {/* Thumbnail */}
          {category.image ? (
            <img
              src={category.image}
              alt={category.name}
              className="w-8 h-8 rounded object-cover shrink-0"
            />
          ) : (
            <div
              className={clsx(
                "w-8 h-8 rounded flex items-center justify-center shrink-0 text-xs font-bold",
                isDark
                  ? "bg-slate-700 text-slate-400"
                  : "bg-slate-100 text-slate-500",
              )}
            >
              {category.name?.[0]?.toUpperCase()}
            </div>
          )}

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h3
              className={clsx(
                "font-medium truncate",
                isDark ? "text-slate-100" : "text-slate-900",
              )}
            >
              {category.name}
            </h3>
            {category.desc && (
              <p
                className={clsx(
                  "text-sm truncate",
                  isDark ? "text-slate-400" : "text-slate-500",
                )}
              >
                {category.desc}
              </p>
            )}
          </div>

          {/* Sub-count badge */}
          {category._count && (
            <span
              className={clsx(
                "text-xs px-2 py-1 rounded shrink-0",
                isDark
                  ? "bg-slate-600 text-slate-300"
                  : "bg-slate-100 text-slate-600",
              )}
            >
              {category._count.children} {t("subCategories")}
            </span>
          )}

          {/* ── Actions ─────────────────────────────────────────────────── */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Add child button */}
            <button
              onClick={() => {
                // auto-expand so the new child appears immediately
                setExpandedParents((prev) => new Set(prev).add(category.id));
                handleOpenModal(null, category);
              }}
              className={clsx(
                "p-2 rounded transition-colors",
                isDark
                  ? "hover:bg-green-600/20 text-green-400"
                  : "hover:bg-green-100 text-green-600",
              )}
              title={t("addChild")}
            >
              <FolderPlus size={16} />
            </button>

            {/* Edit button */}
            <button
              onClick={() => handleOpenModal(category)}
              className={clsx(
                "p-2 rounded transition-colors",
                isDark
                  ? "hover:bg-blue-600/20 text-blue-400"
                  : "hover:bg-blue-100 text-blue-600",
              )}
              title={t("edit")}
            >
              <Edit2 size={16} />
            </button>

            {/* Delete button */}
            <button
              onClick={() => setDeleteConfirm(category.id)}
              className={clsx(
                "p-2 rounded transition-colors",
                isDark
                  ? "hover:bg-red-600/20 text-red-400"
                  : "hover:bg-red-100 text-red-600",
              )}
              title={t("delete")}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Children */}
        {hasChildren && expandedParents.has(category.id) && (
          <div
            className={clsx(
              "border-l-2",
              isDark ? "border-slate-600" : "border-slate-200",
            )}
            style={{ marginLeft: `${16 + level * 24 + 12}px` }}
          >
            {category.children.map((child) => (
              <CategoryItem key={child.id} category={child} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  // ── Derive the parent name shown in the modal header ───────────────────
  const selectedParentName = form.parentId
    ? data.categories?.find((c) => c.id === Number(form.parentId))?.name
    : null;

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div
      className={clsx(
        "min-h-screen transition-colors",
        isDark ? "bg-slate-900 text-slate-100" : "bg-white text-slate-900",
      )}
    >
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">{t("categories")}</h1>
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

        {/* Search */}
        <div
          className={clsx(
            "mb-6 flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors",
            isDark
              ? "border-slate-600 bg-slate-800"
              : "border-slate-300 bg-slate-50",
          )}
        >
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder={t("search")}
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className={clsx(
              "flex-1 bg-transparent outline-none",
              isDark ? "text-slate-100" : "text-slate-900",
            )}
          />
          {search && (
            <button
              onClick={() => handleSearch("")}
              className="p-1 hover:bg-slate-600/20 rounded"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* List */}
        <div
          className={clsx(
            "rounded-lg border overflow-hidden",
            isDark
              ? "border-slate-700 bg-slate-800"
              : "border-slate-200 bg-white",
          )}
        >
          {isLoading ? (
            <div className="flex items-center justify-center h-40 gap-2">
              <Loader size={20} className="animate-spin" />
              <span>{t("loading")}</span>
            </div>
          ) : categoryTree.length === 0 ? (
            <div
              className={clsx(
                "text-center py-8",
                isDark ? "text-slate-400" : "text-slate-500",
              )}
            >
              {t("noCategories")}
            </div>
          ) : (
            categoryTree.map((category) => (
              <CategoryItem key={category.id} category={category} />
            ))
          )}
        </div>

        {/* Pagination */}
        {data.pagination?.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <div
              className={clsx(
                "text-sm",
                isDark ? "text-slate-400" : "text-slate-600",
              )}
            >
              {lang === "ar"
                ? `الصفحة ${page} من ${data.pagination.totalPages}`
                : `Page ${page} of ${data.pagination.totalPages}`}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className={clsx(
                  "px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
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
                      "w-10 h-10 rounded-lg font-medium transition-colors",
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
                  "px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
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
              "w-full max-w-md rounded-lg p-6 shadow-xl",
              isDark ? "bg-slate-800" : "bg-white",
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal title */}
            <div className="mb-4">
              <h2 className="text-xl font-bold">
                {editingId
                  ? t("edit")
                  : selectedParentName
                    ? t("addChild")
                    : t("add")}
              </h2>
              {/* Show which parent this will be nested under */}
              {!editingId && selectedParentName && (
                <p
                  className={clsx(
                    "text-sm mt-1",
                    isDark ? "text-slate-400" : "text-slate-500",
                  )}
                >
                  {t("childOf")}:{" "}
                  <span className="font-semibold text-blue-500">
                    {selectedParentName}
                  </span>
                </p>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label
                  className={clsx(
                    "block text-sm font-medium mb-1",
                    isDark ? "text-slate-300" : "text-slate-700",
                  )}
                >
                  {t("name")} *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className={clsx(
                    "w-full px-3 py-2 rounded-lg border outline-none transition-colors",
                    isDark
                      ? "border-slate-600 bg-slate-700 text-slate-100 focus:border-blue-500"
                      : "border-slate-300 bg-slate-50 text-slate-900 focus:border-blue-500",
                  )}
                  placeholder="E.g. Electronics"
                  required
                />
              </div>

              {/* Image upload */}
              <div>
                <label
                  className={clsx(
                    "block text-sm font-medium mb-2",
                    isDark ? "text-slate-300" : "text-slate-700",
                  )}
                >
                  {t("image")}
                </label>
                {form.image && (
                  <div className="mb-3 flex items-end gap-3">
                    <img
                      src={form.image}
                      alt="preview"
                      className="w-16 h-16 rounded object-cover border-2 border-blue-500"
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
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={imageUploading}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className={clsx(
                      "flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg border-2 border-dashed cursor-pointer transition-colors",
                      imageUploading && "opacity-60 cursor-not-allowed",
                      isDark
                        ? "border-slate-600 hover:border-blue-500 hover:bg-blue-500/10"
                        : "border-slate-300 hover:border-blue-500 hover:bg-blue-50",
                    )}
                  >
                    {imageUploading ? (
                      <>
                        <Loader size={18} className="animate-spin" />
                        <span className="text-sm">{t("uploading")}</span>
                      </>
                    ) : (
                      <>
                        <Upload size={18} />
                        <span className="text-sm">{t("clickUpload")}</span>
                      </>
                    )}
                  </label>
                </div>
              </div>

              {/* Description */}
              <div>
                <label
                  className={clsx(
                    "block text-sm font-medium mb-1",
                    isDark ? "text-slate-300" : "text-slate-700",
                  )}
                >
                  {t("desc")}
                </label>
                <textarea
                  value={form.desc}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, desc: e.target.value }))
                  }
                  className={clsx(
                    "w-full px-3 py-2 rounded-lg border outline-none transition-colors resize-none",
                    isDark
                      ? "border-slate-600 bg-slate-700 text-slate-100 focus:border-blue-500"
                      : "border-slate-300 bg-slate-50 text-slate-900 focus:border-blue-500",
                  )}
                  rows="3"
                  placeholder="Category description..."
                />
              </div>

              {/* Parent selector — always visible so user can change/clear it */}
              <div>
                <label
                  className={clsx(
                    "block text-sm font-medium mb-1",
                    isDark ? "text-slate-300" : "text-slate-700",
                  )}
                >
                  {t("parent")}
                </label>
                <select
                  value={form.parentId}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, parentId: e.target.value }))
                  }
                  className={clsx(
                    "w-full px-3 py-2 rounded-lg border outline-none transition-colors",
                    isDark
                      ? "border-slate-600 bg-slate-700 text-slate-100 focus:border-blue-500"
                      : "border-slate-300 bg-slate-50 text-slate-900 focus:border-blue-500",
                  )}
                >
                  <option value="">— {t("parent")} —</option>
                  {data.categories
                    ?.filter((cat) => cat.id !== editingId)
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.parentId ? `  ↳ ${cat.name}` : cat.name}
                      </option>
                    ))}
                </select>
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

      {/* ── Delete Confirm Dialog ────────────────────────────────────────── */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
          onClick={() => setDeleteConfirm(null)}
        >
          <div
            className={clsx(
              "w-full max-w-sm rounded-lg p-6 shadow-xl",
              isDark ? "bg-slate-800" : "bg-white",
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              className={clsx(
                "text-lg font-bold mb-2",
                isDark ? "text-slate-100" : "text-slate-900",
              )}
            >
              {t("delete")}?
            </h2>
            <p
              className={clsx(
                "mb-4",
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
