/* =====================================================================
   LOGIC DÙNG CHUNG: tiện ích, đăng nhập, giỏ tour, voucher, hạng thành viên,
   cây thành tích, bảng xếp hạng, mini-game
   ===================================================================== */
(function () {
  const MV = {};
  window.MV = MV;

  // ---------- Tiện ích ----------
  MV.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  MV.money = n => (Math.round(Number(n) || 0)).toLocaleString('vi-VN') + ' ₫';
  MV.qs = k => new URLSearchParams(location.search).get(k);
  MV.fmtDate = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('vi-VN') + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); };
  MV.fmtDay = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('vi-VN'); };
  MV.initials = n => { const t = String(n || '?').trim().split(/\s+/); return ((t[0] || '')[0] + (t.length > 1 ? t[t.length - 1][0] : '')).toUpperCase(); };
  MV.hideName = n => { const t = String(n).trim().split(/\s+/); if (t.length <= 2) return t.join(' '); return [t[0], ...t.slice(1, -1).map(x => x[0] + '.'), t[t.length - 1]].join(' '); };
  MV.noAccent = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  MV.destination = name => String(name).split(/\s+[-–—]\s+/)[0].trim();
  MV.today = () => new Date().toISOString().slice(0, 10);
  MV.addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  MV.deco = k => (window.IMG.deco[k] || window.IMG.deco['banner-3']);
  MV.nextDates = (id, n = 4) => { const out = []; const start = 3 + (id * 2) % 9; for (let i = 0; i < n; i++) { const d = new Date(); d.setDate(d.getDate() + start + i * 6 + (id % 3)); out.push(d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })); } return out; };
  MV.sampleRating = id => ({ stars: (4.6 + ((id * 7) % 4) / 10).toFixed(1).replace('.', ','), count: 48 + ((id * 37) % 140) });

  MV.toast = (msg, type = 'success') => {
    let box = document.getElementById('mv-toasts');
    if (!box) { box = document.createElement('div'); box.id = 'mv-toasts'; box.style.cssText = 'position:fixed;top:84px;right:18px;z-index:2000;display:flex;flex-direction:column;gap:8px'; document.body.appendChild(box); }
    const el = document.createElement('div');
    el.className = 'alert alert-' + type + ' shadow'; el.style.cssText = 'min-width:260px;max-width:380px;margin:0;animation:mvDrop .3s ease';
    el.textContent = msg; box.appendChild(el); setTimeout(() => el.remove(), 4200);
  };
  MV.flash = (msg, type = 'success') => sessionStorage.setItem('mv_flash', JSON.stringify({ msg, type }));

  // ---------- Đăng nhập (lưu trong localStorage) ----------
  MV.user = () => { try { return JSON.parse(localStorage.getItem('mv_user')); } catch (e) { return null; } };
  MV.login = async (email, password) => {
    const u = (await DB.all('users')).find(x => x.email.toLowerCase() === String(email).trim().toLowerCase() && x.password === password);
    if (!u) return null;
    localStorage.setItem('mv_user', JSON.stringify({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role }));
    return u;
  };
  MV.register = async d => {
    const users = await DB.all('users');
    if (users.some(x => x.email.toLowerCase() === d.email.toLowerCase())) throw new Error('Email này đã được đăng ký.');
    const u = await DB.create('users', { name: d.name, email: d.email, password: d.password, phone: d.phone || '', role: 'customer' });
    return u;
  };
  MV.logout = () => { localStorage.removeItem('mv_user'); location.href = 'index.html'; };
  MV.requireLogin = () => { if (!MV.user()) { MV.flash('Vui lòng đăng nhập để tiếp tục.', 'warning'); location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search); return false; } return true; };
  MV.requireAdmin = () => { const u = MV.user(); if (!u || u.role !== 'admin') { MV.flash('Bạn cần đăng nhập bằng tài khoản admin.', 'warning'); location.href = 'login.html?next=admin.html'; return false; } return true; };

  // ---------- Giỏ tour / yêu thích ----------
  MV.cartRows = async () => { const u = MV.user(); return u ? DB.find('cart', { userId: u.id }) : []; };
  MV.addToCart = async (productId, qty = 1) => {
    if (!MV.requireLogin()) return false;
    const u = MV.user(); const p = await DB.get('products', productId);
    if (!p || p.stock <= 0) { MV.toast('Tour đã hết chỗ.', 'warning'); return false; }
    const row = (await DB.find('cart', { userId: u.id, productId })).at(0);
    const newQty = Math.min(p.stock, (row ? row.qty : 0) + qty);
    if (row) await DB.update('cart', row.id, { qty: newQty }); else await DB.create('cart', { userId: u.id, productId: Number(productId), qty: newQty });
    MV.toast('Đã thêm vào giỏ tour!'); MV.refreshBadges(); return true;
  };
  MV.favIds = async () => { const u = MV.user(); return new Set(u ? (await DB.find('favorites', { userId: u.id })).map(f => Number(f.productId)) : []); };
  MV.toggleFav = async productId => {
    if (!MV.requireLogin()) return null; const u = MV.user();
    const row = (await DB.find('favorites', { userId: u.id, productId })).at(0);
    if (row) { await DB.remove('favorites', row.id); MV.toast('Đã bỏ khỏi yêu thích', 'info'); MV.refreshBadges(); return false; }
    await DB.create('favorites', { userId: u.id, productId: Number(productId) }); MV.toast('Đã lưu vào yêu thích'); MV.refreshBadges(); return true;
  };

  // ---------- Voucher ----------
  MV.checkVoucher = async (code, subtotal, user) => {
    const v = (await DB.all('vouchers')).find(x => x.code.toUpperCase() === String(code).trim().toUpperCase());
    if (!v || !v.active) throw new Error('Mã giảm giá không tồn tại hoặc đã bị khoá.');
    const today = MV.today();
    if (v.start > today || v.end < today) throw new Error('Mã giảm giá chưa đến hạn hoặc đã hết hạn.');
    if (v.used >= v.quantity) throw new Error('Mã giảm giá đã hết lượt sử dụng.');
    if (v.userId && (!user || Number(v.userId) !== Number(user.id))) throw new Error('Mã này thuộc về tài khoản khác.');
    if (subtotal < v.minOrder) throw new Error('Đơn tối thiểu để dùng mã này là ' + MV.money(v.minOrder) + '.');
    let off = v.type === 'percent' ? subtotal * v.value / 100 : v.value;
    if (v.type === 'percent' && v.maxDiscount) off = Math.min(off, v.maxDiscount);
    return { voucher: v, discount: Math.round(Math.min(off, subtotal)) };
  };
  const rand = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
  MV.createPersonalVoucher = (prefix, userId, spec, days) => DB.create('vouchers', {
    code: `${prefix}-${userId}-${rand(5)}`, type: spec.type, value: spec.value, maxDiscount: spec.max ?? null, minOrder: spec.min,
    quantity: 1, used: 0, start: MV.today(), end: MV.addDays(days), active: true, userId: Number(userId),
  });
  // Ưu đãi cá nhân hoá: xem tour ở điểm đến nào → mã giảm giá của điểm đến đó
  MV.destinationOffer = async productName => {
    const dest = MV.destination(productName); const slug = MV.noAccent(dest).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
    if (!slug) return;
    const seen = JSON.parse(sessionStorage.getItem('mv_offer_seen') || '[]'); if (seen.includes(dest)) return;
    const code = 'MAY' + slug + '8'; let v = (await DB.all('vouchers')).find(x => x.code === code);
    if (!v) v = await DB.create('vouchers', { code, type: 'percent', value: 8, maxDiscount: 300000, minOrder: 1500000, quantity: 500, used: 0, start: MV.today(), end: MV.addDays(365), active: true });
    seen.push(dest); sessionStorage.setItem('mv_offer_seen', JSON.stringify(seen));
    sessionStorage.setItem('mv_offer', JSON.stringify({ dest, code: v.code, value: v.value }));
  };

  // ---------- Cây thành tích ----------
  MV.TREE = {
    1: { name: 'Mầm non', from: 1, range: '1 – 2 chuyến', gift: 'Tích điểm đổi quà', desc: 'Voucher giảm 50.000 ₫', icon: 'bi-star-fill', v: { type: 'cash', value: 50000, min: 1000000 } },
    2: { name: 'Chồi non', from: 3, range: '3 – 5 chuyến', gift: 'Giảm giá đến 10%', desc: 'Voucher giảm 10% (tối đa 300.000 ₫)', icon: 'bi-percent', v: { type: 'percent', value: 10, max: 300000, min: 2000000 } },
    3: { name: 'Cành lá', from: 6, range: '6 – 10 chuyến', gift: 'Ưu tiên đặt tour mới', desc: 'Ưu tiên tour mới + voucher giảm 200.000 ₫', icon: 'bi-gem', v: { type: 'cash', value: 200000, min: 2000000 } },
    4: { name: 'Cây thành tựu', from: 11, range: 'Trên 10 chuyến', gift: 'Giảm 50% + voucher', desc: 'Voucher giảm 50% (tối đa 1.000.000 ₫)', icon: 'bi-gift-fill', v: { type: 'percent', value: 50, max: 1000000, min: 3000000 } },
  };
  MV.tripCount = async userId => (await DB.all('orders')).filter(o => Number(o.userId) === Number(userId) && o.status !== 'da_huy').length;
  MV.treeInfo = trips => {
    let lv = 0; Object.keys(MV.TREE).forEach(k => { if (trips >= MV.TREE[k].from) lv = Number(k); });
    const next = MV.TREE[lv + 1] || null, from = lv ? MV.TREE[lv].from : 0;
    const name = lv ? MV.TREE[lv].name : 'Hạt giống';
    const pct = next ? Math.round((trips - from) / Math.max(1, next.from - from) * 100) : 100;
    let text = next ? `Cây đang ở cấp ${name}. Còn ${next.from - trips} chuyến nữa để lên cấp tiếp theo (${next.name}).` : `Cây của bạn đã đạt cấp cao nhất – ${name}! Cảm ơn bạn đã đồng hành cùng Mây Việt.`;
    if (lv === 0) text = 'Cây của bạn vẫn là hạt giống. Đặt chuyến đầu tiên để nảy mầm!';
    return { trips, level: lv, name, next, pct, text, missing: next ? next.from - trips : 0 };
  };
  MV.claimTree = async level => {
    const u = MV.user(); const T = MV.TREE[level]; if (!u || !T) throw new Error('Cấp quà không hợp lệ.');
    if (await MV.tripCount(u.id) < T.from) throw new Error('Cây của bạn chưa đạt cấp này.');
    if ((await DB.find('treeClaims', { userId: u.id, level })).length) throw new Error('Bạn đã nhận quà của cấp này rồi.');
    const v = await MV.createPersonalVoucher('CAY', u.id, T.v, 90);
    await DB.create('treeClaims', { userId: u.id, level: Number(level), voucherCode: v.code, createdAt: new Date().toISOString() });
    return v.code;
  };

  // ---------- Hạng thành viên ----------
  MV.RANKS = {
    1: { name: 'Explorer', vi: 'Hạng Thường', icon: 'bi-compass', mult: 1, cond: 'Đăng ký tài khoản · Đặt tour đầu tiên', perks: ['Tích điểm cơ bản (1 điểm / 10.000 ₫)', 'Nhận 1 lượt quay thưởng khi hoàn thành tour', 'Voucher chào mừng CHAOMUNG10'] },
    2: { name: 'Traveler', vi: 'Hạng Pro', icon: 'bi-airplane', mult: 1.5, cond: 'Hoàn thành 5–10 tour hoặc đã chi tiêu từ 28 triệu ₫', perks: ['Nhận x1,5 điểm thưởng', 'Tặng voucher giảm giá sinh nhật', 'Mở khoá trò chơi đặc biệt với tỷ lệ trúng ưu đãi cao hơn'] },
    3: { name: 'Globetrotter', vi: 'Hạng VIP Max', icon: 'bi-globe-asia-australia', mult: 2, cond: 'Hoàn thành từ 18 tour hoặc đi 15 điểm đến khác nhau', perks: ['Nhận x2 điểm thưởng', 'Tặng 01 bữa ăn đặc sản địa phương miễn phí mỗi tháng', 'Ưu tiên hỗ trợ 24/7', 'Đổi quà với mức chiết khấu riêng'] },
  };
  MV.memberInfo = async userId => {
    const done = (await DB.all('orders')).filter(o => Number(o.userId) === Number(userId) && o.status === 'hoan_thanh');
    const tours = done.length, spend = done.reduce((s, o) => s + o.total, 0);
    const dests = new Set(); done.forEach(o => o.items.forEach(i => dests.add(MV.destination(i.name).toLowerCase())));
    let rank = 1; if (tours >= 5 || spend >= 28e6) rank = 2; if (tours >= 18 || dests.size >= 15) rank = 3;
    let pct = 100, left = 'Bạn đang ở hạng cao nhất – cảm ơn đã đồng hành cùng Mây Việt!';
    if (rank === 1) { const a = tours / 5, b = spend / 28e6; pct = Math.min(100, Math.round(Math.max(a, b) * 100)); left = a >= b ? `Còn ${Math.max(0, 5 - tours)} tour hoàn thành nữa để lên Traveler` : `Còn ${MV.money(Math.max(0, 28e6 - spend))} chi tiêu nữa để lên Traveler`; }
    if (rank === 2) { const a = tours / 18, b = dests.size / 15; pct = Math.min(100, Math.round(Math.max(a, b) * 100)); left = a >= b ? `Còn ${Math.max(0, 18 - tours)} tour hoàn thành nữa để lên Globetrotter` : `Còn ${Math.max(0, 15 - dests.size)} điểm đến khác nhau nữa để lên Globetrotter`; }
    return { rank, tours, spend, dests: dests.size, points: Math.floor(spend / 10000 * MV.RANKS[rank].mult), pct, left };
  };

  // ---------- Bảng xếp hạng ----------
  MV.PERIODS = { tuan: 'Tuần này', thang: 'Tháng này', tat_ca: 'Mọi thời điểm' };
  const since = p => p === 'tuan' ? Date.now() - 7 * 864e5 : (p === 'thang' ? Date.now() - 30 * 864e5 : 0);
  MV.ranking = async period => {
    const [users, orders, plays] = await Promise.all([DB.all('users'), DB.all('orders'), DB.all('gameplays')]);
    const customers = new Map(users.filter(u => u.role === 'customer').map(u => [Number(u.id), u]));
    const t0 = since(period), bookings = new Map(), points = new Map();
    orders.filter(o => o.status !== 'da_huy' && customers.has(Number(o.userId)) && new Date(o.createdAt).getTime() >= t0).forEach(o => {
      const r = bookings.get(Number(o.userId)) || { id: Number(o.userId), name: customers.get(Number(o.userId)).name, trips: 0, spend: 0 }; r.trips++; r.spend += o.total; bookings.set(r.id, r); });
    plays.filter(g => g.mode === 'real' && customers.has(Number(g.userId)) && new Date(g.createdAt).getTime() >= t0).forEach(g => {
      const r = points.get(Number(g.userId)) || { id: Number(g.userId), name: customers.get(Number(g.userId)).name, total: 0, plays: 0, best: 0 }; r.total += g.score; r.plays++; r.best = Math.max(r.best, g.score); points.set(r.id, r); });
    return {
      trips: [...bookings.values()].sort((a, b) => b.trips - a.trips || b.spend - a.spend || a.id - b.id),
      game: [...points.values()].sort((a, b) => b.total - a.total || a.plays - b.plays || a.id - b.id),
    };
  };

  // ---------- Mini-game ----------
  MV.GAME_LEVELS = {
    thuong: { name: 'Bình thường', sec: 300, pairs: 6, cols: 4, desc: 'Thời gian 5 phút · quà là voucher giảm giá theo mức hoàn thành' },
    trung_binh: { name: 'Trung bình', sec: 180, pairs: 8, cols: 4, desc: 'Thời gian 3 phút · voucher bữa ăn hoặc giảm tiền khách sạn' },
    kho: { name: 'Khó', sec: 100, pairs: 10, cols: 5, desc: 'Thời gian 1 phút 40 giây · quà lớn: miễn phí 1 điểm vui chơi do vòng quay quyết định' },
  };
  MV.GAME_SPOTS = ['Vé tham quan khu vui chơi nổi tiếng', 'Trải nghiệm tắm khoáng nóng', 'Show nghệ thuật dân gian', 'Bữa tối đặc sản địa phương', 'Chèo kayak / thuyền thúng', 'Lớp làm đồ thủ công bản địa'];
  MV.PLAYS_PER_ORDER = 2;
  MV.gamePrize = (level, pct) => {
    if (pct < 35) return null; const big = pct > 75;
    const t = {
      thuong: [{ label: 'Voucher giảm 3% tour (tối đa 150.000 ₫)', type: 'percent', value: 3, max: 150000, min: 1500000 }, { label: 'Voucher giảm 5% tour (tối đa 250.000 ₫)', type: 'percent', value: 5, max: 250000, min: 1500000 }],
      trung_binh: [{ label: 'Voucher bữa ăn địa phương 150.000 ₫', type: 'cash', value: 150000, min: 1000000 }, { label: 'Voucher giảm tiền khách sạn 8% (tối đa 400.000 ₫)', type: 'percent', value: 8, max: 400000, min: 2000000 }],
      kho: [{ label: 'Voucher bữa ăn đặc sản 250.000 ₫', type: 'cash', value: 250000, min: 1000000 }, { label: 'Miễn phí 1 điểm vui chơi (trị giá 500.000 ₫)', type: 'cash', value: 500000, min: 1500000 }],
    };
    return t[level][big ? 1 : 0];
  };
  MV.playsUsed = async orderId => (await DB.all('gameplays')).filter(g => Number(g.orderId) === Number(orderId) && g.mode === 'real').length;
  MV.finishGame = async ({ orderId, level, matched }) => {
    const u = MV.user(); const cfg = MV.GAME_LEVELS[level];
    const pct = Math.round(matched / cfg.pairs * 100), score = matched * 10 + (pct === 100 ? 20 : 0);
    let prize = null, code = null, wheel = null, spot = null;
    const p = MV.gamePrize(level, pct);
    if (p) {
      prize = p.label;
      if (level === 'kho' && pct > 75) { wheel = MV.GAME_SPOTS; spot = Math.floor(Math.random() * wheel.length); prize = 'Miễn phí: ' + wheel[spot] + ' (trị giá 500.000 ₫)'; }
      const v = await MV.createPersonalVoucher('QUA', u.id, p, 60); code = v.code;
    }
    await DB.create('gameplays', { userId: u.id, orderId: Number(orderId), mode: 'real', level, percent: pct, score, prize, voucherCode: code, createdAt: new Date().toISOString() });
    return { pct, score, prize, code, wheel, spot, left: Math.max(0, MV.PLAYS_PER_ORDER - await MV.playsUsed(orderId)) };
  };

  // ---------- Ảnh an toàn: lỗi → ảnh dự phòng (#fb=a|b) ----------
  function fallbackChain(url) { const i = url.indexOf('#fb='); return i < 0 ? { main: url, list: [] } : { main: url.slice(0, i), list: url.slice(i + 4).split('|').filter(Boolean) }; }
  function guard(url, apply) {
    const t = fallbackChain(url), list = t.list.slice(); if (!/^https?:/i.test(t.main) || !list.length) return;
    (function tryLoad(u, wait) {
      const im = new Image(); let done = false;
      const tm = setTimeout(() => { if (!done) { im.onload = im.onerror = null; next(); } }, wait);
      function next() { clearTimeout(tm); const n = list.shift(); if (n) { apply(n); tryLoad(n, 8000); } }
      im.onload = () => { clearTimeout(tm); done = true; }; im.onerror = next; im.src = u;
    })(t.main, 9000);
  }
  MV.scanImages = (root = document) => {
    root.querySelectorAll('img[src^="http"]:not([data-g])').forEach(img => { img.dataset.g = 1; guard(img.getAttribute('src'), n => { img.src = n; }); });
    root.querySelectorAll('[style*="background-image"]:not([data-g])').forEach(el => {
      const m = (el.getAttribute('style') || '').match(/url\((['"]?)(.*?)\1\)/); el.dataset.g = 1;
      if (m) guard(m[2], n => { el.style.backgroundImage = `url('${n}')`; });
    });
  };
  MV.bg = url => `background-image:url('${String(url).replace(/'/g, '%27')}')`;
})();
