MV.boot('', async () => {
  if (!MV.requireLogin()) return; const u = MV.user(), app = document.getElementById('app');
  const rows = await MV.cartRows(), prods = await DB.all('products');
  const items = rows.map(r => ({ r, p: prods.find(x => Number(x.id) === Number(r.productId)) })).filter(x => x.p);
  if (!items.length) { MV.flash('Giỏ tour đang trống.', 'warning'); location.href = 'cart.html'; return; }
  const subtotal = items.reduce((s, x) => s + x.p.price * x.r.qty, 0);
  let applied = null;
  async function tryApply(code, silent) { try { applied = await MV.checkVoucher(code, subtotal, u); sessionStorage.setItem('mv_voucher', applied.voucher.code); if (!silent) MV.toast(`Áp dụng mã "${applied.voucher.code}" thành công!`); } catch (e) { applied = null; sessionStorage.removeItem('mv_voucher'); if (!silent) MV.toast(e.message, 'danger'); } }
  if (sessionStorage.getItem('mv_voucher')) await tryApply(sessionStorage.getItem('mv_voucher'), true);
  const keep = {};
  function draw() {
    const off = applied ? applied.discount : 0, total = subtotal - off;
    app.innerHTML = `<h1 class="section-title mb-4">Xác nhận đặt tour</h1><div class="row g-4">
    <div class="col-lg-7"><form class="card p-4" id="f"><h5 class="fw-bold mb-3">Thông tin liên hệ</h5>
      <div class="mb-3"><label class="form-label fw-semibold">Họ tên người đặt tour *</label><input class="form-control" name="name" required value="${MV.esc(keep.name ?? u.name)}"></div>
      <div class="mb-3"><label class="form-label fw-semibold">Số điện thoại *</label><input class="form-control" name="phone" required pattern="0[0-9]{9}" title="Số điện thoại 10 số, bắt đầu bằng 0" placeholder="0912345678" value="${MV.esc(keep.phone ?? u.phone ?? '')}"></div>
      <div class="mb-3"><label class="form-label fw-semibold">Địa chỉ liên hệ *</label><input class="form-control" name="address" required placeholder="Địa chỉ để nhân viên liên hệ / đón khách..." value="${MV.esc(keep.address ?? '')}"></div>
      <div class="mb-3"><label class="form-label fw-semibold">Ngày khởi hành *</label><input type="date" class="form-control" name="date" required min="${MV.addDays(1)}" value="${keep.date ?? ''}"></div>
      <div class="mb-3"><label class="form-label fw-semibold">Ghi chú (tuỳ chọn)</label><textarea class="form-control" name="note" rows="2" placeholder="Ví dụ: có trẻ em đi cùng, ăn chay...">${MV.esc(keep.note ?? '')}</textarea></div>
      <div class="alert alert-secondary mb-0 small"><i class="bi bi-info-circle me-1"></i>Thanh toán khi nhân viên liên hệ xác nhận tour — chưa hỗ trợ thanh toán online.</div></form></div>
    <div class="col-lg-5"><div class="card p-4"><h5 class="fw-bold mb-3">Tour bạn chọn</h5>
      ${items.map(({ r, p }) => `<div class="d-flex gap-3 mb-3"><img class="cart-img" src="${MV.esc(p.image || MV.deco('banner-3'))}" alt=""><div class="flex-grow-1"><div class="fw-semibold small">${MV.esc(p.name)}</div><small class="text-secondary">Khách: ${r.qty}</small></div><div class="small">${MV.money(p.price * r.qty)}</div></div>`).join('')}<hr>
      ${applied ? `<div class="alert alert-success py-2 d-flex justify-content-between align-items-center"><span><b>${MV.esc(applied.voucher.code)}</b> đã áp dụng</span><a href="#" id="unv" class="small text-danger">Huỷ</a></div>`
        : `<div class="d-flex gap-2 mb-3"><input class="form-control" id="vc" placeholder="Nhập mã giảm giá"><button class="btn btn-sm btn-vien-cam" id="av" type="button">Áp dụng</button></div>`}
      <div class="d-flex justify-content-between mb-1"><span class="text-secondary">Tạm tính:</span><span>${MV.money(subtotal)}</span></div>
      ${off ? `<div class="d-flex justify-content-between mb-1 text-success"><span>Giảm giá:</span><span>- ${MV.money(off)}</span></div>` : ''}<hr>
      <div class="d-flex justify-content-between fs-5 mb-3"><b>Tổng cộng:</b><b style="color:var(--mv-red)">${MV.money(total)}</b></div>
      <button class="btn btn-cam w-100 py-2 btn-shine" id="place"><i class="bi bi-check2-circle me-1"></i>Đặt tour</button></div></div></div>`;
    const grab = () => { const d = Object.fromEntries(new FormData(document.getElementById('f'))); Object.assign(keep, d); return d; };
    const av = document.getElementById('av'); if (av) av.onclick = async () => { const c = document.getElementById('vc').value.trim(); grab(); if (c) { await tryApply(c); draw(); } };
    const un = document.getElementById('unv'); if (un) un.onclick = e => { e.preventDefault(); grab(); applied = null; sessionStorage.removeItem('mv_voucher'); draw(); };
    document.getElementById('place').onclick = async () => {
      const form = document.getElementById('f'); if (!form.reportValidity()) return; const d = grab(); const btn = document.getElementById('place'); btn.disabled = true;
      try {
        const fresh = await DB.all('products');
        for (const { r, p } of items) { const cur = fresh.find(x => x.id === p.id); if (!cur || cur.stock < r.qty) throw new Error(`Tour "${p.name}" không còn đủ chỗ.`); }
        let off2 = 0, vch = null; if (applied) { const re = await MV.checkVoucher(applied.voucher.code, subtotal, u); off2 = re.discount; vch = re.voucher; }
        const order = await DB.create('orders', { code: 'DH' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + Math.random().toString(36).slice(2, 6).toUpperCase(), userId: u.id,
          customerName: d.name, phone: d.phone, address: d.address, departDate: d.date, note: d.note || '',
          items: items.map(({ r, p }) => ({ productId: p.id, name: p.name, price: p.price, qty: r.qty, image: p.image })), subtotal, discount: off2, voucherCode: vch ? vch.code : '', total: subtotal - off2, status: 'cho_xac_nhan', createdAt: new Date().toISOString() });
        for (const { r, p } of items) { const cur = fresh.find(x => x.id === p.id); await DB.update('products', p.id, { stock: cur.stock - r.qty }); await DB.remove('cart', r.id); }
        if (vch) await DB.update('vouchers', vch.id, { used: (vch.used || 0) + 1 });
        sessionStorage.removeItem('mv_voucher'); location.href = 'success.html?id=' + order.id;
      } catch (e) { MV.toast(e.message, 'danger'); btn.disabled = false; }
    };
  }
  draw();
});
