/* =====================================================================
   KHUNG GIAO DIỆN DÙNG CHUNG: thanh trên, header, footer, nút hỗ trợ 24/7,
   thông báo ưu đãi, hiệu ứng cuộn. Mỗi trang gọi:  MV.boot('khoa-menu', async () => {...})
   ===================================================================== */
(function () {
  const BASE_NAV = [
    ['home', 'index.html', 'Trang chủ'], ['tours', 'tours.html', 'Tour du lịch'], ['dest', null, 'Điểm đến'],
    ['promo', 'tours.html?sort=price_asc', 'Ưu đãi'], ['guides', 'guides.html', 'Cẩm nang'], ['achv', null, 'Thành tích'],
  ];
  const LOGO = `<a href="index.html" class="brand-logo" aria-label="Mây Việt - Trang chủ"><img src="assets/img/logo-icon.svg" alt="">mâyviệt</a>`;

  async function counts() {
    const u = MV.user(); if (!u) return { cart: 0, fav: 0 };
    const [c, f] = await Promise.all([DB.find('cart', { userId: u.id }), DB.find('favorites', { userId: u.id })]);
    return { cart: c.length, fav: f.length };
  }
  MV.refreshBadges = async () => {
    const { cart, fav } = await counts();
    const set = (id, n) => { const el = document.getElementById(id); if (el) el.innerHTML = n > 0 ? `<span class="badge-count">${n}</span>` : ''; };
    set('badge-cart', cart); set('badge-fav', fav);
  };

  async function renderHeader(active) {
    const u = MV.user(); const cats = await DB.all('categories');
    let rank = null; if (u && u.role === 'customer') { try { const t = MV.treeInfo(await MV.tripCount(u.id)); const m = await MV.memberInfo(u.id); rank = { tree: t, m }; } catch (e) {} }
    const nav = BASE_NAV.map(([k, href, label]) => {
      const on = active === k ? 'active' : '';
      if (k === 'dest') return `<div class="dropdown"><a href="#" class="nav-pill dropdown-toggle ${on}" data-bs-toggle="dropdown">${label}</a><ul class="dropdown-menu">${cats.map(c => `<li><a class="dropdown-item" href="tours.html?cat=${c.id}">${MV.esc(c.name)}</a></li>`).join('')}</ul></div>`;
      if (k === 'achv') return `<div class="dropdown"><a href="#" class="nav-pill dropdown-toggle ${on}" data-bs-toggle="dropdown">${label}</a><ul class="dropdown-menu">
        <li><a class="dropdown-item" href="tree.html"><i class="bi bi-tree me-2"></i>Cây thành tích</a></li>
        <li><a class="dropdown-item" href="ranking.html"><i class="bi bi-trophy me-2"></i>Bảng xếp hạng</a></li>
        <li><a class="dropdown-item" href="game.html?mode=thu"><i class="bi bi-controller me-2"></i>Mini-game nhận quà</a></li>
        <li><a class="dropdown-item" href="member.html"><i class="bi bi-award me-2"></i>Hạng thành viên</a></li></ul></div>`;
      return `<a href="${href}" class="nav-pill ${on}">${label}</a>`;
    }).join('');
    const userBox = u ? `<div class="dropdown"><a href="#" class="mv-user dropdown-toggle" data-bs-toggle="dropdown"><span class="mv-avatar">${MV.esc(MV.initials(u.name))}</span><span class="d-none d-md-inline">${MV.esc(u.name)}</span></a>
      <ul class="dropdown-menu dropdown-menu-end" style="min-width:250px">
        ${rank ? `<li class="px-3 py-2"><span class="mv-rank-chip"><i class="bi ${MV.RANKS[rank.m.rank].icon}"></i>${MV.RANKS[rank.m.rank].name}</span><div class="small text-secondary mt-1">${rank.m.points.toLocaleString('vi-VN')} điểm thưởng · Cây: ${rank.tree.name}</div></li><li><hr class="dropdown-divider"></li>` : ''}
        ${u.role === 'admin' ? `<li><a class="dropdown-item" href="admin.html"><i class="bi bi-speedometer2 me-2"></i>Trang quản trị</a></li><li><hr class="dropdown-divider"></li>` : ''}
        <li><a class="dropdown-item" href="orders.html"><i class="bi bi-ticket-perforated me-2"></i>Tour của tôi</a></li>
        <li><a class="dropdown-item" href="tree.html"><i class="bi bi-tree me-2"></i>Cây thành tích</a></li>
        <li><a class="dropdown-item" href="ranking.html"><i class="bi bi-trophy me-2"></i>Bảng xếp hạng</a></li>
        <li><a class="dropdown-item" href="member.html"><i class="bi bi-award me-2"></i>Hạng thành viên</a></li>
        <li><a class="dropdown-item" href="game.html?mode=thu"><i class="bi bi-controller me-2"></i>Mini-game nhận quà</a></li>
        <li><hr class="dropdown-divider"></li><li><a class="dropdown-item text-danger" href="#" id="btn-logout"><i class="bi bi-box-arrow-right me-2"></i>Đăng xuất</a></li></ul></div>`
      : `<a href="login.html" class="btn btn-cam btn-sm px-3">Đăng nhập</a>`;

    document.getElementById('site-header').innerHTML = `
    <div class="mv-topbar d-none d-md-block"><div class="container mv-container"><span>Đi để cảm nhận, về để nhớ thương.</span>
      <span><a href="tel:19006868"><i class="bi bi-headset me-1"></i>Hỗ trợ 24/7: 1900 6868</a><span class="dot">•</span>Tiếng Việt<span class="dot">•</span>VNĐ</span></div></div>
    <header class="site-header" id="hdr"><div class="container mv-container d-flex align-items-center gap-3 mv-nav-row">
      ${LOGO}<nav class="d-none d-lg-flex mx-auto align-items-center">${nav}</nav>
      <div class="d-flex align-items-center gap-3 gap-md-4 ms-auto">
        <a href="#" class="icon-action" data-bs-toggle="collapse" data-bs-target="#thanh-tim-kiem" title="Tìm tour"><i class="bi bi-search"></i></a>
        <a href="favorites.html" class="icon-action" title="Tour yêu thích"><i class="bi bi-heart"></i><span id="badge-fav"></span></a>
        <a href="cart.html" class="icon-action" title="Giỏ tour"><i class="bi bi-bag"></i><span id="badge-cart"></span></a>
        ${userBox}
      </div></div>
      <div class="collapse" id="thanh-tim-kiem"><div class="container mv-container pt-2 pb-3"><form action="tours.html" method="GET"><div class="input-group">
        <input type="text" name="q" class="form-control" placeholder="Bạn muốn đi đâu? VD: Đà Nẵng, Phú Quốc, Nhật Bản..."><button class="btn btn-cam" type="submit"><i class="bi bi-search me-1"></i>Tìm tour</button></div></form></div></div>
    </header>`;
    const out = document.getElementById('btn-logout'); if (out) out.onclick = e => { e.preventDefault(); if (confirm('Bạn có chắc muốn đăng xuất?')) MV.logout(); };
    window.addEventListener('scroll', () => document.getElementById('hdr')?.classList.toggle('is-scrolled', scrollY > 8), { passive: true });
    MV.refreshBadges();
  }

  function renderFooter(cats) {
    document.getElementById('site-footer').innerHTML = `
    <div class="container mv-container mt-5"><div class="footer-nl d-flex flex-wrap align-items-center gap-3"><i class="bi bi-envelope-heart text-cam fs-1"></i>
      <div class="flex-grow-1"><div class="fw-bold fs-5" style="color:var(--mv-navy)">Một chút ưu đãi cho chuyến đi tới</div><small class="text-secondary">Đăng ký để nhận ưu đãi bí mật và cẩm nang du lịch mới nhất từ Mây Việt.</small></div>
      <form class="d-flex gap-2" onsubmit="alert('Cảm ơn bạn đã đăng ký nhận ưu đãi!'); this.reset(); return false;"><input type="email" required class="form-control" placeholder="Địa chỉ email" style="min-width:240px"><button class="btn btn-cam px-4" type="submit">Đăng ký ngay</button></form></div></div>
    <footer class="site-footer"><div class="container mv-container pb-3"><div class="row g-4">
      <div class="col-lg-4">${LOGO}<p class="mb-3 mt-3">Thiết kế những hành trình trọn vẹn khắp Việt Nam: biển đảo, núi rừng, di sản và ẩm thực địa phương.</p>
        <p class="mb-1"><i class="bi bi-telephone me-2 text-cam"></i>1900 6868 (24/7)</p><p class="mb-1"><i class="bi bi-envelope me-2 text-cam"></i>support@mayviet.vn</p><p class="mb-0"><i class="bi bi-geo-alt me-2 text-cam"></i>[Địa chỉ công ty], Hà Nội</p>
        <div class="mv-social"><a href="https://www.facebook.com/" target="_blank" rel="noopener"><i class="bi bi-facebook"></i></a><a href="https://www.instagram.com/" target="_blank" rel="noopener"><i class="bi bi-instagram"></i></a><a href="https://www.tiktok.com/" target="_blank" rel="noopener"><i class="bi bi-tiktok"></i></a><a href="https://www.youtube.com/" target="_blank" rel="noopener"><i class="bi bi-youtube"></i></a></div></div>
      <div class="col-6 col-lg-2"><h6>Về Mây Việt</h6><p class="mb-2"><a href="index.html">Giới thiệu</a></p><p class="mb-2"><a href="guides.html">Cẩm nang du lịch</a></p><p class="mb-2"><a href="tree.html">Cây thành tích</a></p><p class="mb-2"><a href="ranking.html">Bảng xếp hạng</a></p><p class="mb-2"><a href="member.html">Hạng thành viên</a></p></div>
      <div class="col-6 col-lg-3"><h6>Khám phá</h6><p class="mb-2"><a href="tours.html">Tất cả tour</a></p>${cats.map(c => `<p class="mb-2"><a href="tours.html?cat=${c.id}">${MV.esc(c.name)}</a></p>`).join('')}</div>
      <div class="col-6 col-lg-3"><h6>Hỗ trợ khách hàng</h6><p class="mb-2"><a href="orders.html">Theo dõi tour đã đặt</a></p><p class="mb-2"><a href="favorites.html">Tour yêu thích</a></p><p class="mb-2"><a href="index.html#hoi-dap">Câu hỏi thường gặp</a></p><p class="mb-2"><a href="https://zalo.me/19006868" target="_blank" rel="noopener">Chat Zalo 24/7</a></p></div></div>
      <hr class="mt-4" style="border-color:var(--mv-line)"><p class="text-center mb-0" style="font-size:.8rem">© 2026 Mây Việt · Đồ án HTML + JavaScript · Dữ liệu: <b id="mv-mode"></b></p></div></footer>
    <div class="mv-fab" id="mv-fab"><div class="mv-fab-menu">
      <a class="mv-fab-item" href="tel:19006868"><span class="ico" style="background:#1a66e6"><i class="bi bi-telephone-fill"></i></span>Gọi hotline 1900 6868</a>
      <a class="mv-fab-item" href="https://zalo.me/19006868" target="_blank" rel="noopener"><span class="ico" style="background:#0068ff"><i class="bi bi-chat-dots-fill"></i></span>Chat Zalo 24/7</a>
      <a class="mv-fab-item" href="https://m.me/" target="_blank" rel="noopener"><span class="ico" style="background:#a033ff"><i class="bi bi-messenger"></i></span>Messenger</a></div>
      <button class="mv-fab-btn" type="button" aria-label="Hỗ trợ 24/7" id="mv-fab-btn"><i class="bi bi-headset"></i></button></div>`;
    const fab = document.getElementById('mv-fab'); document.getElementById('mv-fab-btn').onclick = e => { e.stopPropagation(); fab.classList.toggle('open'); };
    document.addEventListener('click', () => fab.classList.remove('open'));
    document.getElementById('mv-mode').textContent = DB.mode === 'server' ? 'json-server (db.json)' : 'localStorage (chạy bằng index.html)';
  }

  function showOffer() {
    const raw = sessionStorage.getItem('mv_offer'); if (!raw) return; sessionStorage.removeItem('mv_offer');
    const o = JSON.parse(raw), box = document.createElement('div'); box.className = 'mv-offer'; box.id = 'mv-offer';
    box.innerHTML = `<button class="x" type="button" aria-label="Đóng">×</button><div class="ico"><i class="bi bi-gift-fill"></i></div><div>
      <div class="fw-bold" style="color:var(--mv-navy)">Quà riêng cho chuyến đi ${MV.esc(o.dest)}!</div><div class="small text-secondary">Mây Việt tặng bạn giảm ${o.value}% khi đặt tour ${MV.esc(o.dest)}.</div>
      <span class="code" title="Bấm để sao chép">${MV.esc(o.code)}</span><a class="small ms-2" href="tours.html?q=${encodeURIComponent(o.dest)}">Xem tour →</a></div>`;
    document.body.appendChild(box); box.querySelector('.x').onclick = () => box.remove();
    const c = box.querySelector('.code'); c.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(o.code); const t = c.textContent; c.textContent = 'Đã sao chép ✓'; setTimeout(() => c.textContent = t, 1400); };
  }

  MV.reveal = () => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } }), { threshold: .08, rootMargin: '0px 0px -30px 0px' });
    document.querySelectorAll('.sp-card:not(.reveal-on-scroll),.dest-tile,.guide-card,.rank-card,.why-card,.gallery-item,main section:not(.mv-hero):not(.no-reveal)').forEach((n, i) => {
      if (n.closest('.mv-hero') || n.classList.contains('reveal-on-scroll')) return; n.classList.add('reveal-on-scroll');
      if (/sp-card|guide-card|rank-card|why-card|dest-tile/.test(n.className)) n.style.transitionDelay = (Math.min(i % 4, 3) * 80) + 'ms'; io.observe(n);
    });
    document.querySelectorAll('.mv-progress>div[data-w]').forEach(b => setTimeout(() => b.style.width = b.dataset.w + '%', 250));
    document.querySelectorAll('[data-count]').forEach(el => { const end = parseFloat(el.dataset.count), t0 = performance.now(); (function step(t) { const p = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('vi-VN') + (el.dataset.suffix || ''); if (p < 1) requestAnimationFrame(step); })(t0); });
  };

  // Yêu thích / thêm giỏ: bắt sự kiện chung cho mọi thẻ tour
  document.addEventListener('click', async e => {
    const f = e.target.closest('[data-fav]'); if (f) { e.preventDefault(); const r = await MV.toggleFav(f.dataset.fav); if (r !== null) { f.classList.toggle('da-yeu-thich', r); f.querySelector('i').className = 'bi ' + (r ? 'bi-heart-fill' : 'bi-heart'); if (f.dataset.remove && !r) f.closest('.tour-item')?.remove(); } return; }
    const a = e.target.closest('[data-add-cart]'); if (a) { e.preventDefault(); await MV.addToCart(a.dataset.addCart, 1); }
  });

  // Thẻ tour (dùng ở trang chủ, danh sách, yêu thích, chi tiết)
  MV.tourCard = (p, cats, favs, col = 'col-12 col-sm-6 col-lg-3') => {
    const out = p.stock <= 0, fav = favs.has(Number(p.id)), cat = (cats.find(c => Number(c.id) === Number(p.categoryId)) || {}).name || '';
    const r = MV.sampleRating(Number(p.id));
    return `<div class="${col} tour-item" data-dm="${p.categoryId}"><div class="sp-card position-relative">
      <a href="#" data-fav="${p.id}" class="btn-yeu-thich ${fav ? 'da-yeu-thich' : ''}" title="Lưu tour yêu thích"><i class="bi ${fav ? 'bi-heart-fill' : 'bi-heart'}"></i></a>
      <a href="tour.html?id=${p.id}" class="text-decoration-none"><div class="sp-img-wrap">${out ? '<span class="nhan-goc het"><i class="bi bi-x-circle me-1"></i>Hết chỗ</span>' : '<span class="nhan-goc">Ưu đãi đến 20%</span>'}
        <img src="${MV.esc(p.image || MV.deco('banner-3'))}" alt="${MV.esc(p.name)}" loading="lazy"></div></a>
      <div class="sp-body"><div class="sp-meta">${MV.esc(cat)}${p.duration ? ' · ' + MV.esc(p.duration) : ''}</div>
        <a href="tour.html?id=${p.id}" class="text-decoration-none"><div class="sp-ten">${MV.esc(p.name)}</div></a>
        <div class="sp-rate"><i class="bi bi-star-fill"></i> ${r.stars} · Tuyệt vời · ${r.count} đánh giá</div><div class="sp-ok"><i class="bi bi-check2"></i> Xác nhận ngay · Lịch trình trọn gói</div>
        <div class="d-flex justify-content-between align-items-end mt-auto pt-3"><div><span class="sp-gia-cu">${MV.money(p.price * 1.12)}</span><span class="sp-gia">${MV.money(p.price)}</span><div class="sp-per">/ người · đã gồm thuế phí</div></div>
          <div class="d-flex gap-2"><button class="btn btn-sm btn-vien-cam" data-add-cart="${p.id}" title="Thêm vào giỏ tour" ${out ? 'disabled' : ''}><i class="bi bi-bag-plus"></i></button><a href="tour.html?id=${p.id}" class="btn btn-sm btn-vien-cam px-3">Xem tour</a></div></div></div></div></div>`;
  };

  // Khởi động trang: dữ liệu → khung → nội dung
  MV.boot = async (active, render) => {
    await DB.init();
    const cats = await DB.all('categories');
    await renderHeader(active); renderFooter(cats);
    const fl = sessionStorage.getItem('mv_flash');
    if (fl) { sessionStorage.removeItem('mv_flash'); const f = JSON.parse(fl); MV.toast(f.msg, f.type); }
    try { await render(); } catch (e) { console.error(e); document.getElementById('app').innerHTML = `<div class="alert alert-danger">Có lỗi khi tải trang: ${MV.esc(e.message)}</div>`; }
    MV.scanImages(); MV.reveal(); showOffer();
    new MutationObserver(() => MV.scanImages()).observe(document.getElementById('app'), { childList: true, subtree: true });
  };
})();
