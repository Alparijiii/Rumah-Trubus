"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, Phone, User, Calendar, FileText, CheckCircle, XCircle, Clock, Loader2 } from "lucide-react";
import { OrderDetail } from "./types";

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: OrderDetail | null;
  // Prop Tambahan buat Owner Action
  isOwner?: boolean;
  onDecide?: (status: "APPROVED" | "REJECTED" | "PROCESSED") => void;
  actionLoading?: string | null;
}

export default function InvoiceModal({ 
  isOpen, onClose, order, isOwner, onDecide, actionLoading 
}: InvoiceModalProps) {
  if (!order) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="bg-stone-50 p-6 border-b border-stone-100 flex justify-between items-start">
              <div>
                <h2 className="font-serif text-2xl font-bold text-stone-900 flex items-center gap-2">
                  <FileText className="text-green-800" /> {isOwner ? "Kelola Pesanan" : "Invoice"}
                </h2>
                <p className="text-stone-400 text-xs font-mono mt-1 uppercase tracking-widest">#{order.id.slice(0,8)}</p>
              </div>
              <button onClick={onClose} className="p-2 bg-white rounded-full hover:bg-stone-200 transition-colors">
                <X size={20} className="text-stone-500" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-8">
              {/* Status Section */}
              <div className="flex justify-between items-center bg-stone-50 p-4 rounded-2xl border border-stone-100">
                 <div className="flex items-center gap-3">
                  {order.status === "FINISHED" ? <CheckCircle className="text-green-600" /> :
                   order.status === "REJECTED" ? <XCircle className="text-red-600" /> :
                   order.status === "PROCESSED" ? <Loader2 className="text-blue-600" /> :
                   order.status === "APPROVED" ? <CheckCircle className="text-blue-600" /> :
                   <Clock className="text-yellow-600" />}
                  <div>
                    <p className="text-[10px] font-bold uppercase text-stone-400">Status</p>
                    <p className={`font-bold ${
                      order.status === "FINISHED" ? "text-green-700" :
                      order.status === "REJECTED" ? "text-red-700" : 
                      order.status === "PROCESSED" ? "text-blue-700" :
                      order.status === "APPROVED" ? "text-blue-700" :
                      "text-yellow-700"
                    }`}>
                      {order.status}
                    </p>
                  </div>
                </div>
                 <div className="text-right">
                  <p className="text-[10px] font-bold uppercase text-stone-400">Tanggal</p>
                  <div className="flex items-center gap-1 justify-end text-stone-700 font-medium">
                    <Calendar size={14} />
                    {new Date(order.created_at).toLocaleDateString("id-ID", { day: 'numeric', month: 'short', hour: '2-digit', minute:'2-digit' })}
                  </div>
                </div>
              </div>

              {/* Info Pengiriman */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 border-b border-stone-100 pb-2">Info Pengiriman</h3>
                <div className="grid gap-4">
                  <div className="flex items-start gap-3">
                    <User size={18} className="text-stone-300 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-stone-800">{order.buyer_name}</p>
                      <p className="text-xs text-stone-500">Penerima</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone size={18} className="text-stone-300 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-stone-800">{order.buyer_phone}</p>
                      <p className="text-xs text-stone-500">Kontak</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 bg-stone-50 p-3 rounded-xl">
                    <MapPin size={18} className="text-green-700 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-stone-700 leading-relaxed">{order.buyer_address || "-"}</p>
                      <p className="text-xs text-stone-400 mt-1 uppercase font-bold">Alamat Kirim</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 border-b border-stone-100 pb-2">Rincian Item</h3>
                <div className="space-y-3">
                  {order.order_items.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <div className="flex gap-3">
                         <span className="font-bold text-stone-400 w-6 text-right">{item.quantity}x</span>
                         <span className="font-medium text-stone-700">{item.plant_name_snapshot}</span>
                      </div>
                      <span className="font-mono text-stone-600">Rp{(item.quantity * item.price_snapshot).toLocaleString("id-ID")}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t-2 border-dashed border-stone-200 mt-4 pt-4 flex justify-between items-center">
                  <span className="font-serif font-bold text-lg text-stone-800">Total</span>
                  <span className="font-mono font-bold text-xl text-green-800">Rp{order.total_price.toLocaleString("id-ID")}</span>
                </div>
              </div>
            </div>

            {/* Footer Actions (Khusus Owner & Status Tertentu) */}
            <div className="p-6 bg-stone-50 border-t border-stone-100">
            {isOwner && onDecide && (
                <div className="flex w-full gap-3">
                    {/* REJECT button - hanya untuk PENDING */}
                    {order.status === "PENDING" && (
                        <button 
                            onClick={() => onDecide("REJECTED")} 
                            disabled={!!actionLoading}
                            className="flex-1 py-3 rounded-xl bg-white border-2 border-red-100 text-red-600 font-bold hover:bg-red-50 transition-colors text-sm disabled:opacity-50 flex justify-center items-center"
                        >
                            {actionLoading === "REJECTED" ? <Loader2 className="animate-spin" size={20} /> : "Tolak"}
                        </button>
                    )}
                    
                    {/* APPROVE button - hanya untuk PENDING */}
                    {order.status === "PENDING" && (
                        <button 
                            onClick={() => onDecide("APPROVED")}
                            disabled={!!actionLoading} 
                            className="flex-1 py-3 rounded-xl bg-green-800 text-white font-bold hover:bg-green-700 transition-colors shadow-lg shadow-green-900/10 text-sm disabled:opacity-50 flex justify-center items-center gap-2"
                        >
                            {actionLoading === "APPROVED" ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle size={18} />}
                            Setujui
                        </button>
                    )}
                    
                    {/* PROCESS button - hanya untuk APPROVED */}
                    {order.status === "APPROVED" && (
                        <button 
                            onClick={() => onDecide("PROCESSED")}
                            disabled={!!actionLoading} 
                            className="w-full py-3 rounded-xl bg-blue-800 text-white font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-900/10 text-sm disabled:opacity-50 flex justify-center items-center gap-2"
                        >
                            {actionLoading === "PROCESSED" ? <Loader2 className="animate-spin" size={20} /> : <Loader2 size={18} />}
                            Proses Pesanan
                        </button>
                    )}
                </div>
            )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}