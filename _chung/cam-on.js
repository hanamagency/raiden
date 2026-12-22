// Trang đặt xong. Chỉ có nội dung khi đơn đã được nhận, và chỉ báo purchase 1 lần cho mỗi mã đơn
(() => {
  const RD = window.RD, C = RD.C, { tien, esc, nho } = RD, d = nho.doc('don'), o = document.getElementById('noi-dung');
  const goi = 'tel:' + C.HOTLINE.replace(/\D/g, ''), veTrang = '../';
  if (!d) {
    document.title = 'Chưa có đơn | Raiden';
    o.innerHTML = `<section class="o xong"><h1>Chưa có đơn trên máy này</h1><p>Đơn đặt từ máy khác thì anh chị gọi ${C.HOTLINE} để hỏi.</p><a class="nut rong" href="${veTrang}">Về trang sản phẩm</a></section>`;
    return;
  }
  const dauTich = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.5l5 5L19.5 7"/></svg>';
  const giao = /^\d/.test(d.giao || '') ? 'Dự kiến giao ' + d.giao : 'Raiden báo ngày giao khi gọi';
  const ship = d.ship === 0 ? ', không thêm phí ship' : d.ship > 0 ? ', đã gồm phí ship' : ', phí ship Raiden báo khi gọi';
  const buoc = d.cho
    ? [['Có hàng Raiden gọi', `Từ số ${C.HOTLINE}, trong giờ làm việc`], ['Anh chị đồng ý thì Raiden mới gửi', 'Giá tính theo ngày Raiden gọi']]
    : [['Raiden gọi xác nhận', `Từ số ${C.HOTLINE}, trong giờ làm việc`], ['Gửi hàng', giao],
      ['Nhận hàng, kiểm tra rồi thanh toán', tien(d.tong) + ship + (d.vat ? '. Raiden gửi hóa đơn trong 1 đến 2 ngày làm việc sau đó' : '')]];
  const tieu = d.cho ? 'Raiden đã ghi số của anh chị' : 'Raiden đã nhận đơn';
  document.title = tieu;
  o.innerHTML = `<section class="o xong">${dauTich}<h1>${tieu}</h1><p>${d.cho ? 'Mã của anh chị' : 'Mã đơn của anh chị'}</p><p class="ma">${esc(d.ma)}</p><p class="goi-y">${d.thu ? 'Đây là đơn thử, Raiden không nhận được đơn này' : 'Chụp màn hình để tiện hỏi khi cần'}</p></section>
    <section class="o"><div class="mon"><img src="${veTrang}${esc(d.anh)}" width="62" height="62" alt=""><div><span>${esc(d.ten)}</span><small>${d.phanLoai ? `Bản ${esc(d.phanLoai)} × ${+d.sl}` : `${+d.sl} máy`}</small><br><b>${tien(d.gia * d.sl)}</b></div></div></section>
    <section class="o"><h2>Tiếp theo</h2><ol class="buoc">${buoc.map(b => `<li><div><b>${b[0]}</b>${b[1]}</div></li>`).join('')}</ol></section>
    <div class="cuoi">${d.kenh ? `<a class="nut rong" href="${veTrang}?kenh=${{ Zalo: 'zalo', 'Điện thoại': 'dien-thoai', Fanpage: 'fanpage' }[d.kenh]}">Nhập đơn tiếp</a>` : ''}
    <a class="nut vien rong" target="_blank" rel="noopener" href="${C.ZALO}">Nhắn Zalo cho Raiden</a><a class="nut xam rong" href="${goi}">Điền nhầm? Gọi ${C.HOTLINE} để sửa</a></div>`;

  // Đơn nhân viên nhập, khách chờ hàng, đơn nghi spam: không báo về quảng cáo
  const daBao = nho.doc('da_bao') || [];
  if (d.kenh || d.cho || d.nghi || daBao.includes(d.ma)) return;
  nho.ghi('da_bao', [d.ma, ...daBao].slice(0, 20));
  const g = RD.hang({ tenNgan: d.ten }, { sku: d.sku, phanLoai: d.bienThe, gia: d.gia }, d.sl);
  RD.bao(d.thu ? 'purchase_thu' : 'purchase', { event_id: d.ma, ecommerce: { transaction_id: d.ma, ...g, value: d.tong, shipping: d.ship || 0 } });
})();
