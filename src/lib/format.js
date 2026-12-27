export const STATUSES = ['Dijadwalkan', 'Diproses', 'Selesai', 'Lunas'];

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function pad(n, w) {
  let s = String(n);
  while (s.length < w) s = '0' + s;
  return s;
}

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`;
}

export function shiftDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`;
}

export function rp(n) {
  n = Math.round(Number(n) || 0);
  const neg = n < 0;
  n = Math.abs(n);
  return (neg ? '-' : '') + 'Rp ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function parseNum(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  let s = String(v || '').replace(/[^\d,.-]/g, '');
  if (!s) return 0;
  s = s.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(s);
  return Number.isNaN(n) ? 0 : n;
}

export function parseQty(v) {
  const s = String(v ?? '').replace(',', '.').replace(/[^\d.]/g, '');
  const n = parseFloat(s);
  return Number.isNaN(n) ? 0 : n;
}

export function fmtQty(q) {
  q = Number(q) || 0;
  return String(Math.round(q * 100) / 100).replace('.', ',');
}

export function formatHargaInput(n) {
  const v = Math.round(Number(n) || 0);
  if (!v) return '';
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function fmtDate(s, withDay) {
  if (!s) return '-';
  const p = String(s).split('-');
  if (p.length !== 3) return s;
  const d = new Date(+p[0], +p[1] - 1, +p[2]);
  const out = `${+p[2]} ${BULAN[+p[1] - 1]} ${p[0]}`;
  return withDay ? `${HARI[d.getDay()]}, ${out}` : out;
}

export function normalizeWa(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const plus = s.charAt(0) === '+';
  let d = s.replace(/\D/g, '');
  if (!d) return '';
  if (d.indexOf('00') === 0) d = d.slice(2);
  else if (d.charAt(0) === '0') d = '62' + d.slice(1);
  else if (d.charAt(0) === '8' && !plus) d = '62' + d;
  return d;
}

export function prettyWa(d) {
  if (!d) return '';
  return '+' + d;
}

export function uid() {
  return 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function subtotal(order) {
  return (order.items || []).reduce(
    (a, it) => a + (Number(it.qty) || 0) * (Number(it.harga) || 0),
    0
  );
}

export function total(order) {
  return Math.max(0, subtotal(order) - (Number(order.diskon) || 0));
}

export function nextNomor(tanggal, orders, seq) {
  const key = String(tanggal || todayStr()).replace(/-/g, '');
  let max = seq[key] || 0;
  (orders || []).forEach((o) => {
    const m = /^INV-(\d{8})-(\d+)$/.exec(o.nomor || '');
    if (m && m[1] === key && +m[2] > max) max = +m[2];
  });
  max += 1;
  seq[key] = max;
  return 'INV-' + key + '-' + pad(max, 3);
}

export function slugBiz(name) {
  return (
    String(name || 'umkm')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'umkm'
  );
}
