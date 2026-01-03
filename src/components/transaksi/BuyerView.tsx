"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Package, ChevronRight, Clock, CheckCircle, XCircle, Loader2 as Spinner } from "lucide-react";
import { OrderDetail } from "./types";
import BuyerInvoice from "./BuyerInvoice";

export default function BuyerView() {
  const [orders, setOrders] = useState<OrderDetail[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State buat nyimpen transaksi mana yg lagi dibuka detailnya
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null);
  const [finishLoading, setFinishLoading] = useState(false);

  const load = async () => {
    try {
      const res = await fetch("/api/my/orders");
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Handle finish order action
  const handleFinishOrder = async () => {
    if (!selectedOrder) return;
    
    setFinishLoading(true);
    try {
      const res = await fetch(`/api/my/orders/${selectedOrder.id}/finish`, {
        method: "PUT",
      });
      
      if (res.ok) {
        // Update local state immediately
        setSelectedOrder(prev => prev ? { ...prev, status: "FINISHED" } : null);
        
        // Refresh orders list
        await load();
        
        // Close modal after a short delay to show the updated status
        setTimeout(() => {
          setSelectedOrder(null);
        }, 1000);
      } else {
        const error = await res.json();
        console.error("Finish order error:", error);
        alert(error.message || "Gagal menyelesaikan pesanan");
      }
    } catch (error) {
      console.error("Finish order error:", error);
      alert("Terjadi kesalahan saat menyelesaikan pesanan");
    } finally {
      setFinishLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 className="animate-spin text-green-800 h-10 w-10 mb-4" />
        <p className="text-stone-400 font-medium">Mengecek riwayat...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="text-center py-24 bg-white rounded-[3rem] border border-stone-100 shadow-sm max-w-2xl mx-auto"
      >
        <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <Package className="text-stone-300" size={40} />
        </div>
        <h2 className="font-serif text-2xl text-stone-800 mb-2">Belum ada transaksi.</h2>
        <p className="text-stone-500 mb-8">Kebun Bapak masih nungguin kamu nih.</p>
        <a href="/kebun" className="inline-flex px-8 py-3 rounded-xl bg-green-800 text-white font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-900/20 active:scale-95">
          Lihat Kebun
        </a>
      </motion.div>
    );
  }

  return (
    <>
      <div className="max-w-3xl mx-auto space-y-4">
        {orders.map((order, idx) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => setSelectedOrder(order)} // KLIK DISINI BUAT BUKA MODAL
            className="group cursor-pointer bg-white rounded-3xl border border-stone-100 p-6 shadow-sm hover:shadow-lg hover:border-green-100 transition-all active:scale-[0.98]"
          >
            <div className="flex items-center justify-between">
              
              {/* Kiri: Info Utama */}
              <div className="flex items-center gap-4">
                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${
                  order.status === "FINISHED" ? "bg-green-100 text-green-700" :
                  order.status === "REJECTED" ? "bg-red-100 text-red-700" :
                  order.status === "PROCESSED" ? "bg-blue-100 text-blue-700" :
                  order.status === "APPROVED" ? "bg-blue-100 text-blue-700" :
                  "bg-yellow-100 text-yellow-700"
                }`}>
                   {order.status === "FINISHED" ? <CheckCircle size={24} /> :
                    order.status === "REJECTED" ? <XCircle size={24} /> :
                    order.status === "PROCESSED" ? <Spinner size={24} /> :
                    order.status === "APPROVED" ? <CheckCircle size={24} /> :
                    <Clock size={24} />}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-stone-800 text-lg">
                      Rp{order.total_price.toLocaleString("id-ID")}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase ${
                      order.status === "FINISHED" ? "bg-green-50 text-green-700" :
                      order.status === "REJECTED" ? "bg-red-50 text-red-700" :
                      order.status === "PROCESSED" ? "bg-blue-50 text-blue-700" :
                      order.status === "APPROVED" ? "bg-blue-50 text-blue-700" :
                      "bg-yellow-50 text-yellow-700"
                    }`}>
                      {order.status === "FINISHED" ? "Selesai" :
                       order.status === "REJECTED" ? "Ditolak" :
                       order.status === "PROCESSED" ? "Sedang Diproses" :
                       order.status === "APPROVED" ? "Disetujui, Menunggu Diproses" :
                       "Menunggu Konfirmasi Admin"}
                    </span>
                  </div>
                  <p className="text-sm text-stone-400">
                    {new Date(order.created_at).toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' })} • {order.order_items.length} Barang
                  </p>
                </div>
              </div>

              {/* Kanan: Arrow */}
              <div className="text-stone-300 group-hover:text-green-800 transition-colors">
                <ChevronRight size={24} />
              </div>

            </div>
          </motion.div>
        ))}
      </div>

      {/* MODAL INVOICE */}
      <BuyerInvoice 
        isOpen={!!selectedOrder} 
        onClose={() => setSelectedOrder(null)} 
        order={selectedOrder}
        onFinishOrder={handleFinishOrder}
        finishLoading={finishLoading}
      />
    </>
  );
}