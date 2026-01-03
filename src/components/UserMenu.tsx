// components/UserMenu.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { LogOut } from "lucide-react";

export default function UserMenu({
  open,
  onClose,
  user,
  onLogout,
}: {
  open: boolean;
  onClose: () => void;
  user: any;
  onLogout: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <div
            onClick={onClose}
            className="fixed inset-0 z-40"
          />

          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute right-0 top-14 z-50 w-64 rounded-2xl border border-stone-100 bg-white p-4 shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-green-800 text-white flex items-center justify-center font-bold">
                {user.email[0].toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-stone-800 truncate">
                  {user.email}
                </p>
                <p className="text-xs text-stone-400">Akun</p>
              </div>
            </div>

            <hr className="my-4 border-stone-100" />

            <button
              onClick={onLogout}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
