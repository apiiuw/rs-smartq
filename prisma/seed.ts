import { PrismaClient } from "../src/generated/client/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Start seeding...");

  // Clean DB
  await prisma.queue.deleteMany({});
  await prisma.doctorSchedule.deleteMany({});
  await prisma.doctor.deleteMany({});
  await prisma.room.deleteMany({});
  await prisma.roomClass.deleteMany({});
  await prisma.poli.deleteMany({});
  await prisma.paymentLog.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.billItem.deleteMany({});
  await prisma.bill.deleteMany({});
  await prisma.patient.deleteMany({});
  await prisma.kiosk.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.hospital.deleteMany({});

  // Seed Hospitals
  // hospital1 is now RS Paru Rotinsulu
  const hospital1 = await prisma.hospital.create({
    data: {
      name: "RS Paru Rotinsulu",
      address: "Jl. Bukit Dago No. 10, Bandung",
      phone: "022-2034446",
      email: "info@rotinsulu.org",
      logo: "/logo smartq.png",
      isActive: true,
    },
  });

  // hospital2 is now Rumah Sakit Harapan Sehat (will be empty of master data)
  const hospital2 = await prisma.hospital.create({
    data: {
      name: "Rumah Sakit Harapan Sehat",
      address: "Jl. Sudirman No. 123, Jakarta Selatan",
      phone: "021-5551234",
      email: "info@harapansehat.co.id",
      logo: "/logo smartq.png",
      isActive: true,
    },
  });

  // Seed Users
  const superadmin = await prisma.user.create({
    data: {
      name: "Super Admin Hospital",
      email: "superadmin@hospital.com",
      password: "admin123",
      role: "SUPER_ADMIN",
    },
  });

  // Default ADMIN at admin@hospital.com belongs to RS Paru Rotinsulu
  const adminRotinsulu = await prisma.user.create({
    data: {
      name: "Admin RS Paru Rotinsulu",
      email: "admin@hospital.com",
      password: "admin123",
      role: "ADMIN",
      hospitalId: hospital1.id,
    },
  });

  const staffRotinsulu = await prisma.user.create({
    data: {
      name: "Staff RS Paru Rotinsulu",
      email: "staff@hospital.com",
      password: "staff123",
      role: "STAFF",
      hospitalId: hospital1.id,
    },
  });

  // Explicit rotinsulu credentials
  await prisma.user.create({
    data: {
      name: "Admin RS Paru Rotinsulu",
      email: "admin@rotinsulu.com",
      password: "password123",
      role: "ADMIN",
      hospitalId: hospital1.id,
    },
  });

  await prisma.user.create({
    data: {
      name: "Staff RS Paru Rotinsulu",
      email: "staff@rotinsulu.com",
      password: "password123",
      role: "STAFF",
      hospitalId: hospital1.id,
    },
  });

  // Admin and Staff for RS Harapan Sehat (no master data seeded for this hospital)
  const adminHarapanSehat = await prisma.user.create({
    data: {
      name: "Admin RS Harapan Sehat",
      email: "admin@rsharapansehat.com",
      password: "password123",
      role: "ADMIN",
      hospitalId: hospital2.id,
    },
  });

  const staffHarapanSehat = await prisma.user.create({
    data: {
      name: "Staff RS Harapan Sehat",
      email: "staff@rsharapansehat.com",
      password: "password123",
      role: "STAFF",
      hospitalId: hospital2.id,
    },
  });

  const operator = await prisma.user.create({
    data: {
      name: "Operator Kiosk 1",
      email: "operator@hospital.com",
      password: "operator123",
      role: "OPERATOR",
      hospitalId: hospital1.id,
    },
  });

  // KIOSK accounts - used to authenticate kiosk terminals
  await prisma.user.create({
    data: {
      name: "Kiosk RS Paru Rotinsulu",
      email: "kiosk@rotinsulu.com",
      password: "kiosk123",
      role: "KIOSK",
      hospitalId: hospital1.id,
    },
  });

  await prisma.user.create({
    data: {
      name: "Kiosk RS Harapan Sehat",
      email: "kiosk@rsharapansehat.com",
      password: "kiosk123",
      role: "KIOSK",
      hospitalId: hospital2.id,
    },
  });

  console.log("Users and Hospitals seeded successfully.");

  // Seed Polyclinics (Poli) for RS Paru Rotinsulu
  const poliUmum = await prisma.poli.create({ data: { name: "Poli Umum", hospitalId: hospital1.id } });
  const poliJantung = await prisma.poli.create({ data: { name: "Poli Jantung", hospitalId: hospital1.id } });
  const poliMata = await prisma.poli.create({ data: { name: "Poli Mata", hospitalId: hospital1.id } });
  const poliAnak = await prisma.poli.create({ data: { name: "Poli Anak", hospitalId: hospital1.id } });

  console.log("Polyclinics seeded successfully.");

  // Seed Service Categories & Services for RS Paru Rotinsulu
  const catKonsultasi = await prisma.serviceCategory.create({
    data: { name: "Konsultasi", poliId: poliUmum.id, hospitalId: hospital1.id }
  });

  const catLaboratorium = await prisma.serviceCategory.create({
    data: { name: "Laboratorium", poliId: poliUmum.id, hospitalId: hospital1.id }
  });

  const catFarmasi = await prisma.serviceCategory.create({
    data: { name: "Farmasi", poliId: poliUmum.id, hospitalId: hospital1.id }
  });

  const catTindakan = await prisma.serviceCategory.create({
    data: { name: "Tindakan", poliId: poliJantung.id, hospitalId: hospital1.id }
  });

  await prisma.service.create({
    data: { name: "Konsultasi Dokter Umum", price: 100000, categoryId: catKonsultasi.id, hospitalId: hospital1.id }
  });

  await prisma.service.create({
    data: { name: "Konsultasi Dokter Spesialis", price: 150000, categoryId: catKonsultasi.id, hospitalId: hospital1.id }
  });

  await prisma.service.create({
    data: { name: "Cek Darah Lengkap", price: 200000, categoryId: catLaboratorium.id, hospitalId: hospital1.id }
  });

  await prisma.service.create({
    data: { name: "Obat Paracetamol", price: 50000, categoryId: catFarmasi.id, hospitalId: hospital1.id }
  });

  await prisma.service.create({
    data: { name: "Endoskopi Pencernaan", price: 800000, categoryId: catTindakan.id, hospitalId: hospital1.id }
  });

  console.log("Categories and Services seeded successfully.");

  // Seed Kiosks
  await prisma.kiosk.create({
    data: {
      deviceName: "Kiosk Lobby Utama",
      location: "Lobby Gedung A, Lantai 1",
      status: "ONLINE",
      lastOnline: new Date(),
    },
  });

  await prisma.kiosk.create({
    data: {
      deviceName: "Kiosk Poliklinik Spesialis",
      location: "Gedung B, Lantai 2",
      status: "ONLINE",
      lastOnline: new Date(),
    },
  });

  await prisma.kiosk.create({
    data: {
      deviceName: "Kiosk IGD",
      location: "Pintu Masuk IGD",
      status: "OFFLINE",
      lastOnline: new Date(Date.now() - 3600000 * 24), // 1 day ago
    },
  });

  console.log("Kiosks seeded successfully.");

  // Seed Patients for RS Paru Rotinsulu
  const patient1 = await prisma.patient.create({
    data: {
      name: "Jane Doe",
      medicalRecordNumber: "12-34-56",
      nik: "3171012345670001",
      phone: "081234567890",
      address: "Jl. Sudirman No. 123, Jakarta Selatan",
      insuranceType: "BPJS Kesehatan",
      hospitalId: hospital1.id,
    },
  });

  const patient2 = await prisma.patient.create({
    data: {
      name: "John Smith",
      medicalRecordNumber: "78-90-12",
      nik: "3171012345670002",
      phone: "089988776655",
      address: "Kemang Mansion Block C, Mampang",
      insuranceType: "Pribadi (Bayar Mandiri)",
      hospitalId: hospital1.id,
    },
  });

  const patient3 = await prisma.patient.create({
    data: {
      name: "Sarah Connor",
      medicalRecordNumber: "45-67-89",
      nik: "3171012345670003",
      phone: "087766554433",
      address: "Apartemen Kalibata City Tower Jasmine 10B",
      insuranceType: "Non BPJS Kesehatan",
      hospitalId: hospital1.id,
    },
  });

  console.log("Patients seeded successfully.");

  // Seed Bills & Bill Items
  const bill1 = await prisma.bill.create({
    data: {
      patientId: patient1.id,
      invoiceNumber: "INV/2026/001",
      totalAmount: 1250000,
      remainingAmount: 1250000,
      status: "PENDING",
      items: {
        create: [
          { serviceName: "Konsultasi Dokter Spesialis Penyakit Dalam", qty: 1, price: 150000, subtotal: 150000 },
          { serviceName: "Obat Asam Lambung & Suplemen Radang", qty: 1, price: 300000, subtotal: 300000 },
          { serviceName: "Tindakan Endoskopi Pencernaan", qty: 1, price: 800000, subtotal: 800000 },
        ],
      },
    },
  });

  const bill2 = await prisma.bill.create({
    data: {
      patientId: patient2.id,
      invoiceNumber: "INV/2026/002",
      totalAmount: 450000,
      remainingAmount: 450000,
      status: "PENDING",
      items: {
        create: [
          { serviceName: "Konsultasi Dokter Umum", qty: 1, price: 100000, subtotal: 100000 },
          { serviceName: "Pemeriksaan Laboratorium Darah Lengkap", qty: 1, price: 200000, subtotal: 200000 },
          { serviceName: "Obat Demam & Antibiotik", qty: 1, price: 150000, subtotal: 150000 },
        ],
      },
    },
  });

  const bill3 = await prisma.bill.create({
    data: {
      patientId: patient3.id,
      invoiceNumber: "INV/2026/003",
      totalAmount: 2800000,
      remainingAmount: 0,
      status: "PAID",
      items: {
        create: [
          { serviceName: "Konsultasi Dokter Jantung & Pembuluh Darah", qty: 1, price: 250000, subtotal: 250000 },
          { serviceName: "Pemeriksaan ECG & Echocardiography", qty: 1, price: 1800000, subtotal: 1800000 },
          { serviceName: "Obat Kardiovaskular Bulanan", qty: 1, price: 750000, subtotal: 750000 },
        ],
      },
    },
  });

  // Seed a Payment for Sarah's Bill
  await prisma.payment.create({
    data: {
      billId: bill3.id,
      transactionId: "TX-FINPAY-998877",
      paymentMethod: "QRIS",
      finpayReference: "FINPAY-QRIS-REF-1002",
      amount: 2800000,
      status: "PAID",
      paidAt: new Date(Date.now() - 3600000 * 3), // 3 hours ago
    },
  });

  console.log("Bills, BillItems, and Payments seeded successfully.");

  // Seed Doctors for RS Paru Rotinsulu
  const doc1 = await prisma.doctor.create({
    data: { name: "Dr. Budi Santoso", poliId: poliUmum.id, hospitalId: hospital1.id },
  });
  const doc2 = await prisma.doctor.create({
    data: { name: "Dr. Amanda Wijaya, Sp.JP", poliId: poliJantung.id, hospitalId: hospital1.id },
  });
  const doc3 = await prisma.doctor.create({
    data: { name: "Dr. Hendra Kusuma, Sp.M", poliId: poliMata.id, hospitalId: hospital1.id },
  });
  const doc4 = await prisma.doctor.create({
    data: { name: "Dr. Rina Lestari, Sp.A", poliId: poliAnak.id, hospitalId: hospital1.id },
  });

  console.log("Doctors seeded successfully.");

  // Seed Schedules
  await prisma.doctorSchedule.createMany({
    data: [
      { doctorId: doc1.id, day: "Senin", timeRange: "08:00 - 12:00" },
      { doctorId: doc1.id, day: "Rabu", timeRange: "13:00 - 17:00" },
      { doctorId: doc2.id, day: "Selasa", timeRange: "09:00 - 14:00" },
      { doctorId: doc2.id, day: "Kamis", timeRange: "09:00 - 14:00" },
      { doctorId: doc3.id, day: "Jumat", timeRange: "08:00 - 11:30" },
      { doctorId: doc4.id, day: "Senin", timeRange: "10:00 - 15:00" },
      { doctorId: doc4.id, day: "Kamis", timeRange: "10:00 - 15:00" },
    ],
  });

  console.log("Doctor schedules seeded successfully.");

  // Seed Room Classes for RS Paru Rotinsulu
  const classVIP = await prisma.roomClass.create({ data: { name: "VIP", hospitalId: hospital1.id } });
  const class1 = await prisma.roomClass.create({ data: { name: "Kelas 1", hospitalId: hospital1.id } });
  const class2 = await prisma.roomClass.create({ data: { name: "Kelas 2", hospitalId: hospital1.id } });
  const class3 = await prisma.roomClass.create({ data: { name: "Kelas 3", hospitalId: hospital1.id } });

  console.log("Room classes seeded successfully.");

  // Seed Rooms for RS Paru Rotinsulu
  await prisma.room.create({ data: { name: "Kamar Melati 101", classId: classVIP.id, price: 1500000, hospitalId: hospital1.id } });
  await prisma.room.create({ data: { name: "Kamar Melati 102", classId: class1.id, price: 800000, hospitalId: hospital1.id } });
  await prisma.room.create({ data: { name: "Kamar Mawar 201", classId: class2.id, price: 500000, hospitalId: hospital1.id } });
  await prisma.room.create({ data: { name: "Kamar Mawar 202", classId: class3.id, price: 250000, hospitalId: hospital1.id } });
  await prisma.room.create({ data: { name: "Kamar ICU 01", classId: classVIP.id, price: 2500000, hospitalId: hospital1.id } });

  console.log("Rooms seeded successfully.");

  // Seed Queues for RS Paru Rotinsulu
  await prisma.queue.createMany({
    data: [
      { number: "A-001", patientName: "Jane Doe", poliId: poliUmum.id, status: "COMPLETED" },
      { number: "A-002", patientName: "John Smith", poliId: poliUmum.id, status: "CALLING" },
      { number: "B-001", patientName: "Sarah Connor", poliId: poliJantung.id, status: "PENDING" },
    ],
  });

  console.log("Queues seeded successfully.");
  console.log("Seeding finished successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
