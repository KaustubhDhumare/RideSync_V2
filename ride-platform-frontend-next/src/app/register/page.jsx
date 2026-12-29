"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Lock,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Camera,
  X,
} from "lucide-react";
import { authApi } from "@/api/authApi";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Old DiceBear avatars (kept commented out while testing helmet avatars)
// const AVATARS = [
//   "https://api.dicebear.com/9.x/adventurer/svg?seed=Felix",
//   "https://api.dicebear.com/9.x/adventurer/svg?seed=Mason",
//   "https://api.dicebear.com/9.x/adventurer/svg?seed=Leo",
//   "https://api.dicebear.com/9.x/adventurer/svg?seed=Bella",
//   "https://api.dicebear.com/9.x/adventurer/svg?seed=Daisy",
//   "https://api.dicebear.com/9.x/adventurer/svg?seed=Luna",
// ];

const AVATARS = [
  "/avatar/helmet-orange.svg",
  "/avatar/helmet-teal.svg",
  "/avatar/helmet-blue.svg",
  "/avatar/helmet-red.svg",
  "/avatar/helmet-amber.svg",
  "/avatar/helmet-emerald.svg",
  "/avatar/helmet-slate.svg",
  "/avatar/helmet-violet.svg",
];

export default function RegisterPage() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);

  const router = useRouter();
  const password = watch("password");

  const onSubmit = async (data) => {
    setIsLoading(true);
    setApiError("");
    try {
      const { confirmPassword, ...registerData } = data;
      await authApi.register({
        ...registerData,
        avatar: selectedAvatar,
      });
      router.push("/login");
    } catch (error) {
      setApiError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar />
      <main className="flex-1 pt-18 flex items-center justify-center px-4 py-14">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-2xl plate rounded-xl p-7 sm:p-9"
        >
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h1 className="font-display font-extrabold uppercase text-4xl text-ink leading-none mb-2">
                Join the Pack
              </h1>
              <p className="text-sm text-ink-muted">
                Create your account to organize and track group rides.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                aria-label="Choose rider avatar"
                className="relative group"
              >
                <img
                  src={selectedAvatar}
                  alt="Selected avatar"
                  className="w-16 h-16 rounded-xl border border-line-strong bg-ground object-cover group-hover:border-signal transition-colors"
                />
                <span className="absolute -bottom-1.5 -right-1.5 p-1.5 rounded-lg bg-signal text-ground">
                  <Camera className="h-3.5 w-3.5" />
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="text-xs font-semibold text-topo hover:text-ink transition-colors"
              >
                Change avatar
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {apiError && (
              <div
                role="alert"
                className="bg-danger/10 border border-danger/30 text-danger px-4 py-3 rounded-lg flex items-start gap-2.5 text-sm"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>{apiError}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-sm font-medium text-ink-muted mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative group">
                  <User className="h-4 w-4 text-ink-muted group-focus-within:text-signal transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    {...register("name", {
                      required: "Name is required",
                      pattern: {
                        value: /^[A-Za-z\s]+$/,
                        message: "Name can only contain letters",
                      },
                    })}
                    placeholder="Alex Mercer"
                    className="w-full pl-10 pr-3.5 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none text-sm transition-colors"
                  />
                </div>
                {errors.name && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-phone"
                  className="block text-sm font-medium text-ink-muted mb-1.5"
                >
                  Phone Number
                </label>
                <div className="relative group">
                  <Phone className="h-4 w-4 text-ink-muted group-focus-within:text-signal transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-phone"
                    type="tel"
                    autoComplete="tel"
                    {...register("phone", {
                      required: "Phone is required",
                      pattern: {
                        value: /^[0-9]{10}$/,
                        message: "Must be exactly 10 digits",
                      },
                    })}
                    placeholder="9876543210"
                    className="w-full pl-10 pr-3.5 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none text-sm transition-colors"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-medium text-ink-muted mb-1.5"
              >
                Email Address
              </label>
              <div className="relative group">
                <Mail className="h-4 w-4 text-ink-muted group-focus-within:text-signal transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  {...register("email", { required: "Email is required" })}
                  placeholder="rider@example.com"
                  className="w-full pl-10 pr-3.5 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none text-sm transition-colors"
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs text-danger">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-sm font-medium text-ink-muted mb-1.5"
                >
                  Password
                </label>
                <div className="relative group">
                  <Lock className="h-4 w-4 text-ink-muted group-focus-within:text-signal transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    {...register("password", {
                      required: "Password is required",
                      pattern: {
                        value: /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{8,}$/,
                        message: "Min 8 chars, 1 uppercase, 1 number",
                      },
                    })}
                    placeholder="8+ chars, 1 uppercase, 1 number"
                    className="w-full pl-10 pr-10 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none text-sm transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink p-1"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-confirm"
                  className="block text-sm font-medium text-ink-muted mb-1.5"
                >
                  Confirm Password
                </label>
                <div className="relative group">
                  <Lock className="h-4 w-4 text-ink-muted group-focus-within:text-signal transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-confirm"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    {...register("confirmPassword", {
                      validate: (value) =>
                        value === password || "Passwords do not match",
                    })}
                    placeholder="Repeat password"
                    className="w-full pl-10 pr-10 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none text-sm transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink p-1"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="animate-spin h-4 w-4" />
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <p className="mt-7 pt-5 border-t border-line text-center text-sm text-ink-muted">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-semibold text-signal hover:text-ink transition-colors"
            >
              Sign in here
            </Link>
          </p>
        </motion.div>
      </main>

      {/* Avatar Picker Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/75"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-md plate-raised rounded-xl p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-bold uppercase text-2xl text-ink">
                  Choose Helmet Avatar
                </h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close avatar picker"
                  className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-ground transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-3 justify-items-center">
                {AVATARS.map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => {
                      setSelectedAvatar(url);
                      setIsModalOpen(false);
                    }}
                    className={`rounded-xl p-1 border-2 transition-colors bg-ground ${
                      selectedAvatar === url
                        ? "border-signal"
                        : "border-line hover:border-line-strong"
                    }`}
                  >
                    <img
                      src={url}
                      alt="Avatar option"
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
