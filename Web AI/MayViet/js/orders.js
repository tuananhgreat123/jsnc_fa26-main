MV.boot('', async () => {
  if (!MV.requireLogin()) return; const u = MV.user(), app = document.getElementById('app');
  const ST = { cho_xac_nhan: 'Chờ xác nhận', da_xac_nhan: 'Đã xác nhận', hoan_thanh: 'Hoàn thành', da_huy: 'Đã huỷ' };
  async function draw() {
    const [orders, plays] = await Promise.all([DB.find('orders', { userId: u.id }), DB.all('gameplays')]); orders.sort((a, b) => b.id - a.id);
    app.innerHTML = `<h1 class="section-title mb-4">Tour của tôi</h1>` + (!orders.length ? `<div class="card p-5 text-center"><i class="bi bi-ticket-perforated fs-1 text-secondary"></i><h5 class="mt-2">Bạn chưa đặt tour nào</h5><div><a href="tours.html" class="btn btn-cam px-4 mt-2">Khám phá tour</a></div></div>` :
      orders.map(o => { const used = plays.filter(g => Number(g.orderId) === o.id && g.mode === 'real').length, left = Math.max(0, MV.PLAYS_PER_ORDER - used);
        return `<div class="card mb-3"><div class="card-header d-flex flex-wrap justify-content-between align-items-center gap-2"><div><b>#${MV.esc(o.code)}</b> <small class="text-secondary ms-2">${MV.fmtDate(o.createdAt)}</small></div><span class="status-badge st-${o.status}">${ST[o.status]}</span></div>
          <div class="card-body">${o.items.map(i => `<div class="d-flex align-items-center gap-3 mb-2"><img class="cart-img" src="${MV.esc(i.image || MV.deco('banner-3'))}" alt=""><div class="flex-grow-1"><a class="cart-name text-decoration-none" href="tour.html?id=${i.productId}">${MV.esc(i.name)}</a><div class="small text-secondary">Khách: ${i.qty} · ${MV.money(i.price)}</div></div></div>`).join('')}
            <div class="small text-secondary">Khởi hành: <b>${MV.fmtDay(o.departDate)}</b> · Liên hệ: ${MV.esc(o.customerName)} – ${MV.esc(o.phone)}</div></div>
          <div class="card-footer bg-transparent d-flex flex-wrap justify-content-between align-items-center gap-2"><div>Tổng tiền: <b style="color:var(--mv-blue)">${MV.money(o.total)}</b>${o.discount ? ` <small class="text-success">(đã giảm ${MV.money(o.discount)})</small>` : ''}</div>
            <div class="d-flex gap-2">${o.status !== 'da_huy' ? `<a class="btn btn-sm btn-cam" href="game.html?order=${o.id}"><i class="bi bi-controller me-1"></i>Mini-game (còn ${left} lượt)</a>` : ''}${o.status === 'cho_xac_nhan' ? `<button class="btn btn-sm btn-outline-danger" data-cancel="${o.id}">Huỷ đơn</button>` : ''}</div></div></div>`; }).join(''));
  }
  app.addEventListener('click', async e => { const b = e.target.closest('[data-cancel]'); if (!b || !confirm('Bạn có chắc muốn huỷ đơn này?')) return;
    const o = await DB.get('orders', b.dataset.cancel); if (o.status !== 'cho_xac_nhan') return;
    await DB.update('orders', o.id, { status: 'da_huy' });
    for (const i of o.items) { const p = await DB.get('products', i.productId); if (p) await DB.update('products', p.id, { stock: p.stock + i.qty }); }
    MV.toast('Đã huỷ đơn.', 'info'); draw(); });
  draw();
});
