MV.boot('', async () => {
  if (!MV.requireLogin()) return; const app = document.getElementById('app');
  async function draw() {
    const rows = await MV.cartRows(), prods = await DB.all('products');
    const items = rows.map(r => ({ r, p: prods.find(x => Number(x.id) === Number(r.productId)) })).filter(x => x.p);
    if (!items.length) { app.innerHTML = `<h1 class="section-title mb-4">Giỏ tour của bạn</h1><div class="card p-5 text-center"><i class="bi bi-bag fs-1 text-secondary"></i><h5 class="mt-2">Giỏ tour đang trống</h5><p class="text-secondary">Hãy chọn một hành trình bạn yêu thích nhé.</p><div><a href="tours.html" class="btn btn-cam px-4">Khám phá tour</a></div></div>`; MV.refreshBadges(); return; }
    const total = items.reduce((s, x) => s + x.p.price * x.r.qty, 0);
    app.innerHTML = `<h1 class="section-title mb-4">Giỏ tour của bạn</h1>
    <div class="card"><div class="table-responsive"><table class="table align-middle mb-0"><thead><tr><th>Tour</th><th class="text-end">Giá / khách</th><th class="text-center">Số khách</th><th class="text-end">Thành tiền</th><th></th></tr></thead><tbody>
      ${items.map(({ r, p }) => `<tr><td><div class="d-flex align-items-center gap-3"><img class="cart-img" src="${MV.esc(p.image || MV.deco('banner-3'))}" alt=""><a class="cart-name text-decoration-none" href="tour.html?id=${p.id}">${MV.esc(p.name)}</a></div></td>
        <td class="text-end">${MV.money(p.price)}</td><td><div class="input-group input-group-sm mx-auto" style="width:110px"><button class="btn btn-outline-secondary" data-q="${r.id}" data-d="-1">−</button><input class="form-control text-center" value="${r.qty}" readonly><button class="btn btn-outline-secondary" data-q="${r.id}" data-d="1" data-max="${p.stock}">+</button></div></td>
        <td class="text-end fw-bold" style="color:var(--mv-red)">${MV.money(p.price * r.qty)}</td><td class="text-end"><button class="btn btn-sm btn-outline-danger" data-rm="${r.id}" title="Xoá"><i class="bi bi-trash"></i></button></td></tr>`).join('')}</tbody></table></div></div>
    <div class="row justify-content-end mt-4"><div class="col-md-5 col-lg-4"><div class="card p-3"><div class="d-flex justify-content-between fs-5 mb-3"><b>Tổng cộng:</b><b style="color:var(--mv-red)">${MV.money(total)}</b></div>
      <a href="checkout.html" class="btn btn-cam w-100 mb-2"><i class="bi bi-bag-check me-1"></i>Tiến hành đặt tour</a><a href="tours.html" class="btn btn-vien-cam w-100">Tiếp tục khám phá</a></div></div></div>`;
    MV.refreshBadges();
  }
  app.addEventListener('click', async e => {
    const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) { const row = await DB.get('cart', q.dataset.q); const n = row.qty + Number(q.dataset.d); if (n < 1) return; if (q.dataset.max && n > Number(q.dataset.max)) { MV.toast('Vượt quá số chỗ còn lại.', 'warning'); return; } await DB.update('cart', row.id, { qty: n }); draw(); }
    if (rm) { await DB.remove('cart', rm.dataset.rm); draw(); }
  });
  await draw();
});
