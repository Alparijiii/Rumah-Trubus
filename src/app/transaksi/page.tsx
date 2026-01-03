"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuthUser } from "@/hooks/useAuthUser";
import OwnerView from "@/components/transaksi/OwnerView";
import BuyerView from "@/components/transaksi/BuyerView";

export default function TransaksiPage() {
  const router = useRouter();
  const { user, role, loading } = useAuthUser();

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <Loader2 className="animate-spin text-green-800 h-10 w-10" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-stone-50 pt-28 pb-4 text-stone-800 px-6">
      <div className="mx-auto max-w-6xl">
        {role === "OWNER" ? <OwnerView /> : <BuyerView />}
      </div>
    </main>
  );
}