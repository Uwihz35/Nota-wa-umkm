import { useEffect, useMemo, useRef, useState } from 'react';
import NotaPreview from './components/NotaPreview.jsx';
import OrderCard from './components/OrderCard.jsx';
import { copyText } from './lib/clipboard.js';
import { downloadCsv } from './lib/csv.js';
import {
  STATUSES,
  fmtQty,
  formatHargaInput,
  nextNomor,
  normalizeWa,
  parseNum,
  parseQty,
  prettyWa,
  rp,
  subtotal,
  todayStr,
  total,
  uid,
} from './lib/format.js';
import { notaText, waLink } from './lib/invoice.js';
import { PRESETS, buildPresetData, getPreset } from './lib/presets.js';
import {
  EMPTY_PROFILE,
  clearAll,
  loadState,
  saveCatalog,
  saveOrders,
  savePreset,
  saveProfile,
} from './lib/storage.js';

const TABS = [
  { id: 'rekap', ic: '📊', label: 'Rekap' },
  { id: 'order', ic: '➕', label: 'Buat Order' },
  { id: 'nota', ic: '🧾', label: 'Nota' },
  { id: 'daftar', ic: '📋', label: 'Daftar Order' },
  { id: 'profil', ic: '🏪', label: 'Profil' },
];

function blankItem() {
  return { nama: '', qty: '1', harga: '' };
}

function emptyForm() {
  return {
    nama: '',
    wa: '',
    tanggal: todayStr(),
    jam: '',
    diskon: '',
    status: 'Dijadwalkan',
    catatan: '',
    items: [blankItem()],
  };
}

export default function App() {
  const boot = useMemo(() => loadState(), []);
  const [profile, setProfile] = useState(boot.profile);
  const [orders, setOrders] = useState(boot.orders);
  const [seq, setSeq] = useState(boot.seq);
  const [catalog, setCatalog] = useState(boot.catalog);
  const [presetId, setPresetId] = useState(boot.presetId);
  const [tab, setTab] = useState('rekap');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [currentNotaId, setCurrentNotaId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [search, setSearch] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [saveState, setSaveState] = useState('✅ Tersimpan otomatis');
  const toastTimer = useRef(null);

  const currentNota = orders.find((o) => o.id === currentNotaId) || latestOrder(orders);
  const activePreset = getPreset(presetId);

  useEffect(() => {
    document.title = (profile.nama ? profile.nama + ' — ' : '') + 'NotaWA UMKM';
  }, [profile.nama]);

  function toast(msg) {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 2400);
  }

  function persistOrders(nextOrders, nextSeq = seq) {
    try {
      saveOrders(nextOrders, nextSeq);
      setOrders(nextOrders);
      setSeq(nextSeq);
      return true;
    } catch {
      toast('⚠️ Gagal menyimpan data');
      return false;
    }
  }

  function showTab(name) {
    setTab(name);
    window.scrollTo(0, 0);
  }

  function applyPreset(id) {
    const preset = getPreset(id);
    if (!preset) return;
    if (
      (orders.length || profile.nama) &&
      !confirm(
        `Isi demo ${preset.label}? Profil, katalog, dan order yang ada sekarang akan diganti dengan contoh usaha ini.`
      )
    ) {
      return;
    }
    const data = buildPresetData(preset);
    try {
      saveProfile(data.profile);
      saveOrders(data.orders, data.seq);
      saveCatalog(data.catalog);
      savePreset(data.presetId);
    } catch {
      toast('⚠️ Gagal menyimpan data demo');
      return;
    }
    setProfile(data.profile);
    setOrders(data.orders);
    setSeq(data.seq);
    setCatalog(data.catalog);
    setPresetId(data.presetId);
    setCurrentNotaId(data.orders[0]?.id || null);
    setEditingId(null);
    setForm(emptyForm());
    setSaveState('✅ Tersimpan otomatis');
    toast(`✨ Demo ${preset.label} siap dicoba`);
    showTab('rekap');
  }

  function resetAll() {
    if (!confirm('Reset semua data? Profil usaha, katalog, dan semua order akan dihapus dari perangkat ini.')) {
      return;
    }
    try {
      clearAll();
    } catch {
      /* ignore */
    }
    setProfile({ ...EMPTY_PROFILE });
    setOrders([]);
    setSeq({});
    setCatalog([]);
    setPresetId('');
    setCurrentNotaId(null);
    setEditingId(null);
    setForm(emptyForm());
    toast('Semua data direset');
    showTab('rekap');
  }

  function updateProfile(field, value) {
    const next = { ...profile, [field]: value };
    setProfile(next);
    try {
      saveProfile(next);
      setSaveState('✅ Tersimpan otomatis');
    } catch {
      setSaveState('⚠️ Gagal menyimpan (penyimpanan browser penuh/diblokir)');
    }
  }

  function addCatalogItem(item) {
    setForm((prev) => {
      const items = prev.items.slice();
      const emptyIdx = items.findIndex((it) => !String(it.nama || '').trim() && !String(it.harga || '').trim());
      const row = {
        nama: item.nama,
        qty: item.satuan === 'kg' ? '2,5' : '1',
        harga: formatHargaInput(item.harga),
      };
      if (emptyIdx >= 0) items[emptyIdx] = row;
      else items.push(row);
      return { ...prev, items };
    });
    toast('Ditambahkan: ' + item.nama);
  }

  function startNewOrder() {
    setEditingId(null);
    setForm(emptyForm());
    showTab('order');
  }

  function editOrder(id) {
    const o = orders.find((x) => x.id === id);
    if (!o) return;
    setEditingId(id);
    setForm({
      nama: o.nama || '',
      wa: o.wa || '',
      tanggal: o.tanggal || todayStr(),
      jam: o.jam || '',
      diskon: o.diskon ? formatHargaInput(o.diskon) : '',
      status: o.status || 'Dijadwalkan',
      catatan: o.catatan || '',
      items: (o.items || []).map((it) => ({
        nama: it.nama,
        qty: fmtQty(it.qty),
        harga: formatHargaInput(it.harga),
      })),
    });
    showTab('order');
  }

  function saveOrder(e) {
    e.preventDefault();
    const data = {
      nama: form.nama.trim(),
      wa: form.wa.trim(),
      tanggal: form.tanggal,
      jam: form.jam,
      items: form.items
        .map((it) => ({
          nama: String(it.nama || '').trim(),
          qty: parseQty(it.qty),
          harga: parseNum(it.harga),
        }))
        .filter((it) => it.nama),
      diskon: parseNum(form.diskon),
      catatan: form.catatan.trim(),
      status: STATUSES.includes(form.status) ? form.status : 'Dijadwalkan',
    };
    if (!data.nama) {
      toast('Nama pelanggan wajib diisi');
      return;
    }
    if (!data.tanggal) {
      toast('Tanggal layanan wajib diisi');
      return;
    }
    if (!data.items.length) {
      toast('Isi minimal satu layanan');
      return;
    }
    if (data.items.some((it) => it.qty <= 0)) {
      toast('Qty layanan harus lebih dari 0');
      return;
    }
    const sub = subtotal(data);
    if (data.diskon > sub) {
      toast('Diskon tidak boleh lebih besar dari subtotal');
      return;
    }
    data.waNorm = normalizeWa(data.wa);

    let nextOrders = orders.slice();
    let nextSeq = { ...seq };
    let saved;
    if (editingId) {
      nextOrders = nextOrders.map((o) =>
        o.id === editingId ? { ...o, ...data, updatedAt: new Date().toISOString() } : o
      );
      saved = nextOrders.find((o) => o.id === editingId);
    }
    if (!saved) {
      saved = {
        ...data,
        id: uid(),
        nomor: nextNomor(data.tanggal, nextOrders, nextSeq),
        createdAt: new Date().toISOString(),
      };
      nextOrders.push(saved);
    }
    if (!persistOrders(nextOrders, nextSeq)) return;
    setCurrentNotaId(saved.id);
    const wasEdit = !!editingId;
    setEditingId(null);
    setForm(emptyForm());
    toast(wasEdit ? 'Order diperbarui' : 'Order tersimpan: ' + saved.nomor);
    showTab('nota');
  }

  function markLunas(id) {
    const next = orders.map((o) => (o.id === id ? { ...o, status: 'Lunas' } : o));
    const o = next.find((x) => x.id === id);
    persistOrders(next);
    if (o) toast('✅ ' + o.nomor + ' ditandai Lunas');
  }

  function changeStatus(id, status) {
    const next = orders.map((o) => (o.id === id ? { ...o, status } : o));
    const o = next.find((x) => x.id === id);
    persistOrders(next);
    if (o) toast('Status ' + o.nomor + ': ' + o.status);
  }

  function hapusOrder(id) {
    const o = orders.find((x) => x.id === id);
    if (!o) return;
    if (!confirm('Hapus order ' + o.nomor + ' (' + o.nama + ')?')) return;
    persistOrders(orders.filter((x) => x.id !== id));
    if (currentNotaId === id) setCurrentNotaId(null);
    if (editingId === id) {
      setEditingId(null);
      setForm(emptyForm());
    }
    toast('Order dihapus');
  }

  function exportCsv() {
    if (!orders.length) {
      toast('Belum ada order untuk diekspor');
      return;
    }
    downloadCsv(orders, profile);
    toast('⬇️ CSV diunduh (' + orders.length + ' order)');
  }

  const stats = useMemo(() => computeStats(orders), [orders]);
  const recent = useMemo(
    () => orders.slice().sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))).slice(0, 5),
    [orders]
  );
  const filtered = useMemo(() => filterOrders(orders, filterStatus, search), [orders, filterStatus, search]);
  const formTotals = useMemo(() => {
    const draft = {
      items: form.items.map((it) => ({ qty: parseQty(it.qty), harga: parseNum(it.harga) })),
      diskon: parseNum(form.diskon),
    };
    const sub = subtotal(draft);
    const disc = Math.min(draft.diskon, sub);
    return { sub, disc, grand: sub - disc };
  }, [form]);
  const waPreview = useMemo(() => {
    const v = form.wa.trim();
    const n = normalizeWa(v);
    if (!v) return '';
    return n.length >= 9 ? 'Akan dikirim ke: ' + prettyWa(n) : 'Nomor terlihat terlalu pendek';
  }, [form.wa]);

  const cardHandlers = {
    onNota: (id) => {
      setCurrentNotaId(id);
      showTab('nota');
    },
    onLunas: markLunas,
    onStatus: changeStatus,
    onEdit: editOrder,
    onHapus: hapusOrder,
  };

  return (
    <>
      <header className="topbar">
        <div className="logo" aria-hidden="true">
          🧾
        </div>
        <div style={{ minWidth: 0 }}>
          <h1>{profile.nama || 'NotaWA UMKM'}</h1>
          <div className="sub">
            {profile.nama
              ? (profile.kategori ? profile.kategori + ' • ' : '') + 'Booking & Nota WhatsApp'
              : 'Booking & Nota WhatsApp untuk UMKM Jasa'}
          </div>
        </div>
      </header>

      <nav className="tabs" aria-label="Menu utama">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={'tab' + (tab === t.id ? ' active' : '')}
            onClick={() => {
              if (t.id === 'order' && !editingId && !form.nama) setForm(emptyForm());
              showTab(t.id);
            }}
          >
            <span className="ic">{t.ic}</span>
            {t.label}
          </button>
        ))}
      </nav>

      <main className="wrap">
        {tab === 'rekap' ? (
          <section className="card demo-card">
            <h2>Mode Demo Instan</h2>
            <p className="hint">
              Calon pembeli bisa langsung mencoba usaha yang sama. Satu ketukan mengisi profil, katalog layanan, dan
              contoh order.
            </p>
            <div className="preset-grid">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={'preset' + (presetId === p.id ? ' active' : '')}
                  onClick={() => applyPreset(p.id)}
                >
                  <span className="preset-emoji" aria-hidden="true">
                    {p.emoji}
                  </span>
                  <span className="preset-label">{p.label}</span>
                  <span className="preset-blurb">{p.blurb}</span>
                </button>
              ))}
            </div>
            {activePreset ? (
              <p className="small" style={{ margin: '10px 0 0' }}>
                Demo aktif: <b>{activePreset.label}</b>. Data tersimpan di browser perangkat ini.
              </p>
            ) : (
              <p className="small" style={{ margin: '10px 0 0' }}>
                Belum ada demo. Pilih jenis usaha di atas, atau isi Profil lalu buat order sendiri.
              </p>
            )}
          </section>
        ) : (
          <div className="demo-compact">
            <span>Demo:</span>
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={'chip' + (presetId === p.id ? ' active' : '')}
                onClick={() => applyPreset(p.id)}
              >
                {p.emoji} {p.label}
              </button>
            ))}
          </div>
        )}

        {tab === 'rekap' && (
          <section>
            {!profile.nama ? (
              <div className="banner">
                👋 Lengkapi dulu <b>Profil Usaha</b> agar nama usaha &amp; info pembayaran muncul di nota.{' '}
                <button type="button" className="btn btn-sm btn-outline" onClick={() => showTab('profil')}>
                  Isi Profil
                </button>
              </div>
            ) : null}
            <div className="stats">
              <div className="stat green">
                <div className="lbl">Omzet Lunas Hari Ini</div>
                <div className="val">{rp(stats.today)}</div>
              </div>
              <div className="stat green">
                <div className="lbl">Omzet Lunas Bulan Ini</div>
                <div className="val">{rp(stats.month)}</div>
              </div>
              <div className="stat amber">
                <div className="lbl">Tagihan Belum Lunas</div>
                <div className="val">{rp(stats.unpaid)}</div>
                <div className="small">{stats.unpaidN} order belum lunas</div>
              </div>
              <div className="stat">
                <div className="lbl">Total Order</div>
                <div className="val">{orders.length}</div>
                <div className="small">{stats.lunasN} lunas</div>
              </div>
            </div>
            <div className="card">
              <h2>Aksi Cepat</h2>
              <p className="hint">Buat order baru, lihat semua order, atau unduh data untuk pembukuan.</p>
              <div className="row">
                <button type="button" className="btn btn-primary" onClick={startNewOrder}>
                  ➕ Buat Order Baru
                </button>
                <button type="button" className="btn btn-outline" onClick={() => showTab('daftar')}>
                  📋 Lihat Daftar Order
                </button>
                <button type="button" className="btn btn-outline" onClick={exportCsv}>
                  ⬇️ Export CSV
                </button>
              </div>
            </div>
            <div className="card">
              <h2>Order Terbaru</h2>
              {recent.length ? (
                recent.map((o) => <OrderCard key={o.id} order={o} {...cardHandlers} />)
              ) : (
                <div className="empty">Belum ada order. Pilih demo di atas atau tekan Buat Order.</div>
              )}
            </div>
            <div className="card">
              <h2>Data Demo &amp; Reset</h2>
              <p className="hint">Semua data tersimpan otomatis di browser perangkat ini. Tidak dikirim ke server.</p>
              <div className="row">
                <button type="button" className="btn btn-danger" onClick={resetAll}>
                  🗑️ Reset Semua Data
                </button>
              </div>
            </div>
          </section>
        )}

        {tab === 'order' && (
          <form className="card" onSubmit={saveOrder} noValidate autoComplete="off">
            <h2>{editingId ? 'Ubah Order ' + (orders.find((o) => o.id === editingId)?.nomor || '') : 'Buat Order / Booking'}</h2>
            <p className="hint">
              {editingId
                ? 'Ubah data lalu simpan. Nomor nota tetap sama.'
                : 'Isi data pelanggan dan layanan, lalu simpan untuk membuat nota.'}
            </p>
            {catalog.length ? (
              <div style={{ marginBottom: 14 }}>
                <div className="mini" style={{ marginBottom: 6 }}>
                  Katalog cepat {activePreset ? '• ' + activePreset.label : ''}
                </div>
                <div className="chips">
                  {catalog.map((c) => (
                    <button key={c.nama} type="button" className="chip" onClick={() => addCatalogItem(c)}>
                      {c.nama} · {rp(c.harga)}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            <div className="grid two">
              <div className="field">
                <label htmlFor="fNama">Nama Pelanggan *</label>
                <input
                  id="fNama"
                  type="text"
                  placeholder="Contoh: Bu Rina"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="fWa">Nomor WA Pelanggan</label>
                <input
                  id="fWa"
                  type="tel"
                  inputMode="tel"
                  placeholder="08xxxxxxxxxx"
                  value={form.wa}
                  onChange={(e) => setForm({ ...form, wa: e.target.value })}
                />
                <div className="small">{waPreview}</div>
              </div>
              <div className="field">
                <label htmlFor="fTanggal">Tanggal Layanan *</label>
                <input
                  id="fTanggal"
                  type="date"
                  value={form.tanggal}
                  onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="fJam">Jam Layanan</label>
                <input
                  id="fJam"
                  type="time"
                  value={form.jam}
                  onChange={(e) => setForm({ ...form, jam: e.target.value })}
                />
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Item Layanan *</label>
              {form.items.map((it, i) => {
                const sub = parseQty(it.qty) * parseNum(it.harga);
                return (
                  <div className="item-row" key={i}>
                    <div className="nama">
                      <span className="mini">Layanan {i + 1}</span>
                      <input
                        type="text"
                        placeholder="Nama layanan (mis. Cuci AC 1 PK)"
                        value={it.nama}
                        aria-label="Nama layanan"
                        onChange={(e) => updateItem(i, 'nama', e.target.value)}
                      />
                    </div>
                    <div>
                      <span className="mini">Qty</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder="1 atau 2,5"
                        value={it.qty}
                        aria-label="Jumlah"
                        onChange={(e) => updateItem(i, 'qty', e.target.value)}
                      />
                    </div>
                    <div>
                      <span className="mini">Harga Satuan (Rp)</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        value={it.harga}
                        aria-label="Harga satuan"
                        onChange={(e) => updateItem(i, 'harga', e.target.value)}
                        onBlur={(e) => {
                          if (e.target.value.trim() !== '') updateItem(i, 'harga', formatHargaInput(parseNum(e.target.value)));
                        }}
                      />
                    </div>
                    <div className="sub">
                      Subtotal: <b>{rp(sub)}</b>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Hapus baris"
                      title="Hapus baris"
                      onClick={() => removeItem(i)}
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setForm({ ...form, items: form.items.concat(blankItem()) })}
              >
                ➕ Tambah Layanan
              </button>
            </div>

            <div className="grid two" style={{ marginTop: 14 }}>
              <div className="field">
                <label htmlFor="fDiskon">
                  Diskon <span className="opt">(Rp, opsional)</span>
                </label>
                <input
                  id="fDiskon"
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={form.diskon}
                  onChange={(e) => setForm({ ...form, diskon: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="fStatus">Status</label>
                <select
                  id="fStatus"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field" style={{ marginTop: 12 }}>
              <label htmlFor="fCatatan">
                Catatan <span className="opt">(opsional)</span>
              </label>
              <textarea
                id="fCatatan"
                placeholder="Contoh: AC kamar lantai 2, minta dikerjakan pagi"
                value={form.catatan}
                onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              />
            </div>

            <div className="totals">
              <div className="t">
                <span>Subtotal</span>
                <span>{rp(formTotals.sub)}</span>
              </div>
              <div className="t">
                <span>Diskon</span>
                <span>{formTotals.disc ? '- ' + rp(formTotals.disc) : rp(0)}</span>
              </div>
              <div className="t grand">
                <span>Total</span>
                <span>{rp(formTotals.grand)}</span>
              </div>
            </div>

            <div className="row" style={{ marginTop: 14 }}>
              <button type="submit" className="btn btn-primary">
                {editingId ? '💾 Simpan Perubahan' : '💾 Simpan & Buat Nota'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  const wasEdit = !!editingId;
                  setEditingId(null);
                  setForm(emptyForm());
                  if (wasEdit) {
                    toast('Perubahan dibatalkan');
                    showTab('daftar');
                  }
                }}
              >
                {editingId ? 'Batal' : 'Bersihkan'}
              </button>
            </div>
          </form>
        )}

        {tab === 'nota' && (
          <section className="card">
            <h2>Nota Instan</h2>
            <p className="hint">
              {currentNota
                ? `Nota ${currentNota.nomor} untuk ${currentNota.nama}` +
                  (currentNota.waNorm ? ` (${prettyWa(currentNota.waNorm)})` : ' — nomor WA belum diisi')
                : 'Pratinjau nota siap dikirim ke WhatsApp pelanggan.'}
            </p>
            {!currentNota ? (
              <div className="empty">
                Belum ada nota yang dipilih.
                <br />
                <button type="button" className="btn btn-primary" style={{ marginTop: 10 }} onClick={startNewOrder}>
                  ➕ Buat Order
                </button>{' '}
                <button type="button" className="btn btn-outline" style={{ marginTop: 10 }} onClick={() => showTab('daftar')}>
                  📋 Pilih dari Daftar
                </button>
              </div>
            ) : (
              <>
                <div className="nota-wrap">
                  <NotaPreview order={currentNota} profile={profile} />
                </div>
                <div className="row" style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    className="btn btn-wa"
                    onClick={() => {
                      if (!currentNota.waNorm) toast('Nomor WA pelanggan kosong — pilih kontak di WhatsApp');
                      window.open(waLink(currentNota, profile), '_blank', 'noopener');
                    }}
                  >
                    📲 Kirim ke WhatsApp
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={async () => {
                      const ok = await copyText(notaText(currentNota, profile));
                      toast(ok ? '✅ Teks nota disalin' : '⚠️ Gagal menyalin, salin manual dari pratinjau');
                    }}
                  >
                    📋 Salin Teks Nota
                  </button>
                  <button type="button" className="btn btn-outline" onClick={() => window.print()}>
                    🖨️ Cetak / Simpan PDF
                  </button>
                </div>
                <div className="row" style={{ marginTop: 8 }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => editOrder(currentNota.id)}>
                    ✏️ Ubah Order
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={startNewOrder}>
                    ➕ Order Baru
                  </button>
                </div>
                <p className="small" style={{ marginTop: 10 }}>
                  Tips: di HP, tombol <b>Cetak / Simpan PDF</b> membuka menu cetak — pilih <i>Simpan sebagai PDF</i>.
                </p>
              </>
            )}
          </section>
        )}

        {tab === 'daftar' && (
          <section className="card">
            <h2>Daftar Order</h2>
            <div className="field" style={{ margin: '10px 0' }}>
              <input
                type="search"
                placeholder="🔎 Cari nama pelanggan, no. WA, atau nomor nota"
                value={search}
                onChange={(e) => setSearch(e.target.value.trimStart())}
              />
            </div>
            <div className="chips">
              {['Semua', ...STATUSES].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={'chip' + (filterStatus === s ? ' active' : '')}
                  onClick={() => setFilterStatus(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="row" style={{ margin: '10px 0 12px' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={exportCsv}>
                ⬇️ Export CSV
              </button>
            </div>
            {filtered.length ? (
              filtered.map((o) => <OrderCard key={o.id} order={o} {...cardHandlers} />)
            ) : (
              <div className="empty">
                {orders.length ? 'Tidak ada order yang cocok.' : 'Belum ada order. Tekan Buat Order untuk mulai.'}
              </div>
            )}
          </section>
        )}

        {tab === 'profil' && (
          <>
            <section className="card">
              <h2>Profil Usaha</h2>
              <p className="hint">Data ini muncul di kepala nota. Tersimpan otomatis di perangkat ini.</p>
              <div className="grid two">
                <div className="field">
                  <label htmlFor="pNama">Nama Usaha</label>
                  <input
                    id="pNama"
                    type="text"
                    placeholder="Contoh: Dingin Jaya Servis AC"
                    value={profile.nama}
                    onChange={(e) => updateProfile('nama', e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="pKategori">Kategori Jasa</label>
                  <input
                    id="pKategori"
                    type="text"
                    list="kategoriList"
                    placeholder="Contoh: Servis AC"
                    value={profile.kategori}
                    onChange={(e) => updateProfile('kategori', e.target.value)}
                  />
                  <datalist id="kategoriList">
                    <option>Servis AC</option>
                    <option>Laundry Kiloan & Satuan</option>
                    <option>Bengkel Motor / Mobil</option>
                    <option>Jasa Umum / Custom</option>
                    <option>Pet Grooming</option>
                    <option>Salon</option>
                    <option>Servis Elektronik</option>
                  </datalist>
                </div>
                <div className="field">
                  <label htmlFor="pWa">Nomor WA Usaha</label>
                  <input
                    id="pWa"
                    type="tel"
                    inputMode="tel"
                    placeholder="08xxxxxxxxxx"
                    value={profile.wa}
                    onChange={(e) => updateProfile('wa', e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="pAlamat">Alamat</label>
                  <input
                    id="pAlamat"
                    type="text"
                    placeholder="Jl. Contoh No. 1, Kota"
                    value={profile.alamat}
                    onChange={(e) => updateProfile('alamat', e.target.value)}
                  />
                </div>
              </div>
              <div className="field" style={{ marginTop: 12 }}>
                <label htmlFor="pBayar">
                  Catatan Pembayaran <span className="opt">(no. rekening / QRIS / e-wallet)</span>
                </label>
                <textarea
                  id="pBayar"
                  placeholder={'Contoh:\nBCA 1234567890 a.n. Nama\nDANA 0812xxxx\nQRIS tersedia di kasir'}
                  value={profile.bayar}
                  onChange={(e) => updateProfile('bayar', e.target.value)}
                />
              </div>
              <p className="small" style={{ marginTop: 8 }}>
                {saveState}
              </p>
            </section>
            <section className="card">
              <h2>Katalog Layanan</h2>
              <p className="hint">Layanan ini muncul sebagai tombol cepat saat membuat order. Bisa diubah kapan saja.</p>
              {catalog.map((c, i) => (
                <div className="item-row" key={i}>
                  <div className="nama">
                    <span className="mini">Layanan</span>
                    <input
                      type="text"
                      value={c.nama}
                      onChange={(e) => updateCatalog(i, 'nama', e.target.value)}
                    />
                  </div>
                  <div>
                    <span className="mini">Satuan</span>
                    <input
                      type="text"
                      value={c.satuan || ''}
                      onChange={(e) => updateCatalog(i, 'satuan', e.target.value)}
                    />
                  </div>
                  <div>
                    <span className="mini">Harga (Rp)</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formatHargaInput(c.harga) || ''}
                      onChange={(e) => updateCatalog(i, 'harga', parseNum(e.target.value))}
                    />
                  </div>
                  <div className="sub">{rp(c.harga)}</div>
                  <button type="button" className="icon-btn" aria-label="Hapus layanan" onClick={() => removeCatalog(i)}>
                    ✕
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => persistCatalog(catalog.concat({ nama: '', harga: 0, satuan: 'unit' }))}
              >
                ➕ Tambah Layanan Katalog
              </button>
            </section>
            <section className="card">
              <h2>Data</h2>
              <p className="hint">Data tersimpan di browser (localStorage). Export CSV secara rutin sebagai cadangan.</p>
              <div className="row">
                <button type="button" className="btn btn-outline" onClick={exportCsv}>
                  ⬇️ Export CSV
                </button>
                <button type="button" className="btn btn-danger" onClick={resetAll}>
                  🗑️ Reset Semua Data
                </button>
              </div>
            </section>
          </>
        )}
      </main>

      <div id="printArea" className="print-only">
        {currentNota ? <NotaPreview order={currentNota} profile={profile} /> : null}
      </div>
      <div className={'toast' + (toastMsg ? ' show' : '')} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </>
  );

  function updateItem(i, field, value) {
    setForm((prev) => {
      const items = prev.items.map((it, idx) => (idx === i ? { ...it, [field]: value } : it));
      return { ...prev, items };
    });
  }

  function removeItem(i) {
    setForm((prev) => {
      const items = prev.items.filter((_, idx) => idx !== i);
      return { ...prev, items: items.length ? items : [blankItem()] };
    });
  }

  function persistCatalog(next) {
    setCatalog(next);
    try {
      saveCatalog(next);
    } catch {
      toast('⚠️ Gagal menyimpan katalog');
    }
  }

  function updateCatalog(i, field, value) {
    persistCatalog(catalog.map((c, idx) => (idx === i ? { ...c, [field]: value } : c)));
  }

  function removeCatalog(i) {
    persistCatalog(catalog.filter((_, idx) => idx !== i));
  }
}

function latestOrder(orders) {
  if (!orders.length) return null;
  return orders.slice().sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))[0];
}

function computeStats(orders) {
  const today = todayStr();
  const month = today.slice(0, 7);
  let todayOmzet = 0;
  let monthOmzet = 0;
  let unpaid = 0;
  let unpaidN = 0;
  let lunasN = 0;
  orders.forEach((o) => {
    const t = total(o);
    if (o.status === 'Lunas') {
      lunasN += 1;
      if (o.tanggal === today) todayOmzet += t;
      if (String(o.tanggal || '').slice(0, 7) === month) monthOmzet += t;
    } else {
      unpaid += t;
      unpaidN += 1;
    }
  });
  return { today: todayOmzet, month: monthOmzet, unpaid, unpaidN, lunasN };
}

function filterOrders(orders, filterStatus, search) {
  const q = search.toLowerCase();
  return orders
    .slice()
    .sort((a, b) => {
      const ka = (a.tanggal || '') + ' ' + (a.jam || '') + ' ' + (a.createdAt || '');
      const kb = (b.tanggal || '') + ' ' + (b.jam || '') + ' ' + (b.createdAt || '');
      return kb.localeCompare(ka);
    })
    .filter((o) => {
      if (filterStatus !== 'Semua' && o.status !== filterStatus) return false;
      if (!q) return true;
      return [o.nama, o.wa, o.waNorm, o.nomor].some((v) => String(v || '').toLowerCase().indexOf(q) >= 0);
    });
}
