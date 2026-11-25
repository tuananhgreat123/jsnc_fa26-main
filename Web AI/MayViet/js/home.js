MV.boot('home', async () => {
  const [cats, prods, rank] = await Promise.all([DB.all('categories'), DB.all('products'), MV.ranking('tat_ca')]);
  const favs = await MV.favIds(); const u = MV.user();
  const level = u && u.role === 'customer' ? MV.treeInfo(await MV.tripCount(u.id)).level : 3;
  const sorted = prods.slice().sort((a, b) => b.id - a.id);
  const catImg = { 'Miền Bắc': 'canh-sapa', 'Miền Trung': 'canh-hoian', 'Miền Nam': 'canh-mekong', 'Biển đảo': 'canh-phuquoc', 'Nước ngoài': 'canh-nhatban' };
  const slides = ['banner-3', 'banner-2', 'banner-4', 'banner-1'];
  const guides = window.GUIDES.slice(0, 3);
  const top3 = (arr, key, unit) => arr.slice(0, 3).map((r, i) => `<li><span>${['🥇', '🥈', '🥉'][i]}</span><span class="flex-grow-1 text-truncate">${MV.esc(MV.hideName(r.name))}</span><b class="text-cam">${r[key]}</b><small class="text-secondary">${unit}</small></li>`).join('');

  document.getElementById('app').innerHTML = `
  <section class="mv-hero">
    <div class="mv-hero-bg">${slides.map((s, i) => `<div class="mv-hero-slide ${i ? '' : 'active'}" style="${MV.bg(MV.deco(s))}"></div>`).join('')}
      <div class="mv-hero-shade"></div><div class="mv-cloud c1"></div><div class="mv-cloud c2"></div><div class="mv-cloud c3"></div></div>
    <div class="container mv-container mv-hero-content">
      <div class="mv-hero-eyebrow">MÂY VIỆT · HÀNH TRÌNH CỦA BẠN, NIỀM VUI CỦA CHÚNG TÔI</div>
      <h1 class="mv-hero-title"><span class="line">Việt Nam đẹp lắm.</span><span class="line">Mình đi thôi!</span></h1>
      <p class="mv-hero-sub">Chạm những vùng đất mới, gom những kỷ niệm thật.<br>Hơn 200 hành trình được chọn lọc, dành riêng cho bạn.</p>
      <div class="mv-hero-dots" id="hero-dots">${slides.map((s, i) => `<button type="button" class="${i ? '' : 'active'}" data-i="${i}" aria-label="Ảnh ${i + 1}"></button>`).join('')}</div>
    </div>
    <div class="container mv-container mv-search-wrap">
      <form class="mv-search" action="tours.html" method="GET">
        <div class="mv-search-tabs" id="search-tabs">
          <button type="button" class="active" data-ph="Điểm đến, tên tour..."><i class="bi bi-compass"></i>Tour trọn gói</button>
          <button type="button" data-ph="Bạn muốn thiết kế hành trình thế nào?"><i class="bi bi-pencil-square"></i>Tour riêng theo yêu cầu</button>
          <button type="button" data-ph="Làng nghề, ẩm thực, văn hoá bản địa..."><i class="bi bi-balloon-heart"></i>Trải nghiệm địa phương</button></div>
        <div class="mv-search-fields">
          <label class="mv-field"><i class="bi bi-geo-alt"></i><span><b>Bạn muốn đi đâu?</b><input type="text" name="q" id="search-input" placeholder="Điểm đến, tên tour..." autocomplete="off"></span></label>
          <label class="mv-field"><i class="bi bi-calendar3"></i><span><b>Ngày khởi hành</b><input type="date" name="ngay" min="${MV.today()}"></span></label>
          <label class="mv-field"><i class="bi bi-people"></i><span><b>Số hành khách</b><select name="khach"><option>1 người lớn</option><option selected>2 người lớn</option><option>3 người lớn</option><option>4 người lớn</option><option>5+ người</option></select></span></label>
          <button class="btn btn-cam btn-shine mv-search-btn" type="submit">Tìm tour ngay</button></div>
        <div class="mv-popular">Được yêu thích: ${['Phú Quốc', 'Đà Nẵng', 'Sa Pa', 'Hạ Long', 'Đà Lạt'].map(p => `<a href="tours.html?q=${encodeURIComponent(p)}">${p}</a>`).join('')}</div>
      </form></div>
  </section>

  <section class="mv-perks no-reveal"><div class="container mv-container"><div class="row g-3">
    ${[['bi-shield-check', 'Đặt an tâm, đi trọn vẹn', 'Đối tác được kiểm chứng, lịch trình rõ ràng.'], ['bi-patch-check', 'Giá tốt, không phí ẩn', 'Trọn gói thuế phí ngay từ lần xem đầu.'], ['bi-headset', 'Đồng hành suốt chuyến đi', 'Hỗ trợ 24/7 qua hotline & Zalo khi có sự cố.']]
      .map(([ic, t, d], i) => `<div class="col-md-4"><div class="mv-perk" style="animation-delay:${i * .12}s"><span class="ico"><i class="bi ${ic}"></i></span><div><b>${t}</b><small>${d}</small></div></div></div>`).join('')}</div></div></section>

  <div class="container mv-container">
    <section class="mt-5 pt-3"><div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4"><div><h2 class="section-title mb-0">Mang một chút cảm hứng lên đường</h2><p class="section-sub mb-0">Chọn miền đất bạn muốn khám phá cùng Mây Việt.</p></div>
      <a href="tours.html" class="btn btn-cam">Xem tất cả điểm đến <i class="bi bi-arrow-right ms-1"></i></a></div>
      <div class="row g-3">${cats.map((c, i) => `<div class="col-6 ${i === 0 ? 'col-lg-4' : 'col-lg'}"><a href="tours.html?cat=${c.id}" class="dest-tile"><span class="dest-bg" style="${MV.bg(MV.deco(catImg[c.name] || 'canh-bien'))}"></span>
        <div class="dest-info"><h5>${MV.esc(c.name)}</h5><small>${prods.filter(p => p.categoryId === c.id).length} tour <i class="bi bi-arrow-right"></i></small></div></a></div>`).join('')}</div></section>

    <section class="mt-5 pt-3" id="tour"><div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3"><div><h2 class="section-title mb-0">Đi đâu cũng đáng nhớ</h2><p class="section-sub mb-0">Những hành trình được khách hàng Mây Việt yêu thích nhất.</p></div>
      <a href="tours.html" class="btn btn-cam">Khám phá tất cả tour <i class="bi bi-arrow-right ms-1"></i></a></div>
      <div class="d-flex flex-wrap gap-2 mb-4" id="tab-dest"><button class="tab-pill active" data-dm="all">Tất cả</button>${cats.map(c => `<button class="tab-pill" data-dm="${c.id}">${MV.esc(c.name)}</button>`).join('')}</div>
      <div class="row g-4" id="grid">${sorted.map(p => MV.tourCard(p, cats, favs)).join('')}</div>
      <div class="text-center mt-4"><button class="btn btn-vien-cam px-4" id="more">Xem thêm tour <i class="bi bi-chevron-down ms-1"></i></button></div></section>

    <section class="mt-5 pt-3"><div class="mv-promo"><div class="mv-promo-glow"></div><div class="mv-promo-left"><span class="mv-promo-tag">CHÀO MÙA DU LỊCH CUỐI NĂM</span><h3>Đi cùng nhau,<br>tiết kiệm nhiều hơn.</h3><p>Nhập mã khi xác nhận đặt tour để nhận ưu đãi dành riêng cho nhóm bạn.</p></div>
      <div class="mv-promo-right"><div class="mv-promo-code" id="promo-code" title="Bấm để sao chép">MAYVIET500</div><a href="tours.html?sort=price_asc" class="btn btn-cam btn-lg px-4">Khám phá ưu đãi</a></div></div></section>

    <section class="mt-5 pt-3"><div class="row g-4 align-items-stretch"><div class="col-lg-5"><div class="mv-game-teaser h-100"><span class="mv-eyebrow" style="background:rgba(255,255,255,.16);color:#fff">MINI-GAME</span>
      <h3>Chơi nhỏ, quà to cùng Mây Việt</h3><p>Lật thẻ ghép cặp địa danh nổi tiếng. Chơi thử miễn phí để làm quen, đặt tour xong nhận ngay <b>2 lượt chơi thật</b> để săn voucher giảm giá, bữa ăn đặc sản hoặc vé vui chơi miễn phí.</p>
      <ul><li><i class="bi bi-1-circle"></i> Dưới 35% hoàn thành: chưa có quà</li><li><i class="bi bi-2-circle"></i> Từ 35% đến 75%: quà vừa</li><li><i class="bi bi-3-circle"></i> Trên 75%: quà lớn</li></ul>
      <a href="game.html?mode=thu" class="btn btn-light fw-bold px-4"><i class="bi bi-controller me-2"></i>Chơi thử miễn phí</a>
      <div class="mv-game-cards" aria-hidden="true"><i class="bi bi-airplane"></i><i class="bi bi-tree"></i><i class="bi bi-umbrella"></i><i class="bi bi-camera"></i></div></div></div>
      <div class="col-lg-7"><div class="mb-3"><h2 class="section-title mb-0">Đi càng nhiều, ưu đãi càng lớn</h2><p class="section-sub mb-0">Lên hạng thành viên để nhận x1,5 – x2 điểm thưởng và nhiều quyền lợi riêng.</p></div>
      <div class="row g-3">${Object.entries(MV.RANKS).map(([k, h]) => `<div class="col-md-4"><div class="rank-card rank-${k}"><div class="rank-ico"><i class="bi ${h.icon}"></i></div><div class="fw-bold" style="color:var(--mv-navy)">${h.name}</div><div class="small text-secondary mb-2">${h.vi} · x${String(h.mult).replace('.', ',')} điểm</div><ul>${h.perks.slice(0, 2).map(q => `<li><i class="bi bi-check2-circle"></i><span>${q}</span></li>`).join('')}</ul></div></div>`).join('')}</div>
      <a href="member.html" class="btn btn-light-blue mt-3 px-4">Xem chi tiết quyền lợi <i class="bi bi-arrow-right ms-1"></i></a></div></div></section>

    <section class="mt-5 pt-3"><div class="home-cay"><div class="scene">${treeSVG(level)}</div><div class="info"><span class="mv-eyebrow"><i class="bi bi-tree me-1"></i>Cây thành tích</span>
      <h3 class="fw-bold" style="color:var(--mv-navy);letter-spacing:-.02em">Đặt tour nhiều hơn, cây lớn hơn</h3><p class="text-secondary mb-3">Từ mầm non đến cây thành tựu – mỗi chuyến đi giúp cây phát triển và mở khoá thêm ưu đãi, có cấp được giảm đến 50%.</p>
      <div class="d-flex flex-wrap gap-2 mb-3"><a href="tree.html" class="btn btn-cam px-4">Xem cây của tôi</a><a href="ranking.html" class="btn btn-vien-cam px-4"><i class="bi bi-trophy me-1"></i>Bảng xếp hạng</a></div>
      <div class="row g-3"><div class="col-sm-6"><div class="small fw-semibold" style="color:var(--mv-navy)">Đặt tour nhiều nhất</div><ul class="top3-mini">${top3(rank.trips, 'trips', 'chuyến')}</ul></div>
      <div class="col-sm-6"><div class="small fw-semibold" style="color:var(--mv-navy)">Điểm mini-game cao nhất</div><ul class="top3-mini">${top3(rank.game, 'total', 'điểm')}</ul></div></div></div></div></section>

    <section class="mt-5 pt-3"><div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4"><div><h2 class="section-title mb-0">Khoảnh khắc đẹp</h2><p class="section-sub mb-0">Những góc nhìn khiến bạn muốn xách vali lên ngay.</p></div>
      <div class="mv-social m-0"><a href="https://www.tiktok.com/" target="_blank" rel="noopener"><i class="bi bi-tiktok"></i></a><a href="https://www.instagram.com/" target="_blank" rel="noopener"><i class="bi bi-instagram"></i></a><a href="https://www.facebook.com/" target="_blank" rel="noopener"><i class="bi bi-facebook"></i></a></div></div>
      <div class="gallery">${[['canh-sapa', 'Sa Pa'], ['canh-bien', 'Nha Trang'], ['canh-dalat', 'Đà Lạt'], ['canh-mekong', 'Miền Tây'], ['canh-hoian', 'Hội An'], ['canh-danang', 'Đà Nẵng']]
        .map(([k, n], i) => `<a href="tours.html?q=${encodeURIComponent(n)}" class="gallery-item g${i + 1}"><span class="gbg" style="${MV.bg(MV.deco(k))}"></span><span class="glabel">${n}</span></a>`).join('')}</div></section>

    <section class="mt-5 pt-3"><div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4"><div><h2 class="section-title mb-0">Cẩm nang du lịch</h2><p class="section-sub mb-0">Kinh nghiệm, lịch trình và mẹo hay từ đội ngũ Mây Việt.</p></div><a href="guides.html" class="btn btn-vien-cam">Xem tất cả bài viết</a></div>
      <div class="row g-4">${guides.map(b => `<div class="col-md-4"><a class="guide-card" href="guides.html?slug=${b.slug}"><div class="img-wrap"><div class="img" style="${MV.bg(MV.deco(b.anh))}"></div></div><div class="body"><span class="mv-eyebrow">${b.the} · ${b.doc} phút đọc</span><h3>${MV.esc(b.tieu_de)}</h3></div></a></div>`).join('')}</div></section>

    <section class="mt-5 pt-3"><div class="support-box"><div class="support-avatar mv-float"><i class="bi bi-headset"></i></div><div class="flex-grow-1"><h3 class="fw-bold mb-1" style="color:var(--mv-navy)">Cần hỗ trợ? Mây Việt luôn ở đây 24/7</h3><p class="mb-0 text-secondary">Có sự cố phát sinh trong chuyến đi? Gọi hotline hoặc nhắn Zalo, đội ngũ chăm sóc khách hàng sẽ phản hồi ngay.</p></div>
      <div class="d-flex flex-wrap gap-2"><a href="tel:19006868" class="btn btn-cam btn-lg px-4"><i class="bi bi-telephone me-2"></i>1900 6868</a><a href="https://zalo.me/19006868" target="_blank" rel="noopener" class="btn btn-vien-cam btn-lg px-4"><i class="bi bi-chat-dots me-2"></i>Chat Zalo</a></div></div></section>

    <section class="mt-5 pt-3 mx-auto" style="max-width:860px" id="hoi-dap"><div class="text-center mb-4"><h2 class="section-title">Câu hỏi thường gặp</h2></div><div class="accordion" id="faq">
      ${[['Thủ tục đi tour nước ngoài cần những giấy tờ gì?', 'Bạn cần hộ chiếu còn hạn tối thiểu 6 tháng, ảnh thẻ và các giấy tờ theo yêu cầu từng quốc gia. Nhân viên sẽ hướng dẫn chi tiết sau khi bạn đặt tour.'], ['Đặt tour trên website như thế nào?', 'Chọn tour → chọn số khách → thêm vào giỏ tour → điền thông tin và ngày khởi hành → xác nhận. Nhân viên sẽ liên hệ lại để chốt tour.'], ['Có thể đổi hoặc huỷ tour không?', 'Bạn có thể huỷ khi đơn còn ở trạng thái “Chờ xác nhận”. Việc đổi ngày khởi hành được hỗ trợ miễn phí theo chính sách từng tour.'], ['Mã giảm giá và mini-game nhận quà hoạt động thế nào?', 'Nhập mã ở bước xác nhận đặt tour (ví dụ CHAOMUNG10, GIAM200K, DATSOM20, MAYVIET500). Sau khi đặt tour, bạn có 2 lượt chơi mini-game cho mỗi đơn để nhận thêm voucher cá nhân.']]
        .map(([q, a], i) => `<div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button ${i ? 'collapsed' : ''}" type="button" data-bs-toggle="collapse" data-bs-target="#faq${i}">${i + 1}. ${q}</button></h2><div id="faq${i}" class="accordion-collapse collapse ${i ? '' : 'show'}" data-bs-parent="#faq"><div class="accordion-body text-secondary">${a}</div></div></div>`).join('')}</div></section>
  </div>`;

  // Hero: đổi ảnh nền
  const sl = document.querySelectorAll('.mv-hero-slide'), dots = document.querySelectorAll('#hero-dots button'); let idx = 0, timer;
  const go = n => { sl[idx].classList.remove('active'); dots[idx].classList.remove('active'); idx = (n + sl.length) % sl.length; sl[idx].classList.add('active'); dots[idx].classList.add('active'); };
  const auto = () => { clearInterval(timer); timer = setInterval(() => go(idx + 1), 5500); }; dots.forEach(d => d.onclick = () => { go(+d.dataset.i); auto(); }); auto();
  const inp = document.getElementById('search-input');
  document.querySelectorAll('#search-tabs button').forEach(b => b.onclick = () => { document.querySelectorAll('#search-tabs button').forEach(x => x.classList.remove('active')); b.classList.add('active'); inp.placeholder = b.dataset.ph; inp.focus(); });
  const pc = document.getElementById('promo-code'); pc.onclick = () => { navigator.clipboard && navigator.clipboard.writeText('MAYVIET500'); const o = pc.textContent; pc.textContent = 'Đã sao chép ✓'; setTimeout(() => pc.textContent = o, 1400); };

  // Lọc tour theo điểm đến + "Xem thêm"
  let dm = 'all', show = 8; const items = [...document.querySelectorAll('#grid .tour-item')], more = document.getElementById('more');
  const apply = () => { const ok = items.filter(i => dm === 'all' || i.dataset.dm === dm); items.forEach(i => i.style.display = 'none'); ok.slice(0, show).forEach(i => { i.style.display = ''; i.querySelector('.sp-card').classList.add('is-visible'); }); more.style.display = ok.length > show ? '' : 'none'; };
  document.querySelectorAll('#tab-dest .tab-pill').forEach(b => b.onclick = () => { document.querySelectorAll('#tab-dest .tab-pill').forEach(x => x.classList.remove('active')); b.classList.add('active'); dm = b.dataset.dm; show = 8; apply(); });
  more.onclick = () => { show += 4; apply(); }; apply();
});
