// Phần riêng của trang tt: thẻ cuộn, giỏ, chia sẻ, nút quay lại của điện thoại.
// Giá, form, gửi đơn dùng chung ở trang-ban.js
(() => {
  const RD = window.RD, S = window.RD_SP, { nho } = RD, { st, chon, banGA, ve, toiForm, dong } = RD.tb;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const phieu = $('#phieu'), them = $('#bang-them');

  /* ===== Dòng báo nhanh giữa màn hình ===== */
  let henBao;
  const baoNhanh = chu => { const e = $('#bao-nhanh'); e.textContent = chu; e.hidden = false; clearTimeout(henBao); henBao = setTimeout(() => { e.hidden = true; }, 1900); };

  /* ===== Giỏ: nhớ máy khách đã chọn trong 30 ngày, vào lại vẫn còn ===== */
  const khoa = 'gio_' + S.ma;
  const gio = () => { const g = nho.doc(khoa); return g && Date.now() - g.luc < 30 * 864e5 && S.ban.some(b => b.sku === g.sku) ? g : null; };
  const veGio = () => { const g = gio(), e = $('#so-gio'); e.hidden = !g; e.textContent = g ? g.sl : ''; };
  $('#them-gio').addEventListener('click', () => {
    if (!chon().con) return toiForm(); // hết hàng thì mở phiếu để khách để lại số
    nho.ghi(khoa, { sku: chon().sku, sl: st.sl, luc: Date.now() });
    veGio(); baoNhanh('Đã thêm vào giỏ hàng');
    RD.bao('add_to_cart', { ecommerce: RD.hang(S, banGA(), st.sl) });
  });
  $('#mo-gio').addEventListener('click', () => {
    const g = gio();
    if (g) { st.ban = S.ban.findIndex(b => b.sku === g.sku); st.sl = g.sl; ve(); }
    toiForm();
  });

  /* ===== Chia sẻ: bỏ phần theo dõi quảng cáo khỏi link ===== */
  $('#chia-se').addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    if (navigator.share) return void navigator.share({ title: document.title, url }).catch(() => {});
    try { await navigator.clipboard.writeText(url); baoNhanh('Đã chép link'); } catch (e) { baoNhanh('Máy này chưa cho chép link'); }
  });

  /* ===== Phiếu kéo từ dưới lên ===== */
  $('#mo-them').addEventListener('click', () => { if (them.showModal) them.showModal(); else them.setAttribute('open', ''); them.dispatchEvent(new Event('mo')); });
  [phieu, them].forEach(p => p.addEventListener('click', e => { if (e.target === p || e.target.closest('[data-dong-phieu]')) dong(p); }));

  // Nút quay lại của điện thoại đóng phiếu đang mở, không làm khách rời trang
  const lop = () => !!(history.state && history.state.lop), dangMo = () => $$('dialog[open]');
  if (lop()) history.replaceState(null, '');
  let tuLui = false;
  $$('dialog').forEach(d => {
    d.addEventListener('mo', () => { if (!lop()) history.pushState({ lop: 1 }, ''); });
    d.addEventListener('close', () => setTimeout(() => { if (!dangMo().length && lop()) { tuLui = true; history.back(); } }, 120));
  });
  addEventListener('popstate', () => {
    if (tuLui) { tuLui = false; return; }
    const ds = dangMo(); if (!ds.length) return;
    dong($('#hop').open ? $('#hop') : ds[ds.length - 1]);
    if (dangMo().length) history.pushState({ lop: 1 }, '');
  });
  addEventListener('pageshow', e => { if (e.persisted && phieu.open) dong(phieu); });

  /* ===== Thẻ trên đầu, nút về đầu trang ===== */
  const the = $$('#the a'), phan = the.map(a => $(a.getAttribute('href'))), dau = $('#dau');
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault();
    const d = $(a.getAttribute('href'));
    scrollTo({ top: d === phan[0] ? 0 : d.getBoundingClientRect().top + scrollY - dau.offsetHeight - $('#the').offsetHeight + 1, behavior: 'smooth' });
  });
  let cho = false;
  const theoCuon = () => {
    cho = false;
    const y = scrollY, moc = dau.offsetHeight + $('#the').offsetHeight + 20;
    let k = 0; phan.forEach((p, i) => { if (p.getBoundingClientRect().top <= moc) k = i; });
    if (y + innerHeight >= document.documentElement.scrollHeight - 4) k = the.length - 1;
    the.forEach((a, i) => { if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    dau.classList.toggle('co-the', y > $('#album').offsetWidth * 0.55);
    $('#len-dau').hidden = y < 900;
  };
  addEventListener('scroll', () => { if (!cho) { cho = true; requestAnimationFrame(theoCuon); } }, { passive: true });
  $('#len-dau').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  $('#ten-sp').addEventListener('click', e => e.currentTarget.classList.toggle('het')); // chạm vào tên để xem đủ

  veGio(); theoCuon();
})();
