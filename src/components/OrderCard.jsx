import { STATUSES, fmtDate, fmtQty, prettyWa, rp, total } from '../lib/format.js';

export default function OrderCard({ order, onNota, onLunas, onStatus, onEdit, onHapus }) {
  const items = (order.items || []).map((it) => `${it.nama} ×${fmtQty(it.qty)}`).join(', ');
  return (
    <div className="order">
      <div className="order-top">
        <div style={{ minWidth: 0 }}>
          <div className="no">{order.nomor}</div>
          <div className="cust">{order.nama}</div>
          <div className="meta">
            {fmtDate(order.tanggal)}
            {order.jam ? ' • ' + String(order.jam).replace(':', '.') : ''}
            {order.waNorm ? ' • ' + prettyWa(order.waNorm) : ''}
          </div>
          <div className="meta">{items}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="amt">{rp(total(order))}</div>
          <span className={'badge st-' + order.status}>{order.status}</span>
        </div>
      </div>
      <div className="actions">
        <button type="button" className="btn btn-sm btn-outline" onClick={() => onNota(order.id)}>
          🧾 Nota
        </button>
        {order.status !== 'Lunas' ? (
          <button type="button" className="btn btn-sm btn-primary" onClick={() => onLunas(order.id)}>
            ✅ Tandai Lunas
          </button>
        ) : null}
        <select
          className="btn btn-sm btn-outline"
          aria-label="Ubah status"
          value={order.status}
          onChange={(e) => onStatus(order.id, e.target.value)}
          style={{ minHeight: 36, padding: '4px 8px', width: 'auto' }}
        >
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button type="button" className="btn btn-sm btn-outline" onClick={() => onEdit(order.id)}>
          ✏️ Ubah
        </button>
        <button type="button" className="btn btn-sm btn-danger" onClick={() => onHapus(order.id)}>
          🗑️ Hapus
        </button>
      </div>
    </div>
  );
}
