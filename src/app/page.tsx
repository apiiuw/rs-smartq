import Link from "next/link";
import { Monitor, Shield, Heart } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans">
      {/* Dynamic Ambient Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-teal-500/10 blur-[130px] pointer-events-none animate-pulse duration-[8s]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/10 blur-[160px] pointer-events-none animate-pulse duration-[10s]" />

      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-900/40 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 flex items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo smartq.png" alt="SmartQ Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-blue-700">
                Smart-Q System
              </h1>
              <p className="text-[9px] text-slate-400 tracking-widest uppercase font-bold">
                Self-Service Portal
              </p>
            </div>
          </div>
          <div className="text-xs text-slate-300 font-bold px-3 py-1.5 rounded-full bg-slate-800/60 border border-slate-700/50 shadow-inner">
            Kiosk Engine v2.5
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-16 flex flex-col items-center justify-center flex-grow z-10">
        <div className="text-center max-w-2xl mb-16 animate-fadeIn">
          <span className="px-4 py-1.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-700 border border-teal-100 mb-6 inline-block tracking-wide shadow-sm">
            🚀 SmartQ Hospital Digitalization
          </span>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-6 text-slate-200 leading-tight">
            Kemudahan Layanan Kesehatan <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-600 via-teal-500 to-blue-600">
              di Ujung Jari Anda
            </span>
          </h2>
          <p className="text-slate-350 text-base md:text-lg leading-relaxed max-w-xl mx-auto">
            Temukan kemudahan pendaftaran pasien baru dan pelunasan transaksi secara cepat, aman, dan mandiri tanpa antre.
          </p>
        </div>

        {/* Portals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl px-4">
          {/* Kiosk Portal */}
          <Link
            href="/login-kiosk"
            className="group relative rounded-3xl bg-white border border-slate-800/80 hover:border-teal-500/40 p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:shadow-teal-500/5 hover:-translate-y-1.5"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-bl-[100px] group-hover:bg-teal-500/10 transition-all duration-300 pointer-events-none" />

            <div className="mb-8">
              <div className="w-14 h-14 rounded-2xl bg-teal-50/50 text-teal-600 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300 border border-teal-100/50 shadow-sm">
                <Monitor className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-200 mb-3 group-hover:text-teal-600 transition-colors">
                Kiosk Pendaftaran & Pembayaran
              </h3>
              <p className="text-slate-350 text-sm leading-relaxed">
                Portal self-service untuk pasien di lobby rumah sakit. Cari tagihan medis dengan RM/NIK, selesaikan transaksi dengan QRIS/VA, dan cetak struk pembayaran Anda secara instan.
              </p>
            </div>

            <div className="flex items-center gap-2 text-teal-600 font-bold text-sm group-hover:translate-x-1 transition-transform">
              Mulai Layanan Mandiri &rarr;
            </div>
          </Link>

          {/* Admin Dashboard Portal */}
          <Link
            href="/login"
            className="group relative rounded-3xl bg-white border border-slate-800/80 hover:border-blue-500/40 p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1.5"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-bl-[100px] group-hover:bg-blue-500/10 transition-all duration-300 pointer-events-none" />

            <div className="mb-8">
              <div className="w-14 h-14 rounded-2xl bg-blue-50/50 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300 border border-blue-100/50 shadow-sm">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-200 mb-3 group-hover:text-blue-600 transition-colors">
                Dashboard Admin & Staf
              </h3>
              <p className="text-slate-350 text-sm leading-relaxed">
                Portal khusus administrasi rumah sakit dan super admin. Kelola data master pasien, monitor transaksi real-time, reprint bukti bayar, serta konfigurasi server HIS.
              </p>
            </div>

            <div className="flex items-center gap-2 text-blue-600 font-bold text-sm group-hover:translate-x-1 transition-transform">
              Masuk Dashboard Staf &rarr;
            </div>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-800/60 bg-slate-900/20 text-center text-xs text-slate-350 z-10 backdrop-blur-sm">
        <div className="container mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <span>&copy; {new Date().getFullYear()} Smart-Q Hospital System. All rights reserved.</span>
          <div className="flex gap-4">
            <span className="hover:text-slate-200 cursor-pointer">Panduan Penggunaan</span>
            <span>&bull;</span>
            <span className="hover:text-slate-200 cursor-pointer">Pusat Bantuan</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
