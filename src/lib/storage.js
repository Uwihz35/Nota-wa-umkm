export const KEY_PROFILE = 'notawa_profile_v1';
export const KEY_ORDERS = 'notawa_orders_v1';
export const KEY_SEQ = 'notawa_seq_v1';
export const KEY_CATALOG = 'notawa_catalog_v1';
export const KEY_PRESET = 'notawa_preset_v1';

export const EMPTY_PROFILE = { nama: '', kategori: '', wa: '', alamat: '', bayar: '' };

export function loadState() {
  const state = {
    profile: { ...EMPTY_PROFILE },
    orders: [],
    seq: {},
    catalog: [],
    presetId: '',
  };

  try {
    const p = JSON.parse(localStorage.getItem(KEY_PROFILE) || 'null');
    if (p && typeof p === 'object') {
      for (const k of Object.keys(EMPTY_PROFILE)) {
        if (p[k] != null) state.profile[k] = String(p[k]);
      }
    }
  } catch {
    /* ignore */
  }

  try {
    const o = JSON.parse(localStorage.getItem(KEY_ORDERS) || '[]');
    if (Array.isArray(o)) state.orders = o.filter((x) => x && x.id);
  } catch {
    state.orders = [];
  }

  try {
    const s = JSON.parse(localStorage.getItem(KEY_SEQ) || '{}');
    if (s && typeof s === 'object') state.seq = s;
  } catch {
    state.seq = {};
  }

  try {
    const c = JSON.parse(localStorage.getItem(KEY_CATALOG) || '[]');
    if (Array.isArray(c)) state.catalog = c.filter((x) => x && x.nama);
  } catch {
    state.catalog = [];
  }

  try {
    state.presetId = localStorage.getItem(KEY_PRESET) || '';
  } catch {
    state.presetId = '';
  }

  return state;
}

export function saveProfile(profile) {
  localStorage.setItem(KEY_PROFILE, JSON.stringify(profile));
}

export function saveOrders(orders, seq) {
  localStorage.setItem(KEY_ORDERS, JSON.stringify(orders));
  localStorage.setItem(KEY_SEQ, JSON.stringify(seq));
}

export function saveCatalog(catalog) {
  localStorage.setItem(KEY_CATALOG, JSON.stringify(catalog));
}

export function savePreset(presetId) {
  if (presetId) localStorage.setItem(KEY_PRESET, presetId);
  else localStorage.removeItem(KEY_PRESET);
}

export function clearAll() {
  localStorage.removeItem(KEY_PROFILE);
  localStorage.removeItem(KEY_ORDERS);
  localStorage.removeItem(KEY_SEQ);
  localStorage.removeItem(KEY_CATALOG);
  localStorage.removeItem(KEY_PRESET);
}
