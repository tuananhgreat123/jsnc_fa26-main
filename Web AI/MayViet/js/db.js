/* =====================================================================
   LỚP DỮ LIỆU – dùng chung cho mọi trang
   - Có json-server (http://localhost:3000)  → đọc/ghi db.json bằng axios
   - Không có json-server                     → dùng localStorage, nạp sẵn từ data.js
   ===================================================================== */
(function () {
  const LS = 'mv_db_v1';
  const COLS = ['users', 'categories', 'products', 'vouchers', 'cart', 'favorites', 'orders', 'reviews', 'gameplays', 'treeClaims'];
  let cache = null;

  function loadLocal() {
    if (cache) return cache;
    try { cache = JSON.parse(localStorage.getItem(LS)); } catch (e) { cache = null; }
    if (!cache) { cache = JSON.parse(JSON.stringify(window.SEED)); saveLocal(); }
    COLS.forEach(c => { cache[c] = cache[c] || []; });
    return cache;
  }
  function saveLocal() { try { localStorage.setItem(LS, JSON.stringify(cache)); } catch (e) {} }
  const clone = x => JSON.parse(JSON.stringify(x));

  const DB = {
    mode: 'local',
    _ready: null,
    init() {
      if (this._ready) return this._ready;
      this._ready = (async () => {
        if (typeof axios === 'undefined') { this.mode = 'local'; loadLocal(); return; }
        try { await axios.get(window.API_URL + '/categories', { timeout: 900 }); this.mode = 'server'; }
        catch (e) { this.mode = 'local'; loadLocal(); }
      })();
      return this._ready;
    },
    async all(col) {
      if (this.mode === 'server') return (await axios.get(`${API_URL}/${col}`)).data;
      return clone(loadLocal()[col]);
    },
    async get(col, id) {
      if (this.mode === 'server') { try { return (await axios.get(`${API_URL}/${col}/${id}`)).data; } catch (e) { return null; } }
      return clone(loadLocal()[col].find(x => String(x.id) === String(id)) || null);
    },
    async find(col, match) {
      const rows = await this.all(col);
      return rows.filter(r => Object.keys(match).every(k => String(r[k]) === String(match[k])));
    },
    async create(col, obj) {
      if (this.mode === 'server') return (await axios.post(`${API_URL}/${col}`, obj)).data;
      const db = loadLocal(); const id = db[col].reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
      const row = Object.assign({}, clone(obj), { id }); db[col].push(row); saveLocal(); return clone(row);
    },
    async update(col, id, patch) {
      if (this.mode === 'server') return (await axios.patch(`${API_URL}/${col}/${id}`, patch)).data;
      const db = loadLocal(); const row = db[col].find(x => String(x.id) === String(id));
      if (!row) return null; Object.assign(row, clone(patch)); saveLocal(); return clone(row);
    },
    async remove(col, id) {
      if (this.mode === 'server') { await axios.delete(`${API_URL}/${col}/${id}`); return true; }
      const db = loadLocal(); db[col] = db[col].filter(x => String(x.id) !== String(id)); saveLocal(); return true;
    },
    resetLocal() { localStorage.removeItem(LS); cache = null; },
  };
  window.DB = DB;
})();
