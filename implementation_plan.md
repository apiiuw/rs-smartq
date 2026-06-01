# Implementation Plan: Restructured Flow & 4-Tier Role Layout

We will restructure the application layout, user navigation, database schemas, and kiosk interactions to meet the user's specific role organization and flow requirements.

## 1. Kiosk Restructure (Kiosk Pembayaran Cepat Mandiri)
- **Home/Welcome Screen (Step 0)**: Introduce a clean, entry-level screen with two giant touchscreen buttons:
  - **Pendaftaran Pasien** (Daftar Pasien Baru)
  - **Pembayaran Pasien** (Cari Data Pasien & Tagihan)
- **Self Service Flow**:
  - Pendaftaran Pasien will lead directly to the patient registration form. After successful registration, it displays the success screen with the new No. RM, instructions to meet the staff for examination, and a "Selesai" button returning to Step 0.
  - Pembayaran Pasien will lead to the Patient ID input screen (No. RM/NIK), search active bills, select payment methods, show payment QR/VA, check payment status (which auto-completes via Finpay simulated webhook), and print/email the final receipt.
- **Removed Menu**: No "Verifikasi Pembayaran" exists on the client or admin panel since Finpay handles transaction updates automatically via simulated webhook.

## 2. Sidebar Navigation Restructure (`src/app/dashboard/page.tsx`)
The sidebar and main workspace will be rewritten to cleanly split operations between three roles with nested groups:

### A. Admin Staff RS (`STAFF`)
- **Dashboard**: Simplified view of daily patient check-ins, active queues, and fast links.
- **Pendaftaran Pasien**: A dedicated form to register new patients.
- **Data Pasien**: Patient list with their NIK, insurance details, and quick billing overview.
- **Antrian**: Real-time queue view with "Panggil Pasien" (Calling) and "Selesai" (Completed) status toggle buttons.
- **Jadwal Dokter**: Read-only doctor list & schedules lookup.
- **Poli**: Read-only list of polyclinics.
- **Layanan**: Read-only actions & price list database.
- **Tagihan**: Select a patient to view active bills or create a new invoice/itemized bills.
- **Cetak Dokumen**: Reprint and simulator for thermal receipts.

### B. Administrasi RS (`ADMIN`)
- **Dashboard**: Financial analytics, statistics on patient trends, transaction counts, and a daily revenue telemetry chart.
- **Master Data**: Nested view to manage:
  - Kelola Kategori Layanan
  - Kelola Layanan
  - Kelola Poli
  - Kelola Dokter
  - Kelola Jadwal Dokter
  - Kelola Ruangan / Kamar
  - Kelola Tarif Layanan (direct price updates)
- **Keuangan**:
  - Rekap Pembayaran (payment methods split)
  - Settlement Finpay (simulated status checks)
  - Refund Transaksi (simulated refund requests)
  - Riwayat Pembayaran (detailed logs of transactions)
- **Laporan**: Patient lists, revenue graphs, services usage reports, and an Excel/PDF export generator.

### C. Superadmin (`SUPER_ADMIN`)
- **Dashboard Sistem**: Server status metrics (Mock CPU, memory usage, DB connection check, logs flow).
- **Rumah Sakit**: Edit hospital details (name, phone, address, logo).
- **User & Role**: Create, read, update, delete user accounts and roles (`STAFF`, `ADMIN`, `SUPER_ADMIN`).
- **Payment Gateway**: Edit Finpay API settings (Merchant ID, Secret, Endpoint Url).
- **Kiosk**: List of kiosk terminals, locations, online heartbeats, and restart action buttons.
- **Audit Log**: System-wide audit trails.
- **Backup Database**: Simulator to download SQLite DB dumps and restore backups.
- **Pengaturan Sistem**: Language, themes, and maintenance mode controls.

---

## 3. Database & Endpoint Integrations
We will create Next.js API Routes to perform the CRUD operations for all new entities (`Poli`, `Doctor`, `DoctorSchedule`, `Room`, `Queue`):
- `/api/admin/polis` (GET, POST, PUT, DELETE)
- `/api/admin/doctors` (GET, POST, PUT, DELETE)
- `/api/admin/schedules` (GET, POST, PUT, DELETE)
- `/api/admin/rooms` (GET, POST, PUT, DELETE)
- `/api/admin/queues` (GET, POST, PUT, DELETE)
- `/api/admin/users` (GET, POST, PUT, DELETE)

---

## 4. Verification Plan
- **Automated Compilation**: Run `npm run build` to verify no TypeScript or Next.js build errors.
- **Manual Role Auditing**: Log in as `staff@hospital.com`, `admin@hospital.com`, and `superadmin@hospital.com` to confirm that the layout and menus update dynamically and present the precise structures requested by the user.
- **Kiosk Walkthrough**: Verify `/kiosk` starts at Step 0, branches cleanly into Pendaftaran and Pembayaran, and functions securely.
