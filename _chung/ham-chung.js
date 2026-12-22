// Phần dùng chung cho trang bán và trang cảm ơn
(() => {
  const C = window.RD_CAU_HINH || {};
  const RD = window.RD = { C, thu: !C.API, goc: document.currentScript.src.replace(/[^/]*$/, '') };

  // GTM. Mọi sự kiện đi qua dataLayer nên gắn GTM trước hay sau đều chạy
  window.dataLayer = window.dataLayer || [];
  if (/^GTM-/.test(C.GTM || '')) {
    // Theo đúng đoạn mã Google cấp cho vùng chứa (22/12/2026). Không dán thêm mã GTM vào trang, sẽ đếm đôi
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(C.GTM);
    document.head.appendChild(s);
  }
  RD.bao = (ten, them) => window.dataLayer.push({ event: ten, ...them });
  RD.hang = (sp, b, sl) => ({
    currency: 'VND', value: b.gia * sl,
    items: [{ item_id: b.sku, item_name: sp.tenNgan, item_variant: b.phanLoai, price: b.gia, quantity: sl }]
  });

  // Bộ nhớ trên máy khách. Trình duyệt chặn thì bỏ qua, trang vẫn chạy
  const kho = k => ({
    doc(ten) { try { return JSON.parse(k().getItem('rd_' + ten)); } catch (e) { return null; } },
    ghi(ten, v) { try { k().setItem('rd_' + ten, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } },
    xoa(ten) { try { k().removeItem('rd_' + ten); } catch (e) { /* bỏ qua */ } }
  });
  RD.nho = kho(() => localStorage);
  RD.tam = kho(() => sessionStorage);

  RD.so = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  RD.kieu = document.documentElement.dataset.kieu || ''; // giao diện: để trống là trang sp, 'tt' là trang tt
  RD.tien = RD.kieu === 'tt' ? n => RD.so(n) + '₫' : n => '₫' + RD.so(n);
  RD.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Giờ Việt Nam, không phụ thuộc giờ cài trên máy khách
  const H = 3600e3, VN = 7 * H;
  RD.vn = (t = Date.now()) => {
    const d = new Date(t + VN);
    return { ngay: d.toISOString().slice(0, 10), gio: d.getUTCHours() + d.getUTCMinutes() / 60, hm: d.toISOString().slice(11, 16), dm: d.toISOString().slice(8, 10) + '/' + d.toISOString().slice(5, 7) };
  };
  RD.khung = (now, luu, dai, giu) => {
    if (luu && luu.dai === dai && now - luu.vao < giu * 60e3 && now >= luu.vao && now < luu.het) return luu;
    const bd = Math.floor((now + VN) / H) * H - VN;
    return { vao: now, bd, het: bd + dai * H, dai };
  };

  // Bấm gọi hoặc nhắn Zalo
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="tel:"], a[href*="zalo.me"]');
    if (a) RD.bao('contact', { method: a.href.startsWith('tel:') ? 'phone' : 'zalo' });
  });
  if (RD.thu) document.addEventListener('DOMContentLoaded', () => {
    const d = document.createElement('p');
    d.className = 'thu';
    d.textContent = 'Bản chạy thử: bấm, đặt thoải mái, đơn không gửi tới Raiden';
    document.body.prepend(d);
  });
})();
