"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, Key, Mail, AlertCircle, Heart, Plus } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("admin@hospital.com");
  const [password, setPassword] = useState<string>("admin123");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [redirectUrl, setRedirectUrl] = useState<string>("/dashboard");

  useEffect(() => {
    document.title = "Login | Smart-Q";
    const link = document.querySelector("link[rel*='icon']") as HTMLLinkElement || document.createElement('link');
    link.type = 'image/png';
    link.rel = 'shortcut icon';
    link.href = "/logo smartq.png";
    document.getElementsByTagName('head')[0].appendChild(link);

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const dest = params.get("redirect");
      if (dest) {
        setRedirectUrl(dest);
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg("Email dan password harus diisi.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Gagal masuk. Periksa email & password Anda.");
        setLoading(false);
        return;
      }

      localStorage.setItem("user", JSON.stringify(data.user));

      // Role-based redirect: KIOSK accounts go to kiosk interface, not admin dashboard
      if (data.user.role === "KIOSK") {
        router.push("/kiosk");
      } else {
        router.push(redirectUrl);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Koneksi server gagal. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center relative overflow-hidden font-sans p-4">
      {/* Background Animated Bokeh Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[450px] h-[450px] rounded-full bg-teal-500/10 blur-[110px] pointer-events-none animate-float-1" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[550px] h-[550px] rounded-full bg-blue-500/10 blur-[130px] pointer-events-none animate-float-2" />
      <div className="absolute top-[40%] left-[60%] w-[350px] h-[350px] rounded-full bg-purple-500/5 blur-[90px] pointer-events-none animate-float-3" />

      {/* Scattered Irregular Floating Plus Icons */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <Plus className="absolute w-6 h-6 text-teal-500/20 top-[10%] left-[15%] animate-float-1" />
        <Plus className="absolute w-8 h-8 text-blue-500/15 top-[25%] left-[80%] animate-float-2" />
        <Plus className="absolute w-5 h-5 text-purple-500/20 top-[70%] left-[10%] animate-float-3" />
        <Plus className="absolute w-7 h-7 text-teal-600/15 top-[85%] left-[75%] animate-float-1 [animation-delay:2s]" />
        <Plus className="absolute w-9 h-9 text-blue-600/10 top-[45%] left-[12%] animate-float-2 [animation-delay:4s]" />
        <Plus className="absolute w-6 h-6 text-purple-600/15 top-[60%] left-[85%] animate-float-3 [animation-delay:1.5s]" />
        <Plus className="absolute w-8 h-8 text-teal-400/20 top-[35%] left-[30%] animate-float-2 [animation-delay:3s]" />
        <Plus className="absolute w-5 h-5 text-blue-400/15 top-[75%] left-[45%] animate-float-1 [animation-delay:5s]" />
        <Plus className="absolute w-7 h-7 text-purple-400/10 top-[15%] left-[65%] animate-float-3 [animation-delay:2.5s]" />
        <Plus className="absolute w-6 h-6 text-teal-500/10 top-[50%] left-[70%] animate-float-1 [animation-delay:1s]" />
      </div>

      {/* Main Container Card with glowing top accent */}
      <div className="w-full max-w-md bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-[32px] p-8 shadow-[0_0_50px_rgba(20,184,166,0.08)] z-10 animate-fadeIn relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-teal-500 via-cyan-400 to-blue-600 animate-gradient-move" />
        
        {/* Top Header Design */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src="/logo smartq.png" 
              alt="SmartQ Logo" 
              className="w-24 h-24 object-contain transition-transform hover:scale-110 duration-500 filter drop-shadow-[0_0_15px_rgba(20,184,166,0.25)]" 
            />
          </div>
          <h2 className="text-2xl font-black text-slate-100 tracking-tight flex items-center justify-center gap-1.5">
            Smart-Q Admin Portal
          </h2>
          <p className="text-slate-400 text-xs mt-1 font-medium">Masuk untuk memantau Kiosk & Transaksi Rumah Sakit</p>
        </div>

        {errorMsg && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-sm font-semibold flex items-center gap-2 mb-6 animate-shake">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          {/* Email field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-350">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-5 h-5" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staf@hospital.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-12 pr-4 py-4 text-sm focus:outline-none focus:border-teal-500 text-slate-100 placeholder-slate-450 transition-colors shadow-inner"
                required
              />
            </div>
          </div>

          {/* Password field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-350">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Key className="w-5 h-5" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-12 pr-4 py-4 text-sm focus:outline-none focus:border-teal-500 text-slate-100 placeholder-slate-450 transition-colors shadow-inner"
                required
              />
            </div>
          </div>

          {/* Action button with gradient animation */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 animate-gradient-move font-bold text-white shadow-[0_0_20px_rgba(20,184,166,0.15)] hover:shadow-[0_0_30px_rgba(20,184,166,0.3)] flex items-center justify-center gap-2 mt-2 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Shield className="w-5 h-5" />
                <span>Masuk Sistem</span>
              </>
            )}
          </button>
        </form>

        {/* Demo Credentials Helper */}
        <div className="mt-8 pt-6 border-t border-slate-200 text-center">
          <span className="text-[10px] uppercase font-bold text-slate-350 block mb-2">Akun Demo Default</span>
          <div className="text-slate-300 text-[11px] leading-relaxed flex flex-col gap-2 justify-center items-center">
            <div>
              <span className="font-bold text-slate-100">Superadmin (SUPER_ADMIN):</span><br />
              Email: <b className="text-teal-600 select-all">superadmin@hospital.com</b> / Pass: <b className="text-teal-600">admin123</b>
            </div>
            <div>
              <span className="font-bold text-slate-100">Administrasi RS (ADMIN):</span><br />
              Email: <b className="text-teal-600 select-all">admin@hospital.com</b> / Pass: <b className="text-teal-600">admin123</b>
            </div>
            <div>
              <span className="font-bold text-slate-100">Staf RS (STAFF):</span><br />
              Email: <b className="text-teal-600 select-all">staff@hospital.com</b> / Pass: <b className="text-teal-600">staff123</b>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
