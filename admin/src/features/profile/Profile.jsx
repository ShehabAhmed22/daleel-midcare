import { useState, useRef } from "react";
import { useAuth } from "../../app/providers/AuthProvider";
import { useUpdateUser } from "../users/users.query";
import {
  useMyServiceProviders,
  useDeleteMyServiceProvider,
} from "../services/service.query";
import upload from "../../upload";
import {
  User,
  Briefcase,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronRight,
  Save,
  AlertTriangle,
  Phone,
  MapPin,
  MessageCircle,
  Camera,
  Loader2,
} from "lucide-react";

// ── Status badge ───────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    PENDING: {
      label: "Pending",
      icon: <Clock size={11} />,
      cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    },
    ACCEPTED: {
      label: "Accepted",
      icon: <CheckCircle2 size={11} />,
      cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    },
    REJECTED: {
      label: "Rejected",
      icon: <XCircle size={11} />,
      cls: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
    },
  };
  const config = map[status] ?? map.PENDING;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.cls}`}
    >
      {config.icon}
      {config.label}
    </span>
  );
}

// ── Section card ───────────────────────────────────────────────────────────────
function Section({ title, icon, children }) {
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
      <div className="flex items-center gap-2.5 px-6 py-4 border-b border-gray-100 dark:border-gray-800">
        <span className="text-gray-400 dark:text-gray-500">{icon}</span>
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
          {title}
        </h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

// ── Input field ────────────────────────────────────────────────────────────────
function Field({ label, name, value, onChange, placeholder, disabled, icon }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">
            {icon}
          </span>
        )}
        <input
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-shadow ${icon ? "pl-10 pr-3.5" : "px-3.5"}`}
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PROFILE PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function Profile() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    username: user?.username ?? "",
    whatsAppNumber: user?.whatsAppNumber ?? "",
    address: user?.address ?? "",
    profilePic: user?.profilePic ?? "",
  });

  // Local preview while uploading
  const [previewUrl, setPreviewUrl] = useState(user?.profilePic ?? "");
  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const fileInputRef = useRef(null);

  // ── hooks ──────────────────────────────────────────────────────────────────
  const updateUser = useUpdateUser();
  const deleteMyProvider = useDeleteMyServiceProvider();
  const { data: myProvidersData, isLoading: loadingProviders } =
    useMyServiceProviders();
  const providers = myProvidersData?.data ?? [];

  // ── image upload handler ───────────────────────────────────────────────────
  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show local preview immediately
    setPreviewUrl(URL.createObjectURL(file));
    setUploading(true);

    try {
      const url = await upload(file); // → Cloudinary URL string
      setForm((p) => ({ ...p, profilePic: url }));
      setPreviewUrl(url);
    } catch (err) {
      // upload() already shows an alert on failure
      // revert preview back to original
      setPreviewUrl(user?.profilePic ?? "");
    } finally {
      setUploading(false);
    }
  };

  // ── form handlers ──────────────────────────────────────────────────────────
  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    updateUser.mutate({ id: user.id, ...form });
  };

  const handleDelete = (id) => {
    deleteMyProvider.mutate(id, {
      onSuccess: () => setConfirmDeleteId(null),
    });
  };

  const roleBadgeClass = {
    USER: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
    SERVICE_PROVIDER:
      "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    ADMIN:
      "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        {/* ── Header ────────────────────────────────────────────────────────── */}
        <div className="flex items-center gap-4">
          {/* Avatar with upload trigger */}
          <div className="relative shrink-0">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={user?.username}
                className="w-16 h-16 rounded-2xl object-cover shadow-md"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-2xl font-bold shadow-md select-none">
                {user?.username?.[0]?.toUpperCase() ?? "?"}
              </div>
            )}

            {/* Upload overlay button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-blue-600 hover:bg-blue-700 border-2 border-white dark:border-gray-950 flex items-center justify-center shadow transition-colors disabled:opacity-60"
              title="Change profile picture"
            >
              {uploading ? (
                <Loader2 size={13} className="text-white animate-spin" />
              ) : (
                <Camera size={13} className="text-white" />
              )}
            </button>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              {user?.username}
            </h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${roleBadgeClass[user?.role] ?? roleBadgeClass.USER}`}
              >
                {user?.role?.replace("_", " ")}
              </span>
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {user?.phoneNumber}
              </span>
            </div>
            {uploading && (
              <p className="text-xs text-blue-500 dark:text-blue-400 mt-1">
                Uploading image…
              </p>
            )}
          </div>
        </div>

        {/* ── Profile Information ──────────────────────────────────────────── */}
        <Section title="Profile Information" icon={<User size={16} />}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field
              label="Username"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="john_doe"
              icon={<User size={14} />}
            />
            <Field
              label="WhatsApp Number"
              name="whatsAppNumber"
              value={form.whatsAppNumber}
              onChange={handleChange}
              placeholder="01012345678"
              icon={<MessageCircle size={14} />}
            />
            <Field
              label="Address"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Cairo, Egypt"
              icon={<MapPin size={14} />}
            />

            {/* Phone — read-only */}
            <Field
              label="Phone Number (read-only)"
              name="phoneNumber"
              value={user?.phoneNumber ?? ""}
              disabled
              placeholder="—"
              icon={<Phone size={14} />}
            />

            {updateUser.isError && (
              <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800">
                <p className="text-sm text-red-600 dark:text-red-400">
                  {updateUser.error?.response?.data?.error ??
                    "Update failed. Please try again."}
                </p>
              </div>
            )}

            {updateUser.isSuccess && (
              <div className="px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                <p className="text-sm text-emerald-600 dark:text-emerald-400">
                  Profile updated successfully ✓
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={updateUser.isPending || uploading}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors"
            >
              <Save size={15} />
              {updateUser.isPending ? "Saving…" : "Save Changes"}
            </button>
          </form>
        </Section>

        {/* ── My Service Providers ─────────────────────────────────────────── */}
        <Section title="My Service Providers" icon={<Briefcase size={16} />}>
          {loadingProviders ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-[72px] rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse"
                />
              ))}
            </div>
          ) : providers.length === 0 ? (
            <div className="text-center py-10">
              <Briefcase
                size={32}
                className="mx-auto text-gray-300 dark:text-gray-700 mb-2"
              />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                You haven't added any service providers yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {providers.map((provider) => (
                <div
                  key={provider.id}
                  className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60"
                >
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0 select-none">
                    {provider.name?.[0]?.toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {provider.name}
                      </span>
                      <StatusBadge status={provider.status} />
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {provider.category?.name && (
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          {provider.category.name}
                        </span>
                      )}
                      {provider.serviceType?.name && (
                        <>
                          <ChevronRight
                            size={10}
                            className="text-gray-300 dark:text-gray-600"
                          />
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            {provider.serviceType.name}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Delete — PENDING only */}
                  <div className="shrink-0">
                    {provider.status === "PENDING" ? (
                      confirmDeleteId === provider.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleDelete(provider.id)}
                            disabled={deleteMyProvider.isPending}
                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60"
                          >
                            {deleteMyProvider.isPending ? "…" : "Confirm"}
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 py-1.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-lg transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(provider.id)}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                          title="Delete provider"
                        >
                          <Trash2 size={15} />
                        </button>
                      )
                    ) : (
                      <span className="text-xs text-gray-300 dark:text-gray-600 flex items-center gap-1">
                        <AlertTriangle size={12} />
                        <span className="hidden sm:block">Locked</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="mt-4 text-xs text-gray-400 dark:text-gray-600 flex items-start gap-1.5">
            <AlertTriangle size={12} className="mt-0.5 shrink-0" />
            You can only delete providers with{" "}
            <strong className="font-semibold">Pending</strong> status.
          </p>
        </Section>
      </div>
    </div>
  );
}
