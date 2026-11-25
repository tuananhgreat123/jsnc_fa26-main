MV.boot('tours', async () => {
  const [cats, all] = await Promise.all([DB.all('categories'), DB.all('products')]); const favs = await MV.favIds();
  const f = { q: MV.qs('q') || '', cat: MV.qs('cat') || '', min: MV.qs('min') || '', max: MV.qs('max') || '', sort: MV.qs('sort') || 'new', page: Number(MV.qs('page')) || 1 };
  const norm = s => MV.noAccent(String(s)).toLowerCase();
  let rows = all.filter(p => (!f.q || norm(p.name + ' ' + p.description + ' ' + p.departure).includes(norm(f.q)))
    && (!f.cat || String(p.categoryId) === f.cat) && (!f.min || p.price >= +f.min) && (!f.max || p.price <= +f.max));
  const sorters = { new: (a, b) => b.id - a.id, price_asc: (a, b) => a.price - b.price, price_desc: (a, b) => b.price - a.price, popular: (a, b) => b.views - a.views };
  rows.sort(sorters[f.sort] || sorters.new);
  const per = 9, pages = Math.max(1, Math.ceil(rows.length / per)); f.page = Math.min(f.page, pages);
  const link = o => 'tours.html?' + new URLSearchParams(Object.fromEntries(Object.entries({ ...f, page: 1, ...o }).filter(([, v]) => v !== '' && v != null && !(v === 'new') && !(v === 1)))).toString();
  const catName = (cats.find(c => String(c.id) === f.cat) || {}).name;
  document.getElementById('app').innerHTML = `
  <nav aria-label="breadcrumb"><ol class="breadcrumb small"><li class="breadcrumb-item"><a href="index.html">Trang chủ</a></li><li class="breadcrumb-item active">Tour du lịch${catName ? ' · ' + MV.esc(catName) : ''}</li></ol></nav>
  <div class="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3"><div><h1 class="section-title mb-0">${catName ? 'Tour ' + MV.esc(catName) : 'Tất cả tour du lịch'}</h1><p class="section-sub mb-0">Tìm thấy <b>${rows.length}</b> tour${f.q ? ` cho “${MV.esc(f.q)}”` : ''}</p></div>
    <select class="form-select w-auto" id="sort"><option value="new">Mới nhất</option><option value="popular">Phổ biến nhất</option><option value="price_asc">Giá thấp → cao</option><option value="price_desc">Giá cao → thấp</option></select></div>
  <div class="row g-4"><div class="col-lg-3"><form class="card p-3" id="filter">
      <div class="mb-3"><label class="form-label fw-semibold small">Từ khoá</label><input class="form-control" name="q" value="${MV.esc(f.q)}" placeholder="Đà Nẵng, Phú Quốc..."></div>
      <div class="mb-3"><label class="form-label fw-semibold small">Điểm đến</label><select class="form-select" name="cat"><option value="">Tất cả</option>${cats.map(c => `<option value="${c.id}" ${String(c.id) === f.cat ? 'selected' : ''}>${MV.esc(c.name)}</option>`).join('')}</select></div>
      <div class="mb-3"><label class="form-label fw-semibold small">Khoảng giá (₫)</label><div class="d-flex gap-2"><input class="form-control" name="min" type="number" min="0" step="100000" placeholder="Từ" value="${f.min}"><input class="form-control" name="max" type="number" min="0" step="100000" placeholder="Đến" value="${f.max}"></div></div>
      <input type="hidden" name="sort" value="${f.sort}"><button class="btn btn-cam w-100"><i class="bi bi-funnel me-1"></i>Lọc tour</button><a href="tours.html" class="btn btn-outline-secondary w-100 mt-2">Xoá bộ lọc</a></form></div>
    <div class="col-lg-9">${rows.length ? `<div class="row g-4">${rows.slice((f.page - 1) * per, f.page * per).map(p => MV.tourCard(p, cats, favs, 'col-12 col-sm-6 col-xl-4')).join('')}</div>` :
      `<div class="card p-5 text-center"><i class="bi bi-search fs-1 text-secondary"></i><h5 class="mt-2">Chưa tìm thấy tour phù hợp</h5><p class="text-secondary">Thử đổi từ khoá hoặc xoá bộ lọc nhé.</p><div><a href="tours.html" class="btn btn-cam">Xem tất cả tour</a></div></div>`}
      ${pages > 1 ? `<nav class="mt-4"><ul class="pagination justify-content-center">${Array.from({ length: pages }, (_, i) => `<li class="page-item ${i + 1 === f.page ? 'active' : ''}"><a class="page-link" href="${link({ page: i + 1 })}">${i + 1}</a></li>`).join('')}</ul></nav>` : ''}</div></div>`;
  const sel = document.getElementById('sort'); sel.value = f.sort; sel.onchange = () => location.href = link({ sort: sel.value });
  document.getElementById('filter').onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); location.href = link({ ...d, page: 1 }); };
});
