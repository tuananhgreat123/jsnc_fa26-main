(async function () {
  await DB.init(); if (!MV.requireAdmin()) return; const edit = location.pathname.includes('edit'), id = MV.qs('id'), app = document.getElementById('app');
  const cats = await DB.all('categories'); let p = { name: '', categoryId: cats[0]?.id, price: '', stock: 20, duration: '', departure: 'Hà Nội', transport: '', description: '', image: '' };
  if (edit) { p = await DB.get('products', id); if (!p) { MV.flash('Tour không tồn tại.', 'warning'); location.href = 'admin.html?tab=tours'; return; } }
  app.innerHTML = `<div class="container py-4" style="max-width:820px"><a href="admin.html?tab=tours" class="small"><i class="bi bi-arrow-left"></i> Quay lại danh sách</a><h2 class="fw-bold mt-2 mb-4" style="color:var(--mv-navy)">${edit ? 'Sửa tour #' + p.id : 'Thêm tour mới'}</h2>
    <form class="card p-4" id="f"><div class="row g-3">
      <div class="col-12"><label class="form-label fw-semibold">Tên tour *</label><input class="form-control" name="name" required value="${MV.esc(p.name)}"></div>
      <div class="col-md-6"><label class="form-label fw-semibold">Danh mục *</label><select class="form-select" name="categoryId">${cats.map(c => `<option value="${c.id}" ${c.id === p.categoryId ? 'selected' : ''}>${MV.esc(c.name)}</option>`).join('')}</select></div>
      <div class="col-md-3"><label class="form-label fw-semibold">Giá (₫) *</label><input type="number" min="0" class="form-control" name="price" required value="${p.price}"></div>
      <div class="col-md-3"><label class="form-label fw-semibold">Số chỗ *</label><input type="number" min="0" class="form-control" name="stock" required value="${p.stock}"></div>
      <div class="col-md-4"><label class="form-label fw-semibold">Thời gian</label><input class="form-control" name="duration" placeholder="3 ngày 2 đêm" value="${MV.esc(p.duration)}"></div>
      <div class="col-md-4"><label class="form-label fw-semibold">Khởi hành từ</label><input class="form-control" name="departure" value="${MV.esc(p.departure)}"></div>
      <div class="col-md-4"><label class="form-label fw-semibold">Phương tiện</label><input class="form-control" name="transport" value="${MV.esc(p.transport)}"></div>
      <div class="col-12"><label class="form-label fw-semibold">Link ảnh (tuỳ chọn)</label><input class="form-control" name="image" placeholder="https://... hoặc assets/img/ten-anh.jpg" value="${MV.esc((p.image || '').split('#fb=')[0])}"></div>
      <div class="col-12"><label class="form-label fw-semibold">Mô tả / lịch trình</label><textarea class="form-control" rows="5" name="description">${MV.esc(p.description)}</textarea></div>
      <div class="col-12 d-flex gap-2"><button class="btn btn-cam px-4">${edit ? 'Lưu thay đổi' : 'Thêm tour'}</button><a href="admin.html?tab=tours" class="btn btn-outline-secondary">Huỷ</a></div></div></form></div>`;
  document.getElementById('f').onsubmit = async e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
    const body = { name: d.name.trim(), categoryId: +d.categoryId, price: +d.price, stock: +d.stock, duration: d.duration, departure: d.departure, transport: d.transport, description: d.description, image: d.image.trim() || p.image || MV.deco('banner-3') };
    if (edit) await DB.update('products', p.id, body); else await DB.create('products', { ...body, views: 0 });
    MV.flash(edit ? 'Đã cập nhật tour.' : 'Đã thêm tour mới.'); location.href = 'admin.html?tab=tours'; };
})();
