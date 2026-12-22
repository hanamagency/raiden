// Trang bán hàng RAIDEN, dùng chung cho mọi mã. Dữ liệu riêng của từng máy nằm ở san-pham.js
(() => {
  const RD = window.RD, C = RD.C, S = window.RD_SP, { tien, esc, nho, tam } = RD;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const icon = t => `<svg><use href="#i-${t}"/></svg>`;
  const thamSo = new URLSearchParams(location.search);
  const TT = RD.kieu === 'tt', phieu = $('#phieu'); // trang tt: form nằm trong phiếu kéo từ dưới lên
  if (S.nen) { // trang mượn ảnh, video của thư mục khác
    S.album.forEach(a => { a[0] = S.nen + a[0]; }); S.video.forEach(v => { v[0] = S.nen + v[0]; });
    S.anhNho = S.nen + S.anhNho; S.anhBinhLuan = S.nen + S.anhBinhLuan;
  }

  // ?kenh=zalo hoặc ?kenh=dien-thoai: nhân viên nhập đơn hộ khách, không tính là đơn quảng cáo
  const KENH = { zalo: 'Zalo', 'dien-thoai': 'Điện thoại', fanpage: 'Fanpage' }[thamSo.get('kenh')] || '';
  const st = { ban: 0, sl: 1, noi: null, tay: false, vao: tam.doc('vao') || Date.now(), batDau: false, gui: false, thayForm: false };
  tam.ghi('vao', st.vao); // tải lại trang vẫn tính từ lần vào đầu, khỏi nhầm khách thật là máy
  let PX = null, choPX = null; // danh sách phường, xã, chỉ tải khi khách sắp điền form

  /* ===== Giá, phí ship, ngày giao ===== */
  const hetKM = () => !!C.KM_DEN && RD.vn().ngay > C.KM_DEN;
  const giaBan = b => hetKM() ? b.goc : b.gia;
  const chon = () => S.ban[st.ban];
  const banGA = () => ({ ...chon(), gia: giaBan(chon()) });
  const soVung = i => { // vùng giao của tỉnh thứ i, ưu tiên bảng trong Sheet
    const [ten, v] = PX.t[i], k = C.TINH ? C.VUNG.findIndex(x => x.ten === C.TINH[ten]) : -1;
    return k >= 0 ? k : v;
  };
  function vungGiao() {
    if (st.tay) { const t = $('#tinh').value; return t && PX ? C.VUNG[soVung(+t)] : null; }
    return st.noi ? C.VUNG[st.noi.dao ? 4 : soVung(st.noi.t)] : null;
  }
  const phiShip = (v, hang) => v.mien && hang >= v.mien ? 0 : v.phi;
  function tinhTien() {
    const hang = giaBan(chon()) * st.sl, vat = $('#vat').checked ? Math.round(hang * C.VAT / 100) : 0, v = vungGiao();
    const ship = v ? phiShip(v, hang) : null;
    return { hang, vat, ship, v, tong: hang + vat + (ship || 0) };
  }
  function ngayGiao(v) {
    if (v === C.VUNG[4]) return 'Raiden báo khi gọi';
    const tre = RD.vn().gio >= C.GIO_CHOT ? 1 : 0, n = k => RD.vn(Date.now() + (tre + k) * 864e5).dm;
    return n(v.tu) + ' đến ' + n(v.den);
  }
  const tenBan = b => S.ban.length > 1 ? b.phanLoai : ''; // chỉ bán 1 bản thì khỏi nhắc tên bản
  const tenTinh = () => st.tay ? (PX && $('#tinh').value ? PX.t[+$('#tinh').value][0] : '') : st.noi ? st.noi.tinh : '';

  function ve() {
    const b = chon(), t = tinhTien(), het = !b.con, km = hetKM();
    const dat = (k, f) => $$(`[data-${k}]`).forEach(f);
    dat('gia', e => { e.textContent = tien(giaBan(b)); });
    dat('goc', e => { e.textContent = tien(b.goc); });
    dat('khoi-goc', e => { e.hidden = giaBan(b) >= b.goc; });
    dat('giam', e => { e.textContent = '-' + Math.round((1 - giaBan(b) / b.goc) * 100) + '%'; });
    dat('flash', e => { e.hidden = km; });
    dat('sao', e => { e.textContent = S.sao; });
    dat('danhgia', e => { e.textContent = S.danhGia; });
    dat('daban', e => { e.textContent = S.daBan; });
    dat('vat', e => { e.textContent = C.VAT; });
    dat('vat-chu', e => { e.textContent = C.VAT ? `(giá chưa gồm VAT, cộng thêm ${C.VAT}%)` : '(giá đã gồm VAT)'; });
    dat('hai-ban', e => { e.hidden = S.ban.length < 2; }); // Sheet tắt 1 bản thì dòng này tự ẩn
    dat('ban', o => {
      if (o.children.length !== S.ban.length) o.innerHTML = S.ban.map((x, i) => `<button type="button" data-b="${i}"></button>`).join('');
      [...o.children].forEach((e, i) => {
        const x = S.ban[i], lech = giaBan(x) - giaBan(S.ban[0]);
        e.textContent = x.phanLoai + (!x.con ? ' · tạm hết' : lech > 0 ? ` · +${RD.so(lech)}₫` : '');
        e.className = x.con ? '' : 'het';
        e.setAttribute('aria-pressed', i === st.ban);
      });
      (o.closest('.chon > div') || o).hidden = S.ban.length < 2;
    });
    dat('sl', o => {
      if (!o.children.length) o.innerHTML = '<button type="button" data-cong="-1" aria-label="Bớt 1 máy">−</button><output aria-label="Số lượng"></output><button type="button" data-cong="1" aria-label="Thêm 1 máy">+</button>';
      o.children[0].disabled = st.sl <= 1; o.children[1].textContent = st.sl; o.children[2].disabled = st.sl >= 20;
    });
    $('#mua-nhieu').hidden = st.sl < 3;

    // Dòng chữ miễn ship tự đổi theo bảng phí
    const phiXa = Math.max(...C.VUNG.map(v => phiShip(v, giaBan(b)))), mien = Math.max(...C.VUNG.map(v => v.mien || 0));
    const chuShip = phiXa ? `TP.HCM miễn ship, tỉnh khác ${RD.so(phiXa)}₫` : '';
    dat('dai', e => { e.textContent = (chuShip || (mien ? `Miễn ship đơn từ ${RD.so(mien)}₫` : 'Miễn ship toàn quốc')) + ' · Thanh toán khi nhận hàng'; });
    dat('ship', e => { e.textContent = chuShip || 'Miễn ship toàn quốc'; });
    dat('ship-nho', e => { e.textContent = phiXa ? 'tại TP.HCM' : mien ? `đơn từ ${RD.so(mien / 1000)}K` : 'toàn quốc'; });
    dat('giao-gan', e => { e.textContent = ngayGiao(C.VUNG[0]); });
    dat('giam-tien', e => { e.textContent = 'Giảm ' + tien(b.goc - giaBan(b)); });

    $('[data-t-hang]').textContent = tien(t.hang);
    $('[data-h-vat]').hidden = !t.vat; $('[data-t-vat]').textContent = tien(t.vat);
    const ts = $('[data-t-ship]'), free = t.ship === 0 || (t.ship === null && !phiXa);
    ts.textContent = free ? 'Miễn phí' : t.ship === null ? (st.tay ? 'Raiden báo khi gọi' : 'Chọn phường, xã để tính') : tien(t.ship);
    ts.className = free ? 'xanh' : '';
    $('[data-n-ship]').textContent = t.ship > 0 ? 'Phí ship tới ' + tenTinh() : 'Phí ship';
    $('[data-h-ngay]').hidden = !t.v || het; if (t.v) $('[data-t-ngay]').textContent = ngayGiao(t.v);
    $('[data-t-tong]').textContent = tien(t.tong);
    if (!st.gui) $('#gui').innerHTML = het ? '<span>Báo tôi khi có hàng</span><small>Có hàng Raiden gọi, chưa tính là đơn</small>' : `<span>Đặt hàng${TT ? ' · ' + tien(t.tong) : ''}</span><small>Thanh toán khi nhận hàng</small>`;
    veThanh();
  }
  function veThanh() {
    const het = !chon().con;
    if (TT) {
      $('#mua-duoi').innerHTML = het ? '<span>Báo tôi khi có hàng</span><small>Có hàng Raiden gọi</small>' : `<span>Mua ngay</span><small>${hetKM() ? '' : '<u>Flash Sale · </u>'}Trả tiền khi nhận</small>`;
      return;
    }
    $('#mua-duoi').innerHTML = st.gui ? '<span>Đang gửi đơn...</span>'
      : !st.thayForm ? `<span>Mua ngay · ${RD.so(giaBan(chon()))}₫</span><small>Thanh toán khi nhận hàng</small>`
        : het ? '<span>Báo tôi khi có hàng</span><small>Có hàng Raiden gọi</small>'
          : `<span>Đặt hàng · ${RD.so(tinhTien().tong)}₫</span><small>Thanh toán khi nhận hàng</small>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-b]'), c = e.target.closest('[data-cong]');
    if (b) { st.ban = +b.dataset.b; ve(); luuNhap(); if (!chon().con) baoHet(); }
    if (c) { st.sl = Math.min(20, Math.max(1, st.sl + +c.dataset.cong)); ve(); luuNhap(); }
  });

  /* ===== Đồng hồ ===== */
  let khung;
  function dongHo() {
    const now = Date.now(), hai = n => String(n).padStart(2, '0');
    if (!khung || now >= khung.het) {
      khung = RD.khung(now, khung ? null : nho.doc('khung'), C.FLASH_GIO, C.FLASH_GIU);
      nho.ghi('khung', khung);
      $$('[data-khung]').forEach(e => { e.textContent = RD.vn(khung.bd).hm + ' - ' + RD.vn(khung.het).hm; });
    }
    const s = Math.max(0, Math.floor((khung.het - now) / 1000));
    $('[data-h]').textContent = hai(s / 3600 | 0); $('[data-m]').textContent = hai((s / 60 | 0) % 60); $('[data-s]').textContent = hai(s % 60);
  }

  /* ===== Album ===== */
  const album = $('#album'), soAnh = S.album.length;
  album.insertAdjacentHTML('beforeend', S.album.slice(1).map(([a, m], i) => `<button type="button" data-anh="${i + 1}"><img src="${a}" width="800" height="800" loading="lazy" alt="${esc(m)}"></button>`).join(''));
  const viTri = () => Math.round(album.scrollLeft / (album.clientWidth || 1));
  const toiAnh = i => album.scrollTo({ left: ((i + soAnh) % soAnh) * album.clientWidth, behavior: 'smooth' });
  const demAnh = () => { $('#dem').textContent = `${viTri() + 1}/${soAnh}`; };
  album.addEventListener('scroll', () => requestAnimationFrame(demAnh), { passive: true });
  demAnh();
  document.addEventListener('click', e => {
    const g = k => { const x = e.target.closest(`[data-${k}]`); return x ? +x.dataset[k] : null; };
    if (g('lat') !== null) toiAnh(viTri() + g('lat'));
    if (g('anh') !== null) xemAnh(S.album, g('anh'));
    if (g('video') !== null) xemVideo(g('video'));
  });

  // Máy tính: giữ chuột kéo ngang để lướt ảnh, video như vuốt trên điện thoại
  $$('.truot, .clip, .uu-dai > span').forEach(o => {
    let x = null, goc = 0, keo = false;
    o.addEventListener('mousedown', e => { if (!e.button) { x = e.clientX; goc = o.scrollLeft; keo = false; } });
    o.addEventListener('dragstart', e => e.preventDefault());
    addEventListener('mousemove', e => {
      if (x === null || (!keo && Math.abs(e.clientX - x) < 6)) return;
      keo = true; o.style.scrollSnapType = 'none'; o.scrollLeft = goc + x - e.clientX;
    });
    addEventListener('mouseup', e => {
      if (x === null) return;
      const d = e.clientX - x; x = null; if (!keo) return;
      if (o === album) { const i = Math.round(goc / album.clientWidth) + (d < -40 ? 1 : d > 40 ? -1 : 0); toiAnh(Math.min(soAnh - 1, Math.max(0, i))); }
      setTimeout(() => { keo = false; }); setTimeout(() => { if (x === null) o.style.scrollSnapType = ''; }, 600);
    });
    o.addEventListener('click', e => { if (keo) { e.preventDefault(); e.stopPropagation(); } }, true); // kéo xong không tính là bấm mở ảnh
  });

  /* ===== Xem ảnh, video toàn màn hình ===== */
  const toan = $('#toan'), hopHoi = $('#hop');
  const mo = d => { if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); d.dispatchEvent(new Event('mo')); } document.documentElement.style.overflow = 'hidden'; };
  const dong = d => { if (d.close) d.close(); else { d.removeAttribute('open'); d.dispatchEvent(new Event('close')); } };
  const moKhoa = () => { if (!$('dialog[open]')) document.documentElement.style.overflow = ''; }; // còn hộp khác đang mở thì trang vẫn đứng yên
  toan.addEventListener('close', () => { toan.innerHTML = ''; moKhoa(); });
  $$('dialog').forEach(d => d !== toan && d.addEventListener('close', moKhoa));
  const vuot = lat => { // vuốt ngang trên điện thoại
    let x = 0, y = 0;
    toan.ontouchstart = e => { x = e.touches[0].clientX; y = e.touches[0].clientY; };
    toan.ontouchend = e => { const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) lat(dx < 0 ? 1 : -1); };
  };
  function veToan(ten, i, n, giua, duoi, lat, them = () => {}) {
    toan.innerHTML = `<div class="tren"><button type="button" data-dong>${icon('dong')}Đóng</button><span>${ten} ${i + 1}/${n}</span></div>${giua}`
      + (n > 1 ? `<button type="button" class="mui trai" data-l="-1" aria-label="Trước">${icon('trai')}</button><button type="button" class="mui phai" data-l="1" aria-label="Sau">${icon('phai')}</button>` : '')
      + `<div class="duoi">${duoi}</div>`;
    toan.setAttribute('aria-label', ten + ' ' + (i + 1));
    toan.onclick = e => { const l = e.target.closest('[data-l]'); if (e.target.closest('[data-dong]')) dong(toan); else if (l) lat(+l.dataset.l); else them(e); };
    toan.onkeydown = e => { if (e.key === 'ArrowRight') lat(1); if (e.key === 'ArrowLeft') lat(-1); };
    vuot(lat); mo(toan);
  }
  function xemAnh(ds, i) {
    const n = ds.length;
    veToan('Ảnh', i, n, `<img src="${ds[i][0]}" alt="${esc(ds[i][1])}">`, esc(ds[i][1]), k => xemAnh(ds, (i + k + n) % n));
  }
  $('#clip').innerHTML = S.video.map(([f, t, d], i) => `<button type="button" data-video="${i}"><span><img src="${f}.jpg" width="400" height="711" loading="lazy" alt=""><i>${icon('choi')}</i><u>${d}</u></span><b>${esc(t)}</b></button>`).join('');
  function xemVideo(i) {
    const [f, t] = S.video[i], n = S.video.length, lat = k => xemVideo((i + k + n) % n);
    veToan('Clip', i, n, `<video src="${f}.mp4" poster="${f}.jpg" playsinline autoplay preload="auto"></video><i class="tam" hidden>${icon('choi')}</i>`,
      `<b>${esc(t)}</b><progress max="1" value="0" aria-label="Đã xem"></progress><div class="the"><img src="${S.anhNho}" width="52" height="52" alt=""><p>${esc(S.tenNgan)}<b>${tien(giaBan(chon()))}</b></p><button type="button" class="nut" data-mua>Mua ngay</button></div>`,
      lat, e => { if (e.target === v) { if (v.paused) v.play(); else v.pause(); } });
    const v = toan.querySelector('video'), tamDung = toan.querySelector('.tam');
    v.ontimeupdate = () => { const p = toan.querySelector('progress'); if (p && v.duration) p.value = v.currentTime / v.duration; };
    v.onplay = () => { tamDung.hidden = true; }; v.onpause = () => { tamDung.hidden = v.ended; }; v.onended = () => lat(1);
    const chay = v.play(); if (chay) chay.catch(() => { tamDung.hidden = false; });
  }

  /* ===== Đánh giá ===== */
  const LOC = TT ? [['Tất cả', () => true], ['Có ảnh', b => !!b[4]], ['5 ★', b => b[1] === 5], ['4 ★', b => b[1] === 4]]
    : [['Tất cả', () => true], ['5 sao', b => b[1] === 5], ['4 sao', b => b[1] === 4], ['Có hình ảnh', b => !!b[4]]];
  let loc = 0, hien = 3;
  $('#loc').innerHTML = LOC.map(([t], i) => `<button type="button" data-loc="${i}">${t}</button>`).join('');
  function veBinhLuan() {
    const ds = S.binhLuan.filter(LOC[loc][1]);
    [...$('#loc').children].forEach((e, i) => e.setAttribute('aria-pressed', i === loc));
    $('#binh-luan').innerHTML = ds.slice(0, hien).map(b => {
      const [ten, sao, ban, loi, anh] = b, k = S.binhLuan.indexOf(b), dai = loi.length > 220;
      const tren = TT ? `<article class="bl"><header><i aria-hidden="true">${esc(ten[0])}</i><b>${esc(ten)}</b></header><p class="ngoi-sao" role="img" aria-label="${sao} trên 5 sao">${'★'.repeat(sao)}<i>${'★'.repeat(5 - sao)}</i></p>${ban ? `<p class="mat-hang">Mặt hàng: ${esc(ban)}</p>` : ''}`
        : `<article class="bl"><header><i aria-hidden="true">${esc(ten[0])}</i><div><b>${esc(ten)}</b><br><span><span class="ngoi-sao" role="img" aria-label="${sao} trên 5 sao">${'★'.repeat(sao)}${'☆'.repeat(5 - sao)}</span> Đã mua${ban ? ' · ' + esc(ban) : ''}</span></div></header>`;
      return tren + `<p>${esc(dai ? loi.slice(0, 200).replace(/\s+\S*$/, '') + '... ' : loi)}${dai ? `<button type="button" class="lien-ket" data-het="${k}">Xem hết</button>` : ''}</p>`
        + (anh ? `<div>${anh.map((a, j) => `<button type="button" data-hinh="${k},${j}"><img src="${S.anhBinhLuan}${a}.jpg" width="86" height="86" loading="lazy" alt="Ảnh ${esc(ten)} gửi"></button>`).join('')}</div>` : '') + '</article>';
    }).join('');
    $('#them').hidden = hien >= ds.length;
  }
  $('#danh-gia').addEventListener('click', e => {
    const g = k => { const x = e.target.closest(`[data-${k}]`); return x && x.dataset[k]; };
    if (g('loc')) { loc = +g('loc'); hien = 3; veBinhLuan(); }
    if (g('het')) e.target.parentNode.textContent = S.binhLuan[+g('het')][3];
    if (g('hinh')) { const [k, j] = g('hinh').split(',').map(Number), b = S.binhLuan[k]; xemAnh(b[4].map(a => [`${S.anhBinhLuan}${a}.jpg`, `Ảnh ${b[0]} gửi`]), j); }
    if (e.target.id === 'them') { hien += 6; veBinhLuan(); }
  });

  /* ===== Tìm phường, xã theo tên cũ hoặc tên mới ===== */
  const khongDau = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
  const goc = s => khongDau(s).replace(/^(phuong|p|xa|x|thi tran|tt|dac khu) (?=\S)/, '').replace(/^0+(?=\d)/, '');
  // Khách hay gõ tắt: q12, p5, tphcm
  const goTat = s => goc(khongDau(s).replace(/\bq(\d+)\b/g, 'quan $1').replace(/\bp(\d+)\b/g, '$1').replace(/\b(tp ?hcm|hcm|sg|sai gon)\b(?=$| )(?<=\S .*)/g, 'ho chi minh').replace(/\bhn\b/g, 'ha noi'));
  const CHU_CHUNG = ' phuong xa quan huyen thi thanh pho tinh tp tx q h p';
  function taiPX() {
    if (PX) return Promise.resolve(PX);
    choPX = choPX || fetch(RD.goc + 'phuong-xa.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      const q = d.q.map(x => khongDau(x[0] + ' ' + x[1]) + CHU_CHUNG);
      d.ds = d.p.map(([ten, t, cu]) => ({ ten, t, cu, dao: ten.startsWith('Đặc khu'), k: goc(ten), kt: khongDau(d.t[t][0]) + CHU_CHUNG, kc: cu.map(c => [goc(c[0]), q[c[1]], d.q[c[1]][1] === d.t[t][0]]) }));
      PX = d;
      $('#tinh').innerHTML = '<option value="">Chọn tỉnh, thành</option>' + d.t.map((x, i) => [x[0], i]).sort((a, b) => soVung(a[1]) - soVung(b[1]) || a[0].localeCompare(b[0], 'vi')).map(([n, i]) => `<option value="${i}">${n}</option>`).join('');
      return d;
    }).catch(e => { choPX = null; throw e; });
    return choPX;
  }
  // Từng chữ khách gõ phải khớp đầu 1 từ. Số thì phải khớp đúng, để "quận 1" không ra "quận 12"
  const khopTu = (tu, chu) => { const w = chu.split(' '); return tu.every(x => w.some(y => /^\d+$/.test(x) ? y.replace(/^0+/, '') === x.replace(/^0+/, '') : y.startsWith(x))); };
  const cham = (q, tu, ten, sau) => ten === q || (q.startsWith(ten + ' ') && khopTu(q.slice(ten.length + 1).split(' '), sau)) ? 5
    : ten.startsWith(q) ? 4 : (' ' + ten).includes(' ' + q) ? 3 : khopTu(tu, ten + ' ' + sau) ? 2 : 0;
  function timPX(chu) {
    const q = goTat(chu), tu = q.split(' '), kq = [], quan = (q.match(/\bquan \d+\b/) || [])[0];
    if (q.length < 2 && !/^\d$/.test(q)) return kq;
    for (const w of PX.ds) {
      let d = cham(q, tu, w.k, w.kt), c = -1; if (d) d += 0.05; // khớp cả tên mới lẫn tên cũ thì lấy tên mới
      w.kc.forEach(([k, sau, cung], i) => {
        const y = cham(q, tu, k, sau), x = y && y + (cung ? 0.04 : 0) + (quan && (sau + ' ').startsWith(quan + ' ') ? 0.5 : 0);
        if (x > d) { d = x; c = i; }
      });
      if (d) kq.push({ w, c, d: d * 100 - soVung(w.t) * 10 + (c < 0 ? 5 : 0) });
    }
    return kq.sort((a, b) => b.d - a.d).slice(0, 30);
  }
  const tenCu = (w, c) => { const [p, i] = w.cu[c], [quan, tinh] = PX.q[i]; return p + ', ' + quan + (tinh === PX.t[w.t][0] ? '' : ', ' + tinh); };
  const toVang = (s, q) => { // tô vàng phần khách gõ
    const a = [...s.normalize('NFC')], k = a.map(c => khongDau(c) || ' ').join(''), i = q ? k.indexOf(q) : -1, n = q.length;
    const g = (x, y) => esc(a.slice(x, y).join(''));
    return i < 0 || k.length !== a.length ? esc(s) : g(0, i) + '<mark>' + g(i, i + n) + '</mark>' + g(i + n);
  };
  const oP = $('#phuong'), dsP = $('#goi-y-phuong');
  let kqP = [], dang = -1, hen;
  const dongDS = () => { dsP.hidden = true; oP.setAttribute('aria-expanded', 'false'); oP.removeAttribute('aria-activedescendant'); };
  const danhDau = i => {
    dang = i;
    dsP.querySelectorAll('[data-i]').forEach((e, k) => { e.setAttribute('aria-selected', k === i); if (k === i) { oP.setAttribute('aria-activedescendant', e.id); dsP.scrollTop = Math.max(0, e.offsetTop - 120); } });
  };
  function veDS() {
    const chu = oP.value.trim(), q = goTat(chu);
    if (!chu) return dongDS();
    kqP = timPX(chu);
    dsP.innerHTML = kqP.map(({ w, c }, i) => {
      const gom = [...new Set(w.cu.map(x => x[0]))], cu = c >= 0 ? 'Tên cũ: ' + toVang(tenCu(w, c), q)
        : gom.length > 1 || (gom[0] && goc(gom[0]) !== w.k) ? 'Gồm các nơi cũ: ' + esc(gom.slice(0, 4).join(', ')) + (gom.length > 4 ? '...' : '') : '';
      return `<li role="option" id="px${i}" data-i="${i}"><b>${c < 0 ? toVang(w.ten, q) : esc(w.ten)}</b>, ${esc(PX.t[w.t][0])}${cu ? `<small>${cu}</small>` : ''}</li>`;
    }).join('') + (kqP.length ? '' : '<li class="trong">Chưa thấy phường, xã này. Anh chị thử gõ tên cũ, hoặc kèm tên quận, huyện.</li>')
      + '<li data-tay>Không có trong danh sách, tôi tự điền</li>';
    dsP.hidden = false; oP.setAttribute('aria-expanded', 'true');
    danhDau(kqP.length ? 0 : -1);
  }
  function hienNoi() {
    if (!st.noi) return;
    oP.value = st.noi.phuong + ', ' + st.noi.tinh; dau(oP, 'dung'); loi('phuong', '');
    $('#cu').textContent = st.noi.cu ? 'Tên cũ: ' + st.noi.cu : '';
  }
  function chonPX(i) {
    const { w, c } = kqP[i];
    st.noi = { phuong: w.ten, t: w.t, tinh: PX.t[w.t][0], cu: c >= 0 ? tenCu(w, c) : '', dao: w.dao };
    hienNoi(); dongDS(); ve(); luuNhap(); $('#sonha').focus({ preventScroll: true });
  }
  function boNoi() { st.noi = null; dau(oP, ''); $('#cu').textContent = ''; }
  function tuDien(bat) {
    if (bat && !$('#phuong-tay').value && !st.noi) $('#phuong-tay').value = oP.value;
    st.tay = bat; boNoi(); loi('phuong', ''); $('#o-tim').hidden = bat; $('#o-tay').hidden = !bat; dongDS(); ve();
  }
  const khongTaiDuoc = () => { if (!st.tay) { const dangO = document.activeElement === oP; $('#tinh').innerHTML = '<option value="">Ghi tỉnh ở ô bên dưới</option>'; tuDien(true); if (dangO) $('#phuong-tay').focus(); } };
  oP.addEventListener('focus', () => {
    // Điện thoại: đưa ô này lên trên, bàn phím mở ra không che danh sách gợi ý
    const cuon = phieu && phieu.querySelector('.cuon');
    if (cuon) setTimeout(() => cuon.scrollBy({ top: $('#o-tim').getBoundingClientRect().top - cuon.getBoundingClientRect().top, behavior: 'smooth' }), 250);
    else setTimeout(() => scrollBy({ top: $('#o-tim').getBoundingClientRect().top - 62, behavior: 'smooth' }), 250);
    taiPX().then(() => { if (!st.noi) veDS(); }, khongTaiDuoc);
  });
  oP.addEventListener('input', () => {
    if (st.noi) { boNoi(); ve(); }
    clearTimeout(hen); hen = setTimeout(() => taiPX().then(veDS, khongTaiDuoc), 70);
  });
  oP.addEventListener('keydown', e => {
    if (dsP.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (kqP.length) danhDau((dang + (e.key === 'ArrowDown' ? 1 : -1) + kqP.length) % kqP.length); }
    if (e.key === 'Enter') { e.preventDefault(); if (dang >= 0) chonPX(dang); }
    if (e.key === 'Escape') dongDS();
  });
  oP.addEventListener('blur', () => setTimeout(dongDS, 180));
  dsP.addEventListener('mousedown', e => e.preventDefault());
  dsP.addEventListener('click', e => { const l = e.target.closest('[data-i]'); if (l) chonPX(+l.dataset.i); else if (e.target.closest('[data-tay]')) tuDien(true); });
  $('#ve-tim').addEventListener('click', () => { tuDien(false); taiPX().catch(() => {}); });
  $('#tinh').addEventListener('change', () => { ve(); luuNhap(); });

  /* ===== Kiểm tra form ===== */
  const o = id => $('#' + id), loi = (id, s) => { o('l-' + id).textContent = s; };
  const dau = (e, k) => { e.classList.toggle('sai', k === 'sai'); e.classList.toggle('dung', k === 'dung'); e.setAttribute('aria-invalid', k === 'sai'); };
  const soSach = s => s.replace(/\D/g, '').replace(/^(00)?84(?=\d{9,10}$)/, '0').replace(/^(?=[35789]\d{8}$)/, '0');
  const dangSo = s => s.length === 10 ? s.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3') : s;
  const KIEM = {
    ten: v => v.trim().length < 2 ? 'Điền tên người nhận giúp Raiden.' : '',
    sdt: v => {
      const s = soSach(v), n = s.length;
      if (!n) return 'Điền số điện thoại để Raiden gọi xác nhận.';
      if (s[0] !== '0') return 'Số điện thoại bắt đầu bằng số 0.';
      if (s[1] === '2') return n === 11 ? '' : 'Số máy bàn có 11 số, kèm mã vùng, ví dụ 028.';
      if (n < 10) return `Mới có ${n} số. Số di động có đủ 10 số, anh chị xem lại giúp Raiden.`;
      if (n > 10) return `Đang dư ${n - 10} số. Số di động có đúng 10 số, anh chị xem lại giúp Raiden.`;
      return /^0[35789]/.test(s) ? '' : 'Đầu số này chưa đúng. Số di động bắt đầu bằng 03, 05, 07, 08 hoặc 09.';
    },
    phuong: () => st.tay || st.noi ? '' : oP.value.trim() ? 'Bấm chọn 1 dòng trong danh sách để Raiden giao đúng chỗ.' : 'Điền phường, xã nhận hàng.',
    'phuong-tay': v => !st.tay || v.trim().length > 1 ? '' : 'Điền phường, xã nhận hàng.',
    sonha: v => v.trim().length < 2 ? 'Điền số nhà, tên đường hoặc thôn, ấp.' : '',
    congty: v => o('vat').checked && v.trim().length < 2 ? 'Điền tên công ty hoặc hộ kinh doanh.' : '',
    emailhd: v => o('vat').checked && v.trim() && !/^\S+@\S+\.\S+$/.test(v.trim()) ? 'Email chưa đúng, ví dụ ten@congty.vn' : ''
  };
  const kiem = id => {
    const s = KIEM[id](o(id).value); loi(id, s);
    dau(o(id), s ? 'sai' : o(id).value.trim() && (id !== 'phuong' || st.noi) ? 'dung' : '');
    return s;
  };
  Object.keys(KIEM).forEach(id => {
    o(id).addEventListener('blur', () => {
      if (id === 'phuong') setTimeout(() => { if (oP.value.trim() && !st.noi && !st.tay && document.activeElement !== oP) kiem(id); }, 250);
      else if (o(id).value.trim()) kiem(id);
    });
    o(id).addEventListener('input', () => { if (id !== 'phuong' && o(id).classList.contains('sai')) kiem(id); });
  });
  o('sdt').addEventListener('blur', () => { const s = soSach(o('sdt').value); if (s && !KIEM.sdt(s)) o('sdt').value = dangSo(s); });
  o('sonha').addEventListener('input', () => { const v = o('sonha').value; o('g-sonha').hidden = v.length < 6 || /\d/.test(v); });
  o('vat').addEventListener('change', () => { o('o-vat').hidden = !o('vat').checked; ve(); luuNhap(); });

  // Nhớ tạm những gì khách đã điền, chỉ nằm trên máy khách và mất khi đóng trang
  const O_NHAP = ['ten', 'sdt', 'sonha', 'ghichu', 'congty', 'mst', 'dchd', 'emailhd', 'phuong-tay'];
  const luuNhap = () => tam.ghi('nhap', { v: O_NHAP.map(id => o(id).value), noi: st.noi, tay: st.tay, tinh: $('#tinh').value, vat: o('vat').checked, sku: chon().sku, sl: st.sl });
  function traNhap() {
    const n = tam.doc('nhap'); if (!n) return;
    O_NHAP.forEach((id, i) => { o(id).value = n.v[i] || ''; });
    o('vat').checked = n.vat; o('o-vat').hidden = !n.vat; st.ban = Math.max(0, S.ban.findIndex(b => b.sku === n.sku)); st.sl = n.sl || 1;
    if (n.noi || n.tay) taiPX().then(() => { if (n.tay) { tuDien(true); $('#tinh').value = n.tinh; } else { st.noi = n.noi; hienNoi(); } ve(); }).catch(() => {});
  }
  const form = $('#dat-hang'), oChu = e => e && e.matches && e.matches('#dat-hang input:not([type=checkbox])');
  const batDau = () => { if (st.batDau || KENH) return; st.batDau = true; RD.bao('begin_checkout', { ecommerce: RD.hang(S, banGA(), st.sl) }); };
  form.addEventListener('input', () => { batDau(); luuNhap(); });
  const banPhimAo = matchMedia('(pointer:coarse)').matches; // máy có bàn phím rời thì không cần ẩn nút khi đang gõ
  form.addEventListener('focusin', e => { if (oChu(e.target)) { if (banPhimAo) document.body.classList.add('dang-go'); taiPX().catch(() => {}); } });
  form.addEventListener('focusout', () => setTimeout(() => { if (!oChu(document.activeElement)) document.body.classList.remove('dang-go'); }, 60));

  /* ===== Hộp hỏi lại ===== */
  function hop(tieu, noi, nut) { // trả về số thứ tự nút khách bấm, đóng ngang thì -1
    hopHoi.innerHTML = `<h2 id="hop-t">${tieu}</h2>${noi}<div class="hai-nut">${nut.map((n, i) => `<button type="button" class="nut ${n[1] ? '' : 'xam'}" data-n="${i}">${n[0]}</button>`).join('')}</div>`;
    hopHoi.setAttribute('aria-labelledby', 'hop-t');
    return new Promise(xong => {
      let kq = -1;
      hopHoi.onclick = e => { const n = e.target.closest('[data-n]'); if (n) { kq = +n.dataset.n; dong(hopHoi); } };
      hopHoi.addEventListener('close', () => setTimeout(() => xong(kq)), { once: true });
      mo(hopHoi); const c = hopHoi.querySelector('.nut:not(.xam)'); if (c) c.focus();
    });
  }
  const goiRaiden = () => { RD.bao('contact', { method: 'phone' }); location.href = 'tel:' + C.HOTLINE.replace(/\D/g, ''); };
  async function baoHet() {
    const con = S.ban.findIndex(b => b.con), b = chon(), ten = tenBan(b) ? 'Bản ' + esc(b.phanLoai) : 'Máy', khac = con >= 0 ? esc(S.ban[con].phanLoai) : '';
    const k = await hop(`${ten} tạm hết`, `<p>Để lại số điện thoại, có hàng Raiden gọi.${khac ? ` Hoặc chọn bản ${khac} đang còn.` : ''}</p>`, khac ? [['Báo tôi khi có'], ['Chọn bản ' + khac, 1]] : [['Báo tôi khi có', 1]]);
    if (khac && k === 1) { st.ban = con; ve(); } else if (k === 0) toiForm();
  }

  /* ===== Gửi đơn ===== */
  const bam = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
  function nhoNguon() { // nhớ quảng cáo gần nhất khách bấm vào, trong 30 ngày
    const q = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content', 'fbclid', 'gclid', 'ttclid'].forEach(k => { const v = thamSo.get(k); if (v) q[k] = v.slice(0, 300); });
    if (!q.utm_source) { const s = q.ttclid ? 'tiktok' : q.fbclid ? 'facebook' : q.gclid ? 'google' : ''; if (s) q.utm_source = s; } // quảng cáo quên gắn tham số vẫn biết nguồn
    if (Object.keys(q).length) return nho.ghi('nguon', { ...q, luc: Date.now() });
    const cu = nho.doc('nguon'); if (cu && Date.now() - cu.luc < 30 * 864e5) return;
    let r = ''; try { r = new URL(document.referrer).hostname.replace(/^(www|m|l|lm)\./, ''); } catch (e) { /* vào thẳng */ }
    nho.ghi('nguon', r && r !== location.hostname ? { utm_source: r, luc: Date.now() } : { luc: 0 });
  }
  function goiDon(t) {
    const g = id => o(id).value.trim(), b = chon(), { luc, ...n } = KENH ? {} : nho.doc('nguon') || {}, vat = o('vat').checked;
    const d = {
      sku: b.sku, sl: st.sl, cho_hang: !b.con, tong_hien: t.tong, ship_hien: t.ship,
      ten: g('ten'), sdt: soSach(g('sdt')), so_nha: g('sonha'), phuong: st.tay ? g('phuong-tay') : st.noi.phuong, tinh: tenTinh(), cu: st.noi ? st.noi.cu : '', dao: !!(st.noi && st.noi.dao), tay: st.tay, ghi_chu: g('ghichu'),
      vat, cong_ty: vat ? g('congty') : '', mst: vat ? g('mst') : '', dc_hd: vat ? g('dchd') : '', email_hd: vat ? g('emailhd') : ''
    };
    st.maGui = st.maGui || Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    return {
      viec: 'dat_hang', ma_gui: st.maGui + '-' + bam(JSON.stringify(d)), ...d, ...n, // gửi lại y hệt thì cùng mã, không thành 2 đơn
      fbp: (document.cookie.match(/(?:^|; )_fbp=([^;]+)/) || [])[1] || '', fbc: (document.cookie.match(/(?:^|; )_fbc=([^;]+)/) || [])[1] || '', ua: navigator.userAgent, url: location.origin + location.pathname, kenh: KENH, trang: S.trang,
      thiet_bi: !matchMedia('(pointer:coarse)').matches ? 'Máy tính' : innerWidth < 760 ? 'Điện thoại' : 'Máy tính bảng',
      giay: Math.round((Date.now() - st.vao) / 1000), bay: o('trang-web').value, turnstile: st.turnstile || ''
    };
  }
  async function guiDi(don) {
    if (RD.thu) { await new Promise(r => setTimeout(r, 900)); return { ok: true, ma_don: 'THU-' + RD.vn().ngay.slice(2).replace(/-/g, '') + '-' + String(Math.random()).slice(2, 5), tong: don.tong_hien }; }
    const dung = new AbortController(), h = setTimeout(() => dung.abort(), 30000);
    try {
      const r = await fetch(C.API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(don), signal: dung.signal });
      return await r.json();
    } finally { clearTimeout(h); }
  }
  function dangGui(b) {
    st.gui = b; $('#gui').disabled = $('#mua-duoi').disabled = b;
    if (b) { $('#gui').innerHTML = '<span>Đang gửi đơn...</span><small>Anh chị chờ vài giây</small>'; veThanh(); } else ve();
  }

  async function datHang() {
    if (st.gui) return;
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    const sai = ['ten', 'sdt', st.tay ? 'phuong-tay' : 'phuong', 'sonha', 'congty', 'emailhd'].filter(kiem);
    if (sai.length) { const e = o(sai[0]); e.scrollIntoView({ block: 'center', behavior: 'smooth' }); e.focus({ preventScroll: true }); return; }
    const b = chon(), sdt = soSach(o('sdt').value), t = tinhTien();
    const cu = !KENH && b.con && (nho.doc('da_dat') || []).find(x => x.s === bam(sdt + b.sku) && Date.now() - x.luc < 864e5);
    if (cu) {
      const k = await hop(`Số này vừa đặt ${cu.sl} máy lúc ${RD.vn(cu.luc).hm}`, `<p>Raiden đã nhận đơn ${esc(cu.ma)}. Anh chị muốn đặt thêm ${st.sl} máy nữa?</p>`, [['Đặt thêm'], ['Giữ đơn cũ', 1]]);
      if (k === 1) { location.href = duongCamOn(); return; }
      if (k !== 0) return;
    }
    const noi = [o('sonha').value.trim(), st.tay ? o('phuong-tay').value.trim() : st.noi.phuong, tenTinh()].filter(Boolean).join(', ');
    const k = await hop('Anh chị xem lại giúp Raiden', `<p>Sai một số là shipper không gọi được.</p>
      <div class="khung"><small>Số điện thoại</small><div class="so">${dangSo(sdt)}</div></div>
      <div class="khung"><small>Giao tới</small><b>${esc(o('ten').value.trim())}</b><br>${esc(noi)}${st.noi && st.noi.cu ? `<small>Tên cũ: ${esc(st.noi.cu)}</small>` : ''}</div>
      <div class="khung">${b.con ? `<small>Thanh toán khi nhận hàng</small><span class="tien">${tien(t.tong)}</span> · ` : '<small>Có hàng Raiden gọi, chưa tính là đơn</small>'}${tenBan(b) ? `Bản ${esc(b.phanLoai)} × ${st.sl}` : `${st.sl} máy`}${$('#vat').checked ? '<small>Có xuất hóa đơn</small>' : ''}${t.ship === null ? '<small>Phí ship Raiden báo khi gọi</small>' : ''}</div>`,
      [['Sửa lại'], ['Đúng rồi, gửi đơn', 1]]);
    if (k === 1) gui(goiDon(t));
  }

  async function gui(don) {
    dangGui(true);
    let kq = null;
    try { kq = await guiDi(don); } catch (e) { /* rớt mạng, báo bên dưới */ }
    if (kq && kq.ok) return thanhCong(don, kq);
    if (kq && kq.cau_hinh) nhanCauHinh(kq.cau_hinh);
    dangGui(false);
    const ma = kq && kq.loi;
    if (ma === 'gia_doi') {
      const t = tinhTien();
      if (await hop('Giá vừa thay đổi', `<p>Tổng tiền mới là <b>${tien(t.tong)}</b>, lúc nãy trang hiện ${tien(don.tong_hien)}. Anh chị đặt tiếp chứ?</p>`, [['Để tôi xem lại'], ['Đặt tiếp', 1]]) === 1) gui(goiDon(t));
    } else if (ma === 'het_hang') baoHet();
    else if (ma === 'nhieu_don') {
      if (await hop('Số này đã đặt nhiều đơn hôm nay', '<p>Raiden đã ghi lại lần đặt này. Anh chị gọi để Raiden gộp đơn và gửi 1 lần.</p>', [['Đóng'], ['Gọi Raiden', 1]]) === 1) goiRaiden();
    } else if (ma === 'thieu') hop('Đơn còn thiếu thông tin', `<p>${esc(kq.chu || 'Anh chị xem lại số điện thoại và địa chỉ giúp Raiden.')}</p>`, [['Xem lại', 1]]);
    else {
      const k = await hop('Đơn chưa gửi được', '<p>Mạng đang chập chờn. Thông tin anh chị điền vẫn còn nguyên.</p>', [['Gọi đặt hàng'], ['Gửi lại', 1]]);
      if (k === 1) gui(don); else if (k === 0) goiRaiden();
    }
  }
  const duongCamOn = () => new URL('cam-on/', document.baseURI).pathname;
  function thanhCong(don, kq) {
    const b = S.ban.find(x => x.sku === don.sku) || chon(), v = vungGiao();
    nho.ghi('don', {
      ma: kq.ma_don, sku: b.sku, ten: S.tenNgan, phanLoai: tenBan(b), bienThe: b.phanLoai, sl: don.sl, gia: giaBan(b), tong: kq.tong === undefined ? don.tong_hien : kq.tong, ship: don.ship_hien,
      vat: don.vat, giao: v ? ngayGiao(v) : '', cho: don.cho_hang, nghi: !!kq.nghi, thu: RD.thu, kenh: KENH, anh: S.anhNho
    });
    if (!don.cho_hang) nho.ghi('da_dat', [{ s: bam(don.sdt + don.sku), luc: Date.now(), ma: kq.ma_don, sl: don.sl }, ...(nho.doc('da_dat') || [])].slice(0, 10));
    tam.xoa('nhap'); nho.xoa('gio_' + S.ma); st.maGui = null;
    location.href = duongCamOn();
  }
  addEventListener('pageshow', e => { if (e.persisted) dangGui(false); });
  form.addEventListener('submit', e => { e.preventDefault(); datHang(); });

  /* ===== Nút mua, thanh dưới ===== */
  function toiForm() {
    batDau(); taiPX().catch(() => {});
    if (phieu) return mo(phieu);
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  document.addEventListener('click', e => {
    const m = e.target.closest('[data-mua]'); if (!m) return;
    if (toan.open) { toan.addEventListener('close', () => setTimeout(toiForm, 30), { once: true }); dong(toan); }
    else if (m.id === 'mua-duoi' && st.thayForm) datHang();
    else toiForm();
  });
  if (!phieu) new IntersectionObserver(([x]) => { if (x.isIntersecting !== st.thayForm) { st.thayForm = x.isIntersecting; veThanh(); if (st.thayForm) $('#vua-mua').hidden = true; } }, { rootMargin: '-25% 0px -35% 0px' }).observe(form);

  /* ===== Popup người đã mua ===== */
  function chayPopup() {
    const p = $('#vua-mua'), ds = S.daMua.slice(); let i = 0, tat = false;
    for (let a = ds.length - 1; a > 0; a--) { const b = Math.random() * (a + 1) | 0; [ds[a], ds[b]] = [ds[b], ds[a]]; }
    if (ds.length > 1 && ds[0].ten === nho.doc('popup')) ds.push(ds.shift()); // vào lại thì bắt đầu bằng tên khác
    p.querySelector('button').onclick = () => { p.hidden = true; tat = true; };
    const hienLen = () => {
      if (tat || i >= ds.length) return;
      if (document.querySelector('dialog[open]') || document.body.classList.contains('dang-go') || document.hidden || st.thayForm) return void setTimeout(hienLen, 5000);
      const k = ds[i++], n = k.ngay ? Math.round((Date.parse(RD.vn().ngay) - Date.parse(k.ngay)) / 864e5) : -1, moi = n >= 0 && n <= 7;
      if (i === 1) nho.ghi('popup', k.ten);
      p.querySelector('p').innerHTML = `<b>${esc(k.ten)}</b> ${moi ? 'đã đặt' : 'đã mua'} <br>${esc(S.tenNgan)}${moi ? `<small>${n === 0 ? 'Hôm nay' : n === 1 ? 'Hôm qua' : n + ' ngày trước'}</small>` : ''}`;
      p.hidden = false;
      setTimeout(() => { p.hidden = true; setTimeout(hienLen, 16000); }, 5500);
    };
    setTimeout(hienLen, 7000);
  }

  /* ===== Lấy giá, phí ship mới từ Google Sheet ===== */
  function nhanCauHinh(d, luc = Date.now()) {
    if (!d || !d.ban || !d.ban.length) return;
    const sku = chon().sku;
    S.ban = d.ban; st.ban = Math.max(0, S.ban.findIndex(b => b.sku === sku));
    ['sao', 'danhGia', 'daBan', 'tenNgan'].forEach(k => { if (d[k]) S[k] = d[k]; });
    if (d.daMua && d.daMua.length) S.daMua = d.daMua;
    if (d.vung && d.vung.length === 5) C.VUNG = d.vung;
    if (d.tinh) C.TINH = d.tinh;
    ['VAT', 'GIO_CHOT', 'FLASH_GIO', 'FLASH_GIU', 'KM_DEN'].forEach(k => { if (d[k] !== undefined) C[k] = d[k]; });
    tam.ghi('cau_hinh', { luc, d }); ve();
  }
  async function layCauHinh() {
    if (RD.thu) return;
    const c = tam.doc('cau_hinh');
    if (c && Date.now() - c.luc < 5 * 60e3) return;
    try { const r = await (await fetch(C.API + '?viec=cau_hinh&ma=' + encodeURIComponent(S.ma))).json(); if (r.ok) nhanCauHinh(r); } catch (e) { /* dùng số dự phòng */ }
  }

  if (C.TURNSTILE && !RD.thu) {
    window.rdTurnstile = () => window.turnstile.render('#turnstile', { sitekey: C.TURNSTILE, language: 'vi', appearance: 'interaction-only', callback: t => { st.turnstile = t; } });
    const s = document.createElement('script'); s.async = true; s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=rdTurnstile&render=explicit'; document.head.appendChild(s);
  }

  RD.tb = { st, chon, banGA, ve, toiForm, dong }; // cho phần giao diện riêng, ví dụ kieu-tt.js

  /* ===== Chạy ===== */
  $$('[data-zalo]').forEach(a => { a.href = C.ZALO; });
  if (KENH) { $('#tieu-de-dat').textContent = 'Nhập đơn từ ' + KENH; $('#g-sdt').textContent = 'Đơn nhân viên nhập hộ khách, không tính vào quảng cáo.'; } else nhoNguon();
  const daNho = !RD.thu && tam.doc('cau_hinh'); if (daNho) nhanCauHinh(daNho.d, daNho.luc); // có giá mới trước rồi mới trả lại phần khách điền
  traNhap(); ve(); veBinhLuan(); dongHo(); setInterval(dongHo, 1000);
  layCauHinh().then(chayPopup);
  if (KENH) setTimeout(toiForm, 300); else RD.bao('view_item', { ecommerce: RD.hang(S, banGA(), 1) });
})();
