"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ShoppingBag, Sprout, User, Heart, LogOut, ChevronRight } from "lucide-react";
import { useAuthUser } from "@/hooks/useAuthUser";
import UserMenu from "./UserMenu";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const { user, role, logout } = useAuthUser();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Tutup menu kalau pindah halaman
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { name: "Beranda", href: "/" },
    { name: "Kebun", href: "/kebun" },
    { name: "Transaksi", href: "/transaksi" },
  ];

  if (role === "OWNER") {
    navLinks.push({ name: "Kelola", href: "/kelola" });
  }

  const isOwner = role === "OWNER";

  return (
    <nav className={`fixed top-0 z-50 w-full transition-all duration-500 ${
      isScrolled 
        ? "bg-white/80 shadow-sm backdrop-blur-xl py-3 border-b border-stone-200/50" 
        : "bg-transparent py-6"
    }`}>
      <div className="max-w-300 mx-auto px-6">
        <div className="flex items-center justify-between">
          
          {/* LOGO */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-800 text-white shadow-lg shadow-green-900/20 transition-transform group-hover:rotate-6">
              <Sprout size={24} />
            </div>
            <span className="text-xl font-serif font-bold text-stone-900 tracking-tight">
              Rumah <span className="text-green-800 italic">Trubus.</span>
            </span>
          </Link>

          {/* DESKTOP NAV */}
          <div className="hidden md:flex items-center gap-10">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link key={link.name} href={link.href} className="relative py-1 group">
                  <span className={`text-xs font-bold uppercase tracking-widest transition-colors ${
                    isActive ? "text-green-800" : "text-stone-500 hover:text-green-700"
                  }`}>
                    {link.name}
                  </span>
                  {isActive && (
                    <motion.div 
                      layoutId="active-nav-line" 
                      className="absolute -bottom-1.5 left-0 h-0.5 w-full bg-green-800 rounded-full" 
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* ACTION GROUP */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* Wishlist & Cart (Desktop/Tablet) */}
            {!isOwner && (
              <div className="flex items-center gap-1 sm:gap-2">
                <Link 
                  href="/wishlist" 
                  className="p-2.5 rounded-full text-stone-600 hover:bg-red-50 hover:text-red-500 transition-all hidden sm:flex"
                >
                  <Heart size={20} />
                </Link>

                <Link 
                  href="/keranjang" 
                  className="p-2.5 rounded-full text-stone-600 hover:bg-green-50 hover:text-green-800 transition-all"
                >
                  <ShoppingBag size={20} />
                </Link>
              </div>
            )}

            {/* User Profile (Hanya Desktop - Avatar Only) */}
            <div className="hidden md:block relative">
              <button 
                onClick={() => user ? setIsUserMenuOpen(!isUserMenuOpen) : router.push("/login")}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-stone-600 hover:bg-green-50 hover:text-green-800 transition-all active:scale-95 border border-stone-200 shadow-sm overflow-hidden"
                title={user ? "Akun Saya" : "Masuk"}
              >
                {user ? (
                  <div className="h-full w-full bg-green-800 flex items-center justify-center text-white font-bold text-sm">
                    {user.email[0].toUpperCase()}
                  </div>
                ) : (
                  <User size={20} />
                )}
              </button>
              <UserMenu 
                open={isUserMenuOpen} 
                onClose={() => setIsUserMenuOpen(false)} 
                user={user} 
                onLogout={logout} 
              />
            </div>

            {/* Mobile Menu Toggle (Hamburger) */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
              className="md:hidden h-10 w-10 flex items-center justify-center text-stone-600 bg-stone-100 rounded-xl active:scale-90 transition-all"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU (OPSI A) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: "100%" }} 
            animate={{ opacity: 1, x: 0 }} 
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 top-0 h-screen w-full bg-white z-60 md:hidden overflow-y-auto"
          >
            {/* Header di dalem Menu Mobile */}
            <div className="p-6 border-b border-stone-100 flex items-center justify-between">
               <span className="font-serif font-bold text-xl">Menu.</span>
               <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-stone-100 rounded-full">
                  <X size={24} />
               </button>
            </div>

            <div className="p-6 space-y-8">
              {/* PROFILE SECTION (Opsi A) */}
              <div className="bg-stone-50 rounded-4xl p-6 border border-stone-100">
                {user ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-full bg-green-800 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                        {user.email[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-green-700 uppercase tracking-widest">Selamat Datang</p>
                        <p className="text-stone-900 font-bold truncate max-w-37.5">{user.email.split('@')[0]}</p>
                      </div>
                    </div>
                    <div className="h-px bg-stone-200 w-full" />
                    <button 
                      onClick={() => logout()}
                      className="flex items-center gap-2 text-red-500 font-bold text-sm"
                    >
                      <LogOut size={18} /> Keluar Akun
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-stone-500 text-sm mb-4">Masuk untuk akses fitur lengkap Rumah Trubus.</p>
                    <button 
                      onClick={() => router.push("/login")}
                      className="w-full py-4 bg-green-800 text-white rounded-2xl font-bold shadow-lg"
                    >
                      Masuk Sekarang
                    </button>
                  </div>
                )}
              </div>

              {/* NAV LINKS */}
              <div className="flex flex-col gap-1">
                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.3em] ml-4 mb-2">Navigasi Utama</p>
                {navLinks.map((link) => (
                  <Link 
                    key={link.name} 
                    href={link.href} 
                    className={`flex items-center justify-between px-4 py-4 rounded-2xl transition-all ${
                      pathname === link.href ? "bg-green-800 text-white" : "text-stone-700 hover:bg-stone-50"
                    }`}
                  >
                    <span className="font-bold text-lg">{link.name}</span>
                    <ChevronRight size={20} className={pathname === link.href ? "text-white/50" : "text-stone-300"} />
                  </Link>
                ))}
                
                {/* Mobile Extra Links */}
                {!isOwner && (
                   <Link 
                    href="/wishlist" 
                    className="flex items-center justify-between px-4 py-4 rounded-2xl text-stone-700"
                  >
                    <span className="font-bold text-lg">Wishlist Saya</span>
                    <Heart size={20} className="text-stone-300" />
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}