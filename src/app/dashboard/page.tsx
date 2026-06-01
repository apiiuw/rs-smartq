"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Heart,
  LayoutDashboard,
  Monitor,
  Users,
  TrendingUp,

  LogOut,
  CheckCircle,
  Clock,
  AlertTriangle,
  Search,
  Plus,
  Printer,
  X,
  CreditCard,
  Shield,
  Settings,
  Server,
  FileText,
  Landmark,
  Trash2,
  Edit2,
  Check,
  Play,
  UserCheck,
  Key,
  FolderOpen,
  Building2,
  Cpu,
  RefreshCw
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Navigation active tab
  const [activeTab, setActiveTab] = useState<string>("staff_dashboard");

  // Core Data States
  const [stats, setStats] = useState<any>({
    totalRevenue: 0,
    totalTransactions: 0,
    pendingPaymentsCount: 0,
    failedPaymentsCount: 0,
    activeKiosksCount: 0,
  });
  const [chartData, setChartData] = useState<any[]>([]);

  const [kiosks, setKiosks] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [polis, setPolis] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [queues, setQueues] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [roomClasses, setRoomClasses] = useState<any[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Submenu toggle for master data & keuangan in sidebar
  const [masterOpen, setMasterOpen] = useState<boolean>(true);
  const [financeOpen, setFinanceOpen] = useState<boolean>(true);

  // Modal toggles & states
  const [showAddPatientModal, setShowAddPatientModal] = useState<boolean>(false);
  const [newPatient, setNewPatient] = useState({
    name: "",
    medicalRecordNumber: "",
    nik: "",
    phone: "",
    address: "",
    insuranceType: "Pribadi (Bayar Mandiri)",
  });

  const [showAddBillModal, setShowAddBillModal] = useState<boolean>(false);
  const [selectedPatientForBill, setSelectedPatientForBill] = useState<any>(null);
  const [newBill, setNewBill] = useState<{ serviceIds: string[] }>({
    serviceIds: [],
  });

  // Detail Modal States
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [selectedPatientForDetail, setSelectedPatientForDetail] = useState<any>(null);

  // Reprints
  const [reprintPayment, setReprintPayment] = useState<any>(null);

  // CRUD Forms States
  const [editingItem, setEditingItem] = useState<any>(null);
  const [modalType, setModalType] = useState<"category" | "service" | "poli" | "doctor" | "schedule" | "room" | "roomClass" | "user" | "hospital" | null>(null);

  // Custom Form Fields
  const [formCategory, setFormCategory] = useState({ name: "", poliId: "" });
  const [formService, setFormService] = useState({ name: "", price: "", categoryId: "" });
  const [formPoli, setFormPoli] = useState({ name: "" });
  const [formDoctor, setFormDoctor] = useState({ name: "", poliId: "" });
  const [formSchedule, setFormSchedule] = useState({ doctorId: "", day: "Senin", timeRange: "08:00 - 12:00" });
  const [formRoomClass, setFormRoomClass] = useState({ name: "" });
  const [formRoom, setFormRoom] = useState({ name: "", classId: "", price: "" });
  const [formUser, setFormUser] = useState({ name: "", email: "", password: "", role: "STAFF", hospitalId: "" });
  const [formHospital, setFormHospital] = useState({ name: "", address: "", phone: "", email: "", logo: "", isActive: true });
  const [hospitals, setHospitals] = useState<any[]>([]);

  // System Settings mock
  const [hospitalProfile, setHospitalProfile] = useState({
    name: "Rumah Sakit Harapan Sehat",
    address: "Jl. Sudirman No. 123, Jakarta Selatan",
    phone: "021-5551234",
    email: "info@harapansehat.co.id"
  });

  const [paymentConfig, setPaymentConfig] = useState({
    merchantId: "MP-FINPAY-998877",
    apiKey: "SK_LIVE_FinpaySecret99X",
    environment: "Sandbox"
  });

  const [systemConfig, setSystemConfig] = useState({
    maintenanceMode: false,
    language: "Indonesia",
    theme: "Dark Mode"
  });

  // Audit Logs mock
  const [auditLogs, setAuditLogs] = useState<any[]>([
    { id: 1, user: "admin@hospital.com", action: "UPDATE_SERVICE_PRICE", details: "Ubah tarif Konsultasi Dokter Umum ke Rp 100,000", time: new Date(Date.now() - 3600000).toLocaleString() },
    { id: 2, user: "staff@hospital.com", action: "CREATE_PATIENT", details: "Daftarkan pasien baru: John Doe", time: new Date(Date.now() - 7200000).toLocaleString() },
    { id: 3, user: "system", action: "FINPAY_CALLBACK", details: "Callback sukses untuk invoice INV/2026/003", time: new Date(Date.now() - 10800000).toLocaleString() }
  ]);

  // Backups mock
  const [backups, setBackups] = useState<any[]>([
    { id: 1, filename: "hs_backup_20260526.sql", size: "1.4 MB", date: "26 May 2026, 23:00" },
    { id: 2, filename: "hs_backup_20260525.sql", size: "1.3 MB", date: "25 May 2026, 23:00" }
  ]);

  // Fetch all dashboard data
  const fetchDashboardData = async (userObj?: any) => {
    setLoading(true);
    try {
      const activeUser = userObj || currentUser || (typeof window !== "undefined" ? JSON.parse(localStorage.getItem("user") || "null") : null);
      const hospitalId = activeUser && activeUser.role !== "SUPER_ADMIN" ? (activeUser.hospitalId || activeUser.hospital?.id || "") : "";
      const queryParam = hospitalId ? `?hospitalId=${hospitalId}` : "";

      const res = await fetch(`/api/admin/dashboard-stats${queryParam}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setStats(data.stats);
        setKiosks(data.kiosks || []);
        setPayments(data.payments || []);
        setPatients(data.patients || []);
        setChartData(data.chartData || []);
      }

      const resServices = await fetch(`/api/admin/services${queryParam}`);
      const dataServices = await resServices.json();
      if (resServices.ok && dataServices.success) {
        setServices(dataServices.services || []);
        setCategories(dataServices.categories || []);
      }

      const resPolis = await fetch(`/api/admin/polis${queryParam}`);
      const dataPolis = await resPolis.json();
      if (resPolis.ok && dataPolis.success) {
        setPolis(dataPolis.polis || []);
      }

      const resDoctors = await fetch(`/api/admin/doctors${queryParam}`);
      const dataDoctors = await resDoctors.json();
      if (resDoctors.ok && dataDoctors.success) {
        setDoctors(dataDoctors.doctors || []);
      }

      const resSchedules = await fetch(`/api/admin/schedules${queryParam}`);
      const dataSchedules = await resSchedules.json();
      if (resSchedules.ok && dataSchedules.success) {
        setSchedules(dataSchedules.schedules || []);
      }

      const resRooms = await fetch(`/api/admin/rooms${queryParam}`);
      const dataRooms = await resRooms.json();
      if (resRooms.ok && dataRooms.success) {
        setRooms(dataRooms.rooms || []);
      }

      const resRoomClasses = await fetch(`/api/admin/room-classes${queryParam}`);
      const dataRoomClasses = await resRoomClasses.json();
      if (resRoomClasses.ok && dataRoomClasses.success) {
        setRoomClasses(dataRoomClasses.classes || []);
      }

      const resQueues = await fetch(`/api/admin/queues${queryParam}`);
      const dataQueues = await resQueues.json();
      if (resQueues.ok && dataQueues.success) {
        setQueues(dataQueues.queues || []);
      }

      const resHospitals = await fetch("/api/admin/hospitals");
      const dataHospitals = await resHospitals.json();
      if (resHospitals.ok && dataHospitals.success) {
        setHospitals(dataHospitals.hospitals || []);
      }

      const userStr = localStorage.getItem("user");
      if (userStr) {
        const u = JSON.parse(userStr);
        if (u.role === "SUPER_ADMIN") {
          const resUsers = await fetch("/api/admin/users");
          const dataUsers = await resUsers.json();
          if (resUsers.ok && dataUsers.success) {
            setUsers(dataUsers.users || []);
          }
        }
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "Dashboard | Smart-Q";
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      router.push("/login");
    } else {
      const user = JSON.parse(userStr);

      // Guard: non-SUPER_ADMIN users must have a hospitalId (stale session fix)
      if (user.role !== "SUPER_ADMIN") {
        const hId = user.hospitalId || user.hospital?.id;
        if (!hId) {
          localStorage.removeItem("user");
          alert("Sesi login kadaluarsa. Silakan login ulang.");
          router.push("/login");
          return;
        }
        // Normalize: always set hospitalId at top level
        user.hospitalId = hId;
        localStorage.setItem("user", JSON.stringify(user));
      }

      setCurrentUser(user);

      if (user.hospital) {
        setHospitalProfile({
          name: user.hospital.name,
          address: user.hospital.address || "",
          phone: user.hospital.phone || "",
          email: user.hospital.email || "",
        });
      }

      // Auto set activeTab based on role
      if (user.role === "SUPER_ADMIN") {
        setActiveTab("super_dashboard");
      } else if (user.role === "ADMIN") {
        setActiveTab("admin_dashboard");
      } else {
        setActiveTab("staff_dashboard");
      }
      fetchDashboardData(user);
    }
  }, [router]);


  useEffect(() => {
    if (currentUser) {
      const currentLogo = currentUser.role === "SUPER_ADMIN"
        ? "/logo smartq.png"
        : (currentUser.hospital?.logo || "/logo smartq.png");

      const link = document.querySelector("link[rel*='icon']") as HTMLLinkElement || document.createElement('link');
      link.type = 'image/png';
      link.rel = 'shortcut icon';
      link.href = currentLogo;
      document.getElementsByTagName('head')[0].appendChild(link);
    }
  }, [currentUser]);

  // Logouts
  const handleLogout = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  // Format currency helper
  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  // Add Patient & Bill
  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/create-patient-bill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newPatient, serviceId: "", hospitalId: currentUser?.hospitalId || currentUser?.hospital?.id || "" }), // No immediate bill item assigned
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert("Pasien baru berhasil didaftarkan di sistem!");
        setShowAddPatientModal(false);
        setNewPatient({
          name: "",
          medicalRecordNumber: "",
          nik: "",
          phone: "",
          address: "",
          insuranceType: "Pribadi (Bayar Mandiri)",
        });
        fetchDashboardData();
      } else {
        alert(data.error || "Gagal menyimpan data.");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan jaringan.");
    }
  };

  // Add Bill to Patient
  const handleAddBillToPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientForBill || !newBill.serviceIds || newBill.serviceIds.length === 0) {
      alert("Pilih minimal satu layanan tindakan/obat.");
      return;
    }

    try {
      const res = await fetch("/api/admin/create-bill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: selectedPatientForBill.id,
          serviceIds: newBill.serviceIds,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert("Tagihan pelayanan medis berhasil ditambahkan!");
        setShowAddBillModal(false);
        setNewBill({ serviceIds: [] });
        setSelectedPatientForBill(null);
        fetchDashboardData();
      } else {
        alert(data.error || "Gagal menyimpan tagihan.");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan jaringan.");
    }
  };

  // Queue Status Action
  const handleUpdateQueueStatus = async (id: string, nextStatus: string) => {
    try {
      const res = await fetch(`/api/admin/queues/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // CRUD Handler generic
  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    let url = "";
    let method = "POST";
    let bodyData: any = {};

    switch (modalType) {
      case "category":
        url = "/api/admin/categories";
        bodyData = formCategory;
        if (editingItem) {
          url += `/${editingItem.id}`;
          method = "PUT";
        }
        break;
      case "service":
        url = "/api/admin/services";
        bodyData = formService;
        if (editingItem) {
          url += `/${editingItem.id}`;
          method = "PUT";
        }
        break;
      case "poli":
        url = "/api/admin/polis";
        bodyData = formPoli;
        if (editingItem) {
          url += `/${editingItem.id}`;
          method = "PUT";
        }
        break;
      case "doctor":
        url = "/api/admin/doctors";
        bodyData = formDoctor;
        if (editingItem) {
          url += `/${editingItem.id}`;
          method = "PUT";
        }
        break;
      case "schedule":
        url = "/api/admin/schedules";
        bodyData = formSchedule;
        if (editingItem) {
          url += `/${editingItem.id}`;
          method = "PUT";
        }
        break;
      case "roomClass":
        url = "/api/admin/room-classes";
        bodyData = formRoomClass;
        if (editingItem) {
          url += `/${editingItem.id}`;
          method = "PUT";
        }
        break;
      case "room":
        url = "/api/admin/rooms";
        bodyData = formRoom;
        if (editingItem) {
          url += `/${editingItem.id}`;
          method = "PUT";
        }
        break;
      case "user":
        url = "/api/admin/users";
        bodyData = formUser;
        if (editingItem) {
          url += `/${editingItem.id}`;
          method = "PUT";
        }
        break;
      case "hospital":
        url = "/api/admin/hospitals";
        bodyData = formHospital;
        if (editingItem) {
          url += `/${editingItem.id}`;
          method = "PUT";
        }
        break;
    }

    try {
      // Inject hospitalId if not SUPER_ADMIN
      const payload = { ...bodyData };
      if (currentUser && currentUser.role !== "SUPER_ADMIN") {
        const hId = currentUser.hospitalId || currentUser.hospital?.id || "";
        if (!hId) {
          alert("Sesi login tidak valid. Silakan logout dan login ulang.");
          return;
        }
        payload.hospitalId = hId;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert(editingItem ? "Data berhasil diperbarui!" : "Data berhasil ditambahkan!");
        setModalType(null);
        setEditingItem(null);
        fetchDashboardData();
      } else {
        alert(data.error || "Gagal menyimpan data.");
      }
    } catch (err) {
      console.error(err);
      alert("Koneksi server gagal.");
    }
  };

  // Delete generic
  const handleDeleteItem = async (type: string, id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus data ini?")) return;
    try {
      const res = await fetch(`/api/admin/${type}/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        alert("Data berhasil dihapus.");
        fetchDashboardData();
      } else {
        alert(data.error || "Gagal menghapus data.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleHospitalStatus = async (hospital: any) => {
    try {
      const res = await fetch(`/api/admin/hospitals/${hospital.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !hospital.isActive })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchDashboardData();
      } else {
        alert(data.error || "Gagal mengubah status rumah sakit.");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan jaringan.");
    }
  };

  // Simulated actions for back office
  const triggerRestartKiosk = async (id: string) => {
    try {
      const res = await fetch("/api/admin/restart-kiosk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kioskId: id }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert("Sinyal restart berhasil dikirim!");
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBackupDb = () => {
    const filename = `hs_backup_${new Date().toISOString().slice(0, 10).replace(/-/g, "")}_manual.sql`;
    const newB = { id: Date.now(), filename, size: "1.4 MB", date: new Date().toLocaleString() };
    setBackups([newB, ...backups]);
    alert("Proses Backup Database SQLite selesai! File disimpan ke direktori backup.");
  };

  // Search filter
  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.medicalRecordNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.nik.includes(searchQuery)
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans select-none relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-teal-500/5 blur-[120px] pointer-events-none" />

      {/* SIDEBAR NAVIGATION */}
      <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col justify-between z-10 shrink-0">
        <div className="overflow-y-auto flex-grow">
          {/* Brand header */}
          <div className="p-6 border-b border-slate-800/80 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-950 flex items-center justify-center shadow-md overflow-hidden relative border border-slate-850">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentUser?.role === "SUPER_ADMIN" ? "/logo smartq.png" : (currentUser?.hospital?.logo || "/logo smartq.png")}
                alt="Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-white tracking-tight">Smart-Q Backoffice</h2>
              <span className="text-[9px] font-bold text-teal-400 tracking-wider block uppercase">
                {currentUser?.role === "SUPER_ADMIN"
                  ? "Super Admin"
                  : currentUser?.role === "ADMIN"
                    ? "Administrasi RS"
                    : "Staf Staff RS"}
              </span>
              <span className="text-[10px] font-medium text-slate-400 block mt-0.5">
                {currentUser?.role === "SUPER_ADMIN"
                  ? "Semua Rumah Sakit"
                  : currentUser?.hospital?.name || "-"}
              </span>
            </div>
          </div>

          <nav className="p-4 flex flex-col gap-1 text-xs">
            {/* 1. STAFF SIDEBAR */}
            {currentUser?.role === "STAFF" && (
              <>
                <button
                  onClick={() => setActiveTab("staff_dashboard")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "staff_dashboard"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard Overview</span>
                </button>

                <button
                  onClick={() => setActiveTab("staff_register")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "staff_register"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Pendaftaran Pasien</span>
                </button>

                <button
                  onClick={() => setActiveTab("staff_patients")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "staff_patients"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <Users className="w-4 h-4" />
                  <span>Data Pasien</span>
                </button>

                <button
                  onClick={() => setActiveTab("staff_queue")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "staff_queue"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>Antrian Pasien</span>
                </button>

                <button
                  onClick={() => setActiveTab("staff_schedules")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "staff_schedules"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>Jadwal Dokter</span>
                </button>

                <button
                  onClick={() => setActiveTab("staff_polis")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "staff_polis"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>Poli Klinik</span>
                </button>

                <button
                  onClick={() => setActiveTab("staff_services")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "staff_services"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <Heart className="w-4 h-4" />
                  <span>Layanan Rumah Sakit</span>
                </button>

                <button
                  onClick={() => setActiveTab("staff_billing")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "staff_billing"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Tagihan Pasien</span>
                </button>

                <button
                  onClick={() => setActiveTab("staff_print")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "staff_print"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Invoice / Kwitansi</span>
                </button>
              </>
            )}

            {/* 2. ADMINISTRASI RS SIDEBAR */}
            {currentUser?.role === "ADMIN" && (
              <>
                <button
                  onClick={() => setActiveTab("admin_dashboard")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "admin_dashboard"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard Administrasi</span>
                </button>

                {/* Submenu Master Data */}
                <div className="mt-2 flex flex-col">
                  <button
                    onClick={() => setMasterOpen(!masterOpen)}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-slate-500 font-extrabold tracking-wider uppercase text-[10px]"
                  >
                    <span>Master Data</span>
                    <span>{masterOpen ? "▼" : "▶"}</span>
                  </button>
                  {masterOpen && (
                    <div className="pl-3 border-l border-slate-800 ml-4 flex flex-col gap-1 mt-1">
                      <button
                        onClick={() => setActiveTab("admin_polis")}
                        className={`w-full text-left px-3 py-2 rounded-lg font-bold transition-all ${activeTab === "admin_polis" ? "text-teal-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
                          }`}
                      >
                        Poli Klinik
                      </button>
                      <button
                        onClick={() => setActiveTab("admin_categories")}
                        className={`w-full text-left px-3 py-2 rounded-lg font-bold transition-all ${activeTab === "admin_categories" ? "text-teal-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
                          }`}
                      >
                        Kategori Layanan
                      </button>
                      <button
                        onClick={() => setActiveTab("admin_services")}
                        className={`w-full text-left px-3 py-2 rounded-lg font-bold transition-all ${activeTab === "admin_services" ? "text-teal-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
                          }`}
                      >
                        Layanan
                      </button>
                      <button
                        onClick={() => setActiveTab("admin_doctors")}
                        className={`w-full text-left px-3 py-2 rounded-lg font-bold transition-all ${activeTab === "admin_doctors" ? "text-teal-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
                          }`}
                      >
                        Dokter
                      </button>
                      <button
                        onClick={() => setActiveTab("admin_schedules")}
                        className={`w-full text-left px-3 py-2 rounded-lg font-bold transition-all ${activeTab === "admin_schedules" ? "text-teal-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
                          }`}
                      >
                        Jadwal Dokter
                      </button>
                      <button
                        onClick={() => setActiveTab("admin_room_classes")}
                        className={`w-full text-left px-3 py-2 rounded-lg font-bold transition-all ${activeTab === "admin_room_classes" ? "text-teal-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
                          }`}
                      >
                        Kelas Ruangan
                      </button>
                      <button
                        onClick={() => setActiveTab("admin_rooms")}
                        className={`w-full text-left px-3 py-2 rounded-lg font-bold transition-all ${activeTab === "admin_rooms" ? "text-teal-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
                          }`}
                      >
                        Ruangan / Kamar
                      </button>
                      <button
                        onClick={() => setActiveTab("admin_rates")}
                        className={`w-full text-left px-3 py-2 rounded-lg font-bold transition-all ${activeTab === "admin_rates" ? "text-teal-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
                          }`}
                      >
                        Tarif Layanan
                      </button>
                    </div>
                  )}
                </div>

                {/* Submenu Keuangan */}
                <div className="mt-2 flex flex-col">
                  <button
                    onClick={() => setFinanceOpen(!financeOpen)}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-slate-500 font-extrabold tracking-wider uppercase text-[10px]"
                  >
                    <span>Keuangan</span>
                    <span>{financeOpen ? "▼" : "▶"}</span>
                  </button>
                  {financeOpen && (
                    <div className="pl-3 border-l border-slate-800 ml-4 flex flex-col gap-1 mt-1">
                      <button
                        onClick={() => setActiveTab("admin_finance_recap")}
                        className={`w-full text-left px-3 py-2 rounded-lg font-bold transition-all ${activeTab === "admin_finance_recap" ? "text-teal-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
                          }`}
                      >
                        Rekap Pembayaran
                      </button>
                      <button
                        onClick={() => setActiveTab("admin_finance_settlement")}
                        className={`w-full text-left px-3 py-2 rounded-lg font-bold transition-all ${activeTab === "admin_finance_settlement" ? "text-teal-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
                          }`}
                      >
                        Settlement Finpay
                      </button>
                      <button
                        onClick={() => setActiveTab("admin_finance_refund")}
                        className={`w-full text-left px-3 py-2 rounded-lg font-bold transition-all ${activeTab === "admin_finance_refund" ? "text-teal-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
                          }`}
                      >
                        Refund Transaksi
                      </button>
                      <button
                        onClick={() => setActiveTab("admin_finance_history")}
                        className={`w-full text-left px-3 py-2 rounded-lg font-bold transition-all ${activeTab === "admin_finance_history" ? "text-teal-400 bg-slate-800/50" : "text-slate-400 hover:text-slate-200"
                          }`}
                      >
                        Riwayat Pembayaran
                      </button>
                    </div>
                  )}
                </div>

                {/* Laporan */}
                <button
                  onClick={() => setActiveTab("admin_reports")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold mt-2 transition-all ${activeTab === "admin_reports"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>Laporan & Export</span>
                </button>
              </>
            )}

            {/* 3. SUPERADMIN SIDEBAR */}
            {currentUser?.role === "SUPER_ADMIN" && (
              <>
                <button
                  onClick={() => setActiveTab("super_dashboard")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "super_dashboard"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <Server className="w-4 h-4" />
                  <span>Dashboard Sistem</span>
                </button>

                <button
                  onClick={() => setActiveTab("super_hospital")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "super_hospital"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <Landmark className="w-4 h-4" />
                  <span>Rumah Sakit Profile</span>
                </button>

                <button
                  onClick={() => setActiveTab("super_users")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "super_users"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <Users className="w-4 h-4" />
                  <span>Manajemen User & Role</span>
                </button>

                <button
                  onClick={() => setActiveTab("super_payment")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "super_payment"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Payment Gateway</span>
                </button>

                <button
                  onClick={() => setActiveTab("super_kiosks")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "super_kiosks"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <Monitor className="w-4 h-4" />
                  <span>Konfigurasi Kiosk</span>
                </button>

                <button
                  onClick={() => setActiveTab("super_audit")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "super_audit"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <Shield className="w-4 h-4" />
                  <span>Audit Log</span>
                </button>

                <button
                  onClick={() => setActiveTab("super_backup")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "super_backup"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <Server className="w-4 h-4" />
                  <span>Backup Database</span>
                </button>

                <button
                  onClick={() => setActiveTab("super_settings")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === "super_settings"
                      ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/45"
                    }`}
                >
                  <Settings className="w-4 h-4" />
                  <span>Pengaturan Sistem</span>
                </button>
              </>
            )}
          </nav>
        </div>

        {/* User Logged In Profile Card / Logout */}
        <div className="p-4 border-t border-slate-800/80">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 border border-slate-800 hover:border-rose-500/30 hover:bg-rose-500/5 text-slate-400 hover:text-rose-400 rounded-xl font-semibold transition-colors duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Sistem</span>
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE CONTENT */}
      <main className="flex-grow flex flex-col overflow-y-auto max-h-screen z-10">
        {/* Top Workspace Header */}
        <header className="bg-slate-900/60 border-b border-slate-900 py-5 px-8 flex items-center justify-between backdrop-blur">
          <h1 className="font-extrabold text-2xl text-white tracking-tight">
            {activeTab.replace(/_/g, " ").toUpperCase()}
          </h1>

          <div className="flex gap-3">

            {/* Sub-menu Add Trigger Buttons */}
            {activeTab === "staff_register" && (
              <button
                onClick={() => setShowAddPatientModal(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 text-slate-950 px-5 py-3 rounded-xl font-bold shadow-lg shadow-teal-500/10 transition-transform active:scale-95 text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Daftarkan Pasien Baru</span>
              </button>
            )}

            {activeTab === "admin_categories" && (
              <button
                onClick={() => {
                  setEditingItem(null);
                  setFormCategory({ name: "", poliId: polis[0]?.id || "" });
                  setModalType("category");
                }}
                className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-slate-950 px-4 py-2.5 rounded-xl font-bold shadow-md text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Kategori</span>
              </button>
            )}

            {activeTab === "admin_services" && (
              <button
                onClick={() => {
                  setEditingItem(null);
                  setFormService({ name: "", price: "", categoryId: categories[0]?.id || "" });
                  setModalType("service");
                }}
                className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-slate-950 px-4 py-2.5 rounded-xl font-bold shadow-md text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Layanan</span>
              </button>
            )}

            {activeTab === "admin_polis" && (
              <button
                onClick={() => {
                  setEditingItem(null);
                  setFormPoli({ name: "" });
                  setModalType("poli");
                }}
                className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-slate-950 px-4 py-2.5 rounded-xl font-bold shadow-md text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Poli</span>
              </button>
            )}

            {activeTab === "admin_doctors" && (
              <button
                onClick={() => {
                  setEditingItem(null);
                  setFormDoctor({ name: "", poliId: polis[0]?.id || "" });
                  setModalType("doctor");
                }}
                className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-slate-950 px-4 py-2.5 rounded-xl font-bold shadow-md text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Dokter</span>
              </button>
            )}

            {activeTab === "admin_schedules" && (
              <button
                onClick={() => {
                  setEditingItem(null);
                  setFormSchedule({ doctorId: doctors[0]?.id || "", day: "Senin", timeRange: "08:00 - 12:00" });
                  setModalType("schedule");
                }}
                className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-slate-950 px-4 py-2.5 rounded-xl font-bold shadow-md text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Jadwal</span>
              </button>
            )}

            {activeTab === "admin_room_classes" && (
              <button
                onClick={() => {
                  setEditingItem(null);
                  setFormRoomClass({ name: "" });
                  setModalType("roomClass");
                }}
                className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-slate-950 px-4 py-2.5 rounded-xl font-bold shadow-md text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Kelas</span>
              </button>
            )}

            {activeTab === "admin_rooms" && (
              <button
                onClick={() => {
                  setEditingItem(null);
                  setFormRoom({ name: "", classId: roomClasses[0]?.id || "", price: "" });
                  setModalType("room");
                }}
                className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-slate-950 px-4 py-2.5 rounded-xl font-bold shadow-md text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Ruangan</span>
              </button>
            )}

            {activeTab === "super_users" && (
              <button
                onClick={() => {
                  setEditingItem(null);
                  setFormUser({ name: "", email: "", password: "", role: "STAFF", hospitalId: "" });
                  setModalType("user");
                }}
                className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-slate-950 px-4 py-2.5 rounded-xl font-bold shadow-md text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah User</span>
              </button>
            )}

            {activeTab === "super_hospital" && (
              <button
                onClick={() => {
                  setEditingItem(null);
                  setFormHospital({ name: "", address: "", phone: "", email: "", logo: "", isActive: true });
                  setModalType("hospital");
                }}
                className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-slate-950 px-4 py-2.5 rounded-xl font-bold shadow-md text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Rumah Sakit</span>
              </button>
            )}
          </div>
        </header>

        {/* WORKSPACE BODY SECTION */}
        <div className="p-8 flex flex-col gap-8 flex-grow">
          {loading ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              Memuat workspace panel data...
            </div>
          ) : (
            <>
              {activeTab === "staff_dashboard" && (
                <div className="flex flex-col gap-6 animate-fadeIn">
                  {/* Hospital branding header banner */}
                  <div className="p-5 bg-gradient-to-r from-teal-500/10 via-blue-500/5 to-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between shadow-lg">
                    <div>
                      <h2 className="text-lg font-black text-white">{currentUser?.hospital?.name || hospitalProfile.name}</h2>
                      <p className="text-slate-400 text-xs mt-0.5">Sistem Monitoring Pembayaran & Antrian Pelayanan Mandiri (Kiosk)</p>
                    </div>
                    <span className="text-[10px] bg-teal-500/15 border border-teal-500/30 text-teal-400 font-extrabold px-3 py-1 rounded-lg uppercase tracking-wider">
                      Staf Medis / Loket
                    </span>
                  </div>
                  {/* Stats Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-between shadow-lg backdrop-blur-md hover:border-teal-500/40 hover:shadow-[0_0_25px_rgba(20,184,166,0.15)] transition-all duration-300 group cursor-pointer hover:-translate-y-1">
                      <div>
                        <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Registrasi Hari Ini</span>
                        <span className="text-3xl font-extrabold bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent mt-1.5 block group-hover:scale-105 transition-transform origin-left">{patients.length}</span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center group-hover:bg-teal-500 group-hover:text-slate-950 group-hover:rotate-12 transition-all duration-300 shadow-[inset_0_0_10px_rgba(20,184,166,0.1)]">
                        <Users className="w-6 h-6" />
                      </div>
                    </div>

                    <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-between shadow-lg backdrop-blur-md hover:border-blue-500/40 hover:shadow-[0_0_25px_rgba(59,130,246,0.15)] transition-all duration-300 group cursor-pointer hover:-translate-y-1">
                      <div>
                        <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Antrian Aktif</span>
                        <span className="text-3xl font-extrabold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent mt-1.5 block group-hover:scale-105 transition-transform origin-left">
                          {queues.filter(q => q.status === "CALLING" || q.status === "PENDING").length}
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-slate-950 group-hover:rotate-12 transition-all duration-300 shadow-[inset_0_0_10px_rgba(59,130,246,0.1)]">
                        <Clock className="w-6 h-6" />
                      </div>
                    </div>

                    <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-between shadow-lg backdrop-blur-md hover:border-emerald-500/40 hover:shadow-[0_0_25px_rgba(16,185,129,0.15)] transition-all duration-300 group cursor-pointer hover:-translate-y-1">
                      <div>
                        <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Kiosk Online</span>
                        <span className="text-3xl font-extrabold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent mt-1.5 block group-hover:scale-105 transition-transform origin-left">
                          {kiosks.filter(k => k.status === "ONLINE").length}
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-slate-950 group-hover:rotate-12 transition-all duration-300 shadow-[inset_0_0_10px_rgba(16,185,129,0.1)]">
                        <Monitor className="w-6 h-6" />
                      </div>
                    </div>

                    <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-between shadow-lg backdrop-blur-md hover:border-purple-500/40 hover:shadow-[0_0_25px_rgba(168,85,247,0.15)] transition-all duration-300 group cursor-pointer hover:-translate-y-1">
                      <div>
                        <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Total Layanan</span>
                        <span className="text-3xl font-extrabold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mt-1.5 block group-hover:scale-105 transition-transform origin-left">{services.length}</span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:bg-purple-500 group-hover:text-slate-950 group-hover:rotate-12 transition-all duration-300 shadow-[inset_0_0_10px_rgba(168,85,247,0.1)]">
                        <Heart className="w-6 h-6" />
                      </div>
                    </div>
                  </div>

                  {/* Main Work Area Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Visual Queue Monitor & Flow */}
                    <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800/80 p-6 rounded-2xl flex flex-col gap-5 shadow-lg backdrop-blur">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-bold text-white text-base">Alur Real-time Antrian Poli</h3>
                          <p className="text-slate-400 text-xs mt-0.5">Monitoring pemanggilan pasien di poliklinik aktif.</p>
                        </div>
                        <span className="text-[10px] bg-teal-500/15 border border-teal-500/30 text-teal-400 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider animate-pulse">
                          Live Monitor
                        </span>
                      </div>

                      {/* CSS queue loading tracking */}
                      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400 font-bold">Rasio Antrian Selesai</span>
                          <span className="text-teal-400 font-black">
                            {queues.length > 0
                              ? `${Math.round((queues.filter(q => q.status === "COMPLETED").length / queues.length) * 100)}%`
                              : "0%"}
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-visible border border-slate-800/60 relative group cursor-pointer">
                          {/* Tooltip */}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 border border-slate-800 text-[9px] text-teal-400 font-bold py-1 px-2 rounded-lg whitespace-nowrap pointer-events-none z-30 shadow-lg">
                            {queues.filter(q => q.status === "COMPLETED").length} dari {queues.length} Antrian Selesai
                          </div>
                          <div
                            className="h-full bg-gradient-to-r from-teal-500 via-teal-400 to-blue-500 transition-all duration-1000 rounded-full"
                            style={{
                              width: queues.length > 0
                                ? `${Math.round((queues.filter(q => q.status === "COMPLETED").length / queues.length) * 100)}%`
                                : "0%"
                            }}
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-center mt-1">
                          <div className="p-2.5 bg-slate-900/40 rounded-xl border border-slate-850">
                            <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">Menunggu</span>
                            <span className="text-base font-black text-amber-400 block mt-0.5">{queues.filter(q => q.status === "PENDING").length}</span>
                          </div>
                          <div className="p-2.5 bg-slate-900/40 rounded-xl border border-slate-850">
                            <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">Dipanggil</span>
                            <span className="text-base font-black text-blue-400 block mt-0.5">{queues.filter(q => q.status === "CALLING").length}</span>
                          </div>
                          <div className="p-2.5 bg-slate-900/40 rounded-xl border border-slate-850">
                            <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">Selesai</span>
                            <span className="text-base font-black text-teal-400 block mt-0.5">{queues.filter(q => q.status === "COMPLETED").length}</span>
                          </div>
                        </div>
                      </div>

                      {/* Live Queue Feeds */}
                      <div className="flex flex-col gap-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Antrian Terkini</span>
                        {queues.length === 0 ? (
                          <div className="text-center py-6 text-slate-500 text-xs italic bg-slate-950/40 border border-slate-850 rounded-xl">
                            Belum ada antrian pasien saat ini.
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2 max-h-[170px] overflow-y-auto pr-1">
                            {queues.slice(0, 4).map((q) => (
                              <div key={q.id} className="p-3 bg-slate-950/70 border border-slate-850/80 rounded-xl flex items-center justify-between hover:bg-slate-900 transition-colors">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-400 font-mono font-black text-xs flex items-center justify-center">
                                    {q.number}
                                  </div>
                                  <div>
                                    <span className="font-bold text-white text-xs block">{q.patientName}</span>
                                    <span className="text-[10px] text-slate-500 block">{q.poli?.name || "Poliklinik"}</span>
                                  </div>
                                </div>
                                <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase ${q.status === "COMPLETED"
                                    ? "bg-emerald-500/10 text-emerald-400"
                                    : q.status === "CALLING"
                                      ? "bg-blue-500/15 text-blue-400 animate-pulse"
                                      : "bg-slate-850 text-slate-400"
                                  }`}>
                                  {q.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Operational Actions & PG stats */}
                    <div className="flex flex-col gap-6">
                      <div className="bg-slate-900/60 border border-slate-800/80 p-6 rounded-2xl flex flex-col gap-4 shadow-lg backdrop-blur">
                        <h4 className="font-bold text-white text-base">Akses Cepat Staff</h4>
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => setActiveTab("staff_register")}
                            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-teal-500/10 to-teal-500/5 hover:from-teal-500/20 hover:to-teal-500/10 border border-teal-500/20 text-teal-400 font-bold text-xs flex items-center justify-between group transition-all"
                          >
                            <span>Daftarkan Pasien Baru</span>
                            <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
                          </button>
                          <button
                            onClick={() => setActiveTab("staff_queue")}
                            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-blue-500/5 hover:from-blue-500/20 hover:to-blue-500/10 border border-blue-500/20 text-blue-400 font-bold text-xs flex items-center justify-between group transition-all"
                          >
                            <span>Panggil Antrian Pasien</span>
                            <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
                          </button>
                          <button
                            onClick={() => setActiveTab("staff_billing")}
                            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-purple-500/5 hover:from-purple-500/20 hover:to-purple-500/10 border border-purple-500/20 text-purple-400 font-bold text-xs flex items-center justify-between group transition-all"
                          >
                            <span>Terbitkan Tagihan Medis</span>
                            <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
                          </button>
                        </div>
                      </div>

                      <div className="bg-slate-900/60 border border-slate-800/80 p-6 rounded-2xl flex flex-col gap-4 shadow-lg backdrop-blur">
                        <h4 className="font-bold text-white text-base">Finpay Live Analytics</h4>
                        <div className="flex flex-col gap-3 text-xs">
                          <div className="flex justify-between py-2 border-b border-slate-850">
                            <span className="text-slate-400">Total Transaksi Hari Ini</span>
                            <span className="text-white font-black">{payments.length} kali</span>
                          </div>
                          <div className="flex justify-between py-2 border-b border-slate-850">
                            <span className="text-slate-400">Rasio Sukses Cashless</span>
                            <span className="text-emerald-400 font-black">
                              {payments.length > 0
                                ? `${Math.round((payments.filter(p => p.status === "PAID").length / payments.length) * 100)}%`
                                : "100%"}
                            </span>
                          </div>
                          <div className="flex justify-between pt-1">
                            <span className="text-slate-400">Akumulasi Pendapatan</span>
                            <span className="text-teal-400 font-black">{formatRupiah(stats.totalRevenue)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "staff_register" && (
                <div className="bg-slate-900 border border-slate-850 p-8 rounded-3xl max-w-xl mx-auto w-full shadow-lg">
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-white">Form Registrasi Pasien Baru</h3>
                    <p className="text-slate-400 text-xs mt-1">Masukkan data lengkap untuk menyimpan pasien baru ke database.</p>
                  </div>
                  <form onSubmit={handleAddPatient} className="flex flex-col gap-4 text-xs">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-slate-400 uppercase">Nama Lengkap Pasien</label>
                      <input
                        type="text"
                        value={newPatient.name}
                        onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                        placeholder="Nama Lengkap"
                        className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-teal-500"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-slate-400 uppercase">No Rekam Medis</label>
                        <input
                          type="text"
                          value={newPatient.medicalRecordNumber}
                          onChange={(e) => setNewPatient({ ...newPatient, medicalRecordNumber: e.target.value })}
                          placeholder="e.g. 12-34-56"
                          className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-teal-500"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-slate-400 uppercase">NIK Pasien (KTP)</label>
                        <input
                          type="text"
                          value={newPatient.nik}
                          onChange={(e) => setNewPatient({ ...newPatient, nik: e.target.value })}
                          placeholder="16 Digit NIK"
                          className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-teal-500"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-slate-400 uppercase">No WhatsApp / HP</label>
                        <input
                          type="text"
                          value={newPatient.phone}
                          onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                          placeholder="08XXXXXXXX"
                          className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-teal-500"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-slate-400 uppercase">Jenis Penjamin</label>
                        <select
                          value={newPatient.insuranceType}
                          onChange={(e) => setNewPatient({ ...newPatient, insuranceType: e.target.value })}
                          className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-teal-500"
                        >
                          <option value="Pribadi (Bayar Mandiri)">Pribadi (Bayar Mandiri)</option>
                          <option value="BPJS Kesehatan">BPJS Kesehatan</option>
                          <option value="Non BPJS Kesehatan">Non BPJS Kesehatan</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-slate-400 uppercase">Alamat Tinggal</label>
                      <input
                        type="text"
                        value={newPatient.address}
                        onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                        placeholder="Alamat Lengkap"
                        className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-teal-500"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3.5 mt-2 bg-gradient-to-r from-teal-400 to-blue-500 text-slate-950 font-bold rounded-xl shadow-md text-xs hover:scale-[1.01] active:scale-[0.99] transition-transform"
                    >
                      Daftarkan Pasien
                    </button>
                  </form>
                </div>
              )}

              {activeTab === "staff_patients" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <div className="flex justify-between items-center gap-4 flex-wrap">
                    <h3 className="font-bold text-white text-base">Database Pasien Terdaftar</h3>
                    <input
                      type="text"
                      placeholder="Cari pasien..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-teal-500 w-64 text-white"
                    />
                  </div>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama Pasien</th>
                          <th className="px-5 py-3.5">No RM</th>
                          <th className="px-5 py-3.5">NIK</th>
                          <th className="px-5 py-3.5">Kontak</th>
                          <th className="px-5 py-3.5">Jenis Penjamin</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {filteredPatients.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{p.name}</td>
                            <td className="px-5 py-3.5 font-mono text-teal-400">{p.medicalRecordNumber}</td>
                            <td className="px-5 py-3.5 font-mono text-slate-400">{p.nik}</td>
                            <td className="px-5 py-3.5 text-slate-300">{p.phone || "-"}</td>
                            <td className="px-5 py-3.5">{p.insuranceType}</td>
                            <td className="px-5 py-3.5 text-right flex justify-end gap-2">
                              <button
                                onClick={() => {
                                  setSelectedPatientForDetail(p);
                                  setShowDetailModal(true);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-400 border border-slate-700 font-semibold tracking-wide text-xs"
                              >
                                Detail Tagihan
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedPatientForBill(p);
                                  setShowAddBillModal(true);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold tracking-wide text-xs inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Tambah Tagihan</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "staff_queue" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <div className="flex justify-between items-center gap-4 flex-wrap">
                    <h3 className="font-bold text-white text-base">Antrian Poliklinik & Pelayanan</h3>
                  </div>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nomor Antrian</th>
                          <th className="px-5 py-3.5">Pasien (No. RM)</th>
                          <th className="px-5 py-3.5">Poli Tujuan</th>
                          <th className="px-5 py-3.5">Dokter</th>
                          <th className="px-5 py-3.5">Tanggal Kunjungan</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Aksi Kontrol Staf</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {queues.map((q) => (
                          <tr key={q.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white text-sm">{q.number}</td>
                            <td className="px-5 py-3.5">
                              <div className="font-semibold text-slate-200">{q.patientName}</div>
                              {q.medicalRecordNumber && (
                                <div className="text-[10px] text-slate-450 mt-0.5">RM: {q.medicalRecordNumber}</div>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-slate-350">{q.poli?.name || "-"}</td>
                            <td className="px-5 py-3.5 text-slate-350">{q.doctor?.name || "-"}</td>
                            <td className="px-5 py-3.5 text-slate-350">{q.queueDate || "-"}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2.5 py-1 rounded text-[10px] font-bold tracking-wide uppercase ${
                                q.status === "COMPLETED"
                                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                  : q.status === "CALLING"
                                  ? "bg-amber-500/10 text-amber-400 animate-pulse border border-amber-500/20"
                                  : q.status === "SKIPPED"
                                  ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                  : q.status === "REJECTED"
                                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                  : "bg-slate-800 text-slate-400 border border-slate-750"
                              }`}>
                                {q.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right flex justify-end gap-1.5 flex-wrap">
                              {q.status === "PENDING" && (
                                <>
                                  <button
                                    onClick={() => handleUpdateQueueStatus(q.id, "CALLING")}
                                    className="px-2.5 py-1 rounded bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                    title="Terima & Panggil Pasien"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Panggil</span>
                                  </button>
                                  <button
                                    onClick={() => handleUpdateQueueStatus(q.id, "REJECTED")}
                                    className="px-2.5 py-1 rounded bg-rose-500 hover:bg-rose-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                    title="Tolak Pendaftaran"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                    <span>Tolak</span>
                                  </button>
                                </>
                              )}

                              {q.status === "CALLING" && (
                                <>
                                  <button
                                    onClick={() => handleUpdateQueueStatus(q.id, "COMPLETED")}
                                    className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                    title="Selesai Pelayanan"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Selesai</span>
                                  </button>
                                  <button
                                    onClick={() => handleUpdateQueueStatus(q.id, "SKIPPED")}
                                    className="px-2.5 py-1 rounded bg-blue-500 hover:bg-blue-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                    title="Lewati Antrian"
                                  >
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>Lewati</span>
                                  </button>
                                  <button
                                    onClick={() => handleUpdateQueueStatus(q.id, "REJECTED")}
                                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-750 text-rose-400 font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                    title="Batalkan Antrian"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                    <span>Batal</span>
                                  </button>
                                </>
                              )}

                              {q.status === "SKIPPED" && (
                                <>
                                  <button
                                    onClick={() => handleUpdateQueueStatus(q.id, "CALLING")}
                                    className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                    title="Panggil Ulang Pasien"
                                  >
                                    <Play className="w-3.5 h-3.5" />
                                    <span>Panggil Ulang</span>
                                  </button>
                                  <button
                                    onClick={() => handleUpdateQueueStatus(q.id, "COMPLETED")}
                                    className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                    title="Selesai Pelayanan"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Selesai</span>
                                  </button>
                                  <button
                                    onClick={() => handleUpdateQueueStatus(q.id, "REJECTED")}
                                    className="px-2.5 py-1 rounded bg-slate-850 hover:bg-slate-800 text-rose-500 font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                    title="Batalkan Antrian"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                    <span>Batal</span>
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "staff_schedules" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Jadwal Praktek Dokter</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Dokter</th>
                          <th className="px-5 py-3.5">Poliklinik</th>
                          <th className="px-5 py-3.5">Hari Praktek</th>
                          <th className="px-5 py-3.5">Jam Praktek</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {schedules.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{s.doctor.name}</td>
                            <td className="px-5 py-3.5 text-slate-300">{s.doctor.poli.name}</td>
                            <td className="px-5 py-3.5 font-semibold text-teal-400">{s.day}</td>
                            <td className="px-5 py-3.5 text-slate-450">{s.timeRange}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "staff_polis" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Poliklinik Aktif</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {polis.map((p) => (
                      <div key={p.id} className="p-5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="font-bold text-white block">{p.name}</span>
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider block mt-1">
                            {p.isActive ? "Aktif" : "Nonaktif"}
                          </span>
                        </div>
                        <div className={`w-3 h-3 rounded-full ${p.isActive ? "bg-emerald-400" : "bg-rose-400"}`} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "staff_services" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Daftar Tindakan & Pelayanan</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama Layanan</th>
                          <th className="px-5 py-3.5">Poli Klinik</th>
                          <th className="px-5 py-3.5">Kategori</th>
                          <th className="px-5 py-3.5">Tarif Resmi</th>
                          <th className="px-5 py-3.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {services.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{s.name}</td>
                            <td className="px-5 py-3.5 text-slate-300 font-semibold">{s.category?.poli?.name || "-"}</td>
                            <td className="px-5 py-3.5 text-slate-350">{s.category?.name || "-"}</td>
                            <td className="px-5 py-3.5 font-bold text-teal-400">{formatRupiah(s.price)}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${s.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                                {s.isActive ? "Aktif" : "Nonaktif"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "staff_billing" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Riwayat Tagihan & Invoice Pasien</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Invoice & Rincian Layanan</th>
                          <th className="px-5 py-3.5">Pasien</th>
                          <th className="px-5 py-3.5">Total Biaya</th>
                          <th className="px-5 py-3.5">Sisa Tagihan</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5">Dibuat Pada</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {patients.flatMap(p => p.bills || []).map((b) => (
                          <tr key={b.id} className="hover:bg-slate-850/40 align-top">
                            <td className="px-5 py-3.5">
                              <span className="font-mono font-bold text-white text-sm block">{b.invoiceNumber}</span>
                              {b.items && b.items.length > 0 && (
                                <div className="mt-2 flex flex-col gap-1 pl-2 border-l-2 border-teal-500/40 text-[10px] text-slate-350">
                                  {b.items.map((item: any, idx: number) => (
                                    <div key={item.id || idx} className="flex justify-between w-64 bg-slate-950/40 px-2 py-1 rounded">
                                      <span>{item.serviceName} ({formatRupiah(item.price)} x {item.qty})</span>
                                      <span className="font-semibold text-slate-200">{formatRupiah(item.subtotal)}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-slate-350">{patients.find(pt => pt.id === b.patientId)?.name || "-"}</td>
                            <td className="px-5 py-3.5 font-bold text-slate-200">{formatRupiah(b.totalAmount)}</td>
                            <td className="px-5 py-3.5 text-teal-400">{formatRupiah(b.remainingAmount)}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${b.status === "PAID"
                                  ? "bg-emerald-500/10 text-emerald-400"
                                  : "bg-amber-500/10 text-amber-400"
                                }`}>
                                {b.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-slate-500">{new Date(b.createdAt).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "staff_print" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Cetak Kuitansi Thermal / Invoice</h3>
                  <p className="text-slate-400 text-xs">Pilih salah satu transaksi pembayaran yang sukses di bawah untuk mencetak ulang kuitansi thermal pasien.</p>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">ID Transaksi</th>
                          <th className="px-5 py-3.5">No Invoice</th>
                          <th className="px-5 py-3.5">Metode</th>
                          <th className="px-5 py-3.5">Jumlah</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {payments.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-mono text-slate-400">{p.transactionId}</td>
                            <td className="px-5 py-3.5 font-mono font-bold text-white">{p.bill?.invoiceNumber}</td>
                            <td className="px-5 py-3.5 text-teal-400 font-bold">{p.paymentMethod}</td>
                            <td className="px-5 py-3.5 text-slate-200 font-bold">{formatRupiah(p.amount)}</td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                onClick={() => setReprintPayment(p)}
                                className="px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 hover:text-teal-400 text-slate-300 font-bold inline-flex items-center gap-1.5"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>Reprint</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "admin_dashboard" && (
                <div className="flex flex-col gap-8 animate-fadeIn">
                  {(() => {
                    const sortedChartData = [...chartData]
                      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                      .slice(-5);
                    const maxRevenue = sortedChartData.length > 0 ? Math.max(...sortedChartData.map(d => d.revenue)) : 1;
                    const displayChartData = sortedChartData.length > 0 ? sortedChartData.map(item => {
                      const d = new Date(item.date);
                      const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
                      const label = dayNames[d.getDay()];
                      return {
                        label,
                        dateFormatted: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
                        revenue: item.revenue,
                        heightPercent: Math.max(15, Math.min(100, (item.revenue / maxRevenue) * 100))
                      };
                    }) : [
                      { label: "Senin", dateFormatted: "Mock", revenue: 1500000, heightPercent: 40 },
                      { label: "Selasa", dateFormatted: "Mock", revenue: 2800000, heightPercent: 65 },
                      { label: "Rabu", dateFormatted: "Mock", revenue: 3900000, heightPercent: 85 },
                      { label: "Hari Ini", dateFormatted: "Ril", revenue: stats.totalRevenue || 0, heightPercent: stats.totalRevenue > 0 ? 100 : 25 }
                    ];

                    return (
                      <>
                        {/* Premium Header Banner */}
                        <div className="p-8 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-md backdrop-blur-md relative overflow-hidden group">
                          {/* Ambient light aura */}
                          <div className="absolute top-0 right-0 w-[40%] h-full bg-gradient-to-l from-teal-500/10 via-cyan-500/5 to-transparent pointer-events-none blur-3xl rounded-full" />
                          <div className="flex items-center gap-5 z-10">
                            <div className="p-4 bg-teal-500/10 text-teal-600 rounded-2xl border border-teal-500/20 shadow-inner">
                              <Building2 className="w-8 h-8" />
                            </div>
                            <div>
                              <span className="text-[10px] font-black tracking-widest text-teal-600 uppercase block mb-1">Kiosk Backoffice Portal</span>
                              <h2 className="text-2xl font-black text-slate-100 tracking-tight">{currentUser?.hospital?.name || hospitalProfile.name}</h2>
                              <p className="text-slate-350 text-xs mt-1 max-w-xl">Portal manajemen terpadu pembayaran kiosk, telemetry transaksi Finpay, penyesuaian tarif pelayanan medis, dan pelaporan keuangan real-time.</p>
                            </div>
                          </div>
                          <div className="shrink-0 flex flex-col items-end gap-2 z-10">
                            <span className="text-[10px] bg-teal-500/10 border border-teal-500/20 text-teal-600 font-extrabold px-4 py-2 rounded-xl uppercase tracking-wider shadow-sm">
                              Administrasi RS
                            </span>
                            <span className="text-[10px] text-slate-400 font-semibold">Sistem Siap Saji</span>
                          </div>
                        </div>

                        {/* KPI Cards Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                          {/* Pendapatan Harian Cashless */}
                          <div className="bg-slate-900 border-l-4 border-l-emerald-500 border-y border-r border-slate-850 hover:border-slate-700/60 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
                            <div>
                              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Pendapatan Cashless</span>
                              <span className="text-2xl font-black text-slate-100 mt-2 block group-hover:translate-x-1 transition-transform">{formatRupiah(stats.totalRevenue)}</span>
                              <span className="text-[10px] text-slate-350 mt-1 block">Hari ini dari Finpay</span>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300">
                              <TrendingUp className="w-6 h-6" />
                            </div>
                          </div>

                          {/* Volume Transaksi */}
                          <div className="bg-slate-900 border-l-4 border-l-blue-500 border-y border-r border-slate-850 hover:border-slate-700/60 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
                            <div>
                              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Total Transaksi</span>
                              <span className="text-2xl font-black text-slate-100 mt-2 block group-hover:translate-x-1 transition-transform">{stats.totalTransactions} Transaksi</span>
                              <span className="text-[10px] text-slate-350 mt-1 block">Volume kiosk terdaftar</span>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
                              <CreditCard className="w-6 h-6" />
                            </div>
                          </div>

                          {/* Kiosk Aktif */}
                          <div className="bg-slate-900 border-l-4 border-l-amber-500 border-y border-r border-slate-850 hover:border-slate-700/60 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
                            <div>
                              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Monitor Kiosk</span>
                              <span className="text-2xl font-black text-slate-100 mt-2 block group-hover:translate-x-1 transition-transform">
                                {kiosks.filter(k => k.status === "ONLINE").length} / {kiosks.length} Online
                              </span>
                              <span className="text-[10px] text-slate-350 mt-1 block">Hardware terhubung</span>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-all duration-300">
                              <Cpu className="w-6 h-6" />
                            </div>
                          </div>

                          {/* Keberhasilan PG */}
                          <div className="bg-slate-900 border-l-4 border-l-teal-500 border-y border-r border-slate-850 hover:border-slate-700/60 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
                            <div>
                              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Keberhasilan PG</span>
                              <span className="text-2xl font-black text-slate-100 mt-2 block group-hover:translate-x-1 transition-transform">
                                {stats.totalTransactions > 0
                                  ? `${Math.round(((stats.totalTransactions - stats.failedPaymentsCount) / stats.totalTransactions) * 100)}%`
                                  : "100%"}
                              </span>
                              <span className="text-[10px] text-slate-350 mt-1 block">Telemetri API Finpay</span>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center group-hover:bg-teal-500 group-hover:text-white transition-all duration-300">
                              <CheckCircle className="w-6 h-6" />
                            </div>
                          </div>
                        </div>

                        {/* Revenue & Payment Method Charts Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          {/* Revenue Bar Graph */}
                          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-3xl flex flex-col gap-6 shadow-sm hover:shadow-md transition-all duration-300">
                            <div className="flex justify-between items-center">
                              <div>
                                <h3 className="font-bold text-slate-100 text-base">Grafik Pendapatan Cashless Kiosk Harian</h3>
                                <p className="text-slate-400 text-xs mt-0.5">Statistik pendapatan terproses harian.</p>
                              </div>
                              <span className="text-[10px] bg-teal-500/10 border border-teal-500/20 text-teal-600 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                                Revenue Telemetry
                              </span>
                            </div>
                            <div className="h-60 bg-slate-850/50 border border-slate-800/80 rounded-2xl flex items-end justify-between p-6 relative">
                              <div className="absolute inset-0 flex flex-col justify-between p-5 pointer-events-none">
                                <div className="border-b border-slate-800/40 w-full text-[9px] text-slate-400 text-right">Rp {formatRupiah(maxRevenue)}</div>
                                <div className="border-b border-slate-800/40 w-full text-[9px] text-slate-400 text-right">Rp {formatRupiah(maxRevenue / 2)}</div>
                                <div className="border-b border-slate-800/40 w-full text-[9px] text-slate-400 text-right">Rp 0</div>
                              </div>
                              {/* Interactive visual bars */}
                              <div className="flex gap-8 w-full h-full items-end z-10 justify-around">
                                {displayChartData.map((day, idx) => (
                                  <div key={idx} className="flex flex-col items-center gap-2 group cursor-pointer relative w-12">
                                    {/* Tooltip */}
                                    <div className="absolute bottom-full mb-3 bg-slate-900 border border-slate-800 text-[10px] text-teal-600 font-bold px-3 py-1.5 rounded-xl shadow-2xl opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-300 pointer-events-none whitespace-nowrap z-30">
                                      {formatRupiah(day.revenue)}
                                    </div>
                                    <div
                                      className="w-10 bg-gradient-to-t from-teal-500/30 to-teal-500 border border-teal-500/20 rounded-t-lg group-hover:scale-x-105 group-hover:from-teal-400 group-hover:to-teal-500 transition-all duration-300 shadow-sm"
                                      style={{ height: `${day.heightPercent}%` }}
                                    />
                                    <span className="text-[10px] text-slate-300 font-bold truncate max-w-full">{day.label}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Payment Method Distribution */}
                          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl flex flex-col gap-6 shadow-sm hover:shadow-md transition-all duration-300">
                            <div>
                              <h3 className="font-bold text-slate-100 text-base">Proporsi Metode Pembayaran</h3>
                              <p className="text-slate-400 text-xs mt-0.5">Proporsi saluran pembayaran cashless Finpay.</p>
                            </div>

                            {/* Multi-segmented Progress Bar */}
                            <div className="flex flex-col gap-6">
                              <div className="h-6 bg-slate-850 rounded-full overflow-hidden flex border border-slate-800/80 p-0.5 shadow-inner">
                                <div className="h-full bg-teal-500 hover:opacity-85 transition-opacity cursor-pointer relative group/item rounded-l-full" style={{ width: "45%" }}>
                                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover/item:opacity-100 transition-opacity bg-slate-900 border border-slate-800 text-teal-600 text-[9px] font-bold py-1.5 px-2.5 rounded-xl whitespace-nowrap pointer-events-none z-30 shadow-lg">
                                    QRIS Finpay: 45%
                                  </div>
                                </div>
                                <div className="h-full bg-blue-500 hover:opacity-85 transition-opacity cursor-pointer relative group/item" style={{ width: "35%" }}>
                                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover/item:opacity-100 transition-opacity bg-slate-900 border border-slate-800 text-blue-600 text-[9px] font-bold py-1.5 px-2.5 rounded-xl whitespace-nowrap pointer-events-none z-30 shadow-lg">
                                    Virtual Account: 35%
                                  </div>
                                </div>
                                <div className="h-full bg-purple-500 hover:opacity-85 transition-opacity cursor-pointer relative group/item" style={{ width: "15%" }}>
                                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover/item:opacity-100 transition-opacity bg-slate-900 border border-slate-800 text-purple-600 text-[9px] font-bold py-1.5 px-2.5 rounded-xl whitespace-nowrap pointer-events-none z-30 shadow-lg">
                                    Kartu Kredit: 15%
                                  </div>
                                </div>
                                <div className="h-full bg-slate-400 hover:opacity-85 transition-opacity cursor-pointer relative group/item rounded-r-full" style={{ width: "5%" }}>
                                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover/item:opacity-100 transition-opacity bg-slate-900 border border-slate-800 text-slate-600 text-[9px] font-bold py-1.5 px-2.5 rounded-xl whitespace-nowrap pointer-events-none z-30 shadow-lg">
                                    E-Wallet: 5%
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-col gap-3 text-xs text-slate-355">
                                <div className="flex justify-between items-center py-1 hover:bg-slate-850/50 px-2 rounded-lg transition-colors">
                                  <div className="flex items-center gap-2.5">
                                    <span className="w-3 h-3 rounded-full bg-teal-500" />
                                    <span className="font-semibold text-slate-300">QRIS Finpay</span>
                                  </div>
                                  <span className="font-bold text-slate-100 font-mono">45%</span>
                                </div>
                                <div className="flex justify-between items-center py-1 hover:bg-slate-850/50 px-2 rounded-lg transition-colors">
                                  <div className="flex items-center gap-2.5">
                                    <span className="w-3 h-3 rounded-full bg-blue-500" />
                                    <span className="font-semibold text-slate-300">Virtual Account (VA)</span>
                                  </div>
                                  <span className="font-bold text-slate-100 font-mono">35%</span>
                                </div>
                                <div className="flex justify-between items-center py-1 hover:bg-slate-850/50 px-2 rounded-lg transition-colors">
                                  <div className="flex items-center gap-2.5">
                                    <span className="w-3 h-3 rounded-full bg-purple-500" />
                                    <span className="font-semibold text-slate-300">Credit Card</span>
                                  </div>
                                  <span className="font-bold text-slate-100 font-mono">15%</span>
                                </div>
                                <div className="flex justify-between items-center py-1 hover:bg-slate-850/50 px-2 rounded-lg transition-colors">
                                  <div className="flex items-center gap-2.5">
                                    <span className="w-3 h-3 rounded-full bg-slate-400" />
                                    <span className="font-semibold text-slate-300">E-Wallet</span>
                                  </div>
                                  <span className="font-bold text-slate-100 font-mono">5%</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Live Kiosk Hardware Monitor Section */}
                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl flex flex-col gap-5 shadow-sm hover:shadow-md transition-all duration-300">
                          <div className="flex justify-between items-center">
                            <div>
                              <h3 className="font-bold text-slate-100 text-base">Pemantau Hardware Kiosk Mandiri</h3>
                              <p className="text-slate-400 text-xs mt-0.5">Status konektivitas terintegrasi langsung dengan mesin Kiosk.</p>
                            </div>
                            <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-600 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider animate-pulse">
                              Live Stream
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {kiosks.map((kiosk) => (
                              <div key={kiosk.id} className="p-5 bg-slate-850/40 border border-slate-800 hover:border-slate-700 rounded-2xl flex flex-col gap-4 shadow-sm hover:shadow-md transition-all">
                                <div className="flex items-start justify-between">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-slate-800 rounded-lg text-slate-300">
                                      <Cpu className="w-5 h-5" />
                                    </div>
                                    <div>
                                      <h4 className="font-extrabold text-slate-100 text-xs">{kiosk.name}</h4>
                                      <span className="text-[10px] text-slate-400 font-mono font-bold block">{kiosk.code}</span>
                                    </div>
                                  </div>
                                  <span className={`flex h-2 w-2 relative`}>
                                    {kiosk.status === "ONLINE" && (
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    )}
                                    <span className={`relative inline-flex rounded-full h-2 w-2 ${kiosk.status === "ONLINE" ? "bg-emerald-500" : "bg-slate-400"}`}></span>
                                  </span>
                                </div>

                                <div className="border-t border-slate-800/60 pt-3 flex flex-col gap-1.5 text-[10px]">
                                  <div className="flex justify-between text-slate-355">
                                    <span>Lokasi:</span>
                                    <span className="font-bold text-slate-200">{kiosk.location || "Lobi Utama"}</span>
                                  </div>
                                  <div className="flex justify-between text-slate-355">
                                    <span>IP Address:</span>
                                    <span className="font-mono font-bold text-slate-200">{kiosk.ipAddress || "192.168.1.100"}</span>
                                  </div>
                                </div>

                                <div className="flex justify-end gap-2 border-t border-slate-850 pt-3">
                                  <button
                                    onClick={() => triggerRestartKiosk(kiosk.id)}
                                    className="w-full py-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-600 hover:bg-amber-500 hover:text-white rounded-lg text-[10px] font-extrabold transition-all shadow-sm flex items-center justify-center gap-1.5"
                                  >
                                    <RefreshCw className="w-3 h-3" />
                                    <span>Restart Kiosk</span>
                                  </button>
                                </div>
                              </div>
                            ))}

                            {kiosks.length === 0 && (
                              <div className="col-span-3 text-center py-8 text-slate-500 italic text-xs bg-slate-850/20 border border-dashed border-slate-800 rounded-2xl">
                                Belum ada mesin kiosk yang terdaftar untuk rumah sakit ini.
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Recent Transactions Table */}
                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl flex flex-col gap-4 shadow-sm hover:shadow-md transition-all duration-300">
                          <div className="flex justify-between items-center">
                            <div>
                              <h3 className="font-bold text-slate-100 text-base">Aktivitas Transaksi Terbaru</h3>
                              <p className="text-slate-400 text-xs mt-0.5">Pemantauan data pembayaran kiosk real-time.</p>
                            </div>
                          </div>
                          <div className="overflow-x-auto border border-slate-800/60 rounded-2xl">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-slate-850 text-slate-400 uppercase text-[9px] tracking-wider border-b border-slate-800">
                                  <th className="px-5 py-3.5">Pasien</th>
                                  <th className="px-5 py-3.5">ID Transaksi</th>
                                  <th className="px-5 py-3.5">Invoice</th>
                                  <th className="px-5 py-3.5">Metode</th>
                                  <th className="px-5 py-3.5">Jumlah</th>
                                  <th className="px-5 py-3.5">Status</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-850">
                                {payments.slice(0, 5).map((p) => {
                                  const name = p.bill?.patient?.name || "Pasien";
                                  const initials = name.split(" ").slice(0, 2).map((n: string) => n[0]).join("").toUpperCase();

                                  return (
                                    <tr key={p.id} className="hover:bg-slate-850/30 text-slate-350 transition-colors">
                                      <td className="px-5 py-3.5 flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-teal-500/10 text-teal-600 border border-teal-500/20 flex items-center justify-center font-bold text-xs">
                                          {initials}
                                        </div>
                                        <span className="font-bold text-slate-100">{name}</span>
                                      </td>
                                      <td className="px-5 py-3.5 font-mono text-[10px] text-slate-400">{p.transactionId}</td>
                                      <td className="px-5 py-3.5 font-mono font-bold text-teal-600">{p.bill?.invoiceNumber}</td>
                                      <td className="px-5 py-3.5 font-semibold text-slate-200">{p.paymentMethod}</td>
                                      <td className="px-5 py-3.5 font-bold text-teal-600 font-mono">{formatRupiah(p.amount)}</td>
                                      <td className="px-5 py-3.5">
                                        <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-bold uppercase ${p.status === "PAID"
                                            ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                                            : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                                          }`}>
                                          {p.status}
                                        </span>
                                      </td>
                                    </tr>
                                  );
                                })}
                                {payments.length === 0 && (
                                  <tr>
                                    <td colSpan={6} className="text-center py-8 text-slate-500 italic text-xs">Belum ada data transaksi masuk.</td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}

              {activeTab === "admin_categories" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Kelola Kategori Layanan</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama Kategori</th>
                          <th className="px-5 py-3.5">Poli Klinik</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {categories.map((c) => (
                          <tr key={c.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{c.name}</td>
                            <td className="px-5 py-3.5 text-slate-300 font-semibold">{c.poli?.name || "-"}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${c.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                                {c.isActive ? "Aktif" : "Nonaktif"}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right flex justify-end gap-2">
                              <button
                                onClick={() => {
                                  setEditingItem(c);
                                  setFormCategory({ name: c.name, poliId: c.poliId });
                                  setModalType("category");
                                }}
                                className="p-1.5 rounded hover:bg-slate-800 text-teal-400"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteItem("categories", c.id)}
                                className="p-1.5 rounded hover:bg-slate-800 text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "admin_services" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Kelola Pelayanan Medis</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama Layanan</th>
                          <th className="px-5 py-3.5">Poli Klinik</th>
                          <th className="px-5 py-3.5">Kategori</th>
                          <th className="px-5 py-3.5">Tarif</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {services.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{s.name}</td>
                            <td className="px-5 py-3.5 text-slate-300 font-semibold">{s.category?.poli?.name || "-"}</td>
                            <td className="px-5 py-3.5 text-slate-350">{s.category?.name || "-"}</td>
                            <td className="px-5 py-3.5 font-bold text-teal-400">{formatRupiah(s.price)}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${s.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                                {s.isActive ? "Aktif" : "Nonaktif"}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right flex justify-end gap-2">
                              <button
                                onClick={() => {
                                  setEditingItem(s);
                                  setFormService({ name: s.name, price: String(s.price), categoryId: s.categoryId });
                                  setModalType("service");
                                }}
                                className="p-1.5 rounded hover:bg-slate-800 text-teal-400"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteItem("services", s.id)}
                                className="p-1.5 rounded hover:bg-slate-800 text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "admin_polis" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Kelola Poliklinik (HIS)</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama Poli</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {polis.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{p.name}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                                {p.isActive ? "Aktif" : "Nonaktif"}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right flex justify-end gap-2">
                              <button
                                onClick={() => {
                                  setEditingItem(p);
                                  setFormPoli({ name: p.name });
                                  setModalType("poli");
                                }}
                                className="p-1.5 rounded hover:bg-slate-800 text-teal-400"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteItem("polis", p.id)}
                                className="p-1.5 rounded hover:bg-slate-800 text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "admin_doctors" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Kelola Dokter Spesialis</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama Dokter</th>
                          <th className="px-5 py-3.5">Spesialisasi (Poli)</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {doctors.map((doc) => (
                          <tr key={doc.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{doc.name}</td>
                            <td className="px-5 py-3.5 text-slate-300">{doc.poli?.name}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${doc.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                                {doc.isActive ? "Aktif" : "Nonaktif"}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right flex justify-end gap-2">
                              <button
                                onClick={() => {
                                  setEditingItem(doc);
                                  setFormDoctor({ name: doc.name, poliId: doc.poliId });
                                  setModalType("doctor");
                                }}
                                className="p-1.5 rounded hover:bg-slate-800 text-teal-400"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteItem("doctors", doc.id)}
                                className="p-1.5 rounded hover:bg-slate-800 text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "admin_schedules" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Kelola Jadwal Praktek Dokter</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Dokter</th>
                          <th className="px-5 py-3.5">Hari</th>
                          <th className="px-5 py-3.5">Jam Kerja</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {schedules.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{s.doctor?.name}</td>
                            <td className="px-5 py-3.5 text-slate-350">{s.day}</td>
                            <td className="px-5 py-3.5 text-slate-350">{s.timeRange}</td>
                            <td className="px-5 py-3.5 text-right flex justify-end gap-2">
                              <button
                                onClick={() => {
                                  setEditingItem(s);
                                  setFormSchedule({ doctorId: s.doctorId, day: s.day, timeRange: s.timeRange });
                                  setModalType("schedule");
                                }}
                                className="p-1.5 rounded hover:bg-slate-800 text-teal-400"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteItem("schedules", s.id)}
                                className="p-1.5 rounded hover:bg-slate-800 text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "admin_room_classes" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Kelola Kelas Ruangan</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama Kelas</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {roomClasses.map((rc) => (
                          <tr key={rc.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{rc.name}</td>
                            <td className="px-5 py-3.5 text-right flex justify-end gap-2">
                              <button
                                onClick={() => {
                                  setEditingItem(rc);
                                  setFormRoomClass({ name: rc.name });
                                  setModalType("roomClass");
                                }}
                                className="p-1.5 rounded hover:bg-slate-800 text-teal-400"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteItem("room-classes", rc.id)}
                                className="p-1.5 rounded hover:bg-slate-800 text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "admin_rooms" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Kelola Ruangan / Kamar Rawat Inap</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama Kamar</th>
                          <th className="px-5 py-3.5">Kelas</th>
                          <th className="px-5 py-3.5">Tarif per Hari</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {rooms.map((r) => (
                          <tr key={r.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{r.name}</td>
                            <td className="px-5 py-3.5">{r.roomClass?.name || "-"}</td>
                            <td className="px-5 py-3.5 font-bold text-teal-450">{formatRupiah(r.price)}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${r.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                                {r.isActive ? "Tersedia" : "Penuh"}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right flex justify-end gap-2">
                              <button
                                onClick={() => {
                                  setEditingItem(r);
                                  setFormRoom({ name: r.name, classId: r.classId, price: String(r.price) });
                                  setModalType("room");
                                }}
                                className="p-1.5 rounded hover:bg-slate-800 text-teal-400"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteItem("rooms", r.id)}
                                className="p-1.5 rounded hover:bg-slate-800 text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "admin_rates" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Kelola Tarif Layanan</h3>
                  <p className="text-slate-400 text-xs">Penyesuaian cepat harga pelayanan resmi rumah sakit.</p>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama Layanan</th>
                          <th className="px-5 py-3.5">Tarif Saat Ini</th>
                          <th className="px-5 py-3.5 text-right">Aksi Penyesuaian</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {services.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{s.name}</td>
                            <td className="px-5 py-3.5 font-mono font-bold text-teal-450">{formatRupiah(s.price)}</td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                onClick={() => {
                                  const p = prompt(`Ubah tarif untuk ${s.name}:`, String(s.price));
                                  if (p && !isNaN(Number(p))) {
                                    fetch(`/api/admin/services/${s.id}`, {
                                      method: "PUT",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({ price: Number(p) })
                                    }).then(() => fetchDashboardData());
                                  }
                                }}
                                className="px-2.5 py-1 text-xs rounded bg-slate-850 border border-slate-700 hover:bg-slate-800 font-bold"
                              >
                                Edit Tarif
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "admin_finance_recap" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-6">
                  <h3 className="font-bold text-white text-base">Rekapitulasi Pembayaran Kiosk</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">QRIS Finpay</span>
                      <span className="text-lg font-bold text-teal-450 mt-1 block">
                        {formatRupiah(payments.filter(p => p.paymentMethod === "QRIS" && p.status === "PAID").reduce((a, b) => a + b.amount, 0))}
                      </span>
                    </div>
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Virtual Account (VA)</span>
                      <span className="text-lg font-bold text-teal-450 mt-1 block">
                        {formatRupiah(payments.filter(p => p.paymentMethod === "VA" && p.status === "PAID").reduce((a, b) => a + b.amount, 0))}
                      </span>
                    </div>
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Credit/Debit Card</span>
                      <span className="text-lg font-bold text-teal-450 mt-1 block">
                        {formatRupiah(payments.filter(p => p.paymentMethod === "CARD" && p.status === "PAID").reduce((a, b) => a + b.amount, 0))}
                      </span>
                    </div>
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">E-Wallet</span>
                      <span className="text-lg font-bold text-teal-450 mt-1 block">
                        {formatRupiah(payments.filter(p => p.paymentMethod === "EWALLET" && p.status === "PAID").reduce((a, b) => a + b.amount, 0))}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "admin_finance_settlement" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Finpay Settlement Status</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">ID Transaksi</th>
                          <th className="px-5 py-3.5">Ref Finpay</th>
                          <th className="px-5 py-3.5">Jumlah</th>
                          <th className="px-5 py-3.5">Status Settlement</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {payments.filter(p => p.status === "PAID").map((p) => (
                          <tr key={p.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-mono text-slate-300">{p.transactionId}</td>
                            <td className="px-5 py-3.5 font-mono text-teal-400">{p.finpayReference || "N/A"}</td>
                            <td className="px-5 py-3.5 font-bold text-slate-200">{formatRupiah(p.amount)}</td>
                            <td className="px-5 py-3.5">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400">
                                SETTLED (PG SUCCESS)
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "admin_finance_refund" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Refund Transaksi / Pembatalan</h3>
                  <p className="text-slate-400 text-xs">Menu simulasi untuk memicu refund transaksi yang salah bayar.</p>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">ID Transaksi</th>
                          <th className="px-5 py-3.5">Pasien</th>
                          <th className="px-5 py-3.5">Jumlah</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {payments.filter(p => p.status === "PAID").map((p) => (
                          <tr key={p.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-mono text-slate-400">{p.transactionId}</td>
                            <td className="px-5 py-3.5 text-slate-300">{p.bill?.patient?.name}</td>
                            <td className="px-5 py-3.5 font-bold text-slate-200">{formatRupiah(p.amount)}</td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                onClick={() => {
                                  if (confirm("Simulasikan refund transaksi ini?")) {
                                    alert("Finpay refund request berhasil diproses ke bank penerbit.");
                                  }
                                }}
                                className="px-2.5 py-1 text-xs rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold hover:bg-rose-500/20"
                              >
                                Refund
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "admin_finance_history" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Riwayat Lengkap Pembayaran Cashless</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">ID Transaksi</th>
                          <th className="px-5 py-3.5">No Invoice</th>
                          <th className="px-5 py-3.5">Pasien</th>
                          <th className="px-5 py-3.5">Jumlah</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5">Tanggal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {payments.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-mono text-slate-400">{p.transactionId}</td>
                            <td className="px-5 py-3.5 font-mono font-bold text-white">{p.bill?.invoiceNumber}</td>
                            <td className="px-5 py-3.5 text-slate-350">{p.bill?.patient?.name}</td>
                            <td className="px-5 py-3.5 font-bold text-teal-400">{formatRupiah(p.amount)}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.status === "PAID"
                                  ? "bg-emerald-500/10 text-emerald-400"
                                  : "bg-amber-500/10 text-amber-400"
                                }`}>
                                {p.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-slate-500">{new Date(p.createdAt).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "admin_reports" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-6">
                  <h3 className="font-bold text-white text-base">Laporan Ekspor Keuangan & Layanan</h3>
                  <p className="text-slate-400 text-xs">Pilih jenis laporan dan klik tombol untuk menghasilkan laporan PDF atau Excel simulasi.</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 bg-slate-950 border border-slate-800 rounded-xl flex flex-col justify-between gap-4">
                      <div>
                        <span className="font-bold text-white block text-sm">Laporan Pasien Terdaftar</span>
                        <span className="text-slate-500 text-xs mt-1 block">Daftar pasien, RM, NIK, dan jenis asuransi hari ini.</span>
                      </div>
                      <button
                        onClick={() => alert("Mengunduh Laporan_Pasien_Hari_Ini.pdf...")}
                        className="w-full py-2 bg-teal-500 text-slate-950 font-bold rounded-lg text-xs"
                      >
                        Export PDF
                      </button>
                    </div>

                    <div className="p-6 bg-slate-950 border border-slate-800 rounded-xl flex flex-col justify-between gap-4">
                      <div>
                        <span className="font-bold text-white block text-sm">Laporan Pendapatan Kiosk</span>
                        <span className="text-slate-500 text-xs mt-1 block">Rekap total pembayaran cashless melalui merchant Finpay.</span>
                      </div>
                      <button
                        onClick={() => alert("Mengunduh Rekap_Pendapatan_Kiosk.xlsx...")}
                        className="w-full py-2 bg-teal-500 text-slate-950 font-bold rounded-lg text-xs"
                      >
                        Export Excel
                      </button>
                    </div>

                    <div className="p-6 bg-slate-950 border border-slate-800 rounded-xl flex flex-col justify-between gap-4">
                      <div>
                        <span className="font-bold text-white block text-sm">Laporan Utilisasi Layanan</span>
                        <span className="text-slate-500 text-xs mt-1 block">Statistik jenis tindakan/layanan medis paling sering dibeli.</span>
                      </div>
                      <button
                        onClick={() => alert("Mengunduh Laporan_Utilisasi_Layanan.pdf...")}
                        className="w-full py-2 bg-teal-500 text-slate-950 font-bold rounded-lg text-xs"
                      >
                        Export PDF
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* SUPERADMIN TABS */}
              {activeTab === "super_dashboard" && (
                <div className="flex flex-col gap-8 animate-fadeIn">
                  {/* Premium Header Banner */}
                  <div className="p-8 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-md backdrop-blur-md relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-[40%] h-full bg-gradient-to-l from-indigo-500/10 via-purple-500/5 to-transparent pointer-events-none blur-3xl rounded-full" />
                    <div className="flex items-center gap-5 z-10">
                      <div className="p-4 bg-purple-500/10 text-purple-600 rounded-2xl border border-purple-500/20 shadow-inner">
                        <Shield className="w-8 h-8" />
                      </div>
                      <div>
                        <span className="text-[10px] font-black tracking-widest text-purple-600 uppercase block mb-1">Global System Console</span>
                        <h2 className="text-2xl font-black text-slate-100 tracking-tight">Super Admin Backoffice</h2>
                        <p className="text-slate-355 text-xs mt-1 max-w-xl">Portal terpusat untuk memantau status server, alokasi database, kinerja API Finpay, dan pengelolaan kemitraan rumah sakit secara global.</p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs bg-purple-500/10 border border-purple-500/20 text-purple-600 font-extrabold px-4 py-2 rounded-xl uppercase tracking-wider shadow-sm z-10">
                      Super Administrator
                    </span>
                  </div>

                  {/* Global KPI Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Total RS */}
                    <div className="bg-slate-900 border-l-4 border-l-blue-500 border-y border-r border-slate-850 hover:border-slate-700/60 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
                      <div>
                        <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Total Rumah Sakit</span>
                        <span className="text-2xl font-black text-slate-100 mt-2 block group-hover:translate-x-1 transition-transform">{hospitals.length} Rumah Sakit</span>
                        <span className="text-[10px] text-slate-355 mt-1 block">{hospitals.filter(h => h.isActive).length} RS Aktif Berjalan</span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
                        <Building2 className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Total Pendapatan Global */}
                    <div className="bg-slate-900 border-l-4 border-l-emerald-500 border-y border-r border-slate-850 hover:border-slate-700/60 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
                      <div>
                        <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Pendapatan Global</span>
                        <span className="text-2xl font-black text-slate-100 mt-2 block group-hover:translate-x-1 transition-transform">{formatRupiah(stats.totalRevenue)}</span>
                        <span className="text-[10px] text-slate-355 mt-1 block">Akumulasi seluruh Kiosk</span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300">
                        <TrendingUp className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Total Transaksi Global */}
                    <div className="bg-slate-900 border-l-4 border-l-purple-500 border-y border-r border-slate-850 hover:border-slate-700/60 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
                      <div>
                        <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Total Transaksi</span>
                        <span className="text-2xl font-black text-slate-100 mt-2 block group-hover:translate-x-1 transition-transform">{stats.totalTransactions} Transaksi</span>
                        <span className="text-[10px] text-slate-355 mt-1 block">Volume global terdaftar</span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-all duration-300">
                        <CreditCard className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Total Kiosk Terkoneksi */}
                    <div className="bg-slate-900 border-l-4 border-l-amber-500 border-y border-r border-slate-850 hover:border-slate-700/60 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
                      <div>
                        <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Kiosk Terpasang</span>
                        <span className="text-2xl font-black text-slate-100 mt-2 block group-hover:translate-x-1 transition-transform">
                          {kiosks.filter(k => k.status === "ONLINE").length} / {kiosks.length} Online
                        </span>
                        <span className="text-[10px] text-slate-355 mt-1 block">Rasio operasional kiosk</span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-all duration-300">
                        <Cpu className="w-6 h-6" />
                      </div>
                    </div>
                  </div>

                  {/* System Resources & Logs Consolidation Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* System Monitor & SQLite Database Telemetry */}
                    <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl flex flex-col gap-6 shadow-sm">
                      <div>
                        <h3 className="font-bold text-slate-100 text-base">Alokasi & Kesehatan Server</h3>
                        <p className="text-slate-400 text-xs mt-0.5">Metrik konsumsi resource hardware server Node/NextJS.</p>
                      </div>

                      <div className="flex flex-col gap-4">
                        {/* CPU meter */}
                        <div className="flex flex-col gap-1.5 relative group/meter cursor-pointer">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-400">Beban CPU (4 Cores)</span>
                            <span className="text-teal-600 font-bold">12%</span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-850 rounded-full overflow-hidden border border-slate-800/40 relative">
                            <div className="h-full bg-teal-500 rounded-full" style={{ width: "12%" }} />
                          </div>
                        </div>

                        {/* Memory meter */}
                        <div className="flex flex-col gap-1.5 relative group/meter cursor-pointer">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-400">RAM Terpakai (512MB Limit)</span>
                            <span className="text-blue-600 font-bold">48%</span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-850 rounded-full overflow-hidden border border-slate-800/40 relative">
                            <div className="h-full bg-blue-500 rounded-full" style={{ width: "48%" }} />
                          </div>
                        </div>

                        {/* DB Read/Write Latency */}
                        <div className="flex flex-col gap-1.5 relative group/meter cursor-pointer">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-400">SQLite DB Read/Write Latency</span>
                            <span className="text-purple-600 font-bold">2.4 ms</span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-850 rounded-full overflow-hidden border border-slate-800/40 relative">
                            <div className="h-full bg-purple-500 rounded-full" style={{ width: "18%" }} />
                          </div>
                        </div>
                      </div>

                      {/* SQLite DB Row Counts */}
                      <div className="border-t border-slate-800/80 pt-5 flex flex-col gap-4">
                        <div>
                          <h4 className="font-bold text-slate-200 text-xs">Telemetri SQLite Database</h4>
                          <p className="text-[10px] text-slate-400">Akumulasi jumlah record data dari database `dev.db`.</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div className="p-3 bg-slate-850/40 border border-slate-800 rounded-xl flex flex-col gap-1.5 shadow-inner">
                            <span className="text-[10px] text-slate-400">Total Pasien</span>
                            <span className="text-base font-black text-slate-100 font-mono">{patients.length}</span>
                          </div>
                          <div className="p-3 bg-slate-850/40 border border-slate-800 rounded-xl flex flex-col gap-1.5 shadow-inner">
                            <span className="text-[10px] text-slate-400">Total Transaksi</span>
                            <span className="text-base font-black text-slate-100 font-mono">{payments.length}</span>
                          </div>
                          <div className="p-3 bg-slate-850/40 border border-slate-800 rounded-xl flex flex-col gap-1.5 shadow-inner">
                            <span className="text-[10px] text-slate-400">Total Rumah Sakit</span>
                            <span className="text-base font-black text-slate-100 font-mono">{hospitals.length}</span>
                          </div>
                          <div className="p-3 bg-slate-850/40 border border-slate-800 rounded-xl flex flex-col gap-1.5 shadow-inner">
                            <span className="text-[10px] text-slate-400">Total User</span>
                            <span className="text-base font-black text-slate-100 font-mono">{users.length}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Server console simulation */}
                    <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-3xl flex flex-col gap-4 shadow-sm">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-bold text-slate-100 text-base">Server Console Logs Feed</h3>
                          <p className="text-slate-400 text-xs mt-0.5">Aliran log aktivitas API global server NextJS secara real-time.</p>
                        </div>
                        <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider animate-pulse">
                          Active Stream
                        </span>
                      </div>
                      
                      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 font-mono text-[10px] leading-normal flex flex-col gap-3 min-h-[300px] max-h-[340px] overflow-y-auto shadow-inner text-slate-300">
                        <div className="flex items-start gap-2.5">
                          <span className="text-emerald-500 font-bold">[SUCCESS]</span>
                          <span className="text-slate-500 font-bold shrink-0">{new Date().toISOString()}</span>
                          <span className="text-slate-100">POST /api/finpay/callback - Status Code 200 OK</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <span className="text-blue-500 font-bold">[INFO]</span>
                          <span className="text-slate-550 font-bold shrink-0">{new Date().toISOString()}</span>
                          <span className="text-slate-100">GET /api/kiosk/find-patient?type=RM&value=123456 - Found Patient</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <span className="text-blue-500 font-bold">[INFO]</span>
                          <span className="text-slate-555 font-bold shrink-0">{new Date().toISOString()}</span>
                          <span className="text-slate-100">GET /api/admin/dashboard-stats - Global dashboard telemetry loaded</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <span className="text-amber-500 font-bold">[WARN]</span>
                          <span className="text-slate-550 font-bold shrink-0">{new Date().toISOString()}</span>
                          <span className="text-slate-100">DB connection pool utilizing SQLite fallback mode due to high concurrency lock</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <span className="text-emerald-500 font-bold">[SUCCESS]</span>
                          <span className="text-slate-550 font-bold shrink-0">{new Date().toISOString()}</span>
                          <span className="text-slate-100">GET /api/admin/hospitals - Retrieved {hospitals.length} partner hospital directories</span>
                        </div>
                        {payments.length > 0 && (
                          <div className="flex items-start gap-2.5">
                            <span className="text-emerald-500 font-bold">[SUCCESS]</span>
                            <span className="text-slate-500 font-bold shrink-0">{payments[0]?.createdAt ? new Date(payments[0].createdAt).toISOString() : new Date().toISOString()}</span>
                            <span className="text-slate-100">Finpay transaction ID `{payments[0].transactionId}` callback completed with value {formatRupiah(payments[0].amount)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "super_hospital" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Manajemen Rumah Sakit</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama RS</th>
                          <th className="px-5 py-3.5">Alamat</th>
                          <th className="px-5 py-3.5">Telepon</th>
                          <th className="px-5 py-3.5">Email</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {hospitals.map((h) => (
                          <tr key={h.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{h.name}</td>
                            <td className="px-5 py-3.5 text-slate-350">{h.address}</td>
                            <td className="px-5 py-3.5 font-mono text-slate-400">{h.phone || "-"}</td>
                            <td className="px-5 py-3.5 font-mono text-slate-400">{h.email || "-"}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${h.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                                {h.isActive ? "Aktif" : "Nonaktif"}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right flex justify-end gap-2">
                              <button
                                onClick={() => toggleHospitalStatus(h)}
                                className={`px-2 py-1 rounded text-[10px] font-bold border transition-colors ${h.isActive ? "border-amber-500/30 text-amber-400 hover:bg-amber-500/10" : "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"}`}
                              >
                                {h.isActive ? "Nonaktifkan" : "Aktifkan"}
                              </button>
                              <button
                                onClick={() => {
                                  setEditingItem(h);
                                  setFormHospital({
                                    name: h.name,
                                    address: h.address,
                                    phone: h.phone || "",
                                    email: h.email || "",
                                    logo: h.logo || "",
                                    isActive: h.isActive
                                  });
                                  setModalType("hospital");
                                }}
                                className="p-1.5 rounded hover:bg-slate-800 text-teal-400"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteItem("hospitals", h.id)}
                                className="p-1.5 rounded hover:bg-slate-800 text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {hospitals.length === 0 && (
                          <tr>
                            <td colSpan={6} className="text-center py-6 text-slate-500">Belum ada data rumah sakit.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "super_users" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Manajemen User Sistem</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama</th>
                          <th className="px-5 py-3.5">Email</th>
                          <th className="px-5 py-3.5">Role</th>
                          <th className="px-5 py-3.5">Rumah Sakit</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {users.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{u.name}</td>
                            <td className="px-5 py-3.5 font-mono text-slate-400">{u.email}</td>
                            <td className="px-5 py-3.5">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
                                {u.role}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-slate-300 font-medium">
                              {u.hospital ? u.hospital.name : (
                                <span className="text-slate-500 italic">Semua Rumah Sakit</span>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-right flex justify-end gap-2">
                              <button
                                onClick={() => {
                                  setEditingItem(u);
                                  setFormUser({ name: u.name, email: u.email, password: u.password || "", role: u.role, hospitalId: u.hospitalId || "" });
                                  setModalType("user");
                                }}
                                className="p-1.5 rounded hover:bg-slate-800 text-teal-400"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteItem("users", u.id)}
                                className="p-1.5 rounded hover:bg-slate-800 text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "super_payment" && (
                <div className="bg-slate-900 border border-slate-850 p-8 rounded-3xl max-w-xl mx-auto w-full">
                  <h3 className="font-bold text-white text-base mb-4">Payment Gateway Finpay</h3>
                  <form onSubmit={(e) => { e.preventDefault(); alert("Kredensial Finpay berhasil diupdate!"); }} className="flex flex-col gap-4 text-xs">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-slate-400 uppercase">Finpay Merchant ID</label>
                      <input
                        type="text"
                        value={paymentConfig.merchantId}
                        onChange={(e) => setPaymentConfig({ ...paymentConfig, merchantId: e.target.value })}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-teal-500 font-mono"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-slate-400 uppercase">Secret / API Key</label>
                      <input
                        type="password"
                        value={paymentConfig.apiKey}
                        onChange={(e) => setPaymentConfig({ ...paymentConfig, apiKey: e.target.value })}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-teal-500 font-mono"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-slate-400 uppercase">Environment</label>
                      <select
                        value={paymentConfig.environment}
                        onChange={(e) => setPaymentConfig({ ...paymentConfig, environment: e.target.value })}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-teal-500"
                      >
                        <option value="Sandbox">Sandbox (Testing)</option>
                        <option value="Production">Production (Live)</option>
                      </select>
                    </div>
                    <button type="submit" className="py-3.5 bg-teal-500 text-slate-950 font-bold rounded-xl text-xs mt-2">
                      Simpan Kredensial
                    </button>
                  </form>
                </div>
              )}

              {activeTab === "super_kiosks" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Manajemen Terminal Kiosk</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama Terminal</th>
                          <th className="px-5 py-3.5">Lokasi</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {kiosks.map((k) => (
                          <tr key={k.id} className="hover:bg-slate-850/40">
                            <td className="px-5 py-3.5 font-bold text-white">{k.deviceName}</td>
                            <td className="px-5 py-3.5 text-slate-350">{k.location}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${k.status === "ONLINE" ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                                {k.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                onClick={() => triggerRestartKiosk(k.id)}
                                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold"
                              >
                                Send Restart
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "super_audit" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Audit Trail Sistem</h3>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">User</th>
                          <th className="px-5 py-3.5">Aksi</th>
                          <th className="px-5 py-3.5">Detail</th>
                          <th className="px-5 py-3.5 font-mono">Waktu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {auditLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-850/40 text-slate-300">
                            <td className="px-5 py-3.5 font-bold">{log.user}</td>
                            <td className="px-5 py-3.5 text-teal-400 font-mono font-bold">{log.action}</td>
                            <td className="px-5 py-3.5">{log.details}</td>
                            <td className="px-5 py-3.5 font-mono">{log.time}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "super_backup" && (
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col gap-6">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-white text-base">Backup & Restore SQLite Database</h3>
                    <button
                      onClick={handleBackupDb}
                      className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5"
                    >
                      <Server className="w-3.5 h-3.5" />
                      <span>Backup Sekarang</span>
                    </button>
                  </div>
                  <div className="overflow-x-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                          <th className="px-5 py-3.5">Nama File Backup</th>
                          <th className="px-5 py-3.5">Ukuran</th>
                          <th className="px-5 py-3.5">Tanggal Dibuat</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {backups.map((b) => (
                          <tr key={b.id} className="hover:bg-slate-850/40 text-slate-300">
                            <td className="px-5 py-3.5 font-mono font-bold text-teal-400">{b.filename}</td>
                            <td className="px-5 py-3.5">{b.size}</td>
                            <td className="px-5 py-3.5 font-mono">{b.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "super_settings" && (
                <div className="bg-slate-900 border border-slate-850 p-8 rounded-3xl max-w-xl mx-auto w-full">
                  <h3 className="font-bold text-white text-base mb-4">Pengaturan Global Sistem</h3>
                  <form onSubmit={(e) => { e.preventDefault(); alert("Pengaturan berhasil disimpan!"); }} className="flex flex-col gap-4 text-xs">
                    <div className="flex items-center justify-between p-4 bg-slate-950 rounded-xl border border-slate-800">
                      <div>
                        <span className="font-bold text-white block text-sm">Mode Pemeliharaan (Maintenance)</span>
                        <span className="text-slate-500 text-[10px]">Tampilkan halaman offline di terminal Kiosk.</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={systemConfig.maintenanceMode}
                        onChange={(e) => setSystemConfig({ ...systemConfig, maintenanceMode: e.target.checked })}
                        className="w-5 h-5 rounded border-slate-800 text-teal-500 bg-slate-900"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-slate-400 uppercase">Bahasa Sistem</label>
                      <select
                        value={systemConfig.language}
                        onChange={(e) => setSystemConfig({ ...systemConfig, language: e.target.value })}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none"
                      >
                        <option value="Indonesia">Bahasa Indonesia</option>
                        <option value="English">English</option>
                      </select>
                    </div>
                    <button type="submit" className="py-3.5 bg-teal-500 text-slate-950 font-bold rounded-xl text-xs mt-2">
                      Simpan Pengaturan
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* MODAL: ADD PATIENT FOR STAFF */}
      {showAddPatientModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-8 max-h-[90vh] overflow-y-auto relative shadow-2xl">
            <button
              onClick={() => setShowAddPatientModal(false)}
              className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white rounded-xl bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="mb-6">
              <h3 className="text-xl font-bold text-white">Daftarkan Pasien Baru</h3>
              <p className="text-slate-400 text-xs mt-1">Registrasi pasien baru di loket pendaftaran rumah sakit.</p>
            </div>
            <form onSubmit={handleAddPatient} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-400 uppercase">Nama Lengkap Pasien</label>
                <input
                  type="text"
                  value={newPatient.name}
                  onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                  placeholder="Nama Lengkap"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-teal-500"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-400 uppercase">No Rekam Medis (RM)</label>
                  <input
                    type="text"
                    value={newPatient.medicalRecordNumber}
                    onChange={(e) => setNewPatient({ ...newPatient, medicalRecordNumber: e.target.value })}
                    placeholder="RM: XX-XX-XX"
                    className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-400 uppercase">NIK Pasien (KTP)</label>
                  <input
                    type="text"
                    value={newPatient.nik}
                    onChange={(e) => setNewPatient({ ...newPatient, nik: e.target.value })}
                    placeholder="16 Digit NIK"
                    className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-400 uppercase">Asuransi / Penjamin</label>
                  <select
                    value={newPatient.insuranceType}
                    onChange={(e) => setNewPatient({ ...newPatient, insuranceType: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none"
                  >
                    <option value="Pribadi (Bayar Mandiri)">Pribadi (Bayar Mandiri)</option>
                    <option value="BPJS Kesehatan">BPJS Kesehatan</option>
                    <option value="Non BPJS Kesehatan">Non BPJS Kesehatan</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-400 uppercase">No WhatsApp / HP</label>
                  <input
                    type="text"
                    value={newPatient.phone}
                    onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                    placeholder="08XXXXXXXX"
                    className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-400 uppercase">Alamat Lengkap</label>
                <input
                  type="text"
                  value={newPatient.address}
                  onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                  placeholder="DKI Jakarta"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-teal-400 to-blue-500 text-slate-950 font-bold rounded-xl text-xs mt-4"
              >
                Daftarkan Pasien
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PATIENT BILL DETAILS */}
      {showDetailModal && selectedPatientForDetail && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-8 relative shadow-2xl overflow-y-auto max-h-[90vh]">
            <button
              onClick={() => {
                setShowDetailModal(false);
                setSelectedPatientForDetail(null);
              }}
              className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white rounded-xl bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="mb-6">
              <h3 className="text-lg font-bold text-white">Detail Rincian Tagihan</h3>
              <p className="text-slate-400 text-xs mt-1">
                Informasi detail tagihan dan status pembayaran untuk pasien <b>{selectedPatientForDetail.name}</b> (RM: {selectedPatientForDetail.medicalRecordNumber}).
              </p>
            </div>

            <div className="flex flex-col gap-6 text-xs text-slate-300">
              {/* Profile Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-850">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">Nama Pasien</span>
                  <span className="text-white font-bold text-sm">{selectedPatientForDetail.name}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">No RM</span>
                  <span className="text-teal-400 font-mono text-sm">{selectedPatientForDetail.medicalRecordNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">NIK</span>
                  <span className="text-slate-300 font-mono text-sm">{selectedPatientForDetail.nik}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">Penjamin</span>
                  <span className="text-slate-300 text-sm">{selectedPatientForDetail.insuranceType}</span>
                </div>
              </div>

              {/* Bills List */}
              <div className="flex flex-col gap-4">
                <h4 className="font-bold text-white uppercase text-[10px] tracking-wider">Daftar Invoice / Tagihan</h4>
                {(!selectedPatientForDetail.bills || selectedPatientForDetail.bills.length === 0) ? (
                  <div className="text-center py-8 bg-slate-950 rounded-2xl border border-slate-850 text-slate-500">
                    Belum ada tagihan terbit untuk pasien ini.
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {selectedPatientForDetail.bills.map((b: any) => (
                      <div key={b.id} className="bg-slate-950 border border-slate-850 rounded-2xl p-5 flex flex-col gap-3">
                        <div className="flex justify-between items-start gap-4 pb-3 border-b border-slate-800">
                          <div>
                            <span className="font-mono font-bold text-white text-sm block">{b.invoiceNumber}</span>
                            <span className="text-[10px] text-slate-500 block mt-0.5">Diterbitkan pada {new Date(b.createdAt).toLocaleString("id-ID")}</span>
                          </div>
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${b.status === "PAID"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}>
                            {b.status === "PAID" ? "LUNAS (PAID)" : "BELUM LUNAS (UNPAID)"}
                          </span>
                        </div>

                        {/* Items inside this bill */}
                        <div className="flex flex-col gap-1.5 text-[10px] text-slate-350">
                          <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block mb-1">Rincian Tindakan / Layanan</span>
                          {(!b.items || b.items.length === 0) ? (
                            <span className="text-slate-550 italic">Tidak ada rincian tindakan.</span>
                          ) : (
                            <div className="flex flex-col gap-1.5 pl-1.5">
                              {b.items.map((item: any, idx: number) => (
                                <div key={item.id || idx} className="flex justify-between items-center bg-slate-900/50 px-3 py-2 rounded-xl border border-slate-850/50">
                                  <div>
                                    <span className="font-semibold text-white block">{item.serviceName}</span>
                                    <span className="text-[9px] text-slate-400 font-mono mt-0.5 block">{formatRupiah(item.price)} x {item.qty}</span>
                                  </div>
                                  <span className="font-bold text-teal-400 font-mono">{formatRupiah(item.subtotal)}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Payments inside this bill */}
                        {b.payments && b.payments.length > 0 && (
                          <div className="mt-2 pt-3 border-t border-slate-800 flex flex-col gap-2 bg-slate-900/40 p-3 rounded-xl">
                            <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block">Detail Transaksi Pembayaran</span>
                            {b.payments.map((p: any) => (
                              <div key={p.id} className="flex justify-between items-start text-xs border-b border-slate-800 last:border-0 pb-2 last:pb-0">
                                <div>
                                  <span className="text-white block font-semibold">{p.paymentMethod}</span>
                                  <span className="text-[9px] text-slate-500 font-mono block">Ref: {p.finpayReference || "-"}</span>
                                  <span className="text-[9px] text-slate-500 block">ID: {p.transactionId}</span>
                                </div>
                                <div className="text-right">
                                  <span className="font-bold text-emerald-400 block">{formatRupiah(p.amount)}</span>
                                  <span className="text-[9px] text-slate-400">{new Date(p.paymentTime).toLocaleString("id-ID")}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-800 text-xs">
                          <span className="text-slate-450 font-bold uppercase tracking-wider text-[9px]">Total Seluruhnya:</span>
                          <span className="font-extrabold text-white text-sm font-mono bg-teal-500/10 text-teal-300 px-2.5 py-1 rounded border border-teal-500/20">{formatRupiah(b.totalAmount)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end mt-8">
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedPatientForDetail(null);
                }}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-colors text-xs"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD BILL FOR STAFF */}
      {showAddBillModal && selectedPatientForBill && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 relative shadow-2xl">
            <button
              onClick={() => {
                setShowAddBillModal(false);
                setSelectedPatientForBill(null);
                setNewBill({ serviceIds: [] });
              }}
              className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white rounded-xl bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="mb-6">
              <h3 className="text-lg font-bold text-white">Terbitkan Tagihan Baru (Satu Invoice)</h3>
              <p className="text-slate-400 text-xs mt-1">
                Pilih satu atau beberapa layanan tindakan/obat untuk pasien <b>{selectedPatientForBill.name}</b> (RM: {selectedPatientForBill.medicalRecordNumber}) yang akan digabungkan ke dalam <b>satu invoice</b>.
              </p>
            </div>
            <form onSubmit={handleAddBillToPatient} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-2">
                <label className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Pilih Pelayanan / Obat / Tindakan (Bisa Pilih Banyak)</label>
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 max-h-60 overflow-y-auto flex flex-col gap-2.5">
                  {services.filter((s: any) => s.isActive).map((s) => {
                    const isChecked = newBill.serviceIds.includes(s.id);
                    return (
                      <label key={s.id} className="flex items-center gap-3 cursor-pointer text-slate-350 hover:text-white transition-colors py-0.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setNewBill({
                                serviceIds: newBill.serviceIds.filter(id => id !== s.id)
                              });
                            } else {
                              setNewBill({
                                serviceIds: [...newBill.serviceIds, s.id]
                              });
                            }
                          }}
                          className="w-4.5 h-4.5 rounded bg-slate-900 border-slate-800 text-teal-500 focus:ring-0 focus:ring-offset-0"
                        />
                        <div className="flex flex-col">
                          <span className="font-semibold text-xs">{s.name}</span>
                          <span className="text-[10px] text-teal-400 mt-0.5">{formatRupiah(s.price)}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {newBill.serviceIds.length > 0 && (
                <div className="bg-slate-950/50 border border-slate-850/80 rounded-xl p-3 flex justify-between items-center text-xs">
                  <span className="text-slate-450 font-semibold">{newBill.serviceIds.length} Layanan Terpilih</span>
                  <span className="font-extrabold text-white">
                    Total: {formatRupiah(
                      services
                        .filter((s: any) => newBill.serviceIds.includes(s.id))
                        .reduce((sum, s) => sum + s.price, 0)
                    )}
                  </span>
                </div>
              )}

              <button type="submit" className="w-full py-3.5 bg-gradient-to-r from-teal-400 to-blue-500 text-slate-950 font-bold rounded-xl text-xs mt-2 cursor-pointer">
                Kirim Tagihan ke Kiosk
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CRUD GENERAL POPUP */}
      {modalType && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 relative shadow-2xl text-xs">
            <button
              onClick={() => { setModalType(null); setEditingItem(null); }}
              className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white rounded-xl bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-bold text-white mb-6 uppercase">
              {editingItem ? "Edit Data" : "Tambah Data baru"} - {modalType}
            </h3>
            <form onSubmit={handleCreateOrUpdate} className="flex flex-col gap-4 text-xs">
              {modalType === "category" && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Nama Kategori</label>
                    <input
                      type="text"
                      value={formCategory.name}
                      onChange={(e) => setFormCategory({ ...formCategory, name: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Poli Klinik</label>
                    <select
                      value={formCategory.poliId || ""}
                      onChange={(e) => setFormCategory({ ...formCategory, poliId: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none"
                      required
                    >
                      <option value="">-- Pilih Poli Klinik --</option>
                      {polis.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {modalType === "service" && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Nama Layanan</label>
                    <input
                      type="text"
                      value={formService.name}
                      onChange={(e) => setFormService({ ...formService, name: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Tarif Resmi</label>
                    <input
                      type="number"
                      value={formService.price}
                      onChange={(e) => setFormService({ ...formService, price: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Kategori</label>
                    <select
                      value={formService.categoryId}
                      onChange={(e) => setFormService({ ...formService, categoryId: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name} ({c.poli?.name || "-"})</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {modalType === "poli" && (
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-400">Nama Poli Klinik</label>
                  <input
                    type="text"
                    value={formPoli.name}
                    onChange={(e) => setFormPoli({ name: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    required
                  />
                </div>
              )}

              {modalType === "doctor" && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Nama Dokter</label>
                    <input
                      type="text"
                      value={formDoctor.name}
                      onChange={(e) => setFormDoctor({ ...formDoctor, name: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Poliklinik</label>
                    <select
                      value={formDoctor.poliId}
                      onChange={(e) => setFormDoctor({ ...formDoctor, poliId: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    >
                      {polis.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {modalType === "schedule" && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Pilih Dokter</label>
                    <select
                      value={formSchedule.doctorId}
                      onChange={(e) => setFormSchedule({ ...formSchedule, doctorId: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    >
                      {doctors.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Hari Kerja</label>
                    <select
                      value={formSchedule.day}
                      onChange={(e) => setFormSchedule({ ...formSchedule, day: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    >
                      {["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"].map((day) => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Jam Praktek (Range)</label>
                    <input
                      type="text"
                      value={formSchedule.timeRange}
                      onChange={(e) => setFormSchedule({ ...formSchedule, timeRange: e.target.value })}
                      placeholder="e.g. 08:00 - 12:00"
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      required
                    />
                  </div>
                </>
              )}

              {modalType === "room" && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Nama Ruangan / Bed</label>
                    <input
                      type="text"
                      value={formRoom.name}
                      onChange={(e) => setFormRoom({ ...formRoom, name: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Kelas Kamar</label>
                    <select
                      value={formRoom.classId}
                      onChange={(e) => setFormRoom({ ...formRoom, classId: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    >
                      {roomClasses.map((rc: any) => (
                        <option key={rc.id} value={rc.id}>{rc.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Tarif Resmi</label>
                    <input
                      type="number"
                      value={formRoom.price}
                      onChange={(e) => setFormRoom({ ...formRoom, price: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      required
                    />
                  </div>
                </>
              )}

              {modalType === "roomClass" && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Nama Kelas</label>
                    <input
                      type="text"
                      value={formRoomClass.name}
                      onChange={(e) => setFormRoomClass({ ...formRoomClass, name: e.target.value })}
                      placeholder="Contoh: VIP, Kelas 1, dsb."
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      required
                    />
                  </div>
                </>
              )}

              {modalType === "user" && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Nama Pengguna</label>
                    <input
                      type="text"
                      value={formUser.name}
                      onChange={(e) => setFormUser({ ...formUser, name: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Email Address</label>
                    <input
                      type="email"
                      value={formUser.email}
                      onChange={(e) => setFormUser({ ...formUser, email: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Password</label>
                    <input
                      type="text"
                      value={formUser.password}
                      onChange={(e) => setFormUser({ ...formUser, password: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      required={!editingItem}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Hak Akses / Role</label>
                    <select
                      value={formUser.role}
                      onChange={(e) => setFormUser({ ...formUser, role: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    >
                      <option value="STAFF">STAFF (Staf Operasional)</option>
                      <option value="ADMIN">ADMIN (Administrasi RS)</option>
                      <option value="SUPER_ADMIN">SUPER_ADMIN (Superadmin)</option>
                      <option value="KIOSK">KIOSK (Device Kiosk Mandiri)</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Rumah Sakit</label>
                    <select
                      value={formUser.hospitalId}
                      onChange={(e) => setFormUser({ ...formUser, hospitalId: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    >
                      <option value="">-- Tanpa Rumah Sakit (Super Admin) --</option>
                      {hospitals.map((h) => (
                        <option key={h.id} value={h.id}>{h.name}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {modalType === "hospital" && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Nama Rumah Sakit</label>
                    <input
                      type="text"
                      value={formHospital.name}
                      onChange={(e) => setFormHospital({ ...formHospital, name: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Alamat Lengkap</label>
                    <input
                      type="text"
                      value={formHospital.address}
                      onChange={(e) => setFormHospital({ ...formHospital, address: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Nomor Telepon</label>
                    <input
                      type="text"
                      value={formHospital.phone}
                      onChange={(e) => setFormHospital({ ...formHospital, phone: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Email Rumah Sakit</label>
                    <input
                      type="email"
                      value={formHospital.email}
                      onChange={(e) => setFormHospital({ ...formHospital, email: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Logo Rumah Sakit *</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setFormHospital({ ...formHospital, logo: reader.result as string });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-[11px]"
                      required={!editingItem}
                    />
                    {formHospital.logo && (
                      <div className="mt-2 flex items-center gap-3 bg-slate-950 border border-slate-850 p-2.5 rounded-2xl">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={formHospital.logo} alt="Preview Logo" className="w-10 h-10 object-contain rounded bg-slate-900 border border-slate-800" />
                        <span className="text-[10px] text-slate-500 font-mono overflow-hidden text-ellipsis">Logo terpilih</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-400">Status</label>
                    <select
                      value={formHospital.isActive ? "true" : "false"}
                      onChange={(e) => setFormHospital({ ...formHospital, isActive: e.target.value === "true" })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    >
                      <option value="true">Aktif</option>
                      <option value="false">Nonaktif</option>
                    </select>
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-teal-400 to-blue-500 text-slate-950 font-bold rounded-xl mt-4 hover:scale-[1.01] transition-transform"
              >
                Simpan Perubahan
              </button>
            </form>
          </div>
        </div>
      )}

      {/* THERMAL RECEIPT REPRINT POPUP */}
      {reprintPayment && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 relative shadow-2xl flex flex-col items-center">
            <button
              onClick={() => setReprintPayment(null)}
              className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white rounded-xl bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-bold text-white text-base mb-6 text-center self-start flex items-center gap-1.5">
              <Printer className="w-5 h-5 text-teal-400" />
              <span>Salinan Cetak Ulang Struk</span>
            </h3>

            {/* Reprint layout */}
            <div className="w-full bg-white text-slate-950 rounded-2xl p-6 shadow-2xl relative border-t-8 border-teal-400 overflow-hidden font-mono text-[10px] leading-tight select-text">
              <div className="text-center pb-3 border-b border-dashed border-slate-300">
                <h3 className="font-extrabold text-[11px] uppercase tracking-wider">{hospitalProfile.name}</h3>
                <p className="text-[8px] text-slate-500">{hospitalProfile.address}</p>
                <p className="text-[8px] text-slate-500">SALINAN REPRINT RESMI</p>
              </div>

              <div className="py-2.5 border-b border-dashed border-slate-300 flex flex-col gap-1">
                <div className="flex justify-between">
                  <span>INVOICE:</span>
                  <span className="font-bold">{reprintPayment.bill?.invoiceNumber || "INV/UNKNOWN"}</span>
                </div>
                <div className="flex justify-between">
                  <span>TANGGAL:</span>
                  <span>{new Date(reprintPayment.createdAt).toLocaleDateString("id-ID")}</span>
                </div>
                <div className="flex justify-between">
                  <span>METODE:</span>
                  <span className="font-bold">{reprintPayment.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span>NAMA PASIEN:</span>
                  <span className="font-bold">{reprintPayment.bill?.patient?.name || "Pasien Mandiri"}</span>
                </div>
              </div>

              <div className="py-2.5 border-b border-dashed border-slate-300 flex flex-col gap-1.5">
                <span className="font-bold text-[8px] uppercase tracking-wider text-slate-500 font-bold">PELAYANAN</span>
                <div className="flex justify-between font-bold">
                  <span>Biaya Medis & Tindakan</span>
                  <span>{formatRupiah(reprintPayment.amount)}</span>
                </div>
              </div>

              <div className="py-2.5 flex justify-between font-black text-slate-100 text-[11px]">
                <span>TOTAL LUNAS:</span>
                <span>{formatRupiah(reprintPayment.amount)}</span>
              </div>

              <div className="text-center pt-3 border-t border-slate-200 flex flex-col items-center">
                <span className="text-[8px] text-slate-400 block tracking-widest">{reprintPayment.transactionId}</span>
                <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider mt-1.5">Dicetak Ulang oleh Staf RS</span>
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full mt-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold text-xs tracking-wider transition-colors inline-flex items-center justify-center gap-1.5 shadow-md active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Simulasikan Print Thermal</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
