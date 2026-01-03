"use client";

import React from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Sprout, Sun, Heart, ArrowRight, Camera, MessageCircle } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-stone-50 text-stone-800 selection:bg-green-100 selection:text-green-900 mt-10">
      <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 pt-8 md:pt-0">
        <div className="container mx-100 grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center lg:text-left"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-stone-200 px-4 py-1.5 text-sm font-medium text-stone-600">
              <Sprout className="h-4 w-4 text-green-700" />
              <span>Sapa dari Kebun</span>
            </div>
            
            <h1 className="font-serif text-5xl font-medium leading-tight text-stone-900 md:text-6xl lg:text-7xl">
              Rumah <span className="text-green-800 italic">Trubus.</span>
            </h1>

            <p className="mt-6 text-xl leading-relaxed text-stone-600">
              Tanaman ini dirawat Bapak kayak anak sendiri. Tumbuh pelan di pekarangan rumah, disiram tiap pagi, dan cuma dilepas ke orang yang mau ngerawat.
            </p>

            <div className="mt-10 flex flex-col items-center gap-4 lg:items-start sm:flex-row">
              <a
                href="/kebun"
                className="group inline-flex items-center gap-2 rounded-xl bg-green-800 px-8 py-4 text-base font-semibold text-white shadow-xl shadow-green-900/10 transition-all hover:-translate-y-1 hover:bg-green-700 hover:shadow-green-900/20"
              >
                Lihat Tanaman Bapak
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </a>

              <p className="max-w-xs text-sm italic text-stone-500 sm:text-left">
                *Stok terbatas, karena cuma dirawat dua tangan.
              </p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative mx-auto w-full max-w-md pb-10 lg:pb-0"
          >
            <div className="absolute inset-0 translate-x-4 translate-y-4 rotate-3 rounded-2xl bg-stone-200"></div>

            <div className="relative aspect-4/5 flex items-center justify-center overflow-hidden rounded-2xl bg-white shadow-2xl border border-stone-100">
                <Image
                  className=""
                  src="/green.jpg"
                  alt= "Landing Logo"
                  fill
                  priority
                />
            </div>
            
            <div className="absolute -bottom-6 -left-6 rounded-xl bg-white p-4 shadow-lg border border-stone-100">
               <div className="flex items-center gap-3">
                 <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-700">
                   <Sun className="h-6 w-6" />
                 </div>
                 <div>
                   <p className="text-xs font-bold uppercase text-stone-400">Lokasi</p>
                   <p className="font-serif text-stone-800">Halaman Belakang</p>
                 </div>
               </div>
            </div>
          </motion.div>

        </div>
      </section>

      <section className="bg-white py-24 border-y border-stone-100">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-green-50">
             <Heart className="h-6 w-6 text-green-700" />
          </div>
          
          <h2 className="font-serif text-3xl text-stone-800 md:text-4xl">
            "Bukan pedagang, cuma hobi yang kelebihan stok."
          </h2>
          
          <div className="mt-8 space-y-6 text-lg leading-relaxed text-stone-600">
            <p>
              Rumah Trubus sebenernya cuma kebun keluarga biasa. Bapak emang suka banget nanam. 
              Mulai dari bibit kecil, diajak ngobrol, sampai akhirnya tumbuh daun baru.
            </p>
            <p>
              Lama-lama halamannya penuh. Ibu mulai ngomel karena jemuran kegeser pot. 
              Makanya, Bapak mutusin buat lepas beberapa tanaman kesayangannya. 
              Bukan buat cari untung gede, tapi biar tanamannya dapet rumah baru yang lega.
            </p>
          </div>

          <div className="mt-12 border-t border-stone-100 pt-8">
            <span className="font-serif text-2xl italic text-stone-400">Salam, Bapak.</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-24">
        <div className="grid gap-12 md:grid-cols-3">
          {[
            {
              icon: <Sun className="h-8 w-8" />,
              title: "Full Matahari Pagi",
              desc: "Tanaman di sini kebiasa kena matahari langsung. Jadi fisiknya kuat, nggak manja kayak tanaman indoor full AC."
            },
            {
              icon: <Heart className="h-8 w-8" />,
              title: "Dirawat Pakai Hati",
              desc: "Setiap pot ada ceritanya. Ada yang hasil stek sendiri, ada yang dari biji. Semuanya Bapak hapal."
            },
            {
              icon: <Sprout className="h-8 w-8" />,
              title: "Akarnya Sudah Jadi",
              desc: "Kita nggak jual tanaman yang baru dipindah kemarin sore. Pasti sudah stabil dan akarnya gondrong."
            }
          ].map((item, idx) => (
            <div key={idx} className="group flex flex-col items-center text-center md:items-start md:text-left">
              <div className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-green-800 shadow-sm transition-transform group-hover:scale-110 border border-stone-200">
                {item.icon}
              </div>
              <h3 className="mb-3 font-serif text-xl font-medium text-stone-900">
                {item.title}
              </h3>
              <p className="text-stone-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 pb-24">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-[2.5rem] bg-green-900 px-6 py-20 text-center text-white shadow-2xl md:px-16 relative">
          
          <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>

          <div className="relative z-10">
            <h2 className="font-serif text-3xl md:text-5xl mb-6">
              Mau adopsi yang mana?
            </h2>
            <p className="mx-auto mb-10 max-w-lg text-lg text-green-100/90 leading-relaxed">
              Silakan liat-liat dulu. Kalau bingung cara rawatnya, tanya aja langsung. Nanti Bapak jelasin via WhatsApp.
            </p>
            
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a
                href="/kebun"
                className="w-full rounded-full bg-white px-8 py-4 font-bold text-green-900 transition hover:bg-green-50 sm:w-auto hover:shadow-lg"
              >
                Lihat Kebun
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-200 bg-white py-12 text-center">
        <div className="container mx-auto px-6">
            <h4 className="font-serif text-xl font-medium text-stone-900">Rumah Trubus</h4>
            <p className="mt-2 text-stone-500">
            Dari pekarangan rumah di Wonogiri, Jawa Tengah.
            </p>
            <p className="mt-8 text-xs text-stone-400 uppercase tracking-widest">
                © {new Date().getFullYear()} Dibuat dengan cinta Bapak
            </p>
        </div>
      </footer>
    </main>
  );
}