"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserPlus,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
} from "lucide-react";
import Link from "next/link";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  // resend email state
  const [cooldown, setCooldown] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);

  /* =====================
     COOLDOWN TIMER
  ===================== */
  useEffect(() => {
    if (cooldown === 0) return;

    const timer = setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldown]);

  /* =====================
     REGISTER HANDLER
  ===================== */
  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setIsSuccess(false);
    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      const msg = error.message.toLowerCase();

      if (msg.includes("password")) {
        setMessage("Password minimal 6 karakter.");
        return;
      }

      if (msg.includes("email")) {
        setMessage("Format email tidak valid.");
        return;
      }

      setMessage("Gagal mendaftar. Silakan coba lagi.");
      return;
    }

    setIsSuccess(true);
    setMessage("Akun berhasil dibuat. Silakan cek email untuk verifikasi.");
    setCooldown(60);
  }

  /* =====================
     RESEND EMAIL HANDLER
  ===================== */
  async function handleResendEmail() {
    if (!email || cooldown > 0) return;

    setResendLoading(true);

    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });

    setResendLoading(false);

    if (error) {
      setMessage("Gagal mengirim ulang email. Coba lagi nanti.");
      return;
    }

    setMessage("Email verifikasi berhasil dikirim ulang.");
    setIsSuccess(true);
    setCooldown(60);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6 selection:bg-green-100">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-[2.5rem] bg-white p-8 shadow-xl shadow-stone-200/50 border border-stone-100"
      >
        {/* HEADER */}
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-800">
            <UserPlus className="h-7 w-7" />
          </div>
          <h1 className="font-serif text-3xl font-medium text-stone-900">
            Daftar Sekarang.
          </h1>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          {/* EMAIL */}
          <div className="space-y-2">
            <label className="ml-1 text-xs font-bold uppercase tracking-widest text-stone-400">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-300" />
              <input
                type="email"
                placeholder="email@kamu.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-stone-100 bg-stone-50 py-4 pl-12 pr-4 text-gray-700 outline-none transition focus:border-green-800/30 focus:ring-4 focus:ring-green-800/5"
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div className="space-y-2">
            <label className="ml-1 text-xs font-bold uppercase tracking-widest text-stone-400">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-300" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Minimal 6 karakter"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-stone-100 bg-stone-50 py-4 pl-12 pr-12 text-gray-700 outline-none transition focus:border-green-800/30 focus:ring-4 focus:ring-green-800/5"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* MESSAGE */}
          <AnimatePresence>
            {message && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className={`flex items-start gap-2 rounded-xl border p-4 text-sm ${
                  isSuccess
                    ? "bg-green-50 border-green-100 text-green-700"
                    : "bg-red-50 border-red-100 text-red-600"
                }`}
              >
                {isSuccess ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                ) : (
                  <AlertCircle className="h-5 w-5 shrink-0" />
                )}
                <p>{message}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SUBMIT */}
          <button
            disabled={loading || isSuccess}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-green-800 py-4 font-bold text-white shadow-lg shadow-green-900/20 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : isSuccess ? (
              "Berhasil"
            ) : (
              "Daftar Akun"
            )}
          </button>
        </form>

        {/* RESEND EMAIL */}
        {isSuccess && (
          <div className="mt-6 text-center">
            <button
              onClick={handleResendEmail}
              disabled={cooldown > 0 || resendLoading}
              className="inline-flex items-center gap-2 text-sm font-semibold text-green-800 disabled:text-stone-400"
            >
              {resendLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {cooldown > 0
                ? `Kirim ulang (${cooldown}s)`
                : "Kirim ulang email verifikasi"}
            </button>
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-8 text-center text-sm text-stone-400">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-bold text-green-800 hover:underline">
            Masuk aja langsung
          </Link>
        </div>
      </motion.div>

      {/* ORNAMEN */}
      <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-green-100/40 via-transparent to-transparent blur-3xl" />
      <div className="pointer-events-none absolute top-0 left-0 h-64 w-64 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-stone-200/40 via-transparent to-transparent blur-3xl" />
    </main>
  );
}