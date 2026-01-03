import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const fontSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const fontMono = Geist_Mono({
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "Rumah Trubus - Dari Kebun Bapak",
  description: "Aplikasi manajemen kebun dan pesanan Rumah Trubus",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className={`${fontSans.variable} ${fontMono.variable} antialiased min-h-screen bg-[#fcfcfc]`}>
        <Navbar />
        {/* Padding top disesuaikan dengan tinggi navbar */}
        <main className="p-0 max-w-7xl mx-auto">
          {children}
        </main>
      </body>
    </html>
  );
}