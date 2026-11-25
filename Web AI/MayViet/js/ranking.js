MV.boot('achv', async () => {
  let ky = MV.qs('ky') || 'tuan'; if (!MV.PERIODS[ky]) ky = 'tuan';
  const u = MV.user(), r = await MV.ranking(ky), uid = u ? Number(u.id) : 0;
  const board = (list, loai) => {
    const val = x => loai === 'trips' ? x.trips : x.total, unit = loai === 'trips' ? 'chuyến' : 'điểm', medal = ['🥇', '🥈', '🥉'];
    if (!list.length) return '<div class="text-center text-secondary py-5"><i class="bi bi-emoji-neutral fs-1"></i><div class="mt-2">Chưa có dữ liệu trong khoảng thời gian này.</div></div>';
    const top = list.slice(0, 10), me = list.findIndex(x => Number(x.id) === uid);
    return `<div class="podium">${[1, 0, 2].filter(i => top[i]).map(i => { const x = top[i], mine = Number(x.id) === uid;
      return `<div class="pod pod-${i + 1} ${mine ? 'me' : ''}"><div class="pod-medal">${medal[i]}</div><div class="mv-avatar mx-auto">${MV.esc(MV.initials(x.name))}</div><div class="pod-name">${MV.esc(MV.hideName(x.name))}${mine ? ' <span class="mv-rank-chip">Bạn</span>' : ''}</div><div class="pod-val"><b>${val(x).toLocaleString('vi-VN')}</b> ${unit}</div><div class="pod-step"><span>${i + 1}</span></div></div>`; }).join('')}</div>
    ${top.length > 3 ? `<ul class="rank-list">${top.slice(3).map((x, k) => { const mine = Number(x.id) === uid, t = MV.treeInfo(x.trips || 0);
      return `<li class="${mine ? 'me' : ''}"><span class="no">${k + 4}</span><span class="mv-avatar">${MV.esc(MV.initials(x.name))}</span><span class="flex-grow-1 text-truncate">${MV.esc(MV.hideName(x.name))}${mine ? ' <span class="mv-rank-chip">Bạn</span>' : ''}
        <small class="text-secondary d-block">${loai === 'trips' ? (t.level ? `<i class="bi bi-tree text-success"></i> ${t.name}` : '') : `${x.plays} lượt · cao nhất ${x.best} điểm`}</small></span><b>${val(x).toLocaleString('vi-VN')}</b> <small class="text-secondary">${unit}</small></li>`; }).join('')}</ul>` : ''}
    ${uid && me >= 10 ? `<div class="rank-me-box">Hạng của bạn: <b>#${me + 1}</b> · ${val(list[me]).toLocaleString('vi-VN')} ${unit}</div>` : ''}
    ${uid && me < 0 ? `<div class="rank-me-box">Bạn chưa có tên trong bảng này. ${loai === 'trips' ? 'Đặt tour để lên bảng!' : 'Chơi mini-game sau khi đặt tour để ghi điểm!'}</div>` : ''}`;
  };
  const myT = r.trips.findIndex(x => Number(x.id) === uid), myG = r.game.findIndex(x => Number(x.id) === uid);
  document.getElementById('app').innerHTML = `<div class="text-center mb-4"><span class="mv-eyebrow"><i class="bi bi-trophy-fill me-1"></i>BẢNG XẾP HẠNG</span><h1 class="section-title">Vinh danh những người đồng hành xuất sắc</h1>
    <p class="section-sub mx-auto" style="max-width:640px">Ai đặt tour nhiều nhất? Ai chơi mini-game đạt điểm cao nhất? Cùng leo hạng để nhận thêm ưu đãi!</p>
    <div class="d-flex justify-content-center flex-wrap gap-2 mt-3">${Object.entries(MV.PERIODS).map(([k, n]) => `<a href="ranking.html?ky=${k}" class="tab-pill ${ky === k ? 'active' : ''}">${n}</a>`).join('')}</div></div>
  <div class="row g-4"><div class="col-lg-6"><div class="card rank-board h-100"><div class="rank-board-head"><span class="ico"><i class="bi bi-airplane-fill"></i></span><div><b>Đặt tour nhiều nhất</b><small>Xếp theo số chuyến đã đặt</small></div>${myT >= 0 ? `<span class="ms-auto mv-rank-chip">Bạn: #${myT + 1}</span>` : ''}</div>${board(r.trips, 'trips')}</div></div>
    <div class="col-lg-6"><div class="card rank-board h-100"><div class="rank-board-head"><span class="ico" style="background:#fff1d6;color:#d68a00"><i class="bi bi-controller"></i></span><div><b>Điểm mini-game cao nhất</b><small>Tổng điểm các lượt chơi nhận quà</small></div>${myG >= 0 ? `<span class="ms-auto mv-rank-chip">Bạn: #${myG + 1}</span>` : ''}</div>${board(r.game, 'game')}</div></div></div>
  <div class="text-center mt-4"><a href="tree.html" class="btn btn-light-blue px-4 me-2"><i class="bi bi-tree me-1"></i>Cây thành tích của tôi</a><a href="game.html?mode=thu" class="btn btn-light-blue px-4"><i class="bi bi-controller me-1"></i>Chơi mini-game</a></div>`;
});
