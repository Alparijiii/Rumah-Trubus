"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { AnimatePresence, motion } from "framer-motion";
import { Sprout, Mail, Lock, ArrowRight, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    setLoading(false);

    if (error) {
        const message = error.message.toLowerCase();

        if (message.includes("email not confirmed")) {
        setError("Email belum diverifikasi. Silakan cek inbox kamu.");
        return;
        }

        if (message.includes("invalid login credentials")) {
        setError("Email atau password salah.");
        return;
        }

        if (message.includes("too many requests")) {
        setError("Terlalu banyak percobaan. Coba lagi nanti.");
        return;
        }

        // fallback (jarang kejadian)
        setError("Terjadi kesalahan. Silakan coba lagi.");
        return;
    }

    router.push("/kebun");
    }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6 selection:bg-green-100 selection:text-green-900">
      
      {/* Container utama dengan bayangan lembut */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md overflow-hidden rounded-[2.5rem] bg-white p-8 shadow-xl shadow-stone-200/50 border border-stone-100"
      >
        {/* Header Login */}
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-800">
            <Sprout className="h-8 w-8" />
          </div>
          <h1 className="font-serif text-3xl font-medium text-stone-900">Selamat Datang.</h1>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          {/* Input Email */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-stone-400 ml-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-300" />
              <input
                type="email"
                placeholder="email@kamu.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-stone-100 bg-stone-50 py-4 pl-12 pr-4 text-stone-800 outline-none transition focus:border-green-800/30 focus:ring-4 focus:ring-green-800/5"
              />
            </div>
          </div>

          {/* Input Password */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-stone-400 ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-300" />
              <input
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-stone-100 bg-stone-50 py-4 pl-12 pr-4 text-stone-800 outline-none transition focus:border-green-800/30 focus:ring-4 focus:ring-green-800/5"
              />
            </div>
          </div>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-100"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <p>{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Login Button */}
          <button 
            disabled={loading}
            className="group relative w-full overflow-hidden rounded-2xl bg-green-800 py-4 font-bold text-white shadow-lg shadow-green-900/20 transition-all hover:bg-green-700 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              {loading ? "Sabar ya, bre..." : "Masuk ke Rumah Trubus"}
              {!loading && <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />}
            </span>
          </button>
        </form>

        {/* Footer Login */}
        <div className="mt-8 text-center text-sm text-stone-400">
          Belum punya akun?{" "}
          <Link href="/register" className="font-bold text-green-800 hover:underline">
            Daftar dulu di sini
          </Link>
        </div>
      </motion.div>

      {/* Ornamen Pemanis (Background) */}
      <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-green-100/40 via-transparent to-transparent blur-3xl" />
      <div className="pointer-events-none absolute top-0 right-0 h-64 w-64 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-stone-200/40 via-transparent to-transparent blur-3xl" />
    </main>
  );
}