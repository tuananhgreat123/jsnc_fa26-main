(async function () {
  await DB.init(); const isReg = location.pathname.includes('register'), app = document.getElementById('app');
  const fl = sessionStorage.getItem('mv_flash'); const flash = fl ? JSON.parse(fl) : null; sessionStorage.removeItem('mv_flash');
  const next = MV.qs('next');
  app.innerHTML = `<div class="mv-auth container mv-container"><div class="mv-auth-card"><div class="mv-auth-photo" style="${MV.bg(MV.deco(isReg ? 'banner-4' : 'banner-2'))}">
    <h2>${isReg ? 'Thêm một chuyến đi, thêm một kỷ niệm đẹp.' : 'Chào bạn trở lại!'}</h2><p class="mb-0 opacity-75">${isReg ? 'Tạo tài khoản miễn phí để nhận voucher chào mừng, tích điểm, nuôi cây thành tích và lên hạng thành viên.' : 'Đăng nhập để đặt tour, theo dõi đơn, chơi mini-game nhận quà và xem hạng thành viên của bạn.'}</p></div>
    <div class="mv-auth-form"><h3 class="fw-bold" style="color:var(--mv-navy)">${isReg ? 'Tạo tài khoản mới' : 'Đăng nhập'}</h3><p class="text-secondary mb-4">${isReg ? 'Đăng ký để đặt tour và theo dõi đơn đặt tour.' : 'Chào mừng bạn đến với Mây Việt.'}</p>
    ${flash ? `<div class="alert alert-${flash.type} py-2">${MV.esc(flash.msg)}</div>` : ''}<div id="err"></div>
    <form id="f" novalidate>${isReg ? `<div class="mb-3"><label class="form-label fw-semibold">Họ và tên</label><input name="name" class="form-control form-control-lg" required></div>` : ''}
      <div class="mb-3"><label class="form-label fw-semibold">Email</label><input type="email" name="email" class="form-control form-control-lg" placeholder="ban@gmail.com" required></div>
      ${isReg ? `<div class="mb-3"><label class="form-label fw-semibold">Số điện thoại</label><input name="phone" class="form-control form-control-lg" placeholder="0912345678"></div>` : ''}
      <div class="mb-3"><label class="form-label fw-semibold">Mật khẩu</label><input type="password" name="password" class="form-control form-control-lg" placeholder="${isReg ? 'Tối thiểu 6 ký tự' : 'Nhập mật khẩu'}" required></div>
      ${isReg ? `<div class="mb-3"><label class="form-label fw-semibold">Nhập lại mật khẩu</label><input type="password" name="again" class="form-control form-control-lg" required></div>` : ''}
      <button class="btn btn-cam btn-lg w-100 btn-shine mt-2">${isReg ? 'Đăng ký' : 'Đăng nhập'}</button></form>
    <p class="text-center mt-4 mb-2">${isReg ? 'Đã có tài khoản? <a href="login.html" class="fw-semibold">Đăng nhập</a>' : 'Chưa có tài khoản? <a href="register.html" class="fw-semibold">Đăng ký ngay</a>'}</p>
    ${isReg ? '' : `<hr><p class="text-center text-muted mb-0" style="font-size:.8rem">Demo Admin: <b>admin@gmail.com</b> / <b>123456</b><br>Demo Khách hàng: <b>khachhang@gmail.com</b> / <b>123456</b></p>`}</div></div></div>`;
  MV.scanImages();
  const err = m => document.getElementById('err').innerHTML = `<div class="alert alert-danger py-2"><i class="bi bi-exclamation-circle me-1"></i>${MV.esc(m)}</div>`;
  document.getElementById('f').onsubmit = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
    try {
      if (!/^\S+@\S+\.\S+$/.test(d.email || '')) throw new Error('Email không hợp lệ.');
      if (isReg) {
        if (!d.name.trim()) throw new Error('Vui lòng nhập họ tên.'); if ((d.password || '').length < 6) throw new Error('Mật khẩu tối thiểu 6 ký tự.'); if (d.password !== d.again) throw new Error('Mật khẩu nhập lại không khớp.');
        await MV.register(d); await MV.login(d.email, d.password); MV.flash('Đăng ký thành công! Chào mừng bạn đến với Mây Việt.'); location.href = next || 'index.html';
      } else {
        const u = await MV.login(d.email, d.password); if (!u) throw new Error('Email hoặc mật khẩu không đúng.');
        MV.flash('Đăng nhập thành công!'); location.href = next || (u.role === 'admin' ? 'admin.html' : 'index.html');
      }
    } catch (x) { err(x.message); }
  };
})();
