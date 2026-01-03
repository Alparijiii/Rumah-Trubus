"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, Phone, User, Calendar, FileText, CheckCircle, XCircle, Clock, Loader2 } from "lucide-react";
import { OrderDetail } from "./types";

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: OrderDetail | null;
  onFinishOrder?: () => void; // New prop for finish action
  finishLoading?: boolean; // New prop for loading state
}

export default function BuyerInvoice({ isOpen, onClose, order, onFinishOrder, finishLoading }: InvoiceModalProps) {
  if (!order) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
          />
          
          {/* Invoice Paper */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header Invoice */}
            <div className="bg-stone-50 p-6 border-b border-stone-100 flex justify-between items-start">
              <div>
                <h2 className="font-serif text-2xl font-bold text-stone-900 flex items-center gap-2">
                  <FileText className="text-green-800" /> Invoice
                </h2>
                <p className="text-stone-400 text-xs font-mono mt-1 uppercase tracking-widest">
                  #{order.id}
                </p>
              </div>
              <button onClick={onClose} className="p-2 bg-white rounded-full hover:bg-stone-200 transition-colors">
                <X size={20} className="text-stone-500" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-8">
              
              {/* Status & Tanggal */}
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
                      {order.status === "FINISHED" ? "Selesai" : 
                       order.status === "REJECTED" ? "Ditolak" :
                       order.status === "PROCESSED" ? "Sedang Diproses" :
                       order.status === "APPROVED" ? "Disetujui" : "Menunggu Konfirmasi"}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase text-stone-400">Tanggal Order</p>
                  <div className="flex items-center gap-1 justify-end text-stone-700 font-medium">
                    <Calendar size={14} />
                    {new Date(order.created_at).toLocaleDateString("id-ID", { 
                      day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' 
                    })}
                  </div>
                </div>
              </div>

              {/* Info Pengiriman (YANG TADI HILANG) */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 border-b border-stone-100 pb-2">
                  Info Pengiriman
                </h3>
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
                      <p className="text-xs text-stone-500">Nomor HP / WhatsApp</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 bg-stone-50 p-3 rounded-xl">
                    <MapPin size={18} className="text-green-700 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-stone-700 leading-relaxed">
                        {order.buyer_address || "Alamat tidak dicantumkan"}
                      </p>
                      <p className="text-[10px] font-bold text-stone-400 uppercase mt-1">Alamat Tujuan</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rincian Barang */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 border-b border-stone-100 pb-2">
                  Rincian Item
                </h3>
                <div className="space-y-3">
                  {order.order_items.map((item, i) => (
                    <div key={i} className="flex justify-between items-start text-sm">
                      <div className="flex gap-3">
                        <span className="font-bold text-stone-400 w-6 text-right">{item.quantity}x</span>
                        <span className="font-medium text-stone-700">{item.plant_name_snapshot}</span>
                      </div>
                      <span className="font-mono text-stone-600">
                        Rp{(item.quantity * item.price_snapshot).toLocaleString("id-ID")}
                      </span>
                    </div>
                  ))}
                </div>
                
                {/* Total */}
                <div className="border-t-2 border-dashed border-stone-200 mt-4 pt-4 flex justify-between items-center">
                  <span className="font-serif font-bold text-lg text-stone-800">Total Tagihan</span>
                  <span className="font-mono font-bold text-xl text-green-800">
                    Rp{order.total_price.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>
            {/* Footer Actions (Buyer Finish) */}
            <div className="p-6 bg-stone-50 border-t border-stone-100">
              {order && order.status === "PROCESSED" && onFinishOrder && (
                <button
                  onClick={onFinishOrder}
                  disabled={finishLoading}
                  className="w-full py-3 rounded-xl bg-green-800 text-white font-bold hover:bg-green-700 transition-colors shadow-lg shadow-green-900/10 text-sm disabled:opacity-50 flex justify-center items-center gap-2"
                >
                  {finishLoading ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle size={18} />}
                  Pesanan Diterima / Selesai
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}