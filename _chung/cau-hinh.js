// CẤU HÌNH DÙNG CHUNG CHO MỌI TRANG LANDING RAIDEN
// Khi đã điền API thì giá, phí ship, VAT, giờ chốt đơn, tên popup lấy từ Google Sheet.
// Các số bên dưới chỉ là số dự phòng, hiện ra trước khi Sheet trả lời hoặc khi mạng chậm.
window.RD_CAU_HINH = {
  API: '',        // địa chỉ Apps Script, đuôi /exec. Để trống = trang chạy thử, đơn không gửi đi đâu
  GTM: 'GTM-5W6W57BC', // vùng chứa raiden.vn. Để trống = chưa gắn
  TURNSTILE: '',  // mã site key chống máy tự động của Cloudflare. Để trống = chưa dùng

  HOTLINE: '0348 345 345',
  BAN_SI: '0939 291 688',
  ZALO: 'https://zalo.me/4572053705464188966',

  VAT: 0,           // 0 vì giá bán đã gồm VAT (RAIDEN chốt 21/12/2026). Điền số thì xuất hóa đơn cộng thêm từng đó phần trăm
  GIO_CHOT: 16,     // đặt sau giờ này thì ngày giao tính từ hôm sau
  FLASH_GIO: 3,     // mỗi khung flash sale dài mấy giờ
  FLASH_GIU: 60,    // khách quay lại trong bao nhiêu phút thì đồng hồ chạy tiếp
  KM_DEN: '',       // năm-tháng-ngày, ví dụ 2026-12-31. Qua ngày này trang tự về giá niêm yết

  // Thứ tự vùng phải giữ nguyên, file phuong-xa.json đánh số vùng theo thứ tự này
  VUNG: [
    { ten: 'TP.HCM',                 phi: 0,     mien: 0,      tu: 1, den: 2 },
    { ten: 'Đông Nam Bộ, miền Tây',  phi: 30000, mien: 300000, tu: 2, den: 3 },
    { ten: 'Miền Trung, Tây Nguyên', phi: 30000, mien: 300000, tu: 3, den: 4 },
    { ten: 'Miền Bắc',               phi: 30000, mien: 300000, tu: 4, den: 5 },
    { ten: 'Đảo, đặc khu',           phi: 30000, mien: 300000, tu: 5, den: 7 }
  ]
};
