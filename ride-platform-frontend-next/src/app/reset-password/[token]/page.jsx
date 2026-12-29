"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Lock,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { authApi } from "@/api/authApi";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const params = useParams();
  const token = params?.token;
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");
    setError("");

    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{8,}$/;
    if (!passwordRegex.test(password)) {
      setError("Password must be at least 8 chars, 1 uppercase, and 1 number.");
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setIsLoading(false);
      return;
    }

    try {
      const data = await authApi.resetPassword(token, password);
      setMessage(data.message || "Password updated successfully.");
      setTimeout(() => {
        router.push("/login");
      }, 2800);
    } catch (err) {
      setError(err.message);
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
          className="w-full max-w-md plate rounded-xl p-7 sm:p-8"
        >
          <h1 className="font-display font-extrabold uppercase text-4xl text-ink leading-none mb-2">
            New Password
          </h1>
          <p className="text-sm text-ink-muted mb-6 leading-relaxed">
            Use at least 8 characters with 1 uppercase letter and 1 number.
          </p>

          {message && (
            <div className="mb-5 p-5 bg-topo/10 border border-topo/30 rounded-lg text-center space-y-2">
              <CheckCircle2 className="h-7 w-7 text-topo mx-auto" />
              <p className="text-sm font-semibold text-topo">{message}</p>
              <p className="text-xs text-ink-muted">Redirecting to login</p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 p-4 bg-danger/10 border border-danger/30 rounded-lg flex items-start gap-2.5 text-sm text-danger"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          {!message && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="new-password"
                  className="block text-sm font-medium text-ink-muted mb-1.5"
                >
                  New Password
                </label>
                <div className="relative group">
                  <Lock className="h-4 w-4 text-ink-muted group-focus-within:text-signal transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="block text-sm font-medium text-ink-muted mb-1.5"
                >
                  Confirm New Password
                </label>
                <div className="relative group">
                  <Lock className="h-4 w-4 text-ink-muted group-focus-within:text-signal transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="confirm-new-password"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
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
              </div>

              <button
                type="submit"
                disabled={isLoading || !password || !confirmPassword}
                className="w-full py-3 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Reset Password"
                )}
              </button>
            </form>
          )}
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
