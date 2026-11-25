MV.boot('achv', async () => {
  const app = document.getElementById('app'); const orderId = MV.qs('order'); const real = !!orderId;
  let order = null, left = null, u = MV.user();
  if (real) {
    if (!MV.requireLogin()) return; order = await DB.get('orders', orderId);
    if (!order || Number(order.userId) !== Number(u.id) || order.status === 'da_huy') { MV.flash('Bạn cần có đơn đặt tour hợp lệ để chơi nhận quà.', 'warning'); location.href = 'orders.html'; return; }
    left = Math.max(0, MV.PLAYS_PER_ORDER - await MV.playsUsed(order.id));
  }
  const L = MV.GAME_LEVELS, SHORT = ['Vé vui chơi', 'Tắm khoáng', 'Show dân gian', 'Bữa tối', 'Kayak', 'Làm thủ công'];
  const head = `<div class="text-center mb-4"><span class="mv-eyebrow">${real ? 'PLAY-TO-EARN · CHƠI NHẬN QUÀ' : 'FREE-TO-PLAY · CHƠI THỬ MIỄN PHÍ'}</span>
    <h1 class="section-title">Lật thẻ ghép cặp – ${real ? 'săn ưu đãi cho chuyến đi' : 'thử tài cùng Mây Việt'}</h1>
    ${real ? `<p class="section-sub">Đơn <b>#${MV.esc(order.code)}</b> · Bạn còn <b class="text-cam" id="left">${left}</b>/${MV.PLAYS_PER_ORDER} lượt chơi</p>` : `<p class="section-sub mx-auto" style="max-width:640px">Chơi thoải mái để giải trí, không có quà. Đạt 100 điểm, hãy <a href="tours.html">đặt tour ngay hôm nay</a> để nhận lượt chơi thật và voucher bữa ăn miễn phí!</p>`}</div>`;
  if (real && left <= 0) { app.innerHTML = head + `<div class="card p-5 text-center mx-auto" style="max-width:560px"><i class="bi bi-emoji-smile fs-1 text-cam"></i><h4 class="mt-2">Bạn đã dùng hết lượt chơi của đơn này</h4><p class="text-secondary">Mỗi đơn đặt tour có ${MV.PLAYS_PER_ORDER} lượt chơi. Đặt thêm tour để nhận thêm lượt nhé!</p><div><a href="member.html" class="btn btn-cam me-2">Xem quà đã nhận</a><a href="tours.html" class="btn btn-vien-cam">Tìm tour mới</a></div></div>`; return; }

  app.innerHTML = head + `<div id="pick" class="row g-3 justify-content-center mb-4">${Object.entries(L).map(([k, c], i) => `<div class="col-md-4"><button type="button" class="level-card ${i ? '' : 'active'}" data-lv="${k}"><span class="lv-badge">${i + 1}</span><b>${c.name}</b><small>${c.pairs} cặp thẻ · ${Math.floor(c.sec / 60)}:${String(c.sec % 60).padStart(2, '0')} phút</small><em>${real ? c.desc : 'Chơi thử, không có quà'}</em></button></div>`).join('')}
    <div class="col-12 text-center"><button class="btn btn-cam btn-lg px-5 btn-shine" id="start"><i class="bi bi-play-fill me-1"></i>Bắt đầu chơi</button>${real ? `<div class="small text-secondary mt-3">Dưới 35% hoàn thành: chưa có quà · 35–75%: quà vừa · trên 75%: quà lớn.</div>` : ''}</div></div>
    <div id="play" class="d-none"><div class="game-hud"><div><small>Thời gian</small><b id="h-time">0:00</b></div><div class="flex-grow-1 px-3"><div class="d-flex justify-content-between small"><span>Hoàn thành</span><b id="h-pct">0%</b></div><div class="game-bar"><div id="h-bar"></div><i style="left:35%"></i><i style="left:75%"></i></div></div><div><small>Điểm</small><b id="h-score">0</b></div></div><div id="board" class="game-board"></div></div>`;

  const ICONS = ['bi-airplane', 'bi-tree', 'bi-umbrella', 'bi-camera', 'bi-geo-alt', 'bi-sun', 'bi-compass', 'bi-water', 'bi-cup-hot', 'bi-backpack', 'bi-moon-stars', 'bi-bicycle'];
  let lv = 'thuong', timer, remain, matched, total, locked, flipped, score, ended;
  const $ = id => document.getElementById(id), fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  document.querySelectorAll('.level-card').forEach(b => b.onclick = () => { document.querySelectorAll('.level-card').forEach(x => x.classList.remove('active')); b.classList.add('active'); lv = b.dataset.lv; });
  $('start').onclick = () => {
    const c = L[lv]; remain = c.sec; matched = 0; score = 0; total = c.pairs; locked = false; flipped = []; ended = false;
    $('pick').classList.add('d-none'); $('play').classList.remove('d-none');
    const cards = []; ICONS.slice(0, c.pairs).forEach(i => cards.push(i, i)); cards.sort(() => Math.random() - .5);
    const board = $('board'); board.innerHTML = ''; board.style.setProperty('--cols', c.cols);
    cards.forEach((ic, i) => { const el = document.createElement('button'); el.type = 'button'; el.className = 'gcard'; el.dataset.ic = ic; el.style.animationDelay = (i * 40) + 'ms';
      el.innerHTML = `<span class="face front"><i class="bi bi-cloud-sun"></i></span><span class="face back"><i class="bi ${ic}"></i></span>`; el.onclick = () => flip(el); board.appendChild(el); });
    hud(); clearInterval(timer); timer = setInterval(() => { remain--; hud(); if (remain <= 0) finish(); }, 1000);
  };
  function hud() { $('h-time').textContent = fmt(Math.max(0, remain)); $('h-time').classList.toggle('low', remain <= 15); const p = Math.round(matched / total * 100); $('h-pct').textContent = p + '%'; $('h-bar').style.width = p + '%'; $('h-score').textContent = score; }
  function flip(el) {
    if (locked || el.classList.contains('flip') || el.classList.contains('done')) return; el.classList.add('flip'); flipped.push(el);
    if (flipped.length === 2) { locked = true; const [a, b] = flipped;
      if (a.dataset.ic === b.dataset.ic) setTimeout(() => { a.classList.add('done'); b.classList.add('done'); matched++; score += 10; flipped = []; locked = false; hud(); if (matched >= total) finish(); }, 350);
      else setTimeout(() => { a.classList.remove('flip'); b.classList.remove('flip'); flipped = []; locked = false; }, 750); }
  }
  const modal = html => { document.getElementById('kq')?.remove(); const m = document.createElement('div'); m.className = 'modal fade'; m.id = 'kq'; m.tabIndex = -1; m.dataset.bsBackdrop = 'static';
    m.innerHTML = `<div class="modal-dialog modal-dialog-centered"><div class="modal-content" style="border-radius:22px;border:0"><div class="modal-body text-center p-4 p-md-5">${html}</div></div></div>`; document.body.appendChild(m); new bootstrap.Modal(m).show(); return m; };
  const again = (n) => real ? `${n > 0 ? `<button class="btn btn-cam px-4 me-2" onclick="location.reload()">Chơi tiếp (còn ${n} lượt)</button>` : ''}<a class="btn btn-vien-cam px-4" href="member.html">Xem quà của tôi</a>` : `<button class="btn btn-cam px-4 me-2" onclick="location.reload()">Chơi lại</button><a class="btn btn-vien-cam px-4" href="tours.html">Đặt tour nhận quà</a>`;
  async function finish() {
    if (ended) return; ended = true; clearInterval(timer); locked = true;
    if (!real) { const pct = Math.round(matched / total * 100), sc = matched * 10 + (pct === 100 ? 20 : 0);
      modal(pct === 100 ? `<div class="kq-ico">🎉</div><h3 class="fw-bold">Game đã đạt ${Math.max(100, sc)} điểm!</h3><p class="text-secondary">Đổi tour ngay hôm nay để nhận <b>lượt chơi thật</b> và voucher bữa ăn miễn phí!</p><a class="btn btn-cam btn-lg px-4 btn-shine mb-2" href="tours.html">Đặt tour ngay</a><div>${again(0)}</div>`
        : `<div class="kq-ico">🎮</div><h3 class="fw-bold">Bạn hoàn thành ${pct}% – ${sc} điểm</h3><p class="text-secondary">Đây là chế độ chơi thử nên chưa có quà. Hãy đặt tour để chơi thật nhé!</p><div>${again(0)}</div>`); return; }
    const r = await MV.finishGame({ orderId: order.id, level: lv, matched });
    let h;
    if (!r.prize) h = `<div class="kq-ico">😅</div><h3 class="fw-bold">Hoàn thành ${r.pct}%</h3><p class="text-secondary">Chưa đạt chỉ tiêu 35% nên lượt này chưa có quà. Cố lên nhé!</p><div>${again(r.left)}</div>`;
    else { const big = r.pct > 75;
      h = `<div class="kq-ico">${big ? '🏆' : '🎁'}</div><h3 class="fw-bold">Hoàn thành ${r.pct}% – ${big ? 'Quà lớn!' : 'Quà vừa!'}</h3>${r.wheel ? `<div class="wheel-wrap"><div class="wheel-pin"></div><canvas id="wheel" width="300" height="300"></canvas></div><p class="small text-secondary" id="wnote">Vòng quay quyết định đang quay...</p>` : ''}
        <div id="gift" ${r.wheel ? 'style="display:none"' : ''}><p class="fs-5 mb-2">${MV.esc(r.prize)}</p><div class="voucher-ticket" id="vc">${MV.esc(r.code)}</div><p class="small text-secondary mt-2">Bấm vào mã để sao chép. Mã chỉ dùng cho tài khoản của bạn, có hạn 60 ngày và dùng 1 lần. Khi đặt tour tiếp theo, nhập mã tại bước xác nhận đặt tour.</p><a class="btn btn-sm btn-cam mb-2" href="tours.html">Chọn tour để sử dụng mã</a></div><div class="mt-2">${again(r.left)}</div>`; }
    modal(h); const lf = $('left'); if (lf) lf.textContent = r.left;
    const vc = $('vc'); if (vc) vc.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(vc.textContent); };
    if (r.wheel) spin(r.wheel, r.spot);
  }
  function spin(ds, pos) {
    const cv = $('wheel'), c = cv.getContext('2d'), n = ds.length, R = 148, mau = ['#1a66e6', '#4f93ff', '#0f2b52', '#7db1ff', '#1452bf', '#a9c9ff'];
    for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2 - Math.PI / 2, a1 = (i + 1) / n * Math.PI * 2 - Math.PI / 2; c.beginPath(); c.moveTo(150, 150); c.arc(150, 150, R, a0, a1); c.closePath(); c.fillStyle = mau[i % mau.length]; c.fill();
      c.save(); c.translate(150, 150); c.rotate((a0 + a1) / 2); c.fillStyle = '#fff'; c.font = '700 13px Inter,sans-serif'; c.textAlign = 'right'; c.fillText(SHORT[i] || ds[i].slice(0, 12), R - 12, 5); c.restore(); }
    c.beginPath(); c.arc(150, 150, 18, 0, 7); c.fillStyle = '#fff'; c.fill();
    const seg = 360 / n, target = 360 * 5 - (pos * seg + seg / 2); cv.style.transition = 'transform 4.2s cubic-bezier(.12,.7,.1,1)'; requestAnimationFrame(() => cv.style.transform = `rotate(${target}deg)`);
    setTimeout(() => { $('wnote').textContent = 'Vòng quay đã chọn: ' + ds[pos]; $('gift').style.display = ''; }, 4400);
  }
});
