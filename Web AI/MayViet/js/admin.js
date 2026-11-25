(async function () {
  await DB.init(); if (!MV.requireAdmin()) return; const u = MV.user(), app = document.getElementById('app');
  const ST = { cho_xac_nhan: 'Chờ xác nhận', da_xac_nhan: 'Đã xác nhận', hoan_thanh: 'Hoàn thành', da_huy: 'Đã huỷ' };
  let tab = MV.qs('tab') || 'dash';
  const TABS = [['dash', 'bi-speedometer2', 'Tổng quan'], ['tours', 'bi-map', 'Quản lý tour'], ['orders', 'bi-receipt', 'Đơn đặt tour'], ['users', 'bi-people', 'Người dùng'], ['vouchers', 'bi-ticket-perforated', 'Voucher']];
  app.innerHTML = `<div id="sidebar"><div class="sidebar-brand"><a href="index.html" class="brand-logo" style="font-size:1.35rem"><img src="assets/img/logo-icon.svg" alt="" style="height:28px">mâyviệt</a><div class="small text-secondary mt-1">Hệ thống quản trị</div></div>
    <div class="py-3">${TABS.map(([k, ic, n]) => `<a class="nav-link" data-tab="${k}"><i class="bi ${ic}"></i>${n}</a>`).join('')}<hr class="mx-3"><a class="nav-link" href="index.html"><i class="bi bi-house"></i>Về trang chủ</a>${DB.mode === 'local' ? '<a class="nav-link" id="reset"><i class="bi bi-arrow-counterclockwise"></i>Đặt lại dữ liệu mẫu</a>' : ''}<a class="nav-link text-danger" id="out"><i class="bi bi-box-arrow-right"></i>Đăng xuất</a></div></div>
    <div id="main-content"><div id="topbar"><b id="ttl"></b><span class="small">Xin chào, <b>${MV.esc(u.name)}</b> <span class="mv-rank-chip ms-1">Admin</span></span></div><div class="page-content" id="pc"></div></div>`;
  document.getElementById('out').onclick = () => MV.logout();
  const rs = document.getElementById('reset'); if (rs) rs.onclick = () => { if (confirm('Xoá mọi thay đổi và nạp lại dữ liệu mẫu ban đầu?')) { DB.resetLocal(); MV.logout(); } };
  document.querySelectorAll('[data-tab]').forEach(a => a.onclick = () => { tab = a.dataset.tab; history.replaceState(null, '', 'admin.html?tab=' + tab); draw(); });
  const pc = document.getElementById('pc');

  async function draw() {
    document.querySelectorAll('[data-tab]').forEach(a => a.classList.toggle('active', a.dataset.tab === tab));
    document.getElementById('ttl').textContent = TABS.find(t => t[0] === tab)[2];
    const [prods, cats, orders, users, vouchers] = await Promise.all([DB.all('products'), DB.all('categories'), DB.all('orders'), DB.all('users'), DB.all('vouchers')]);
    if (tab === 'dash') {
      const rev = orders.filter(o => o.status === 'hoan_thanh').reduce((s, o) => s + o.total, 0);
      const st = [['bg-primary', 'bi-cash-coin', MV.money(rev), 'Doanh thu (đơn hoàn thành)'], ['bg-success', 'bi-receipt', orders.length, 'Tổng đơn đặt tour'], ['bg-info', 'bi-map', prods.length, 'Tour đang bán'], ['bg-warning', 'bi-people', users.filter(x => x.role === 'customer').length, 'Khách hàng']];
      const colors = { 'bg-primary': '#1a66e6', 'bg-success': '#0f8a5f', 'bg-info': '#2f8fe0', 'bg-warning': '#f5a623' };
      pc.innerHTML = `<div class="row g-3 mb-4">${st.map(([c, ic, n, l]) => `<div class="col-6 col-xl-3"><div class="stat-card" style="background:${colors[c]}"><i class="bi ${ic} stat-icon"></i><div><div class="stat-number">${n}</div><div class="stat-label">${l}</div></div></div></div>`).join('')}</div>
        <div class="card"><div class="card-header fw-semibold">Đơn đặt tour mới nhất</div><div class="table-responsive"><table class="table mb-0"><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Tổng tiền</th><th>Trạng thái</th><th>Ngày đặt</th></tr></thead><tbody>
        ${orders.slice().sort((a, b) => b.id - a.id).slice(0, 8).map(o => `<tr><td>#${MV.esc(o.code)}</td><td>${MV.esc(o.customerName)}</td><td>${MV.money(o.total)}</td><td><span class="status-badge st-${o.status}">${ST[o.status]}</span></td><td>${MV.fmtDate(o.createdAt)}</td></tr>`).join('')}</tbody></table></div></div>`;
    }
    if (tab === 'tours') {
      pc.innerHTML = `<div class="d-flex justify-content-between align-items-center mb-3"><h5 class="mb-0">Danh sách tour (${prods.length})</h5><a href="add.html" class="btn btn-cam"><i class="bi bi-plus-lg me-1"></i>Thêm tour</a></div>
      <div class="card"><div class="table-responsive"><table class="table align-middle mb-0 text-center"><thead><tr><th>STT</th><th>Mã sản phẩm</th><th>Ảnh</th><th class="text-start">Tên sản phẩm</th><th>Giá</th><th>Còn</th><th>Danh mục</th><th>Thao tác</th></tr></thead><tbody id="productsTableBody">
      ${prods.map((p, i) => `<tr><td>${i + 1}</td><td>${p.id}</td><td><img class="thumb" src="${MV.esc(p.image || MV.deco('banner-3'))}" alt=""></td><td class="text-start">${MV.esc(p.name)}</td><td>${MV.money(p.price)}</td><td>${p.stock}</td><td>${MV.esc((cats.find(c => c.id === p.categoryId) || {}).name || '')}</td>
        <td><a class="btn btn-sm btn-warning me-1" href="edit.html?id=${p.id}">Sửa</a><button class="btn btn-sm btn-danger" data-del="${p.id}">Xoá</button></td></tr>`).join('')}</tbody></table></div></div>`;
    }
    if (tab === 'orders') {
      pc.innerHTML = `<div class="card"><div class="table-responsive"><table class="table align-middle mb-0"><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Tour</th><th>Tổng tiền</th><th>Khởi hành</th><th>Trạng thái</th></tr></thead><tbody>
      ${orders.slice().sort((a, b) => b.id - a.id).map(o => `<tr><td>#${MV.esc(o.code)}<div class="small text-secondary">${MV.fmtDate(o.createdAt)}</div></td><td>${MV.esc(o.customerName)}<div class="small text-secondary">${MV.esc(o.phone)}</div></td><td class="small">${o.items.map(i => MV.esc(i.name) + ' × ' + i.qty).join('<br>')}</td><td>${MV.money(o.total)}</td><td>${MV.fmtDay(o.departDate)}</td>
        <td><select class="form-select form-select-sm" data-st="${o.id}" style="min-width:140px">${Object.entries(ST).map(([k, n]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div></div>
      <p class="small text-secondary mt-2">Mẹo: chuyển đơn sang “Hoàn thành” để khách được tính hạng thành viên và được đánh giá tour. Mọi đơn chưa huỷ đều được tính vào Cây thành tích và Bảng xếp hạng.</p>`;
    }
    if (tab === 'users') {
      pc.innerHTML = `<div class="card"><div class="table-responsive"><table class="table align-middle mb-0"><thead><tr><th>ID</th><th>Họ tên</th><th>Email</th><th>SĐT</th><th>Vai trò</th><th>Số chuyến</th></tr></thead><tbody>
      ${users.map(x => `<tr><td>${x.id}</td><td>${MV.esc(x.name)}</td><td>${MV.esc(x.email)}</td><td>${MV.esc(x.phone || '')}</td><td>${x.role === 'admin' ? '<span class="mv-rank-chip">Admin</span>' : 'Khách hàng'}</td><td>${orders.filter(o => o.userId === x.id && o.status !== 'da_huy').length}</td></tr>`).join('')}</tbody></table></div></div>`;
    }
    if (tab === 'vouchers') {
      pc.innerHTML = `<div class="card mb-3"><div class="card-header fw-semibold">Tạo voucher mới</div><div class="card-body"><form id="vf" class="row g-2">
        <div class="col-md-2"><input class="form-control" name="code" placeholder="MÃ" required></div><div class="col-md-2"><select class="form-select" name="type"><option value="percent">Giảm %</option><option value="cash">Giảm tiền</option></select></div>
        <div class="col-md-2"><input class="form-control" type="number" name="value" placeholder="Giá trị" required></div><div class="col-md-2"><input class="form-control" type="number" name="max" placeholder="Giảm tối đa"></div>
        <div class="col-md-2"><input class="form-control" type="number" name="min" placeholder="Đơn tối thiểu" value="0"></div><div class="col-md-1"><input class="form-control" type="number" name="qty" placeholder="SL" value="100"></div><div class="col-md-1"><button class="btn btn-cam w-100">Tạo</button></div></form></div></div>
      <div class="card"><div class="table-responsive"><table class="table align-middle mb-0"><thead><tr><th>Mã</th><th>Loại</th><th>Giá trị</th><th>Đơn tối thiểu</th><th>Đã dùng</th><th>Hạn</th><th>Chủ sở hữu</th><th>Bật</th></tr></thead><tbody>
      ${vouchers.slice().reverse().map(v => `<tr><td><b>${MV.esc(v.code)}</b></td><td>${v.type === 'percent' ? 'Giảm %' : 'Giảm tiền'}</td><td>${v.type === 'percent' ? v.value + '%' + (v.maxDiscount ? ' (tối đa ' + MV.money(v.maxDiscount) + ')' : '') : MV.money(v.value)}</td><td>${MV.money(v.minOrder)}</td><td>${v.used}/${v.quantity}</td><td>${MV.fmtDay(v.end)}</td><td>${v.userId ? 'User #' + v.userId : 'Công khai'}</td>
        <td><div class="form-check form-switch"><input class="form-check-input" type="checkbox" data-vt="${v.id}" ${v.active ? 'checked' : ''}></div></td></tr>`).join('')}</tbody></table></div></div>`;
      document.getElementById('vf').onsubmit = async e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
        if (vouchers.some(v => v.code.toUpperCase() === d.code.trim().toUpperCase())) { MV.toast('Mã đã tồn tại.', 'danger'); return; }
        await DB.create('vouchers', { code: d.code.trim().toUpperCase(), type: d.type, value: +d.value, maxDiscount: d.max ? +d.max : null, minOrder: +d.min || 0, quantity: +d.qty || 1, used: 0, start: MV.today(), end: MV.addDays(365), active: true }); MV.toast('Đã tạo voucher.'); draw(); };
    }
  }
  pc.addEventListener('click', async e => { const d = e.target.closest('[data-del]'); if (d && confirm('Xoá tour này?')) { await DB.remove('products', d.dataset.del); MV.toast('Đã xoá tour.', 'info'); draw(); } });
  pc.addEventListener('change', async e => {
    const s = e.target.closest('[data-st]'); if (s) { const o = await DB.get('orders', s.dataset.st), to = s.value;
      if (o.status !== 'da_huy' && to === 'da_huy') for (const i of o.items) { const p = await DB.get('products', i.productId); if (p) await DB.update('products', p.id, { stock: p.stock + i.qty }); }
      if (o.status === 'da_huy' && to !== 'da_huy') for (const i of o.items) { const p = await DB.get('products', i.productId); if (p) await DB.update('products', p.id, { stock: Math.max(0, p.stock - i.qty) }); }
      await DB.update('orders', o.id, { status: to }); MV.toast('Đã cập nhật trạng thái.'); }
    const v = e.target.closest('[data-vt]'); if (v) { await DB.update('vouchers', v.dataset.vt, { active: v.checked }); MV.toast('Đã cập nhật voucher.'); }
  });
  draw();
})();
