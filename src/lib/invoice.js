import { fmtDate, fmtQty, prettyWa, rp, subtotal, total } from './format.js';

export function notaText(order, profile) {
  const p = profile || {};
  const L = [];
  L.push('*' + (p.nama || 'Nota Layanan').toUpperCase() + '*');
  if (p.kategori) L.push(p.kategori);
  L.push('');
  L.push('*NOTA ' + order.nomor + '*');
  L.push('Pelanggan: ' + order.nama);
  L.push(
    'Jadwal: ' +
      fmtDate(order.tanggal, true) +
      (order.jam ? ', pukul ' + String(order.jam).replace(':', '.') : '')
  );
  L.push('Status: ' + order.status);
  L.push('--------------------------');
  (order.items || []).forEach((it, i) => {
    L.push(i + 1 + '. ' + it.nama);
    L.push('    ' + fmtQty(it.qty) + ' x ' + rp(it.harga) + ' = ' + rp(it.qty * it.harga));
  });
  L.push('--------------------------');
  L.push('Subtotal: ' + rp(subtotal(order)));
  if (order.diskon) L.push('Diskon: - ' + rp(order.diskon));
  L.push('*TOTAL: ' + rp(total(order)) + '*' + (order.status === 'Lunas' ? ' ✅ LUNAS' : ''));
  if (order.catatan) {
    L.push('');
    L.push('Catatan: ' + order.catatan);
  }
  if (p.bayar) {
    L.push('');
    L.push('*Pembayaran:*');
    L.push(p.bayar);
  }
  L.push('');
  if (p.alamat) L.push('📍 ' + p.alamat);
  if (p.wa) L.push('📞 ' + p.wa);
  L.push('Terima kasih atas kepercayaan Anda 🙏');
  return L.join('\n');
}

export function waLink(order, profile) {
  const num = order.waNorm || '';
  const text = encodeURIComponent(notaText(order, profile));
  if (num && num.length >= 9) return `https://wa.me/${num}?text=${text}`;
  return `https://wa.me/?text=${text}`;
}

export function customerWaLabel(order) {
  if (order.waNorm) return prettyWa(order.waNorm);
  return order.wa || '';
}
