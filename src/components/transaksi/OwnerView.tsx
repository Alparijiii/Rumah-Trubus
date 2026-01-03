"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Package, CheckCircle, XCircle, Clock, Filter, ChevronRight } from "lucide-react";
import { OrderListItem, OrderDetail } from "./types";
import OwnerInvoice from "./OwnerInvoice";

export default function OwnerView() {
  const [pendingOrders, setPendingOrders] = useState<OrderListItem[]>([]);
  const [historyOrders, setHistoryOrders] = useState<OrderListItem[]>([]);
  
  const [activeTab, setActiveTab] = useState<"PENDING" | "HISTORY">("PENDING");
  const [historyFilter, setHistoryFilter] = useState<"ALL" | "APPROVED" | "REJECTED" | "PROCESSED" | "FINISHED">("ALL");
  const [loading, setLoading] = useState(true);

  // Modal State
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [pRes, hRes] = await Promise.all([
        fetch("/api/owner/orders"), 
        fetch("/api/owner/orders/history") 
      ]);
      setPendingOrders(await pRes.json().catch(() => []));
      setHistoryOrders(await hRes.json().catch(() => []));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  // Fetch Detail pas klik List
  async function openDetail(id: string) {
    setSelectedId(id);
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/orders?id=${id}`);
      const data = await res.json();
      setDetail(data);
    } finally {
      setDetailLoading(false);
    }
  }

  // Handle Action (Status Update)
  async function handleDecide(status: "APPROVED" | "REJECTED" | "PROCESSED") {
    if (!selectedId || actionLoading) return;
    setActionLoading(status);
    try {
      await fetch(`/api/owner/orders/${selectedId}/status`, { 
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      setSelectedId(null);
      setDetail(null);
      loadData(); // Refresh data biar pindah tab
    } finally {
      setActionLoading(null);
    }
  }

  const displayedList = useMemo(() => {
    if (activeTab === "PENDING") return pendingOrders;
    if (historyFilter === "ALL") return historyOrders;
    return historyOrders.filter(o => o.status === historyFilter);
  }, [activeTab, historyFilter, pendingOrders, historyOrders]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32">
      <Loader2 className="animate-spin text-green-800 h-10 w-10 mb-4" />
      <p className="text-stone-400 font-medium">Memeriksa pesanan...</p>
    </div>
  );

  return (
    <>
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* TAB SWITCHER */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="bg-stone-100 p-1 rounded-xl inline-flex w-full sm:w-auto">
            {(["PENDING", "HISTORY"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setHistoryFilter("ALL"); }}
                className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                  activeTab === tab 
                    ? "bg-white text-stone-900 shadow-sm" 
                    : "text-stone-400 hover:text-stone-600"
                }`}
              >
                {tab === "PENDING" ? `Menunggu (${pendingOrders.length})` : "Riwayat"}
              </button>
            ))}
          </div>

          {/* Filter History (Cuma muncul pas tab History) */}
          {activeTab === "HISTORY" && (
            <div className="flex gap-2 flex-wrap">
              {["ALL", "APPROVED", "REJECTED", "PROCESSED", "FINISHED"].map(f => (
                <button
                  key={f}
                  onClick={() => setHistoryFilter(f as any)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase border transition-all ${
                    historyFilter === f 
                      ? "bg-stone-800 text-white border-stone-800" 
                      : "bg-white text-stone-400 border-stone-200 hover:border-stone-400"
                  }`}
                >
                  {f === "ALL" ? "Semua" : f}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* LIST KARTU */}
        {displayedList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2.5rem] border border-stone-100 border-dashed text-stone-400 text-center">
             <Filter size={40} className="mb-4 opacity-20" />
             <p className="text-sm">Tidak ada data pesanan di sini.</p>
          </div>
        ) : (
          <div className="space-y-4">
             {displayedList.map((order, idx) => (
               <motion.div
                 key={order.id}
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ delay: idx * 0.05 }}
                 onClick={() => openDetail(order.id)}
                 className="group cursor-pointer bg-white rounded-3xl border border-stone-100 p-6 shadow-sm hover:shadow-lg hover:border-green-100 transition-all active:scale-[0.99]"
               >
                 <div className="flex items-center justify-between">
                   <div className="flex items-center gap-4">
                     {/* Icon Status */}
                     <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${
                       order.status === "FINISHED" ? "bg-green-100 text-green-700" :
                       order.status === "REJECTED" ? "bg-red-100 text-red-700" :
                       order.status === "PROCESSED" ? "bg-blue-100 text-blue-700" :
                       order.status === "APPROVED" ? "bg-blue-100 text-blue-700" :
                       "bg-yellow-100 text-yellow-700"
                     }`}>
                        {order.status === "FINISHED" ? <CheckCircle size={24} /> :
                         order.status === "REJECTED" ? <XCircle size={24} /> :
                         order.status === "PROCESSED" ? <Loader2 size={24} /> :
                         order.status === "APPROVED" ? <CheckCircle size={24} /> :
                         <Clock size={24} />}
                     </div>
                     <div>
                       <div className="flex items-center gap-2 mb-1">
                         <span className="font-serif font-bold text-stone-900 text-lg">
                           {order.buyer_name || "Tanpa Nama"}
                         </span>
                         {/* Badge NEW buat pending */}
                         {order.status === "PENDING" && (
                           <span className="bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded animate-pulse">NEW</span>
                         )}
                       </div>
                       <p className="text-sm font-bold text-stone-500">
                         Rp{order.total_price.toLocaleString("id-ID")}
                         <span className="font-normal text-stone-400 mx-2">•</span>
                         <span className="text-stone-400 font-normal text-xs">{new Date(order.created_at).toLocaleDateString("id-ID", { day: 'numeric', month: 'short' })}</span>
                       </p>
                     </div>
                   </div>
                   <ChevronRight className="text-stone-300 group-hover:text-green-800 transition-colors" />
                 </div>
               </motion.div>
             ))}
          </div>
        )}
      </div>

      {/* MODAL INVOICE (With Actions) */}
      <OwnerInvoice
        isOpen={!!selectedId} 
        onClose={() => { setSelectedId(null); setDetail(null); }} 
        order={detail}
        isOwner={true} // Mode Owner Aktif
        onDecide={handleDecide} // Fungsi Terima/Tolak
        actionLoading={actionLoading}
      />
    </>
  );
}