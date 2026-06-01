"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Heart,
  User,
  CreditCard,
  Printer,
  ChevronRight,
  Delete,
  Search,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  QrCode,
  DollarSign,
  Download,
  Mail,
  Home,
  Clock
} from "lucide-react";

export default function KioskPage() {
  const router = useRouter();
  const [activeHospital, setActiveHospital] = useState<any>(null);

  useEffect(() => {
    document.title = "Kiosk Mandiri | Smart-Q";
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      router.push("/login-kiosk");
      return;
    }
    const user = JSON.parse(userStr);
    // Only KIOSK role can access this page
    if (user.role !== "KIOSK") {
      router.push("/dashboard");
      return;
    }
    if (user.hospital) {
      setActiveHospital(user.hospital);
    }
  }, [router]);

  // Steps: 0 (Home), 1 (Identifikasi), 2 (Billing Inquiry), 3 (Payment Method), 4 (Processing/Polling), 5 (Receipt)
  const [step, setStep] = useState<number>(0);
  const [identType, setIdentType] = useState<"RM" | "NIK">("RM");
  const [inputValue, setInputValue] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Patient and Bill data
  const [patient, setPatient] = useState<any>(null);
  const [activeBills, setActiveBills] = useState<any[]>([]);
  const [selectedBill, setSelectedBill] = useState<any>(null);

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [paymentDetails, setPaymentDetails] = useState<any>(null);
  const [paymentStatus, setPaymentStatus] = useState<string>("PENDING");
  const [pollingActive, setPollingActive] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(300); // 5 minutes payment timeout

  // Auto redirect to home after success or inactivity
  const [autoRedirectTime, setAutoRedirectTime] = useState<number>(30);

  // Receipt email input
  const [emailInput, setEmailInput] = useState<string>("");
  const [emailSent, setEmailSent] = useState<boolean>(false);

  // Registration Form State
  const [regName, setRegName] = useState<string>("");
  const [regNik, setRegNik] = useState<string>("");
  const [regPhone, setRegPhone] = useState<string>("");
  const [regAddress, setRegAddress] = useState<string>("");
  const [regInsurance, setRegInsurance] = useState<string>("Pribadi (Bayar Mandiri)");

  // Patient Registration submit handler
  const handleRegisterPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regNik || !regInsurance) {
      setErrorMsg("Nama Lengkap, NIK, dan Jenis Penjamin wajib diisi.");
      return;
    }
    if (regNik.length !== 16 || !/^\d+$/.test(regNik)) {
      setErrorMsg("NIK harus berupa 16 digit angka.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/kiosk/register-patient", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName,
          nik: regNik,
          phone: regPhone,
          address: regAddress,
          insuranceType: regInsurance,
          hospitalId: activeHospital?.id,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Gagal melakukan pendaftaran. Silakan hubungi operator.");
        setLoading(false);
        return;
      }

      setPatient(data.patient);
      setActiveBills([]);
      setSelectedBill(null);
      setStep(16);
    } catch (err) {
      console.error(err);
      setErrorMsg("Terjadi kesalahan koneksi. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  // For Queue Registration flow
  const [queuePatient, setQueuePatient] = useState<any>(null);
  const [polis, setPolis] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [selectedPoliId, setSelectedPoliId] = useState<string>("");
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("");
  const [queueDate, setQueueDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [generatedQueue, setGeneratedQueue] = useState<any>(null);

  const handleSearchQueuePatient = async () => {
    if (!inputValue) {
      setErrorMsg(identType === "RM" ? "Masukkan Nomor RM Anda" : "Masukkan NIK Anda");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const rawValue = identType === "RM" ? inputValue.replace(/-/g, "") : inputValue;
      const res = await fetch(
        `/api/kiosk/find-patient?type=${identType}&value=${encodeURIComponent(rawValue)}&hospitalId=${activeHospital?.id || ""}`
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg("Pasien tidak ditemukan di Rumah Sakit ini. Silakan mendaftar sebagai Pasien Baru terlebih dahulu.");
        setLoading(false);
        return;
      }

      setQueuePatient(data.patient);
      
      // Fetch polis for step 21
      const resPolis = await fetch(`/api/admin/polis?hospitalId=${activeHospital?.id || ""}`);
      const dataPolis = await resPolis.json();
      if (resPolis.ok && dataPolis.success) {
        setPolis(dataPolis.polis || []);
      }
      
      // Fetch doctors for step 21
      const resDocs = await fetch(`/api/admin/doctors?hospitalId=${activeHospital?.id || ""}`);
      const dataDocs = await resDocs.json();
      if (resDocs.ok && dataDocs.success) {
        setDoctors(dataDocs.doctors || []);
      }

      setErrorMsg("");
      setInputValue(""); // Clear input value for subsequent screens
      setStep(21);
    } catch (err) {
      console.error(err);
      setErrorMsg("Terjadi kesalahan koneksi. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterQueue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPoliId) {
      setErrorMsg("Silakan pilih Poliklinik terlebih dahulu.");
      return;
    }
    if (!queueDate) {
      setErrorMsg("Silakan pilih Tanggal Kunjungan.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/admin/queues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName: queuePatient?.name,
          medicalRecordNumber: queuePatient?.medicalRecordNumber,
          poliId: selectedPoliId,
          doctorId: selectedDoctorId || null,
          queueDate: queueDate,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Gagal mendaftarkan antrian.");
        setLoading(false);
        return;
      }

      setGeneratedQueue(data.queue);
      setStep(22);
    } catch (err) {
      console.error(err);
      setErrorMsg("Terjadi kesalahan koneksi. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const getAvailableDates = () => {
    if (!selectedPoliId) return [];

    const poliDoctors = doctors.filter((d) => d.poliId === selectedPoliId);
    const availableDays = new Set();
    poliDoctors.forEach((doc) => {
      doc.schedules?.forEach((sched: any) => {
        if (sched.isActive) {
          availableDays.add(sched.day);
        }
      });
    });

    const dayNamesIndonesian = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const dates = [];
    const today = new Date();

    for (let i = 0; i < 14; i++) {
      const futureDate = new Date();
      futureDate.setDate(today.getDate() + i);
      const dayName = dayNamesIndonesian[futureDate.getDay()];
      
      if (availableDays.has(dayName)) {
        const yyyy = futureDate.getFullYear();
        const mm = String(futureDate.getMonth() + 1).padStart(2, "0");
        const dd = String(futureDate.getDate()).padStart(2, "0");
        dates.push({
          formatted: `${yyyy}-${mm}-${dd}`,
          display: `${dayName}, ${dd}/${mm}/${yyyy}`,
        });
      }
    }
    return dates;
  };

  // Virtual Keypad click handler
  const handleKeypadPress = (val: string) => {
    setErrorMsg("");
    if (val === "DELETE") {
      setInputValue((prev) => prev.slice(0, -1));
    } else if (val === "CLEAR") {
      setInputValue("");
    } else {
      // Max length check (RM format is usually XX-XX-XX or 6 digits, NIK is 16 digits)
      if (identType === "NIK" && inputValue.length >= 16) return;
      if (identType === "RM" && inputValue.replace(/-/g, "").length >= 6) return;

      if (identType === "RM") {
        // Automatically add dashes for Rekam Medis (XX-XX-XX)
        const raw = (inputValue + val).replace(/-/g, "");
        let formatted = "";
        if (raw.length <= 2) formatted = raw;
        else if (raw.length <= 4) formatted = `${raw.slice(0, 2)}-${raw.slice(2)}`;
        else formatted = `${raw.slice(0, 2)}-${raw.slice(2, 4)}-${raw.slice(4, 6)}`;
        setInputValue(formatted);
      } else {
        setInputValue((prev) => prev + val);
      }
    }
  };

  // Submit Patient Search
  const handleSearchPatient = async () => {
    if (!inputValue) {
      setErrorMsg(identType === "RM" ? "Masukkan Nomor RM Anda" : "Masukkan NIK Anda");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      // Strip dashes from RM so both "12-34-56" and "123456" match in DB
      const rawValue = identType === "RM" ? inputValue.replace(/-/g, "") : inputValue;

      const res = await fetch(
        `/api/kiosk/find-patient?type=${identType}&value=${encodeURIComponent(rawValue)}&hospitalId=${activeHospital?.id || ""}`
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Data pasien tidak ditemukan. Periksa kembali Nomor RM / NIK Anda.");
        setLoading(false);
        return;
      }

      setPatient(data.patient);
      setActiveBills(data.bills || []);

      if (data.bills && data.bills.length > 0) {
        // Select the first pending bill by default
        setSelectedBill(data.bills.find((b: any) => b.status === "PENDING") || data.bills[0]);
        setStep(2);
      } else {
        // Patient found but no bills — show patient info and inform
        setStep(2);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Terjadi kesalahan jaringan. Silakan hubungi operator.");
    } finally {
      setLoading(false);
    }
  };


  // Init Payment Request
  const handleSelectPaymentMethod = async (method: string) => {
    setPaymentMethod(method);
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/finpay/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          billId: selectedBill.id,
          paymentMethod: method,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Gagal memproses metode pembayaran. Coba lagi.");
        setLoading(false);
        return;
      }

      setPaymentDetails(data);
      setPaymentStatus("PENDING");
      setStep(4);
      setPollingActive(true);
      setCountdown(300); // 5 minutes timer
    } catch (err) {
      console.error(err);
      setErrorMsg("Koneksi gateway terganggu. Silakan pilih metode lain.");
    } finally {
      setLoading(false);
    }
  };

  // Polling Status Check
  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    if (pollingActive && paymentDetails?.paymentId) {
      intervalId = setInterval(async () => {
        try {
          const res = await fetch(`/api/finpay/status/${paymentDetails.paymentId}`);
          const data = await res.json();

          if (res.ok && data.success) {
            setPaymentStatus(data.status);
            if (data.status === "PAID") {
              setPollingActive(false);
              setStep(5);
            } else if (data.status === "FAILED" || data.status === "EXPIRED") {
              setPollingActive(false);
            }
          }
        } catch (err) {
          console.error("Polling error:", err);
        }
      }, 3000); // Poll every 3 seconds
    }

    return () => clearInterval(intervalId);
  }, [pollingActive, paymentDetails]);

  // Payment Countdown Timer
  useEffect(() => {
    let timerId: NodeJS.Timeout;
    if (pollingActive && countdown > 0) {
      timerId = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (countdown === 0 && pollingActive) {
      setPollingActive(false);
      setPaymentStatus("EXPIRED");
    }
    return () => clearInterval(timerId);
  }, [pollingActive, countdown]);

  // Auto redirect timer in Step 5 (Receipt Screen)
  useEffect(() => {
    let redirectId: NodeJS.Timeout;
    if (step === 5 && autoRedirectTime > 0) {
      redirectId = setInterval(() => {
        setAutoRedirectTime((prev) => prev - 1);
      }, 1000);
    } else if (autoRedirectTime === 0 && step === 5) {
      handleReset();
    }
    return () => clearInterval(redirectId);
  }, [step, autoRedirectTime]);

  // Trigger Mock Webhook manually for demonstration/simulating payment
  const simulatePaymentSuccess = async () => {
    if (!paymentDetails?.transactionId) return;

    try {
      const res = await fetch("/api/finpay/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionId: paymentDetails.transactionId,
          status: "PAID",
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPaymentStatus("PAID");
        setPollingActive(false);
        setStep(5);
      }
    } catch (err) {
      console.error("Simulation error:", err);
    }
  };

  const handleReset = () => {
    setStep(0);
    setInputValue("");
    setPatient(null);
    setSelectedBill(null);
    setPaymentMethod(null);
    setPaymentDetails(null);
    setPaymentStatus("PENDING");
    setPollingActive(false);
    setEmailSent(false);
    setEmailInput("");
    setAutoRedirectTime(30);
    setRegName("");
    setRegNik("");
    setRegPhone("");
    setRegAddress("");
    setRegInsurance("Pribadi (Bayar Mandiri)");
  };

  // Helper formatting rupiah
  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans relative overflow-hidden select-none">
      {/* Top Banner Hospital Theme */}
      <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-teal-400 via-emerald-400 to-blue-500" />
      
      {/* Background decorations */}
      <div className="absolute -top-[30%] -left-[20%] w-[60%] h-[60%] rounded-full bg-teal-500/5 blur-[150px] pointer-events-none" />
      <div className="absolute -bottom-[20%] -right-[20%] w-[60%] h-[60%] rounded-full bg-blue-500/5 blur-[150px] pointer-events-none" />

      {/* Header */}
      <header className="bg-slate-900/80 border-b border-slate-800/80 px-8 py-5 flex items-center justify-between z-10 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 flex items-center justify-center overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={activeHospital?.logo || "/logo smartq.png"} alt="Hospital Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="font-bold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-blue-700">
              Smart-Q Kiosk
            </h1>
            <p className="text-xs text-slate-400 tracking-wider font-medium">
              {activeHospital?.name || "RUMAH SAKIT HARAPAN SEHAT"}
            </p>
          </div>
        </div>
        {/* Step Indicator */}
        {step > 0 && (
          <div className="hidden lg:flex items-center gap-2 bg-slate-800/50 p-1.5 rounded-full border border-slate-700/50">
            {[
              { n: 1, label: "Identifikasi" },
              { n: 2, label: "Tagihan / Poli" },
              { n: 3, label: "Metode" },
              { n: 4, label: "Verifikasi" },
              { n: 5, label: "Selesai" }
            ].map((s) => (
              <div
                key={s.n}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 ${
                  step === s.n || 
                  (s.n === 1 && (step === 15 || step === 16 || step === 20)) ||
                  (s.n === 2 && step === 21) ||
                  (s.n === 5 && step === 22)
                    ? "bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-md shadow-teal-500/10"
                    : (step > s.n || (s.n === 1 && step > 20) || (s.n === 2 && step > 21))
                    ? "bg-teal-500/20 text-teal-400 font-extrabold border border-teal-500/30"
                    : "text-slate-500"
                }`}
              >
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] border ${
                  step === s.n ? "border-white bg-white/20" : "border-current"
                }`}>
                  {s.n}
                </span>
                {s.label}
              </div>
            ))}
          </div>
        )}

        {step > 0 && (
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700/60 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors duration-200"
          >
            <Home className="w-5 h-5" />
            <span className="font-semibold text-sm">Batal</span>
          </button>
        )}
      </header>

      {/* Main Kiosk Dashboard */}
      <main className="flex-grow flex items-center justify-center p-6 z-10">
        
        {/* Step 0: Welcome Screen */}
        {step === 0 && (
          <div className="w-full max-w-4xl bg-slate-900/40 border border-slate-800 rounded-[32px] p-10 backdrop-blur shadow-2xl flex flex-col gap-10 text-center items-center animate-fadeIn">
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-teal-400 to-blue-500 flex items-center justify-center shadow-lg shadow-teal-500/25 mb-6">
                <Heart className="w-12 h-12 text-white animate-pulse" />
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-100 mb-3 bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-blue-700">
                Selamat Datang di Smart-Q Kiosk
              </h2>
              <p className="text-slate-400 text-sm md:text-base max-w-xl">
                Silakan pilih salah satu layanan mandiri di bawah ini untuk memulai registrasi baru atau melakukan pembayaran tagihan secara cashless.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
              {/* Option 1: Patient Registration */}
              <button
                onClick={() => {
                  setErrorMsg("");
                  setStep(15);
                }}
                className="group p-8 rounded-3xl bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 hover:border-teal-500/40 transition-all duration-300 flex flex-col items-center gap-5 shadow-xl hover:-translate-y-1 active:scale-95 text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-teal-500/10 text-teal-400 flex items-center justify-center group-hover:bg-teal-500 group-hover:text-slate-950 transition-all duration-300 shadow-md">
                  <User className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-xl text-slate-100 group-hover:text-teal-600 transition-colors">
                    Pendaftaran Pasien Baru
                  </h3>
                  <p className="text-slate-500 text-xs mt-2.5 leading-relaxed max-w-[240px] mx-auto">
                    Daftar sebagai pasien baru untuk mendapatkan Nomor Rekam Medis (RM) baru secara otomatis.
                  </p>
                </div>
              </button>

              {/* Option 2: Queue Registration (Pasien Lama) */}
              <button
                onClick={() => {
                  setErrorMsg("");
                  setInputValue("");
                  setStep(20);
                }}
                className="group p-8 rounded-3xl bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 hover:border-teal-500/40 transition-all duration-300 flex flex-col items-center gap-5 shadow-xl hover:-translate-y-1 active:scale-95 text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-teal-500/10 text-teal-400 flex items-center justify-center group-hover:bg-teal-500 group-hover:text-slate-950 transition-all duration-300 shadow-md">
                  <Clock className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-xl text-slate-100 group-hover:text-teal-600 transition-colors">
                    Pendaftaran Antrian
                  </h3>
                  <p className="text-slate-500 text-xs mt-2.5 leading-relaxed max-w-[240px] mx-auto">
                    Ambil nomor antrian berobat untuk pasien yang sudah terdaftar menggunakan No. RM / NIK.
                  </p>
                </div>
              </button>

              {/* Option 3: Patient Payment */}
              <button
                onClick={() => {
                  setErrorMsg("");
                  setInputValue("");
                  setStep(1);
                }}
                className="group p-8 rounded-3xl bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 hover:border-blue-500/40 transition-all duration-300 flex flex-col items-center gap-5 shadow-xl hover:-translate-y-1 active:scale-95 text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-slate-950 transition-all duration-300 shadow-md">
                  <CreditCard className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-xl text-slate-100 group-hover:text-blue-600 transition-colors">
                    Pembayaran Pasien
                  </h3>
                  <p className="text-slate-500 text-xs mt-2.5 leading-relaxed max-w-[240px] mx-auto">
                    Cari data pasien menggunakan No. RM / NIK untuk melunasi tagihan pelayanan medis.
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Identification */}
        {step === 1 && (
          <div className="w-full max-w-4xl bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur shadow-2xl flex flex-col md:flex-row gap-8 items-stretch animate-fadeIn">
            {/* Input & Virtual Keypad */}
            <div className="flex-grow flex flex-col justify-between">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-100 mb-2">
                  Identifikasi Pasien
                </h2>
                <p className="text-slate-400 text-sm mb-6">
                  Silakan pilih jenis identitas dan masukkan nomor Rekam Medis (RM) atau NIK menggunakan tombol layar sentuh di bawah ini.
                </p>

                {/* Identity Toggle */}
                <div className="grid grid-cols-2 gap-3 mb-6 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                  <button
                    onClick={() => {
                      setIdentType("RM");
                      setInputValue("");
                    }}
                    className={`py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all ${
                      identType === "RM"
                        ? "bg-slate-800 text-teal-400 border border-teal-500/20 shadow-lg"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Nomor Rekam Medis (RM)
                  </button>
                  <button
                    onClick={() => {
                      setIdentType("NIK");
                      setInputValue("");
                    }}
                    className={`py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all ${
                      identType === "NIK"
                        ? "bg-slate-800 text-teal-400 border border-teal-500/20 shadow-lg"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Nomor NIK (KTP)
                  </button>
                </div>

                {/* Display Value */}
                <div className="relative mb-4">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    {identType === "RM" ? <User className="w-6 h-6 text-teal-400" /> : <CreditCard className="w-6 h-6 text-teal-400" />}
                  </div>
                  <div className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl pl-12 pr-4 py-5 text-2xl font-bold tracking-widest text-teal-300 min-h-[70px] flex items-center shadow-inner">
                    {inputValue || (
                      <span className="text-slate-600 text-lg tracking-normal font-medium">
                        {identType === "RM" ? "Contoh: 12-34-56" : "Masukkan 16 digit NIK"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Display Error Message */}
                {errorMsg && (
                  <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-sm font-semibold flex items-center gap-2 mb-4 animate-shake">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                onClick={handleSearchPatient}
                disabled={loading || !inputValue}
                className="w-full py-4.5 rounded-2xl bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 font-bold text-lg text-white shadow-xl shadow-teal-500/10 flex items-center justify-center gap-3 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none"
              >
                {loading ? (
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Search className="w-6 h-6" />
                    <span>Cari Data Pasien</span>
                  </>
                )}
              </button>

              <div className="mt-4 flex justify-center">
                <button
                  onClick={() => {
                    setErrorMsg("");
                    setStep(15);
                  }}
                  className="text-teal-400 hover:text-teal-300 text-sm font-bold flex items-center gap-1.5 transition-colors"
                >
                  Belum Terdaftar? Daftar Pasien Baru &rarr;
                </button>
              </div>
            </div>

            {/* Virtual Keypad View */}
            <div className="w-full md:w-[320px] flex-shrink-0 bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-3">
              <div className="grid grid-cols-3 gap-3">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleKeypadPress(num)}
                    className="h-16 rounded-xl bg-slate-800 hover:bg-slate-700/80 active:bg-teal-500 active:text-white text-slate-100 font-bold text-2xl transition-all border border-slate-700/30 flex items-center justify-center shadow-md active:scale-95"
                  >
                    {num}
                  </button>
                ))}
                
                {/* Backspace / Delete */}
                <button
                  onClick={() => handleKeypadPress("CLEAR")}
                  className="h-16 rounded-xl bg-slate-900 hover:bg-slate-850 active:bg-rose-500 text-rose-600 active:text-white font-bold text-sm transition-all border border-slate-800 flex items-center justify-center shadow-md"
                >
                  CLEAR
                </button>

                <button
                  onClick={() => handleKeypadPress("0")}
                  className="h-16 rounded-xl bg-slate-800 hover:bg-slate-700/80 active:bg-teal-500 active:text-white text-slate-100 font-bold text-2xl transition-all border border-slate-700/30 flex items-center justify-center shadow-md active:scale-95"
                >
                  0
                </button>

                <button
                  onClick={() => handleKeypadPress("DELETE")}
                  className="h-16 rounded-xl bg-slate-900 hover:bg-slate-850 active:bg-slate-700 text-slate-300 font-bold text-2xl transition-all border border-slate-800 flex items-center justify-center shadow-md"
                >
                  <Delete className="w-7 h-7" />
                </button>
              </div>

              {/* Fast Sample Data Helper for testing */}
              <div className="mt-4 pt-4 border-t border-slate-800/80 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block mb-2">Contoh Data Dummy</span>
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => { setIdentType("RM"); setInputValue("12-34-56"); }}
                    className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700/40 text-teal-400 font-medium"
                  >
                    RM: Jane Doe
                  </button>
                  <button
                    onClick={() => { setIdentType("RM"); setInputValue("78-90-12"); }}
                    className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700/40 text-teal-400 font-medium"
                  >
                    RM: John Smith
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 20: Queue Registration - Patient Identification */}
        {step === 20 && (
          <div className="w-full max-w-4xl bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur shadow-2xl flex flex-col md:flex-row gap-8 items-stretch animate-fadeIn">
            {/* Input & Virtual Keypad */}
            <div className="flex-grow flex flex-col justify-between">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-100 mb-2">
                  Pendaftaran Antrian (Pasien Lama)
                </h2>
                <p className="text-slate-400 text-sm mb-6">
                  Masukkan Nomor Rekam Medis (RM) atau NIK Anda menggunakan tombol layar sentuh di bawah ini untuk memverifikasi data dan mengambil nomor antrian.
                </p>

                {/* Identity Toggle */}
                <div className="grid grid-cols-2 gap-3 mb-6 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                  <button
                    onClick={() => {
                      setIdentType("RM");
                      setInputValue("");
                    }}
                    className={`py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all ${
                      identType === "RM"
                        ? "bg-slate-800 text-teal-400 border border-teal-500/20 shadow-lg"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Nomor Rekam Medis (RM)
                  </button>
                  <button
                    onClick={() => {
                      setIdentType("NIK");
                      setInputValue("");
                    }}
                    className={`py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all ${
                      identType === "NIK"
                        ? "bg-slate-800 text-teal-400 border border-teal-500/20 shadow-lg"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Nomor NIK (KTP)
                  </button>
                </div>

                {/* Display Value */}
                <div className="relative mb-4">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    {identType === "RM" ? <User className="w-6 h-6 text-teal-400" /> : <CreditCard className="w-6 h-6 text-teal-400" />}
                  </div>
                  <div className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl pl-12 pr-4 py-5 text-2xl font-bold tracking-widest text-teal-300 min-h-[70px] flex items-center shadow-inner">
                    {inputValue || (
                      <span className="text-slate-600 text-lg tracking-normal font-medium">
                        {identType === "RM" ? "Contoh: 12-34-56" : "Masukkan 16 NIK Anda"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Display Error Message */}
                {errorMsg && (
                  <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-sm font-semibold flex items-center gap-2 mb-4 animate-shake">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                onClick={handleSearchQueuePatient}
                disabled={loading || !inputValue}
                className="w-full py-4.5 rounded-2xl bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 font-bold text-lg text-white shadow-xl shadow-teal-500/10 flex items-center justify-center gap-3 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                {loading ? (
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Search className="w-6 h-6" />
                    <span>Lanjutkan &rarr;</span>
                  </>
                )}
              </button>

              <div className="mt-4 flex justify-between text-sm">
                <button
                  onClick={() => setStep(0)}
                  className="text-slate-400 hover:text-slate-200 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  &larr; Kembali ke Beranda
                </button>
                <button
                  onClick={() => {
                    setErrorMsg("");
                    setStep(15);
                  }}
                  className="text-teal-400 hover:text-teal-300 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  Daftar Pasien Baru &rarr;
                </button>
              </div>
            </div>

            {/* Virtual Keypad View */}
            <div className="w-full md:w-[320px] flex-shrink-0 bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-3">
              <div className="grid grid-cols-3 gap-3">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleKeypadPress(num)}
                    className="h-16 rounded-xl bg-slate-800 hover:bg-slate-700/80 active:bg-teal-500 active:text-white text-slate-100 font-bold text-2xl transition-all border border-slate-700/30 flex items-center justify-center shadow-md active:scale-95 cursor-pointer"
                  >
                    {num}
                  </button>
                ))}
                
                {/* Backspace / Delete */}
                <button
                  onClick={() => handleKeypadPress("CLEAR")}
                  className="h-16 rounded-xl bg-slate-900 hover:bg-slate-850 active:bg-rose-500 text-rose-600 active:text-white font-bold text-sm transition-all border border-slate-800 flex items-center justify-center shadow-md cursor-pointer"
                >
                  CLEAR
                </button>

                <button
                  onClick={() => handleKeypadPress("0")}
                  className="h-16 rounded-xl bg-slate-800 hover:bg-slate-700/80 active:bg-teal-500 active:text-white text-slate-100 font-bold text-2xl transition-all border border-slate-700/30 flex items-center justify-center shadow-md active:scale-95 cursor-pointer"
                >
                  0
                </button>

                <button
                  onClick={() => handleKeypadPress("DELETE")}
                  className="h-16 rounded-xl bg-slate-900 hover:bg-slate-850 active:bg-slate-700 text-slate-300 font-bold text-2xl transition-all border border-slate-800 flex items-center justify-center shadow-md cursor-pointer"
                >
                  <Delete className="w-7 h-7" />
                </button>
              </div>

              {/* Dummy Helper */}
              <div className="mt-4 pt-4 border-t border-slate-800/80 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block mb-2">Contoh Data Dummy</span>
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => { setIdentType("RM"); setInputValue("12-34-56"); }}
                    className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700/40 text-teal-400 font-medium cursor-pointer"
                  >
                    Jane Doe
                  </button>
                  <button
                    onClick={() => { setIdentType("RM"); setInputValue("78-90-12"); }}
                    className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700/40 text-teal-400 font-medium cursor-pointer"
                  >
                    John Smith
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 21: Select Poli, Doctor, & Date */}
        {step === 21 && queuePatient && (
          <div className="w-full max-w-2xl bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur shadow-2xl animate-fadeIn flex flex-col gap-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-100 mb-2">Formulir Antrian Berobat</h2>
              <p className="text-slate-400 text-sm">
                Halo, <span className="text-teal-400 font-bold">{queuePatient.name}</span> (No. RM: {queuePatient.medicalRecordNumber}). Silakan pilih Poliklinik, Dokter, dan Tanggal Kunjungan Anda.
              </p>
            </div>

            {errorMsg && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-sm font-semibold flex items-center gap-2 animate-shake">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleRegisterQueue} className="flex flex-col gap-5">
              {/* Polyclinic Selection */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Poliklinik Tujuan</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {polis.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedPoliId(p.id);
                        setSelectedDoctorId(""); // Reset doctor selection
                        setQueueDate(""); // Reset date selection
                      }}
                      className={`p-4 rounded-xl border text-left font-bold transition-all flex items-center gap-3 cursor-pointer ${
                        selectedPoliId === p.id
                          ? "bg-teal-500/10 border-teal-500 text-teal-400"
                          : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                        selectedPoliId === p.id ? "border-teal-400" : "border-slate-600"
                      }`}>
                        {selectedPoliId === p.id && <div className="w-1.5 h-1.5 rounded-full bg-teal-400" />}
                      </div>
                      <span>{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Doctor Selection */}
              {selectedPoliId && (
                <div className="flex flex-col gap-2 animate-fadeIn">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Pilih Dokter Spesialis</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {doctors.filter((d) => d.poliId === selectedPoliId).length === 0 ? (
                      <p className="text-slate-500 text-xs py-3 col-span-2">Tidak ada dokter praktek yang tersedia di Poli ini.</p>
                    ) : (
                      doctors
                        .filter((d) => d.poliId === selectedPoliId)
                        .map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => setSelectedDoctorId(d.id)}
                            className={`p-4 rounded-xl border text-left font-bold transition-all flex items-center gap-3 cursor-pointer ${
                              selectedDoctorId === d.id
                                ? "bg-teal-500/10 border-teal-500 text-teal-400"
                                : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700"
                            }`}
                          >
                            <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                              selectedDoctorId === d.id ? "border-teal-400" : "border-slate-600"
                            }`}>
                              {selectedDoctorId === d.id && <div className="w-1.5 h-1.5 rounded-full bg-teal-400" />}
                            </div>
                            <span>{d.name}</span>
                          </button>
                        ))
                    )}
                  </div>
                </div>
              )}

              {/* Date Selection */}
              {selectedPoliId && (
                <div className="flex flex-col gap-2 animate-fadeIn">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Tanggal Kunjungan</label>
                  {getAvailableDates().length === 0 ? (
                    <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs font-semibold">
                      Tidak ada jadwal dokter praktek yang tersedia dalam 14 hari ke depan untuk Poli ini.
                    </div>
                  ) : (
                    <select
                      value={queueDate}
                      onChange={(e) => setQueueDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:border-teal-500 text-slate-100 transition-colors shadow-inner"
                      required
                    >
                      <option value="">-- Pilih Tanggal Praktek --</option>
                      {getAvailableDates().map((d: any) => (
                        <option key={d.formatted} value={d.formatted}>
                          {d.display}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              {/* Submit Buttons */}
              <div className="flex gap-4 mt-4">
                <button
                  type="button"
                  onClick={() => setStep(20)}
                  className="flex-1 py-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 font-bold text-slate-300 transition-all cursor-pointer text-center"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  disabled={loading || !selectedPoliId}
                  className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 font-bold text-white shadow-xl shadow-teal-500/10 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                >
                  {loading ? (
                    <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Daftar Antrian"
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 22: Queue Number Issued Receipt / Ticket */}
        {step === 22 && generatedQueue && (
          <div className="w-full max-w-md bg-slate-900/60 border border-slate-800 rounded-[32px] p-8 backdrop-blur shadow-2xl flex flex-col gap-6 text-center items-center animate-fadeIn relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-teal-400 to-blue-500" />
            
            <div className="w-16 h-16 rounded-full bg-teal-500/10 text-teal-400 flex items-center justify-center mb-2">
              <CheckCircle className="w-10 h-10" />
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-slate-100">Antrian Berhasil Didaftarkan!</h2>
              <p className="text-slate-400 text-xs mt-1">Silakan simpan nomor antrian Anda di bawah ini</p>
            </div>            {/* Ticket Card */}
            <div 
              id="queue-ticket"
              style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
              className="w-full border border-slate-300 rounded-2xl p-6 flex flex-col gap-4 text-left shadow-md font-mono select-text"
            >
              <div className="text-center pb-4 border-b border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Nomor Antrian</span>
                <span className="text-5xl font-black text-teal-600 block mt-2 tracking-wide font-sans">{generatedQueue.number}</span>
              </div>

              <div className="flex flex-col gap-2.5 text-xs text-slate-700">
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-400 font-medium">Nama Pasien</span>
                  <span className="font-bold text-slate-100">{generatedQueue.patientName}</span>
                </div>
                {generatedQueue.medicalRecordNumber && (
                  <div className="flex justify-between border-b border-slate-100 pb-1.5">
                    <span className="text-slate-400 font-medium">No. Rekam Medis</span>
                    <span className="font-bold text-slate-100">{generatedQueue.medicalRecordNumber}</span>
                  </div>
                )}
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-400 font-medium">Poliklinik</span>
                  <span className="font-bold text-slate-100">{generatedQueue.poli?.name}</span>
                </div>
                {generatedQueue.doctor && (
                  <div className="flex justify-between border-b border-slate-100 pb-1.5">
                    <span className="text-slate-400 font-medium">Dokter</span>
                    <span className="font-bold text-slate-100">{generatedQueue.doctor.name}</span>
                  </div>
                )}
                <div className="flex justify-between pb-1">
                  <span className="text-slate-400 font-medium">Tanggal Rencana</span>
                  <span className="font-bold text-slate-100">{generatedQueue.queueDate || "-"}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-950/40 border border-slate-800 rounded-xl w-full text-xs text-slate-400 text-center leading-relaxed">
              * Harap konfirmasi kedatangan Anda ke petugas pendaftaran pada tanggal kunjungan untuk verifikasi antrian.
            </div>

            <div className="flex gap-3 w-full mt-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Tiket</span>
              </button>
              <button
                onClick={() => {
                  setErrorMsg("");
                  setInputValue("");
                  setQueuePatient(null);
                  setSelectedPoliId("");
                  setSelectedDoctorId("");
                  setGeneratedQueue(null);
                  setStep(0);
                }}
                className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 text-white font-bold text-sm cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        )}

        {/* Step 1.5 / 15: Patient Registration Form */}
        {step === 15 && (
          <div className="w-full max-w-2xl bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur shadow-2xl animate-fadeIn flex flex-col gap-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-100 mb-2">Pendaftaran Pasien Baru</h2>
              <p className="text-slate-400 text-sm">
                Layanan ini khusus pasien baru. Isi data diri Anda di bawah ini untuk mendapatkan Nomor Rekam Medis (RM) baru secara otomatis.
              </p>
            </div>

            {errorMsg && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-600 text-sm font-semibold flex items-center gap-2 animate-shake">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleRegisterPatient} className="flex flex-col gap-4 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama Lengkap Pasien *</label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Contoh: Jane Doe"
                    className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-slate-100 focus:outline-none focus:border-teal-500 text-sm"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Jenis Penjamin / Asuransi *</label>
                  <select
                    value={regInsurance}
                    onChange={(e) => setRegInsurance(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-slate-100 focus:outline-none focus:border-teal-500 text-sm"
                  >
                    <option value="Pribadi (Bayar Mandiri)">Pribadi (Bayar Mandiri)</option>
                    <option value="BPJS Kesehatan">BPJS Kesehatan</option>
                    <option value="Non BPJS Kesehatan">Non BPJS Kesehatan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Nomor NIK (KTP - 16 Digit) *</label>
                  <input
                    type="text"
                    maxLength={16}
                    value={regNik}
                    onChange={(e) => setRegNik(e.target.value.replace(/\D/g, ""))}
                    placeholder="Contoh: 3171012345670001"
                    className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-slate-100 focus:outline-none focus:border-teal-500 text-sm font-mono tracking-widest"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">No. Handphone / WhatsApp</label>
                  <input
                    type="text"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="Contoh: 081234567890"
                    className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-slate-100 focus:outline-none focus:border-teal-500 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Alamat Lengkap Tempat Tinggal</label>
                <textarea
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  placeholder="Contoh: Jl. Sudirman No. 123, Jakarta Selatan"
                  rows={2}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-teal-500 text-sm"
                />
              </div>

              <p className="text-[10px] text-slate-500 mt-1">
                * Menandakan kolom wajib diisi. Pendaftaran ini secara otomatis akan menerbitkan tagihan pendaftaran baru dan konsultasi dokter umum senilai <b>Rp 150.000</b>.
              </p>

              {/* Form Actions */}
              <div className="grid grid-cols-2 gap-4 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    setStep(0);
                  }}
                  className="py-3.5 rounded-xl border border-slate-700/80 hover:bg-slate-800 text-slate-300 font-bold tracking-wide transition-colors"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="py-3.5 rounded-xl bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 text-slate-950 font-bold tracking-wide shadow-lg shadow-teal-500/10 flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Daftar & Proses Pembayaran"
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 16: Patient Registration Success Screen */}
        {step === 16 && patient && (
          <div className="w-full max-w-2xl bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur shadow-2xl animate-fadeIn flex flex-col gap-6 text-center items-center">
            <div className="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-2 animate-bounce">
              <CheckCircle className="w-12 h-12" />
            </div>

            <div>
              <h2 className="text-3xl font-extrabold text-slate-100 mb-2">Pendaftaran Berhasil!</h2>
              <p className="text-slate-400 text-sm max-w-md mx-auto">
                Data Anda telah terdaftar di sistem rumah sakit. Berikut adalah Nomor Rekam Medis (RM) Anda:
              </p>
            </div>

            {/* No RM Display */}
            <div className="bg-slate-950 border border-slate-800 px-8 py-6 rounded-2xl w-full max-w-sm shadow-inner">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Nomor Rekam Medis (No. RM)</span>
              <span className="text-4xl font-black text-teal-600 tracking-widest font-mono select-all">
                {patient.medicalRecordNumber}
              </span>
              <span className="text-xs text-slate-400 block mt-2 font-bold">{patient.name}</span>
            </div>

            <div className="p-5 bg-slate-950/40 border border-slate-800/80 rounded-2xl text-left text-xs leading-relaxed text-slate-350 max-w-lg">
              <p className="font-bold text-slate-100 mb-1.5">Langkah Selanjutnya:</p>
              <ul className="list-disc pl-5 space-y-1 text-slate-400">
                <li>Silakan menuju <b>Loket Pendaftaran</b> atau hubungi <b>Staf Medis / Perawat</b> untuk mendapatkan antrean pemeriksaan.</li>
                <li>Setelah Anda menyelesaikan pemeriksaan medis atau tindakan, staf rumah sakit akan merilis tagihan Anda ke sistem.</li>
                <li>Anda dapat kembali ke Kiosk ini kapan saja untuk melakukan pembayaran cashless menggunakan <b>Nomor RM</b> di atas.</li>
              </ul>
            </div>

            {/* Actions */}
            <button
              onClick={handleReset}
              className="w-full max-w-xs py-4 rounded-xl bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 text-slate-950 font-bold text-sm tracking-wide shadow-lg shadow-teal-500/10 flex items-center justify-center gap-2 mt-2 transition-all hover:scale-[1.01] active:scale-[0.99]"
            >
              <Home className="w-5 h-5" />
              <span>Selesai & Kembali ke Awal</span>
            </button>
          </div>
        )}

        {/* Step 2: Billing Inquiry */}
        {step === 2 && patient && !selectedBill && (
          /* Patient found but NO bills */
          <div className="w-full max-w-2xl bg-slate-900/50 border border-slate-800 rounded-3xl p-10 backdrop-blur shadow-2xl animate-fadeIn flex flex-col items-center gap-6 text-center">
            <div className="w-20 h-20 rounded-3xl bg-amber-500/10 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-amber-400" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-100 mb-2">Pasien Ditemukan</h2>
              <p className="text-slate-400 text-sm">Data pasien berhasil diidentifikasi.</p>
            </div>
            <div className="w-full bg-slate-950/60 border border-slate-800 rounded-2xl p-5 text-left">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Nama Pasien</span>
                  <span className="font-bold text-slate-100">{patient.name}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">No. Rekam Medis</span>
                  <span className="font-mono font-bold text-teal-400">{patient.medicalRecordNumber}</span>
                </div>
              </div>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 w-full">
              <p className="text-amber-300 font-semibold text-sm">
                ℹ️ Tidak ada tagihan aktif / tertunggak untuk pasien ini saat ini.
              </p>
              <p className="text-slate-400 text-xs mt-1">
                Silakan hubungi kasir atau loket rumah sakit untuk informasi lebih lanjut.
              </p>
            </div>
            <button
              onClick={handleReset}
              className="w-full py-4 rounded-xl border border-slate-700/80 hover:bg-slate-800 text-slate-300 font-bold tracking-wide transition-colors"
            >
              Kembali ke Beranda
            </button>
          </div>
        )}

        {step === 2 && patient && selectedBill && (
          <div className="w-full max-w-4xl bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur shadow-2xl animate-fadeIn flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-5 gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-100">Detail Tagihan Pasien</h2>
                <p className="text-slate-400 text-sm">Harap periksa rincian pasien dan biaya pelayanan rumah sakit.</p>
              </div>
              <div className="px-4 py-2 rounded-xl bg-teal-500/10 text-teal-700 font-bold border border-teal-500/20">
                {patient.insuranceType}
              </div>
            </div>

            {/* Patient Header Block */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-950/50 border border-slate-800/60 p-5 rounded-2xl">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Nama Pasien</span>
                <span className="font-bold text-slate-100 text-lg">{patient.name}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">No Rekam Medis</span>
                <span className="font-mono font-bold text-teal-700 text-lg">{patient.medicalRecordNumber}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">NIK Pasien</span>
                <span className="font-mono font-semibold text-slate-350">{patient.nik}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Nomor Invoice</span>
                <span className="font-mono font-bold text-slate-100 text-lg">{selectedBill.invoiceNumber}</span>
              </div>
            </div>

            <div className="flex-grow">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Itemized Billing</h3>
              <div className="max-h-[220px] overflow-y-auto border border-slate-800 rounded-2xl bg-slate-950/20 divide-y divide-slate-800/40">
                {selectedBill.items?.map((item: any, index: number) => (
                  <div key={item.id || index} className="flex justify-between items-center px-5 py-4">
                    <div>
                      <span className="font-semibold text-slate-100 block text-sm">{item.serviceName}</span>
                      <span className="text-xs text-slate-500">
                        {formatRupiah(item.price)} x {item.qty}
                      </span>
                    </div>
                    <span className="font-bold text-slate-200 text-sm">{formatRupiah(item.subtotal)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Price Footer Summary */}
            <div className="flex justify-between items-center bg-slate-950 p-6 rounded-2xl border border-slate-800">
              <div>
                <span className="text-slate-400 text-sm block">Total yang Harus Dibayar</span>
                <span className="text-xs text-slate-500 block">(Cashless, Termasuk PPN & Biaya Layanan)</span>
              </div>
              <span className="text-3xl font-black text-teal-400 tracking-tight">
                {formatRupiah(selectedBill.remainingAmount)}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={handleReset}
                className="py-4 rounded-xl border border-slate-700/80 hover:bg-slate-800 text-slate-300 font-bold tracking-wide transition-colors"
              >
                Kembali
              </button>
              <button
                onClick={() => setStep(3)}
                className="py-4 rounded-xl bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 text-white font-bold tracking-wide shadow-lg shadow-teal-500/10 flex items-center justify-center gap-2 transition-transform hover:scale-[1.01] active:scale-[0.99]"
              >
                <span>Pilih Metode Pembayaran</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}



        {/* Step 3: Payment Method Selection */}
        {step === 3 && selectedBill && (
          <div className="w-full max-w-4xl bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur shadow-2xl animate-fadeIn flex flex-col gap-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-100 mb-1">Pilih Metode Pembayaran</h2>
              <p className="text-slate-400 text-sm">Semua pembayaran diproses secara aman melalui Finpay Payment Gateway.</p>
            </div>

            {/* Methods Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
              {/* QRIS */}
              <button
                onClick={() => handleSelectPaymentMethod("QRIS")}
                className="group p-5 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-teal-400/50 text-left flex items-center justify-between transition-all duration-300 hover:shadow-lg hover:shadow-teal-500/5 cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <QrCode className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-base">QRIS (OVO, GoPay, ShopeePay, dll)</h3>
                    <p className="text-xs text-slate-500">Scan QR Code instan langsung bayar</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-teal-500 transition-colors" />
              </button>

              {/* Virtual Account */}
              <button
                onClick={() => handleSelectPaymentMethod("VA")}
                className="group p-5 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-blue-400/50 text-left flex items-center justify-between transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/5 cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <CreditCard className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-base">Virtual Account (Transfer Bank)</h3>
                    <p className="text-xs text-slate-500">BNI, Mandiri, BRI, BCA, dll</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-blue-500 transition-colors" />
              </button>

              {/* Debit/Credit Card */}
              <button
                onClick={() => handleSelectPaymentMethod("CARD")}
                className="group p-5 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-indigo-400/50 text-left flex items-center justify-between transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/5 cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <CreditCard className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-base">Debit / Credit Card</h3>
                    <p className="text-xs text-slate-500">Kartu GPN, Visa, MasterCard, JCB</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
              </button>

              {/* E-Wallet */}
              <button
                onClick={() => handleSelectPaymentMethod("EWALLET")}
                className="group p-5 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-emerald-400/50 text-left flex items-center justify-between transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/5 cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <DollarSign className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-base">Finpay Pay / E-Wallet</h3>
                    <p className="text-xs text-slate-500">OVO, LinkAja, DANA Push Notifikasi</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-emerald-500 transition-colors" />
              </button>
            </div>

            {/* Back Button */}
            <button
              onClick={() => setStep(2)}
              className="w-full py-4 rounded-xl border border-slate-700/80 hover:bg-slate-800 text-slate-300 font-bold tracking-wide transition-colors"
            >
              Kembali ke Rincian Tagihan
            </button>
          </div>
        )}

        {/* Step 4: Payment Processing (Verify/QR Display) */}
        {step === 4 && selectedBill && paymentDetails && (
          <div className="w-full max-w-4xl bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur shadow-2xl animate-fadeIn flex flex-col md:flex-row gap-8 items-center">
            
            {/* Payment Display (Left) */}
            <div className="flex-grow w-full text-center md:text-left flex flex-col justify-between self-stretch">
              <div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20 mb-3 inline-block">
                  Menunggu Pembayaran
                </span>
                <h2 className="text-3xl font-extrabold text-slate-100 mb-2">Scan & Bayar</h2>
                <p className="text-slate-400 text-sm mb-6">
                  Silakan lakukan transaksi menggunakan kode di samping. Halaman ini akan mendeteksi status pembayaran secara otomatis.
                </p>

                {/* Amount Box */}
                <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl mb-6">
                  <span className="text-xs text-slate-500 uppercase block font-bold tracking-wider">Total Tagihan</span>
                  <span className="text-3xl font-black text-teal-400 block mt-1">
                    {formatRupiah(paymentDetails.amount)}
                  </span>
                  <div className="mt-3 flex justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-3">
                    <span>Invoice: {selectedBill.invoiceNumber}</span>
                    <span>Ref: {paymentDetails.finpayReference}</span>
                  </div>
                </div>

                {/* Timeout Indicator */}
                <div className="flex items-center justify-center md:justify-start gap-2 text-slate-400 mb-6 bg-slate-800/40 py-2 px-4 rounded-xl border border-slate-700/50 w-max mx-auto md:mx-0">
                  <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span className="text-xs font-semibold">
                    Kedaluwarsa dalam: {Math.floor(countdown / 60)}m {countdown % 60}s
                  </span>
                </div>
              </div>

              {/* Mock Callback Simulator Triggers */}
              <div className="bg-slate-950/80 border border-teal-500/10 p-5 rounded-2xl">
                <span className="text-[10px] text-teal-300 font-bold uppercase tracking-wider block mb-2 text-center md:text-left">
                  🛠️ Simulator Callback Gateway Finpay
                </span>
                <p className="text-slate-400 text-[11px] mb-3 text-center md:text-left">
                  Kiosk ini mendeteksi pembayaran melalui webhook. Klik tombol simulator di bawah untuk memicu callback FINPAY PAID secara instan.
                </p>
                <button
                  onClick={simulatePaymentSuccess}
                  className="w-full py-2.5 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/40 font-bold text-xs tracking-wider transition-colors shadow-md hover:scale-[1.01] active:scale-[0.99]"
                >
                  SIMULASIKAN PEMBAYARAN DI EMAIL/HP (BAYAR SUKSES)
                </button>
              </div>
            </div>

            {/* Payment Code / QRIS Container (Right) */}
            <div className="w-full md:w-[320px] bg-slate-950 border border-slate-800/80 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
              {paymentMethod === "QRIS" && paymentDetails.qrCodeUrl ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="bg-white p-3 rounded-2xl shadow-lg shadow-teal-500/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={paymentDetails.qrCodeUrl}
                      alt="QRIS Code"
                      width={230}
                      height={230}
                      className="rounded-lg"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-sm">QRIS Smart-Q</h3>
                    <p className="text-xs text-slate-500 mt-1">Scan QR di atas menggunakan dompet digital pilihan Anda</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 w-full">
                  <div className="w-16 h-16 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center mb-6">
                    <CreditCard className="w-9 h-9" />
                  </div>
                  <h3 className="font-extrabold text-slate-100 text-base mb-1">
                    {paymentMethod === "VA" ? "Kode Virtual Account BNI" : "Nomor Tagihan"}
                  </h3>
                  <div className="bg-slate-900 border border-slate-800 py-4 px-6 rounded-xl font-mono text-xl font-bold tracking-widest text-teal-300 w-full mb-4 select-text">
                    {paymentDetails.virtualAccountNumber}
                  </div>
                  <p className="text-xs text-slate-500 px-4 leading-relaxed">
                    Transfer jumlah tagihan tepat sesuai nominal ke rekening VA di atas. Status terupdate instan.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 5: Receipt Print (Success) */}
        {step === 5 && selectedBill && paymentDetails && patient && (
          <div className="w-full max-w-4xl bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur shadow-2xl animate-fadeIn flex flex-col md:flex-row gap-8 items-start">
            
            {/* Actions & Auto Redirect */}
            <div className="flex-grow w-full flex flex-col justify-between self-stretch">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-teal-500/10 text-teal-400 flex items-center justify-center flex-shrink-0 animate-bounce">
                    <CheckCircle className="w-7 h-7" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-extrabold text-slate-100">Pembayaran Sukses</h2>
                    <p className="text-teal-600 text-sm font-semibold">Transaksi Anda berhasil dikonfirmasi!</p>
                  </div>
                </div>

                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                  Tagihan rumah sakit Anda telah lunas. Smart-Q Kiosk telah mengirim status lunas ke Sistem HIS / EMR Rumah Sakit secara otomatis. Silakan cetak struk pembayaran di samping atau download versi digital.
                </p>

                {/* Email receipt form */}
                <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl mb-6">
                  <span className="text-xs text-slate-500 uppercase block font-bold tracking-wider mb-2">Kirim Struk Digital ke Email</span>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="Masukkan alamat email Anda"
                      className="flex-grow bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-500 text-slate-100 placeholder-slate-450"
                    />
                    <button
                      onClick={() => {
                        if (emailInput) setEmailSent(true);
                      }}
                      className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-5 rounded-xl text-sm transition-colors flex items-center gap-1.5"
                    >
                      <Mail className="w-4 h-4" />
                      Kirim
                    </button>
                  </div>
                  {emailSent && (
                    <span className="text-xs text-teal-400 font-semibold block mt-2 animate-fadeIn">
                      ✓ Struk PDF digital berhasil dikirim ke {emailInput}!
                    </span>
                  )}
                </div>

                {/* Print/Download triggers */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <button
                    onClick={() => {
                      window.print();
                    }}
                    className="py-3 px-4 rounded-xl bg-slate-850 hover:bg-slate-800 border border-slate-700 font-semibold text-sm text-slate-100 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-teal-600" />
                    Cetak Struk Thermal
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        const html2canvas = (await import("html2canvas")).default;
                        const { jsPDF } = await import("jspdf");
                        const receiptElement = document.getElementById("thermal-receipt");
                        if (!receiptElement) {
                          alert("Receipt element not found!");
                          return;
                        }
                        
                        // Capture the receipt element
                        const canvas = await html2canvas(receiptElement, {
                          scale: 3, // higher scale for crisp high-resolution PDF
                          backgroundColor: "#ffffff",
                          useCORS: true,
                          logging: false,
                          windowWidth: receiptElement.scrollWidth,
                          windowHeight: receiptElement.scrollHeight
                        });
                        
                        const imgData = canvas.toDataURL("image/png");
                        
                        // Calculate PDF dimensions to match the aspect ratio of the captured canvas
                        const pdfWidth = 80; // Standard receipt width in mm
                        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
                        
                        const pdf = new jsPDF({
                          orientation: "portrait",
                          unit: "mm",
                          format: [pdfWidth, pdfHeight]
                        });
                        
                        // Add image starting at (0, 0) with exact canvas dimensions
                        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
                        pdf.save(`struk-pembayaran-${selectedBill.invoiceNumber.replace(/\//g, "-") || "invoice"}.pdf`);
                      } catch (err) {
                        console.error("Error generating PDF:", err);
                        alert("Gagal mengunduh PDF. Silakan coba cetak struk thermal.");
                      }
                    }}
                    className="py-3 px-4 rounded-xl bg-slate-850 hover:bg-slate-800 border border-slate-700 font-semibold text-sm text-slate-100 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-teal-650" />
                    Unduh Struk PDF
                  </button>
                </div>
              </div>

              {/* Redirect banner */}
              <div className="flex items-center gap-2 text-slate-500 text-xs justify-center md:justify-start bg-slate-950 py-3 px-4 rounded-xl border border-slate-850">
                <Clock className="w-4 h-4 text-slate-600" />
                <span>
                  Kiosk akan kembali ke halaman utama secara otomatis dalam: <b className="text-teal-400 font-bold">{autoRedirectTime}</b> detik.
                </span>
              </div>
            </div>

            {/* Simulated Thermal Receipt Card (Right) */}
            <div id="thermal-receipt" style={{ backgroundColor: '#ffffff', color: '#1e293b' }} className="w-full md:w-[320px] flex-shrink-0 rounded-2xl p-6 shadow-2xl relative border-t-8 border-teal-500 overflow-hidden font-mono text-[11px] leading-tight select-text">
              {/* Receipt cut styling top */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-teal-500 opacity-20" />
              
              <div style={{ borderColor: '#64748b' }} className="text-center pb-4 border-b border-dashed">
                <Heart className="w-8 h-8 text-teal-600 mx-auto mb-1 animate-pulse" />
                <h3 style={{ color: '#0f172a' }} className="font-extrabold text-xs uppercase tracking-wider">{activeHospital?.name || "SMART-Q MEDICAL RS"}</h3>
                <p style={{ color: '#334155' }} className="text-[9px] font-bold">{activeHospital?.address || "Jl. Bukit Dago No. 10, Bandung"}</p>
                <p style={{ color: '#334155' }} className="text-[9px] font-bold">Telp: {activeHospital?.phone || "022-2034446"}</p>
              </div>

              <div style={{ borderColor: '#64748b', color: '#1e293b' }} className="py-3 border-b border-dashed flex flex-col gap-1.5 font-bold">
                <div className="flex justify-between">
                  <span>INVOICE:</span>
                  <span style={{ color: '#0f172a' }}>{selectedBill.invoiceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>TANGGAL:</span>
                  <span style={{ color: '#0f172a' }}>{new Date().toLocaleDateString("id-ID")}</span>
                </div>
                <div className="flex justify-between">
                  <span>METODE:</span>
                  <span style={{ color: '#0f172a' }}>{paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span>REF NO:</span>
                  <span style={{ color: '#0f172a' }} className="text-[9px] font-mono">{paymentDetails.finpayReference}</span>
                </div>
                <div className="flex justify-between">
                  <span>NAMA PASIEN:</span>
                  <span style={{ color: '#0f172a' }}>{patient.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>NO RM:</span>
                  <span style={{ color: '#0f172a' }} className="font-mono">{patient.medicalRecordNumber}</span>
                </div>
              </div>

              {/* Items in receipt */}
              <div style={{ borderColor: '#64748b' }} className="py-3 border-b border-dashed flex flex-col gap-2">
                <span style={{ color: '#334155' }} className="font-bold text-[9px] uppercase tracking-wider">RINCIAN TINDAKAN</span>
                {selectedBill.items?.map((item: any, index: number) => (
                  <div key={item.id || index}>
                    <div style={{ color: '#0f172a' }} className="flex justify-between font-bold">
                      <span>{item.serviceName.slice(0, 24)}...</span>
                      <span>{formatRupiah(item.subtotal)}</span>
                    </div>
                    <div style={{ color: '#475569' }} className="font-semibold text-[9px]">
                      {formatRupiah(item.price)} x {item.qty}
                    </div>
                  </div>
                ))}
              </div>

              {/* Prices summary in receipt */}
              <div style={{ color: '#0f172a' }} className="py-3 flex flex-col gap-1.5 font-bold text-right">
                <div className="flex justify-between">
                  <span>SUBTOTAL:</span>
                  <span>{formatRupiah(selectedBill.totalAmount)}</span>
                </div>
                <div style={{ borderColor: '#64748b', color: '#0f766e' }} className="flex justify-between text-[12px] font-black pt-1.5 border-t border-dashed">
                  <span>TOTAL LUNAS:</span>
                  <span>{formatRupiah(paymentDetails.amount)}</span>
                </div>
              </div>

              {/* Footer barcode print */}
              <div style={{ borderColor: '#cbd5e1' }} className="text-center pt-4 border-t flex flex-col items-center justify-center">
                <div className="bg-slate-300 p-1.5 rounded-lg mb-2">
                  {/* Styled simulated barcode or barcode string */}
                  <div className="h-6 w-32 bg-[repeating-linear-gradient(90deg,_#000,_#000_2px,_#fff_2px,_#fff_4px)]" />
                </div>
                <span style={{ color: '#475569' }} className="text-[8px] font-bold block tracking-widest">{paymentDetails.transactionId}</span>
                <span style={{ color: '#0f172a' }} className="text-[9px] font-bold uppercase tracking-wider mt-2 block">Terima Kasih Atas Pembayaran Anda</span>
                <span style={{ color: '#475569' }} className="text-[8px] font-semibold block mt-1">Struk ini sah dikeluarkan secara sistem & didukung Finpay</span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer message / online indicators */}
      <footer className="bg-slate-900 border-t border-slate-800/80 px-8 py-4 flex items-center justify-between text-xs text-slate-400 z-10">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Kiosk ID: <b>K-LOBBY-01</b></span>
          <span className="text-slate-600">|</span>
          <span>Printer: <b className="text-emerald-400">ONLINE (Kertas Penuh)</b></span>
        </div>
        <div className="flex items-center gap-1.5">
          <span>Koneksi HIS:</span>
          <span className="text-emerald-400 font-bold">TERHUBUNG (HIS V2.5)</span>
        </div>
      </footer>
    </div>
  );
}
