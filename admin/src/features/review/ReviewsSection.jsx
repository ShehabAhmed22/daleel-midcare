/**
 * ReviewsSection — reusable component for both Things and ServiceProviders
 *
 * Usage in ThingsPage:
 *   <ReviewsSection thingId={thing.id} isDark={isDark} lang={lang} />
 *
 * Usage in ServicesPage:
 *   <ReviewsSection serviceProviderId={sp.id} isDark={isDark} lang={lang} />
 *
 * Props:
 *   thingId?           – number  (provide one of these two)
 *   serviceProviderId? – number
 *   isDark             – boolean
 *   lang               – "en" | "ar"
 *   currentUser        – { id, username, profilePic } | null  (from useAuth)
 */

import { useState } from "react";
import clsx from "clsx";
import {
  Star,
  Upload,
  Loader2,
  Trash2,
  Edit2,
  X,
  AlertTriangle,
  MessageSquarePlus,
  Image as ImageIcon,
} from "lucide-react";
import {
  useReviews,
  useCreateReview,
  useUpdateReview,
  useDeleteReview,
} from "./reviews.query";
import upload from "../../upload";

// ─── i18n ─────────────────────────────────────────────────────────────────────
const T = {
  en: {
    reviews: "Reviews",
    noReviews: "No reviews yet. Be the first!",
    writeReview: "Write a Review",
    editReview: "Edit Review",
    yourReview: "Your review",
    placeholder: "Share your experience...",
    submit: "Submit",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    confirmDelete: "Delete this review?",
    uploading: "Uploading...",
    addPhoto: "Add photo",
    removePhoto: "Remove",
    basedOn: (n) => `Based on ${n} review${n !== 1 ? "s" : ""}`,
    outOf: "out of 5",
    loginRequired: "Sign in to leave a review",
    alreadyReviewed: "You already reviewed this",
    loading: "Loading reviews...",
    ratingLabels: ["", "Terrible", "Poor", "OK", "Good", "Excellent"],
  },
  ar: {
    reviews: "التقييمات",
    noReviews: "لا توجد تقييمات بعد. كن الأول!",
    writeReview: "أكتب تقييم",
    editReview: "تعديل التقييم",
    yourReview: "تقييمك",
    placeholder: "شارك تجربتك...",
    submit: "إرسال",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    confirmDelete: "هل تريد حذف هذا التقييم؟",
    uploading: "جاري الرفع...",
    addPhoto: "أضف صورة",
    removePhoto: "إزالة",
    basedOn: (n) => `بناءً على ${n} تقييم`,
    outOf: "من 5",
    loginRequired: "سجل دخولك لتكتب تقييم",
    alreadyReviewed: "لقد قيّمت هذا من قبل",
    loading: "جاري التحميل...",
    ratingLabels: ["", "سيء جداً", "ضعيف", "مقبول", "جيد", "ممتاز"],
  },
};

// ─── StarRating (interactive) ──────────────────────────────────────────────────
function StarRatingInput({ value, onChange, disabled = false }) {
  const [hovered, setHovered] = useState(0);
  const display = hovered || value;

  return (
    <div className="flex gap-1" onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={disabled}
          onMouseEnter={() => !disabled && setHovered(star)}
          onClick={() => !disabled && onChange(star)}
          className={clsx(
            "transition-all duration-150",
            disabled ? "cursor-default" : "cursor-pointer hover:scale-110",
          )}
        >
          <Star
            size={28}
            className={clsx(
              "transition-colors duration-150",
              display >= star
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-slate-400",
            )}
          />
        </button>
      ))}
    </div>
  );
}

// ─── StarDisplay (read-only) ───────────────────────────────────────────────────
function StarDisplay({ rating, size = 14 }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={size}
          className={clsx(
            rating >= s
              ? "fill-amber-400 text-amber-400"
              : rating >= s - 0.5
                ? "fill-amber-400/50 text-amber-400"
                : "fill-transparent text-slate-300",
          )}
        />
      ))}
    </div>
  );
}

// ─── RatingBar ─────────────────────────────────────────────────────────────────
function RatingBar({ star, count, total, isDark }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-xs">
      <span
        className={clsx(
          "w-3 font-semibold shrink-0",
          isDark ? "text-slate-300" : "text-slate-700",
        )}
      >
        {star}
      </span>
      <Star size={11} className="fill-amber-400 text-amber-400 shrink-0" />
      <div
        className={clsx(
          "flex-1 h-2 rounded-full overflow-hidden",
          isDark ? "bg-slate-700" : "bg-slate-200",
        )}
      >
        <div
          className="h-full rounded-full bg-amber-400 transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span
        className={clsx(
          "w-6 text-right shrink-0",
          isDark ? "text-slate-400" : "text-slate-500",
        )}
      >
        {count}
      </span>
    </div>
  );
}

// ─── ReviewCard ────────────────────────────────────────────────────────────────
function ReviewCard({ review, currentUser, isDark, t, onEdit, onDelete }) {
  const isOwner = currentUser?.id === review.user?.id;
  const [imgOpen, setImgOpen] = useState(false);

  return (
    <div
      className={clsx(
        "rounded-2xl p-4 border transition-all",
        isDark
          ? "border-slate-700 bg-slate-800/60"
          : "border-slate-200 bg-white",
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {review.user?.profilePic ? (
            <img
              src={review.user.profilePic}
              alt={review.user.username}
              className="w-9 h-9 rounded-full object-cover shrink-0"
            />
          ) : (
            <div
              className={clsx(
                "w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0",
                isDark
                  ? "bg-slate-600 text-slate-300"
                  : "bg-slate-200 text-slate-600",
              )}
            >
              {review.user?.username?.[0]?.toUpperCase() ?? "?"}
            </div>
          )}
          <div className="min-w-0">
            <p
              className={clsx(
                "font-semibold text-sm truncate",
                isDark ? "text-slate-100" : "text-slate-900",
              )}
            >
              {review.user?.username}
            </p>
            <p
              className={clsx(
                "text-xs",
                isDark ? "text-slate-500" : "text-slate-400",
              )}
            >
              {new Date(review.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Stars + owner actions */}
        <div className="flex items-center gap-2 shrink-0">
          <StarDisplay rating={review.rating} />
          {isOwner && (
            <div className="flex gap-1 ml-1">
              <button
                onClick={onEdit}
                className={clsx(
                  "p-1.5 rounded-lg transition-colors",
                  isDark
                    ? "hover:bg-blue-500/20 text-blue-400"
                    : "hover:bg-blue-50 text-blue-500",
                )}
              >
                <Edit2 size={13} />
              </button>
              <button
                onClick={onDelete}
                className={clsx(
                  "p-1.5 rounded-lg transition-colors",
                  isDark
                    ? "hover:bg-red-500/20 text-red-400"
                    : "hover:bg-red-50 text-red-500",
                )}
              >
                <Trash2 size={13} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Review text */}
      {review.desc && (
        <p
          className={clsx(
            "mt-3 text-sm leading-relaxed",
            isDark ? "text-slate-300" : "text-slate-700",
          )}
        >
          {review.desc}
        </p>
      )}

      {/* Review image */}
      {review.image && (
        <div className="mt-3">
          <button onClick={() => setImgOpen(true)} className="relative group">
            <img
              src={review.image}
              alt="review"
              className="w-full max-w-xs h-36 object-cover rounded-xl border transition-all
                group-hover:brightness-90"
              style={{
                borderColor: isDark ? "rgb(71,85,105)" : "rgb(226,232,240)",
              }}
            />
            <div
              className="absolute inset-0 rounded-xl flex items-center justify-center
              opacity-0 group-hover:opacity-100 transition-opacity bg-black/20"
            >
              <ImageIcon size={20} className="text-white" />
            </div>
          </button>
        </div>
      )}

      {/* Fullscreen image */}
      {imgOpen && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] p-4"
          onClick={() => setImgOpen(false)}
        >
          <button
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
            onClick={() => setImgOpen(false)}
          >
            <X size={20} />
          </button>
          <img
            src={review.image}
            alt="review full"
            className="max-w-full max-h-full rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

// ─── WriteReviewForm ───────────────────────────────────────────────────────────
function WriteReviewForm({
  isDark,
  t,
  onSubmit,
  isPending,
  initialData = null,
  onCancel,
}) {
  const [rating, setRating] = useState(initialData?.rating ?? 0);
  const [desc, setDesc] = useState(initialData?.desc ?? "");
  const [image, setImage] = useState(initialData?.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const url = await upload(file);
      if (url) setImage(url);
    } catch {
      setError("Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rating) {
      setError("Please select a rating");
      return;
    }
    setError("");
    onSubmit({ rating, desc, image });
  };

  const inputCls = clsx(
    "w-full px-3 py-2.5 rounded-xl border outline-none transition-colors text-sm resize-none",
    isDark
      ? "border-slate-600 bg-slate-700/60 text-slate-100 focus:border-amber-400 placeholder-slate-500"
      : "border-slate-300 bg-slate-50 text-slate-900 focus:border-amber-400 placeholder-slate-400",
  );

  return (
    <form
      onSubmit={handleSubmit}
      className={clsx(
        "rounded-2xl border p-5 space-y-4",
        isDark
          ? "border-amber-500/30 bg-amber-500/5"
          : "border-amber-300/50 bg-amber-50/50",
      )}
    >
      {/* Stars + label */}
      <div>
        <p
          className={clsx(
            "text-sm font-semibold mb-2",
            isDark ? "text-slate-300" : "text-slate-700",
          )}
        >
          {t.yourReview}
        </p>
        <div className="flex items-center gap-3">
          <StarRatingInput value={rating} onChange={setRating} />
          {rating > 0 && (
            <span
              className={clsx(
                "text-sm font-medium",
                isDark ? "text-amber-300" : "text-amber-600",
              )}
            >
              {t.ratingLabels[rating]}
            </span>
          )}
        </div>
      </div>

      {/* Text */}
      <textarea
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        placeholder={t.placeholder}
        rows={3}
        className={inputCls}
      />

      {/* Image upload */}
      <div>
        {image ? (
          <div className="flex items-end gap-3">
            <img
              src={image}
              alt="preview"
              className="w-24 h-20 object-cover rounded-xl border-2 border-amber-400"
            />
            <button
              type="button"
              onClick={() => setImage("")}
              className={clsx(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                isDark
                  ? "bg-red-600/20 text-red-400 hover:bg-red-600/30"
                  : "bg-red-100 text-red-600 hover:bg-red-200",
              )}
            >
              {t.removePhoto}
            </button>
          </div>
        ) : (
          <>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploading}
              className="hidden"
              id="review-image-upload"
            />
            <label
              htmlFor="review-image-upload"
              className={clsx(
                "inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed",
                "cursor-pointer text-sm font-medium transition-colors",
                uploading && "opacity-60 cursor-not-allowed",
                isDark
                  ? "border-slate-600 text-slate-400 hover:border-amber-500/50 hover:text-amber-400"
                  : "border-slate-300 text-slate-500 hover:border-amber-400 hover:text-amber-600",
              )}
            >
              {uploading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  {t.uploading}
                </>
              ) : (
                <>
                  <Upload size={15} />
                  {t.addPhoto}
                </>
              )}
            </label>
          </>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          <AlertTriangle size={14} />
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending || uploading}
          className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white
            font-semibold text-sm transition-colors disabled:opacity-50
            flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
        >
          {isPending && <Loader2 size={14} className="animate-spin" />}
          {initialData ? t.save : t.submit}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={clsx(
              "flex-1 py-2.5 rounded-xl font-semibold text-sm transition-colors",
              isDark
                ? "bg-slate-700 hover:bg-slate-600 text-slate-200"
                : "bg-slate-200 hover:bg-slate-300 text-slate-800",
            )}
          >
            {t.cancel}
          </button>
        )}
      </div>
    </form>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ReviewsSection — MAIN EXPORT
// ═══════════════════════════════════════════════════════════════════════════════
export default function ReviewsSection({
  thingId,
  serviceProviderId,
  isDark,
  lang = "en",
  currentUser = null,
}) {
  const t = T[lang] ?? T.en;
  const isRtl = lang === "ar";

  // build filter params
  const params = {
    ...(thingId && { thingId }),
    ...(serviceProviderId && { serviceProviderId }),
    limit: 20,
  };

  const { data, isLoading } = useReviews(params);
  const reviews = data?.reviews ?? [];
  const avgRating = data?.avgRating ?? null;

  const createMut = useCreateReview();
  const updateMut = useUpdateReview();
  const deleteMut = useDeleteReview();

  const [showForm, setShowForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // check if current user already has a review
  const myReview = reviews.find((r) => r.user?.id === currentUser?.id);

  // star distribution
  const dist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  const handleCreate = async (payload) => {
    await createMut.mutateAsync({
      ...payload,
      ...(thingId && { thingId }),
      ...(serviceProviderId && { serviceProviderId }),
    });
    setShowForm(false);
  };

  const handleUpdate = async (payload) => {
    await updateMut.mutateAsync({ id: editingReview.id, ...payload });
    setEditingReview(null);
  };

  const handleDelete = async () => {
    await deleteMut.mutateAsync(deleteConfirm);
    setDeleteConfirm(null);
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="space-y-5">
      {/* ── Header + summary ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        {/* Title + avg */}
        <div>
          <h3
            className={clsx(
              "text-lg font-bold flex items-center gap-2",
              isDark ? "text-slate-100" : "text-slate-900",
            )}
          >
            <Star size={18} className="fill-amber-400 text-amber-400" />
            {t.reviews}
          </h3>
          {avgRating?.count > 0 && (
            <div className="flex items-center gap-2 mt-1">
              <span
                className={clsx(
                  "text-3xl font-black",
                  isDark ? "text-slate-100" : "text-slate-900",
                )}
              >
                {avgRating.avg}
              </span>
              <div>
                <StarDisplay rating={avgRating.avg} size={16} />
                <p
                  className={clsx(
                    "text-xs mt-0.5",
                    isDark ? "text-slate-400" : "text-slate-500",
                  )}
                >
                  {t.basedOn(avgRating.count)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Rating bars */}
        {avgRating?.count > 0 && (
          <div className="flex flex-col gap-1.5 min-w-[160px]">
            {dist.map(({ star, count }) => (
              <RatingBar
                key={star}
                star={star}
                count={count}
                total={avgRating.count}
                isDark={isDark}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Write review CTA ── */}
      {currentUser && !myReview && !showForm && (
        <button
          onClick={() => setShowForm(true)}
          className={clsx(
            "w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed",
            "text-sm font-semibold transition-all duration-200",
            isDark
              ? "border-slate-600 text-slate-400 hover:border-amber-500/50 hover:text-amber-400 hover:bg-amber-500/5"
              : "border-slate-300 text-slate-500 hover:border-amber-400 hover:text-amber-600 hover:bg-amber-50",
          )}
        >
          <MessageSquarePlus size={16} />
          {t.writeReview}
        </button>
      )}

      {/* Already reviewed notice */}
      {currentUser && myReview && !editingReview && (
        <div
          className={clsx(
            "flex items-center gap-2 p-3 rounded-xl text-xs",
            isDark
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              : "bg-emerald-50 text-emerald-600 border border-emerald-200",
          )}
        >
          <Star size={13} className="fill-current" />
          {t.alreadyReviewed}
        </div>
      )}

      {/* Not logged in */}
      {!currentUser && (
        <div
          className={clsx(
            "flex items-center gap-2 p-3 rounded-xl text-xs",
            isDark
              ? "bg-slate-800 text-slate-500 border border-slate-700"
              : "bg-slate-50 text-slate-500 border border-slate-200",
          )}
        >
          <MessageSquarePlus size={13} />
          {t.loginRequired}
        </div>
      )}

      {/* Write form */}
      {showForm && !myReview && (
        <WriteReviewForm
          isDark={isDark}
          t={t}
          lang={lang}
          onSubmit={handleCreate}
          isPending={createMut.isPending}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* ── Reviews list ── */}
      {isLoading ? (
        <div className="flex items-center justify-center h-32 gap-2 text-slate-400">
          <Loader2 size={20} className="animate-spin" />
          <span className="text-sm">{t.loading}</span>
        </div>
      ) : reviews.length === 0 ? (
        <div
          className={clsx(
            "text-center py-10 rounded-2xl border-2 border-dashed",
            isDark
              ? "border-slate-700 text-slate-500"
              : "border-slate-200 text-slate-400",
          )}
        >
          <Star size={32} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">{t.noReviews}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) =>
            editingReview?.id === review.id ? (
              <WriteReviewForm
                key={review.id}
                isDark={isDark}
                t={t}
                lang={lang}
                initialData={review}
                onSubmit={handleUpdate}
                isPending={updateMut.isPending}
                onCancel={() => setEditingReview(null)}
              />
            ) : (
              <ReviewCard
                key={review.id}
                review={review}
                currentUser={currentUser}
                isDark={isDark}
                t={t}
                onEdit={() => setEditingReview(review)}
                onDelete={() => setDeleteConfirm(review.id)}
              />
            ),
          )}
        </div>
      )}

      {/* ── Delete confirm ── */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setDeleteConfirm(null)}
        >
          <div
            className={clsx(
              "w-full max-w-sm rounded-2xl p-6 shadow-2xl",
              isDark ? "bg-slate-800" : "bg-white",
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={clsx(
                "w-12 h-12 rounded-full flex items-center justify-center mb-4",
                isDark ? "bg-red-500/20" : "bg-red-100",
              )}
            >
              <Trash2
                size={22}
                className={isDark ? "text-red-400" : "text-red-600"}
              />
            </div>
            <p
              className={clsx(
                "font-semibold mb-4",
                isDark ? "text-slate-100" : "text-slate-900",
              )}
            >
              {t.confirmDelete}
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleDelete}
                disabled={deleteMut.isPending}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white
                  font-semibold text-sm transition-colors disabled:opacity-50
                  flex items-center justify-center gap-2"
              >
                {deleteMut.isPending && (
                  <Loader2 size={14} className="animate-spin" />
                )}
                {t.delete}
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className={clsx(
                  "flex-1 py-2.5 rounded-xl font-semibold text-sm transition-colors",
                  isDark
                    ? "bg-slate-700 hover:bg-slate-600 text-slate-100"
                    : "bg-slate-200 hover:bg-slate-300 text-slate-900",
                )}
              >
                {t.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
