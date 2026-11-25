MV.boot('tours', async () => {
  const id = MV.qs('id'); const p = await DB.get('products', id); const app = document.getElementById('app');
  if (!p) { app.innerHTML = '<div class="alert alert-warning">Tour không tồn tại. <a href="tours.html">Xem tất cả tour</a></div>'; return; }
  const [cats, all, reviews, orders] = await Promise.all([DB.all('categories'), DB.all('products'), DB.find('reviews', { productId: p.id }), DB.all('orders')]);
  const u = MV.user(), favs = await MV.favIds(), fav = favs.has(Number(p.id)), cat = cats.find(c => c.id === p.categoryId);
  DB.update('products', p.id, { views: (p.views || 0) + 1 }).catch(() => {});
  document.title = p.name + ' | Mây Việt';
  await MV.destinationOffer(p.name);   // ưu đãi cá nhân hoá theo điểm đến
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;
  const canReview = u && orders.some(o => o.userId === u.id && o.status === 'hoan_thanh' && o.items.some(i => Number(i.productId) === Number(p.id))) && !reviews.some(r => r.userId === u.id);
  const stars = n => Array.from({ length: 5 }, (_, i) => `<i class="bi bi-star${i < Math.round(n) ? '-fill' : ''}" style="color:var(--mv-gold)"></i>`).join('');
  const related = all.filter(x => x.categoryId === p.categoryId && x.id !== p.id).slice(0, 4);
  app.innerHTML = `
  <nav aria-label="breadcrumb"><ol class="breadcrumb small"><li class="breadcrumb-item"><a href="index.html">Trang chủ</a></li><li class="breadcrumb-item"><a href="tours.html?cat=${p.categoryId}">${MV.esc(cat?.name || '')}</a></li><li class="breadcrumb-item active">${MV.esc(p.name)}</li></ol></nav>
  <div class="row g-4"><div class="col-lg-6"><div class="card p-2"><img src="${MV.esc(p.image || MV.deco('banner-3'))}" alt="${MV.esc(p.name)}" style="width:100%;aspect-ratio:16/11;object-fit:cover;border-radius:12px"></div></div>
    <div class="col-lg-6"><h1 class="fs-3 fw-bold" style="color:var(--mv-navy)">${MV.esc(p.name)}</h1>
      <div class="mb-2">${stars(avg || 5)} <small class="text-secondary">(${reviews.length} đánh giá) · ${p.views} lượt xem</small></div>
      <div class="fs-2 fw-bold mb-3" style="color:var(--mv-blue)">${MV.money(p.price)} <small class="text-secondary fs-6 fw-normal">/ khách</small></div>
      <table class="table table-sm table-borderless mb-3"><tbody>
        <tr><th style="width:140px">Tình trạng</th><td>${p.stock > 0 ? `<span class="text-success fw-semibold">Còn ${p.stock} chỗ</span>` : '<span class="text-danger fw-semibold">Hết chỗ</span>'}</td></tr>
        <tr><th>Điểm đến</th><td>${MV.esc(cat?.name || '')}</td></tr><tr><th>Thời gian</th><td>${MV.esc(p.duration || '')}</td></tr>
        <tr><th>Khởi hành từ</th><td>${MV.esc(p.departure || '')}</td></tr><tr><th>Phương tiện</th><td>${MV.esc(p.transport || '')}</td></tr>
        <tr><th>Lịch gần nhất</th><td>${MV.nextDates(Number(p.id), 5).map(d => `<span class="chip-lich me-1">${d}</span>`).join('')}</td></tr></tbody></table>
      <div class="d-flex flex-wrap align-items-center gap-2 mb-2"><div class="input-group" style="width:140px"><button class="btn btn-outline-secondary" id="minus">−</button><input type="number" id="qty" class="form-control text-center" value="1" min="1" max="${p.stock}"><button class="btn btn-outline-secondary" id="plus">+</button></div>
        <button class="btn btn-cam px-4 btn-shine" id="add" ${p.stock <= 0 ? 'disabled' : ''}><i class="bi bi-bag-plus me-1"></i>Thêm vào giỏ tour</button>
        <button class="btn btn-outline-danger" data-fav="${p.id}" title="Yêu thích"><i class="bi ${fav ? 'bi-heart-fill' : 'bi-heart'}"></i></button></div>
      <div class="text-secondary">Tạm tính (số khách): <b style="color:var(--mv-blue)" id="sub">${MV.money(p.price)}</b></div></div></div>
  <div class="card mt-4"><div class="card-header fw-semibold"><i class="bi bi-journal-text me-2 text-cam"></i>Giới thiệu & lịch trình</div><div class="card-body" style="white-space:pre-line">${MV.esc(p.description || 'Đang cập nhật…')}</div></div>
  <div class="card mt-4"><div class="card-header fw-semibold"><i class="bi bi-chat-heart me-2 text-cam"></i>Đánh giá từ khách hàng (${reviews.length})</div><div class="card-body">
    ${reviews.length ? reviews.map(r => `<div class="d-flex gap-3 mb-3"><span class="mv-avatar">${MV.esc(MV.initials(r.userName))}</span><div><b>${MV.esc(MV.hideName(r.userName))}</b> <small class="text-secondary">${MV.fmtDay(r.createdAt)}</small><div>${stars(r.rating)}</div><div>${MV.esc(r.comment)}</div></div></div>`).join('') : '<p class="text-secondary">Chưa có đánh giá nào cho tour này. Hãy là người đầu tiên trải nghiệm và chia sẻ!</p>'}
    ${canReview ? `<hr><form id="rv" class="row g-2"><div class="col-md-3"><select class="form-select" name="rating"><option value="5">5 sao – Tuyệt vời</option><option value="4">4 sao – Tốt</option><option value="3">3 sao – Ổn</option><option value="2">2 sao</option><option value="1">1 sao</option></select></div><div class="col-md-7"><input class="form-control" name="comment" required placeholder="Chia sẻ trải nghiệm của bạn..."></div><div class="col-md-2"><button class="btn btn-cam w-100">Gửi</button></div></form>`
      : `<p class="small text-secondary mb-0 mt-2"><i class="bi bi-info-circle me-1"></i>Bạn chỉ có thể đánh giá tour sau khi chuyến đi đã hoàn thành (xem tại “Tour của tôi”).</p>`}</div></div>
  ${related.length ? `<h2 class="section-title mt-5 mb-3" style="font-size:1.5rem">Tour cùng điểm đến</h2><div class="row g-4">${related.map(x => MV.tourCard(x, cats, favs)).join('')}</div>` : ''}`;
  const qty = document.getElementById('qty'), sub = document.getElementById('sub');
  const upd = () => { qty.value = Math.max(1, Math.min(p.stock || 1, +qty.value || 1)); sub.textContent = MV.money(p.price * qty.value); };
  document.getElementById('minus').onclick = () => { qty.value--; upd(); }; document.getElementById('plus').onclick = () => { qty.value++; upd(); }; qty.oninput = upd;
  document.getElementById('add').onclick = () => MV.addToCart(p.id, +qty.value);
  const rv = document.getElementById('rv'); if (rv) rv.onsubmit = async e => { e.preventDefault(); const d = Object.fromEntries(new FormData(rv));
    await DB.create('reviews', { productId: p.id, userId: u.id, userName: u.name, rating: +d.rating, comment: d.comment, createdAt: new Date().toISOString() }); MV.flash('Cảm ơn bạn đã đánh giá!'); location.reload(); };
});
