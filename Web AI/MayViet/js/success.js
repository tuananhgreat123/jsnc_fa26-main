MV.boot('', async () => {
  if (!MV.requireLogin()) return; const u = MV.user(); const o = await DB.get('orders', MV.qs('id'));
  if (!o || Number(o.userId) !== Number(u.id)) { location.href = 'orders.html'; return; }
  const tree = MV.treeInfo(await MV.tripCount(u.id));
  document.getElementById('app').innerHTML = `<div class="text-center py-4"><i class="bi bi-check-circle-fill mv-float d-inline-block" style="font-size:4.5rem;color:var(--mv-green)"></i>
    <h1 class="fw-bold mt-2" style="color:var(--mv-navy)">Đặt tour thành công!</h1><p class="text-secondary">Cảm ơn bạn đã đặt tour. Mã đơn của bạn là:</p><div class="fs-3 fw-bold text-cam mb-3">#${MV.esc(o.code)}</div>
    <div class="card d-block mx-auto text-start p-4 mb-3" style="max-width:520px"><div><b>Người đặt:</b> ${MV.esc(o.customerName)}</div><div><b>SĐT:</b> ${MV.esc(o.phone)}</div><div><b>Ngày khởi hành:</b> ${MV.fmtDay(o.departDate)}</div><div><b>Địa chỉ:</b> ${MV.esc(o.address)}</div>
      ${o.items.map(i => `<div class="small text-secondary">• ${MV.esc(i.name)} × ${i.qty}</div>`).join('')}${o.discount ? `<div><b>Giảm giá (${MV.esc(o.voucherCode)}):</b> - ${MV.money(o.discount)}</div>` : ''}
      <div><b>Tổng tiền:</b> <span class="fw-bold" style="color:var(--mv-blue)">${MV.money(o.total)}</span></div><div><b>Thanh toán:</b> Thanh toán khi nhân viên xác nhận tour</div></div>
    <div class="card d-block mx-auto text-start mt-3 p-3" style="max-width:520px;background:var(--mv-blue-tint)"><div class="d-flex align-items-center gap-3"><span class="fs-1">🌳</span><div class="flex-grow-1">
      <div class="fw-bold" style="color:var(--mv-navy)">Cây thành tích của bạn: ${tree.name} · ${tree.trips} chuyến</div><div class="small text-secondary">${MV.esc(tree.text)}</div><div class="mv-progress mt-2" style="height:8px"><div data-w="${tree.pct}" style="width:0"></div></div></div></div>
      <a href="tree.html" class="small fw-semibold mt-2 d-inline-block">Xem cây & nhận quà →</a></div>
    <div class="mt-4 d-flex gap-2 justify-content-center flex-wrap"><a href="orders.html" class="btn btn-vien-cam px-4">Xem chi tiết đơn đặt tour</a><a href="game.html?order=${o.id}" class="btn btn-cam px-4 btn-shine"><i class="bi bi-controller me-1"></i>Chơi mini-game nhận quà</a></div></div>`;
  // Lời mời chơi mini-game (modal gắn thẳng vào <body>)
  const m = document.createElement('div'); m.className = 'modal fade'; m.tabIndex = -1;
  m.innerHTML = `<div class="modal-dialog modal-dialog-centered"><div class="modal-content" style="border-radius:22px;border:0;overflow:hidden"><div class="mv-game-teaser" style="border-radius:0;padding:34px 30px 18px"><span class="mv-eyebrow" style="background:rgba(255,255,255,.16);color:#fff">QUÀ TẶNG SAU KHI ĐẶT TOUR</span>
    <h3 class="mb-1">Bạn có muốn tham gia một trò chơi nhỏ để nhận thêm ưu đãi?</h3><p class="mb-0">Chọn 1 trong 3 mức: bình thường, trung bình hoặc khó. Mỗi đơn có <b>${MV.PLAYS_PER_ORDER} lượt chơi</b> – hoàn thành càng nhiều, quà càng lớn.</p></div>
    <div class="modal-body d-flex flex-wrap gap-2 justify-content-center py-4"><a href="game.html?order=${o.id}" class="btn btn-cam btn-lg px-4 btn-shine"><i class="bi bi-controller me-2"></i>Chơi ngay</a><button type="button" class="btn btn-vien-cam btn-lg px-4" data-bs-dismiss="modal">Để sau</button></div></div></div>`;
  document.body.appendChild(m); setTimeout(() => new bootstrap.Modal(m).show(), 900);
});
