"use client";

import { useState, useEffect, useContext } from "react";
import {
  User,
  Lock,
  Save,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Camera,
  X,
} from "lucide-react";
import { AuthContext } from "@/context/AuthContext";
import { authApi } from "@/api/authApi";
import { HELMET_AVATARS } from "@/constants/avatars";

const TABS = [
  { id: "account", label: "Account Details", icon: User },
  { id: "security", label: "Password & Security", icon: Lock },
];

export default function SettingsClient() {
  const { user, setUser } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("account");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
    avatar: HELMET_AVATARS[0],
  });

  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        bio: user.bio || "",
        avatar: user.avatar || HELMET_AVATARS[0],
      });
    }
  }, [user]);

  useEffect(() => {
    if (!isAvatarModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsAvatarModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAvatarModalOpen]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    if (!profileForm.name || !profileForm.email) {
      return setStatus({
        type: "error",
        message: "Name and Email are required.",
      });
    }

    setStatus({ type: "loading", message: "" });

    try {
      const res = await authApi.updateProfile({
        name: profileForm.name,
        email: profileForm.email,
        phone: profileForm.phone,
        bio: profileForm.bio,
        avatar: profileForm.avatar,
      });

      setStatus({
        type: "success",
        message: res.message || "Profile successfully updated.",
      });

      if (setUser && user) {
        const updatedUser = {
          ...user,
          name: res.name,
          email: res.email,
          phone: res.phone,
          bio: res.bio,
          avatar: res.avatar,
        };
        setUser(updatedUser);
        if (localStorage.getItem("user")) {
          localStorage.setItem("user", JSON.stringify(updatedUser));
        }
      }
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to update profile.",
      });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    if (
      !passwords.oldPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      return setStatus({ type: "error", message: "All fields are required." });
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      return setStatus({
        type: "error",
        message: "New passwords do not match.",
      });
    }

    if (passwords.newPassword.length < 6) {
      return setStatus({
        type: "error",
        message: "Password must be at least 6 characters.",
      });
    }

    setStatus({ type: "loading", message: "" });

    try {
      const res = await authApi.changePassword({
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword,
      });

      setStatus({
        type: "success",
        message: res.message || "Password successfully updated.",
      });
      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to update password.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-line" role="tablist">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveTab(tab.id);
                setStatus({ type: "", message: "" });
              }}
              className={`px-4 py-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
                active
                  ? "text-ink border-signal"
                  : "text-ink-muted border-transparent hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="plate rounded-xl p-6 sm:p-8">
        {status.type === "error" && (
          <div
            role="alert"
            className="mb-6 p-4 bg-danger/10 border border-danger/30 rounded-lg flex items-center gap-2.5 text-danger text-sm font-medium"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {status.message}
          </div>
        )}

        {status.type === "success" && (
          <div className="mb-6 p-4 bg-topo/10 border border-topo/30 rounded-lg flex items-center gap-2.5 text-topo text-sm font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {status.message}
          </div>
        )}

        {activeTab === "account" && (
          <form onSubmit={handleProfileUpdate} className="space-y-5">
            <h2 className="font-display font-bold uppercase text-2xl text-ink">
              Account Details
            </h2>

            {/* Avatar Selector */}
            <div className="flex items-center gap-4 pb-4 border-b border-line">
              <button
                type="button"
                onClick={() => setIsAvatarModalOpen(true)}
                aria-label="Change rider avatar"
                className="relative group shrink-0"
              >
                <img
                  src={profileForm.avatar || HELMET_AVATARS[0]}
                  alt="Selected avatar"
                  className="h-20 w-20 rounded-xl border border-line-strong bg-ground object-cover group-hover:border-signal transition-colors"
                />
                <span className="absolute -bottom-1.5 -right-1.5 p-1.5 rounded-lg bg-signal text-ground">
                  <Camera className="h-3.5 w-3.5" />
                </span>
              </button>
              <div>
                <p className="text-sm font-semibold text-ink">Rider Avatar</p>
                <p className="text-xs text-ink-muted mb-2">
                  Pick one of the helmet avatars and save to apply.
                </p>
                <button
                  type="button"
                  onClick={() => setIsAvatarModalOpen(true)}
                  className="text-xs font-semibold text-topo hover:text-ink transition-colors"
                >
                  Change Avatar
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="set-name"
                  className="block text-sm font-medium text-ink-muted mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="set-name"
                  type="text"
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, name: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-lg bg-ground border border-line-strong text-ink text-sm focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="set-email"
                  className="block text-sm font-medium text-ink-muted mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="set-email"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, email: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-lg bg-ground border border-line-strong text-ink text-sm focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none transition-colors"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="set-phone"
                  className="block text-sm font-medium text-ink-muted mb-1.5"
                >
                  Phone Number
                </label>
                <input
                  id="set-phone"
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, phone: e.target.value })
                  }
                  placeholder="9876543210"
                  className="w-full px-4 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 text-sm font-mono focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none transition-colors"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="set-bio"
                  className="block text-sm font-medium text-ink-muted mb-1.5"
                >
                  Bio
                </label>
                <textarea
                  id="set-bio"
                  rows={4}
                  value={profileForm.bio}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, bio: e.target.value })
                  }
                  placeholder="Tell other riders about your bike and favorite routes"
                  className="w-full px-4 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 text-sm focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none transition-colors"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={status.type === "loading"}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-sm transition-colors disabled:opacity-50"
              >
                {status.type === "loading" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Update Profile
              </button>
            </div>
          </form>
        )}

        {activeTab === "security" && (
          <form onSubmit={handlePasswordChange} className="space-y-5 max-w-md">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold uppercase text-2xl text-ink">
                Change Password
              </h2>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="h-4 w-4" /> Hide
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" /> Show
                  </>
                )}
              </button>
            </div>

            <div>
              <label
                htmlFor="old-password"
                className="block text-sm font-medium text-ink-muted mb-1.5"
              >
                Current Password
              </label>
              <input
                id="old-password"
                type={showPassword ? "text" : "password"}
                value={passwords.oldPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, oldPassword: e.target.value })
                }
                placeholder="Enter current password"
                className="w-full px-4 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 text-sm focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="new-password-set"
                className="block text-sm font-medium text-ink-muted mb-1.5"
              >
                New Password
              </label>
              <input
                id="new-password-set"
                type={showPassword ? "text" : "password"}
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, newPassword: e.target.value })
                }
                placeholder="Enter new password"
                className="w-full px-4 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 text-sm focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="confirm-password-set"
                className="block text-sm font-medium text-ink-muted mb-1.5"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-password-set"
                type={showPassword ? "text" : "password"}
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    confirmPassword: e.target.value,
                  })
                }
                placeholder="Repeat new password"
                className="w-full px-4 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 text-sm focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none transition-colors"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={status.type === "loading"}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-sm transition-colors disabled:opacity-50"
              >
                {status.type === "loading" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Update Password
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Helmet Avatar Picker Modal */}
      {isAvatarModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose helmet avatar"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-black/75"
            onClick={() => setIsAvatarModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md plate-raised rounded-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold uppercase text-2xl text-ink">
                Choose Helmet Avatar
              </h2>
              <button
                type="button"
                onClick={() => setIsAvatarModalOpen(false)}
                aria-label="Close avatar picker"
                className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-ground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-3 justify-items-center">
              {HELMET_AVATARS.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => {
                    setProfileForm((prev) => ({ ...prev, avatar: url }));
                    setIsAvatarModalOpen(false);
                  }}
                  className={`rounded-xl p-1 border-2 transition-colors bg-ground ${
                    profileForm.avatar === url
                      ? "border-signal"
                      : "border-line hover:border-line-strong"
                  }`}
                >
                  <img
                    src={url}
                    alt="Helmet avatar option"
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
