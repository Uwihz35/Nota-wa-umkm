import { customerWaLabel } from '../lib/invoice.js';
import { fmtDate, fmtQty, rp, subtotal, total } from '../lib/format.js';

export default function NotaPreview({ order, profile }) {
  if (!order) return null;
  const p = profile || {};
  const sub = subtotal(order);
  return (
    <div className="nota">
      <div className="center">
        <div className="biz">{p.nama || 'Nama Usaha Anda'}</div>
        {p.kategori ? <div className="muted">{p.kategori}</div> : null}
        {p.alamat ? <div className="muted">{p.alamat}</div> : null}
        {p.wa ? <div className="muted">WA: {p.wa}</div> : null}
      </div>
      <div className="dash" />
      <div className="kv">
        <span>No. Nota</span>
        <b>{order.nomor}</b>
      </div>
      <div className="kv">
        <span>Pelanggan</span>
        <span>{order.nama}</span>
      </div>
      {order.waNorm || order.wa ? (
        <div className="kv">
          <span>WA Pelanggan</span>
          <span>{customerWaLabel(order)}</span>
        </div>
      ) : null}
      <div className="kv">
        <span>Jadwal</span>
        <span>
          {fmtDate(order.tanggal)}
          {order.jam ? ', ' + String(order.jam).replace(':', '.') : ''}
        </span>
      </div>
      <div className="kv">
        <span>Status</span>
        <span className={'badge st-' + order.status}>{order.status}</span>
      </div>
      <div className="dash" />
      <table>
        <tbody>
          {(order.items || []).map((it, i) => (
            <FragmentRows key={i} item={it} />
          ))}
        </tbody>
      </table>
      <div className="dash" />
      <div className="kv">
        <span>Subtotal</span>
        <span>{rp(sub)}</span>
      </div>
      {order.diskon ? (
        <div className="kv">
          <span>Diskon</span>
          <span>- {rp(order.diskon)}</span>
        </div>
      ) : null}
      <div className="kv grand">
        <span>TOTAL</span>
        <span>{rp(total(order))}</span>
      </div>
      {order.catatan ? (
        <>
          <div className="dash" />
          <div className="muted">Catatan: {order.catatan}</div>
        </>
      ) : null}
      {p.bayar ? (
        <>
          <div className="dash" />
          <div className="muted">
            <b>Pembayaran:</b>
          </div>
          <div className="pay">{p.bayar}</div>
        </>
      ) : null}
      <div className="dash" />
      <div className="center">
        {order.status === 'Lunas' ? (
          <div>
            <span className="stamp">LUNAS</span>
          </div>
        ) : null}
        <div className="muted" style={{ marginTop: 6 }}>
          Terima kasih atas kepercayaan Anda 🙏
        </div>
      </div>
    </div>
  );
}

function FragmentRows({ item }) {
  return (
    <>
      <tr>
        <td colSpan="2">{item.nama}</td>
      </tr>
      <tr>
        <td className="muted" style={{ paddingBottom: 5 }}>
          {fmtQty(item.qty)} x {rp(item.harga)}
        </td>
        <td className="r" style={{ paddingBottom: 5 }}>
          {rp(item.qty * item.harga)}
        </td>
      </tr>
    </>
  );
}
