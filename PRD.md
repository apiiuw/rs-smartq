# PRODUCT REQUIREMENT DOCUMENT (PRD)
# Hospital Self Service Payment System
## Tech Stack
- Frontend: Next.js (App Router)
- Backend API: Next.js API Route / Server Actions
- Database: SQLite
- ORM: Prisma ORM
- Authentication: JWT / Session
- Payment Gateway: Finpay
- Deployment: VPS / Docker / PM2
- UI Framework: Tailwind CSS
- Printer Integration: Thermal Printer Support
---
# 1. OVERVIEW
## 1.1 Background
Sistem Hospital Self Service Payment merupakan solusi digital untuk mempermudah proses pembayaran rumah sakit secara mandiri melalui kiosk ataupun web application.
Pasien dapat:
- Melakukan identifikasi menggunakan No RM / NIK
- Melihat tagihan rumah sakit
- Memilih metode pembayaran
- Melakukan pembayaran cashless
- Mencetak bukti pembayaran secara mandiri
Sistem ini terintegrasi dengan:
- HIS / EMR Rumah Sakit
- Sistem Billing
- Payment Gateway Finpay
- QRIS
- Virtual Account
- E-Wallet
---
# 2. OBJECTIVES
## 2.1 Business Objectives
- Mengurangi antrean pembayaran rumah sakit
- Mempercepat proses administrasi pasien
- Mendukung cashless hospital
- Meningkatkan efisiensi operasional RS
- Mendukung layanan mandiri pasien
## 2.2 User Objectives
- Pembayaran cepat
- Tidak perlu antre panjang
- Transparansi biaya
- Multi payment method
- Bukti pembayaran otomatis
---
# 3. USER ROLES
## 3.1 Super Admin
Hak akses:
- Manage seluruh rumah sakit
- Manage user admin
- Monitoring transaksi
- View analytics
- Setting payment gateway
- Setting kiosk
## 3.2 Admin Rumah Sakit
Hak akses:
- View transaksi
- Manage tagihan
- Sinkronisasi data pasien
- Reprint struk
- Monitoring payment status
## 3.3 Operator
Hak akses:
- Monitoring kiosk
- Bantuan pasien
- Reprint struk
## 3.4 Patient (Guest)
Hak akses:
- Input No RM / NIK
- View billing
- Payment
- Print receipt
---
# 4. CORE FEATURES
## 4.1 Patient Identification
### Description
Pasien melakukan identifikasi menggunakan:
- Nomor Rekam Medis
- NIK
- Nomor Antrian
### Flow
1. Input nomor identitas
2. Sistem validasi data
3. Ambil data pasien dari database/HIS
4. Tampilkan data pasien
### Fields
- Patient Name
- No RM
- NIK
- Poli
- Dokter
- Status BPJS/Asuransi
- Tagihan Aktif
---
## 4.2 Billing Inquiry
### Description
Menampilkan detail tagihan pasien.
### Features
- Detail layanan
- Total tagihan
- Status asuransi
- Bayar penuh
- Bayar sebagian
### Billing Components
- Administrasi
- Konsultasi dokter
- Obat
- Tindakan
- Laboratorium
- Radiologi
---
## 4.3 Payment Method
### Supported Payments
#### Finpay Integration
- QRIS
- Virtual Account
- Credit Card
- Debit Card
- E-Wallet
### Payment Flow
1. User pilih metode pembayaran
2. Generate payment request ke Finpay
3. Generate QR / VA Number
4. User melakukan pembayaran
5. Finpay callback webhook
6. Update payment status
---
## 4.4 Payment Processing
### Features
- Real-time payment status
- Auto refresh payment
- Payment timeout
- Payment success animation
- Retry payment
### Status
- Pending
- Paid
- Failed
- Expired
- Cancelled
---
## 4.5 Receipt & Invoice
### Features
- Print thermal receipt
- Download PDF receipt
- Send receipt email
- QR verification
### Receipt Data
- Invoice Number
- Transaction ID
- Patient Name
- Payment Method
- Total Amount
- Transaction Time
- Paid Status
---
## 4.6 Dashboard Monitoring
### Features
- Total transaksi
- Total revenue
- Pending payment
- Failed payment
- Daily transactions
- Payment analytics
- Device status kiosk
---
## 4.7 Kiosk Management
### Features
- Kiosk online/offline status
- Remote monitoring
- Restart kiosk
- Device logs
- Printer status
- QR scanner status
---
# 5. SYSTEM FLOW
## Main Flow
1. Pasien datang
2. Input No RM / NIK
3. Sistem validasi pasien
4. Ambil tagihan
5. Pilih metode pembayaran
6. Redirect/generate QRIS
7. Payment success
8. Cetak struk
9. Update billing rumah sakit
---
# 6. DATABASE DESIGN (SQLite)
## Table: users
```sql
id
name
email
password
role
created_at
updated_at

Table: patients

id
medical_record_number
nik
name
phone
address
insurance_type
created_at
updated_at

Table: bills

id
patient_id
invoice_number
total_amount
remaining_amount
status
created_at
updated_at

Table: bill_items

id
bill_id
service_name
qty
price
subtotal
created_at

Table: payments

id
bill_id
transaction_id
payment_method
finpay_reference
amount
status
paid_at
created_at
updated_at

Table: kiosks

id
device_name
location
status
last_online
created_at

Table: payment_logs

id
payment_id
request_payload
response_payload
status
created_at

⸻

7. FINPAY INTEGRATION

7.1 Features

* Create transaction
* Payment callback
* Payment verification
* QRIS generation
* Virtual account generation

7.2 Required API

Create Payment

POST /api/finpay/create-payment

Callback Webhook

POST /api/finpay/callback

Check Status

GET /api/finpay/status/:id

⸻

8. NEXT.JS ARCHITECTURE

Frontend Structure

app/
├── login
├── dashboard
├── kiosk
├── patient
├── payment
├── receipt
├── api

Backend Structure

lib/
├── prisma.ts
├── finpay.ts
├── auth.ts
├── printer.ts

⸻

9. SECURITY

Security Features

* JWT Authentication
* HTTPS
* Encrypted payment payload
* Rate limiting
* Audit log
* Role based access
* Webhook signature validation

⸻

10. UI/UX REQUIREMENTS

Kiosk UI

* Fullscreen mode
* Touchscreen friendly
* Large button
* Multi language
* Accessibility support

Responsive

* Desktop
* Tablet
* Kiosk display
* Mobile monitoring

⸻

11. REPORTING

Reports

* Daily transaction
* Monthly revenue
* Payment success rate
* Kiosk usage
* Failed transaction report

