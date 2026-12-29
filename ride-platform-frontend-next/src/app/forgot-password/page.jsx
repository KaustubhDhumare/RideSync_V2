"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, ArrowLeft, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { authApi } from "@/api/authApi";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");
    setError("");

    try {
      const data = await authApi.forgotPassword(email);
      setMessage(data.message || "Email sent successfully. Check your inbox.");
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
            Reset Password
          </h1>
          <p className="text-sm text-ink-muted mb-6 leading-relaxed">
            Enter your email address and we will send a secure link to reset your
            password.
          </p>

          {message && (
            <div className="mb-5 p-4 bg-topo/10 border border-topo/30 rounded-lg flex items-start gap-2.5 text-sm text-topo">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <p>{message}</p>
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

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-sm font-medium text-ink-muted mb-1.5"
              >
                Email Address
              </label>
              <div className="relative group">
                <Mail className="h-4 w-4 text-ink-muted group-focus-within:text-signal transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rider@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/55 focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none text-sm transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !email.trim()}
              className="w-full py-3 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Send Reset Link"
              )}
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-line text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition-colors font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Login
            </Link>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
