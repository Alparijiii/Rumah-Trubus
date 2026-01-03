"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, User, Phone, Edit2, CheckCircle, AlertCircle } from "lucide-react";
import { BuyerData } from "./types";

interface Props {
  data: BuyerData;
  onSave: (data: BuyerData) => void;
}

export default function DeliveryCard({ data, onSave }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempData, setTempData] = useState<BuyerData>(data);
  const [error, setError] = useState<string | null>(null);

  // Sync state lokal jika parent berubah (misal load dari storage selesai)
  useEffect(() => {
    setTempData(data);
    // Kalau data kosong, otomatis mode edit
    if (!data.name && !data.phone) setIsEditing(true);
  }, [data]);

  const validate = () => {
    if (!tempData.name.trim()) return "Nama penerima wajib diisi.";
    const phoneClean = tempData.phone.replace(/\D/g, "");
    if (phoneClean.length < 10 || phoneClean.length > 14) return "Nomor WA tidak valid (10-14 angka).";
    if (!tempData.address.trim()) return "Alamat pengiriman wajib diisi.";
    return null;
  };

  const handleSave = () => {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    onSave(tempData);
    setIsEditing(false);
  };

  return (
    <div className="bg-white rounded-4xl border border-stone-100 shadow-sm overflow-hidden mb-6">
      <div className="bg-stone-50/50 p-6 border-b border-stone-100 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-100 text-green-800 rounded-full">
            <MapPin size={20} />
          </div>
          <h3 className="font-serif text-lg text-stone-900 font-bold">Info Pengiriman</h3>
        </div>
        {!isEditing && (
          <button 
            onClick={() => setIsEditing(true)}
            className="text-xs font-bold uppercase tracking-widest text-green-800 hover:underline flex items-center gap-1"
          >
            <Edit2 size={14} /> Ubah
          </button>
        )}
      </div>

      <div className="p-6">
        <AnimatePresence mode="wait">
          {isEditing ? (
            <motion.div 
              key="form"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-stone-400">Nama Penerima</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                  <input 
                    value={tempData.name}
                    onChange={(e) => setTempData({ ...tempData, name: e.target.value })}
                    className="w-full bg-stone-50 rounded-xl py-3 pl-11 pr-4 font-medium outline-none focus:ring-2 focus:ring-green-800/10 border border-stone-100"
                    placeholder="Nama Lengkap"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-stone-400">WhatsApp</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                  <input 
                    type="tel"
                    value={tempData.phone}
                    onChange={(e) => setTempData({ ...tempData, phone: e.target.value.replace(/\D/g, "") })}
                    className="w-full bg-stone-50 rounded-xl py-3 pl-11 pr-4 font-medium outline-none focus:ring-2 focus:ring-green-800/10 border border-stone-100"
                    placeholder="Contoh: 08123456789"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-stone-400">Alamat Lengkap</label>
                <textarea 
                  value={tempData.address}
                  onChange={(e) => setTempData({ ...tempData, address: e.target.value })}
                  className="w-full bg-stone-50 rounded-xl py-3 px-4 font-medium outline-none focus:ring-2 focus:ring-green-800/10 border border-stone-100 min-h-25 resize-none"
                  placeholder="Jalan, Nomor Rumah, Kecamatan..."
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-500 text-sm bg-red-50 p-3 rounded-lg">
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              <button 
                onClick={handleSave}
                className="w-full bg-stone-900 text-white py-3 rounded-xl font-bold hover:bg-stone-800 transition-all"
              >
                Simpan Alamat
              </button>
            </motion.div>
          ) : (
            <motion.div 
              key="summary"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="group cursor-pointer"
              onClick={() => setIsEditing(true)}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-lg text-stone-900 mb-1">{data.name}</p>
                  <p className="text-stone-500 mb-3 font-mono text-sm">{data.phone}</p>
                  <p className="text-stone-600 leading-relaxed bg-stone-50 p-3 rounded-xl border border-stone-100 text-sm">
                    {data.address}
                  </p>
                </div>
                <CheckCircle className="text-green-600" size={24} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}