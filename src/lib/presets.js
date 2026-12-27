import { normalizeWa, nextNomor, shiftDate, todayStr, uid } from './format.js';

export const PRESETS = [
  {
    id: 'ac',
    label: 'Servis AC',
    emoji: '❄️',
    blurb: 'Cuci AC, isi freon, cek kebocoran',
    profile: {
      nama: 'Dingin Jaya Servis AC',
      kategori: 'Servis AC',
      wa: '0812-3456-7890',
      alamat: 'Jl. Melati No. 12, Bekasi',
      bayar: 'BCA 1234567890 a.n. Dingin Jaya\nDANA / GoPay: 0812-3456-7890\nQRIS tersedia saat teknisi datang',
    },
    catalog: [
      { nama: 'Cuci AC 0.5–1 PK', harga: 75000, satuan: 'unit' },
      { nama: 'Isi Freon R32', harga: 180000, satuan: 'unit' },
      { nama: 'Cek Kebocoran', harga: 50000, satuan: 'unit' },
      { nama: 'Bongkar Pasang AC 1 PK', harga: 350000, satuan: 'unit' },
    ],
    orders: [
      {
        nama: 'Bu Rina',
        wa: '081298765432',
        offset: 0,
        jam: '09:00',
        status: 'Lunas',
        diskon: 0,
        items: [
          { nama: 'Cuci AC 0.5–1 PK', qty: 2, harga: 75000 },
          { nama: 'Isi Freon R32', qty: 1, harga: 180000 },
        ],
        catatan: 'AC kamar & ruang tamu',
      },
      {
        nama: 'Pak Budi Santoso',
        wa: '+62 813-2222-1111',
        offset: 0,
        jam: '13:30',
        status: 'Diproses',
        diskon: 10000,
        items: [{ nama: 'Cek Kebocoran', qty: 1, harga: 50000 }, { nama: 'Cuci AC 0.5–1 PK', qty: 1, harga: 75000 }],
        catatan: 'Cek saluran pembuangan, AC ruang kerja',
      },
      {
        nama: 'Ibu Dewi',
        wa: '6285699887766',
        offset: 1,
        jam: '08:30',
        status: 'Dijadwalkan',
        diskon: 0,
        items: [
          { nama: 'Bongkar Pasang AC 1 PK', qty: 1, harga: 350000 },
          { nama: 'Cuci AC 0.5–1 PK', qty: 1, harga: 75000 },
        ],
        catatan: 'Pindahan rumah, lantai 2',
      },
      {
        nama: 'Mas Andi',
        wa: '0812 0000 3333',
        offset: -2,
        jam: '15:00',
        status: 'Selesai',
        diskon: 0,
        items: [{ nama: 'Isi Freon R32', qty: 1, harga: 180000 }],
        catatan: 'Garansi 1 bulan',
      },
      {
        nama: 'Kost Melati Indah',
        wa: '0857 1111 2222',
        offset: -4,
        jam: '10:00',
        status: 'Lunas',
        diskon: 25000,
        items: [{ nama: 'Cuci AC 0.5–1 PK', qty: 4, harga: 75000 }],
        catatan: '4 kamar lantai 1',
      },
    ],
  },
  {
    id: 'laundry',
    label: 'Laundry Kiloan & Satuan',
    emoji: '👕',
    blurb: 'Cuci komplit, bedcover, setrika',
    profile: {
      nama: 'Laundry Kilat Sejahtera',
      kategori: 'Laundry Kiloan & Satuan',
      wa: '0857-8888-1212',
      alamat: 'Jl. Kenanga No. 8, Depok',
      bayar: 'BRI 0987654321 a.n. Kilat Sejahtera\nQRIS di kasir\nTransfer sebelum ambil cucian',
    },
    catalog: [
      { nama: 'Cuci Komplit Express 3,5 kg', harga: 28000, satuan: 'paket' },
      { nama: 'Cuci Bedcover', harga: 35000, satuan: 'pcs' },
      { nama: 'Setrika Saja 2 kg', harga: 12000, satuan: 'paket' },
      { nama: 'Cuci Komplit Kiloan', harga: 8000, satuan: 'kg' },
    ],
    orders: [
      {
        nama: 'Mbak Sari',
        wa: '081377700011',
        offset: 0,
        jam: '08:00',
        status: 'Lunas',
        diskon: 0,
        items: [{ nama: 'Cuci Komplit Express 3,5 kg', qty: 1, harga: 28000 }],
        catatan: 'Ambil sore, wangi lavender',
      },
      {
        nama: 'Pak Joko',
        wa: '0812-5555-9090',
        offset: 0,
        jam: '11:00',
        status: 'Diproses',
        diskon: 0,
        items: [
          { nama: 'Cuci Komplit Kiloan', qty: 2.5, harga: 8000 },
          { nama: 'Cuci Bedcover', qty: 1, harga: 35000 },
        ],
        catatan: '2,5 kg baju kerja + 1 bedcover',
      },
      {
        nama: 'Bu Nita',
        wa: '0856 2222 3333',
        offset: 1,
        jam: '16:00',
        status: 'Dijadwalkan',
        diskon: 2000,
        items: [{ nama: 'Setrika Saja 2 kg', qty: 1, harga: 12000 }],
        catatan: 'Antar ke rumah setelah maghrib',
      },
      {
        nama: 'Kos Putri Ayu',
        wa: '6281211100099',
        offset: -1,
        jam: '09:30',
        status: 'Selesai',
        diskon: 0,
        items: [{ nama: 'Cuci Komplit Kiloan', qty: 6, harga: 8000 }],
        catatan: 'Siap diambil, belum dibayar',
      },
      {
        nama: 'Mas Dimas',
        wa: '081298700123',
        offset: -3,
        jam: '14:00',
        status: 'Lunas',
        diskon: 0,
        items: [
          { nama: 'Cuci Bedcover', qty: 2, harga: 35000 },
          { nama: 'Setrika Saja 2 kg', qty: 1, harga: 12000 },
        ],
        catatan: '',
      },
    ],
  },
  {
    id: 'bengkel',
    label: 'Bengkel Motor / Mobil',
    emoji: '🔧',
    blurb: 'Servis rutin, kampas rem, tune up',
    profile: {
      nama: 'Bengkel Maju Jaya Motor',
      kategori: 'Bengkel Motor / Mobil',
      wa: '0813-7000-2211',
      alamat: 'Jl. Raya Bogor KM 24, Jakarta Timur',
      bayar: 'BCA 5566778899 a.n. Maju Jaya Motor\nTunai / QRIS di kasir\nDP 50% untuk sparepart pesanan',
    },
    catalog: [
      { nama: 'Servis Rutin + Ganti Oli', harga: 95000, satuan: 'unit' },
      { nama: 'Ganti Kampas Rem', harga: 65000, satuan: 'set' },
      { nama: 'Tune Up Injeksi', harga: 120000, satuan: 'unit' },
      { nama: 'Ganti Ban Dalam', harga: 45000, satuan: 'pcs' },
    ],
    orders: [
      {
        nama: 'Bang Rizky',
        wa: '081266677788',
        offset: 0,
        jam: '09:15',
        status: 'Lunas',
        diskon: 0,
        items: [{ nama: 'Servis Rutin + Ganti Oli', qty: 1, harga: 95000 }],
        catatan: 'Honda Beat, oli MPX2',
      },
      {
        nama: 'Ibu Lestari',
        wa: '0857-1010-2020',
        offset: 0,
        jam: '13:00',
        status: 'Diproses',
        diskon: 5000,
        items: [
          { nama: 'Ganti Kampas Rem', qty: 1, harga: 65000 },
          { nama: 'Servis Rutin + Ganti Oli', qty: 1, harga: 95000 },
        ],
        catatan: 'Avanza B 1234 XYZ, rem bunyi',
      },
      {
        nama: 'Pak Hendra',
        wa: '0813 4444 5555',
        offset: 1,
        jam: '10:00',
        status: 'Dijadwalkan',
        diskon: 0,
        items: [{ nama: 'Tune Up Injeksi', qty: 1, harga: 120000 }],
        catatan: 'Mobil jemput jam 10, tunggu di bengkel',
      },
      {
        nama: 'Mas Fajar',
        wa: '6285777000111',
        offset: -2,
        jam: '16:30',
        status: 'Selesai',
        diskon: 0,
        items: [{ nama: 'Ganti Ban Dalam', qty: 2, harga: 45000 }],
        catatan: 'Motor Vario, tinggal ambil',
      },
      {
        nama: 'CV Sinar Logistik',
        wa: '02188990011',
        offset: -5,
        jam: '08:45',
        status: 'Lunas',
        diskon: 20000,
        items: [
          { nama: 'Servis Rutin + Ganti Oli', qty: 2, harga: 95000 },
          { nama: 'Tune Up Injeksi', qty: 1, harga: 120000 },
        ],
        catatan: '2 motor operasional + 1 mobil box',
      },
    ],
  },
  {
    id: 'custom',
    label: 'Jasa Umum / Custom',
    emoji: '🧰',
    blurb: 'Katalog bebas untuk usaha jasa lain',
    profile: {
      nama: 'Jasa Serba Bisa Nusantara',
      kategori: 'Jasa Umum / Custom',
      wa: '0812-7000-3344',
      alamat: 'Jl. Melur No. 3, Tangerang',
      bayar: 'Mandiri 1122334455 a.n. Serba Bisa\nGoPay / OVO: 0812-7000-3344\nBisa bayar setelah pekerjaan selesai',
    },
    catalog: [
      { nama: 'Kunjungan / Survey Lokasi', harga: 50000, satuan: 'kali' },
      { nama: 'Jasa Pengerjaan per Jam', harga: 75000, satuan: 'jam' },
      { nama: 'Paket Perawatan Bulanan', harga: 250000, satuan: 'paket' },
    ],
    orders: [
      {
        nama: 'Bu Wulan',
        wa: '081355566677',
        offset: 0,
        jam: '10:00',
        status: 'Lunas',
        diskon: 0,
        items: [{ nama: 'Kunjungan / Survey Lokasi', qty: 1, harga: 50000 }],
        catatan: 'Cek instalasi listrik dapur',
      },
      {
        nama: 'Pak Agus',
        wa: '0812-9090-8080',
        offset: 0,
        jam: '14:00',
        status: 'Diproses',
        diskon: 0,
        items: [{ nama: 'Jasa Pengerjaan per Jam', qty: 2.5, harga: 75000 }],
        catatan: 'Perbaikan rak toko, estimasi 2,5 jam',
      },
      {
        nama: 'Klinik Sehat Sentosa',
        wa: '02177889900',
        offset: 2,
        jam: '09:00',
        status: 'Dijadwalkan',
        diskon: 25000,
        items: [{ nama: 'Paket Perawatan Bulanan', qty: 1, harga: 250000 }],
        catatan: 'Jadwal rutin awal bulan',
      },
      {
        nama: 'Mas Yoga',
        wa: '0856 1212 3434',
        offset: -1,
        jam: '11:30',
        status: 'Selesai',
        diskon: 0,
        items: [{ nama: 'Jasa Pengerjaan per Jam', qty: 1, harga: 75000 }],
        catatan: 'Menunggu pelunasan',
      },
    ],
  },
];

export function getPreset(id) {
  return PRESETS.find((p) => p.id === id) || null;
}

function clampDemoDate(offset) {
  let tanggal = shiftDate(offset);
  if (tanggal.slice(0, 7) !== todayStr().slice(0, 7)) tanggal = todayStr();
  return tanggal;
}

export function buildPresetData(preset) {
  const seq = {};
  const orders = [];
  const demo = preset.orders.map((d) => ({
    ...d,
    tanggal: clampDemoDate(d.offset),
  }));
  demo.sort((a, b) => (a.tanggal + a.jam).localeCompare(b.tanggal + b.jam));
  demo.forEach((d, i) => {
    const order = {
      id: uid() + i,
      nama: d.nama,
      wa: d.wa,
      waNorm: normalizeWa(d.wa),
      tanggal: d.tanggal,
      jam: d.jam,
      status: d.status,
      diskon: d.diskon || 0,
      items: d.items.map((it) => ({ ...it })),
      catatan: d.catatan || '',
      nomor: nextNomor(d.tanggal, orders, seq),
      createdAt: new Date(Date.now() - (demo.length - i) * 60000).toISOString(),
    };
    orders.push(order);
  });
  return {
    profile: { ...preset.profile },
    catalog: preset.catalog.map((c) => ({ ...c })),
    orders,
    seq,
    presetId: preset.id,
  };
}
