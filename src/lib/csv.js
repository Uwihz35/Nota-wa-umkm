import { fmtQty, slugBiz, subtotal, todayStr, total } from './format.js';

function csvCell(v) {
  let s = String(v == null ? '' : v);
  if (/^[=+\-@]/.test(s) && Number.isNaN(Number(s))) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

export function buildCsv(orders, profile) {
  const head = [
    'Nomor Nota',
    'Tanggal Layanan',
    'Jam',
    'Nama Pelanggan',
    'WA Pelanggan',
    'Layanan',
    'Subtotal',
    'Diskon',
    'Total',
    'Status',
    'Catatan',
    'Dibuat',
  ];
  const sorted = orders.slice().sort((a, b) => {
    const ka = (a.tanggal || '') + ' ' + (a.jam || '') + ' ' + (a.createdAt || '');
    const kb = (b.tanggal || '') + ' ' + (b.jam || '') + ' ' + (b.createdAt || '');
    return ka.localeCompare(kb);
  });
  const lines = [head.map(csvCell).join(';')];
  sorted.forEach((o) => {
    const layanan = (o.items || [])
      .map((it) => it.nama + ' (' + fmtQty(it.qty) + ' x ' + Math.round(it.harga) + ')')
      .join(' | ');
    lines.push(
      [
        o.nomor,
        o.tanggal,
        o.jam || '',
        o.nama,
        o.waNorm ? "'" + o.waNorm : o.wa || '',
        layanan,
        Math.round(subtotal(o)),
        Math.round(o.diskon || 0),
        Math.round(total(o)),
        o.status,
        o.catatan || '',
        o.createdAt ? new Date(o.createdAt).toLocaleString('id-ID') : '',
      ]
        .map(csvCell)
        .join(';')
    );
  });
  return {
    csv: '\uFEFF' + lines.join('\r\n'),
    filename: 'rekap-order-' + slugBiz(profile?.nama) + '-' + todayStr() + '.csv',
  };
}

export function downloadCsv(orders, profile) {
  const { csv, filename } = buildCsv(orders, profile);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 500);
}
