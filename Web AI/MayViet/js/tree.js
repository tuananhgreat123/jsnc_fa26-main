MV.boot('achv', async () => {
  const u = MV.user(); const trips = u ? await MV.tripCount(u.id) : 0; const c = MV.treeInfo(trips);
  const got = u ? Object.fromEntries((await DB.find('treeClaims', { userId: u.id })).map(x => [x.level, x.voucherCode])) : {};
  document.getElementById('app').innerHTML = `
  <section class="cay-hero no-reveal"><div class="cay-hero-text"><span class="mv-eyebrow"><i class="bi bi-star-fill me-1"></i>Thành tích của bạn</span>
    <h1>Đặt tour nhiều hơn,<br><span>Cây thành tích lớn hơn</span></h1><p>Mỗi chuyến đi là một bước trưởng thành của cây, giúp cây của bạn ngày càng phát triển và nhận thêm nhiều ưu đãi hấp dẫn.</p>
    <div class="d-flex flex-wrap gap-2"><a href="tours.html" class="btn btn-cam btn-lg px-4 btn-shine">Khám phá ngay <i class="bi bi-arrow-right ms-1"></i></a><a href="ranking.html" class="btn btn-vien-cam btn-lg px-4"><i class="bi bi-trophy me-1"></i>Bảng xếp hạng</a></div></div>
    <div class="cay-hero-scene">${treeSVG(c.level)}</div>
    <div class="cay-levels">${Object.entries(MV.TREE).map(([k, t]) => `<div class="cay-level ${k < c.level ? 'done' : (+k === c.level ? 'current' : 'locked')}"><b>${t.name}</b><small>${t.range}</small></div>`).join('')}</div>
    <div class="cay-progress"><div class="d-flex align-items-center gap-3"><span class="small text-secondary text-nowrap">Số chuyến đã đặt</span><div class="mv-progress flex-grow-1"><div data-w="${c.pct}" style="width:0"></div></div><b class="fs-5" style="color:var(--mv-navy)">${c.trips}</b></div>
      <div class="small mt-2" style="color:var(--mv-navy)"><i class="bi bi-info-circle text-cam me-1"></i>${MV.esc(c.text)}</div>${u ? '' : `<div class="small mt-2"><a href="login.html?next=tree.html" class="fw-semibold">Đăng nhập</a> để xem cây thật của bạn và nhận quà theo từng cấp.</div>`}</div></section>
  <h2 class="section-title mt-5 mb-1">Quà tặng theo từng cấp</h2><p class="section-sub mb-4">Cây lên cấp nào, bạn mở khoá quà của cấp đó. Mỗi cấp được nhận 1 lần, mã dùng được 90 ngày.</p>
  <div class="row g-3">${Object.entries(MV.TREE).map(([k, t]) => { const open = trips >= t.from, code = got[k];
    return `<div class="col-6 col-lg-3"><div class="cay-perk ${open ? 'open' : 'lock'}"><div class="d-flex align-items-center gap-3 mb-2"><span class="ico"><i class="bi ${t.icon}"></i></span><div><div class="fw-bold" style="color:var(--mv-navy);line-height:1.25">${t.gift}</div><small class="text-secondary">Từ ${t.from} chuyến · ${t.name}</small></div></div><div class="small text-secondary mb-3">${t.desc}</div>
      ${code ? `<div class="voucher-ticket w-100 text-center" style="font-size:1rem;letter-spacing:.06em">${MV.esc(code)}</div><div class="small text-success mt-2"><i class="bi bi-check-circle-fill"></i> Đã nhận</div>`
        : (open && u ? `<button class="btn btn-cam w-100 btn-shine" data-claim="${k}"><i class="bi bi-gift me-1"></i>Nhận quà ngay</button>` : `<button class="btn btn-outline-secondary w-100" disabled><i class="bi bi-lock me-1"></i>Cần ${Math.max(0, t.from - trips)} chuyến nữa</button>`)}</div></div>`; }).join('')}</div>
  <p class="small text-secondary mt-3 mb-0">Mẹo: chơi mini-game sau mỗi lần đặt tour để lấy thêm voucher và leo bảng xếp hạng điểm. <a href="ranking.html">Xem bảng xếp hạng →</a></p>`;
  document.getElementById('app').addEventListener('click', async e => { const b = e.target.closest('[data-claim]'); if (!b) return; b.disabled = true;
    try { const code = await MV.claimTree(+b.dataset.claim); MV.flash(`Đã nhận quà! Mã voucher của bạn: ${code} (dùng ở bước xác nhận đặt tour, hạn 90 ngày).`); location.reload(); } catch (x) { MV.toast(x.message, 'warning'); b.disabled = false; } });
});
