// DỮ LIỆU RIÊNG CỦA ECO-967. Hai trang eco-967-sp và eco-967-tt cùng đọc file này. Làm mã mới: chép 3 thư mục _eco-967, eco-967-sp, eco-967-tt rồi sửa file này và chữ trong 2 file index.html
// Giá, số sao, số đánh giá, đã bán, còn hàng: khi nối Google Sheet thì lấy theo tab SAN_PHAM
window.RD_SP = {
  ma: 'ECO-967',
  tenNgan: 'Máy ép Ladomax ECO-967',
  anhNho: 'anh/eco-967_nho.jpg',

  ban: [
    { sku: 'ECO967-1LUOI', phanLoai: '1 lưỡi dao', goc: 2356000, gia: 1890000, con: true },
    { sku: 'ECO967-2LUOI', phanLoai: '2 lưỡi dao', goc: 2502000, gia: 2010000, con: true }
  ],
  sao: '4.9', danhGia: '909', daBan: '7k+',

  album: [
    ['anh/eco-967_01_tong-the.jpg', 'Máy ép trái cây Ladomax ECO-967'],
    ['anh/eco-967_02_ep-coc.jpg', 'Nhân viên Raiden ép cóc bằng máy ECO-967'],
    ['anh/eco-967_03_nuoc-ra-ly.jpg', 'Nước cóc vừa ép chảy ra bình'],
    ['anh/eco-967_04_ba-coc.jpg', 'Bã cóc bóp trên tay sau khi ép'],
    ['anh/eco-967_05_luoi-dao.jpg', 'Lưỡi dao Inox 304 và lưới lọc nhìn từ trên xuống'],
    ['anh/eco-967_06_ep-dua.jpg', 'Máy ECO-967 cạnh hai hộp dứa cắt sẵn, ảnh khách gửi'],
    ['anh/eco-967_07_chi-tiet.jpg', 'Tay khóa, lưỡi dao Inox 304, chân cao su'],
    ['anh/eco-967_08_thao-roi.jpg', 'Các bộ phận tháo rời của máy']
  ],

  video: [
    ['video/eco-967_v1_ep-coc', 'Ép cóc rồi bóp thử bã', '0:27'],
    ['video/eco-967_v2_tao', 'Táo nhỏ, bỏ nguyên trái', '0:21'],
    ['video/eco-967_v3_le', 'Lê cứng, vặn mức số 3', '0:22'],
    ['video/eco-967_v4_le-dua-leo', 'Lê và dưa leo, ly 2 lớp màu', '0:23']
  ],

  // Lời khách để nguyên văn, chỉ che tên. Cột: tên, sao, bản đã mua, lời, ảnh
  binhLuan: [
    ['duon****', 5, '', 'hàng tốt ,shop uy tín tận tình ,có bảo hành máy ,trời ơi em quay lại mua thêm máy nữa giờ mới dánh giá nè khách oi ,trong quá trình e sử dụng máy có trục trặc gì shop bảo hành và gửi về trong vòng có vài ngày í ,nhanh lắm luôn ,sau này mua dồ gì em cũng sẽ mua ở shop ,cứ chính hãng ,tiệm uy tín mà mua các c em ạ'],
    ['vung****', 5, '', 'Hàng giao nhanh,máy chạy tốt,quá đáng mua so với giá tiền,nên mua nha mn', ['vung']],
    ['kimm****', 5, '', 'Hàng chuẩn, giao hàng nhanh, sản phẩm sử dụng tốt, đóng gói kỹ, đã mua lần 2', ['kimm']],
    ['huyb****', 5, '', 'Đã nhận đủ hàng, giống hình , chắc chắn, mọi người nên mua sẽ không làm cho mọi người thất vọng đâu. Không biết độ bền được bao lâu nữa', ['huyb-1', 'huyb-2']],
    ['pham****', 5, '', 'Mình ép thử mấy quả dứa mà thấy ok, nhanh, hơi ồn.', ['pham']],
    ['nhun****', 4, 'Đầy đủ phụ kiện', 'Cóc non ép vô tư, bã ra cũng khá khô. Thỉnh thoảng ép đồ nhiều xơ hơi bị kẹt xíu, còn vệ sinh chắc dùng quen sẽ dễ hơn nha 😁', ['nhun-1', 'nhun-2']],
    ['nail****', 5, '', 'Máy ép oke mạnh, dùng cho quán ko biết ép được bền ko, nhưng có bh nên cũng an tâm xài', ['nail']],
    ['rosy****', 5, '', 'Máy ép nhanh mà ít ồn. Mình chọn máy này vì có chế độ vệ sinh đỡ phải tháo rời để rửa nhiều lần khi khách đông. Có bị rỉ nước nhưng ít. Giá hợp lí. Đáng để đầu tư'],
    ['63ha****', 5, '', 'Máy chạy ok , ép ra nước ngon', ['63ha']],
    ['p*****u', 5, '', 'Máy ép tốt xài rất thích rất tốt , cảm ơn shop rất nhiều,mọi người bên mua ạ,mình đã lựa chọn rất nhiều máy nhưng thấy máy này dùng êm và rất ok,sử dụng hai ngày nay thấy ok mới đang giá chất lượng'],
    ['joon****', 4, '', 'máy chạy ổn , ok ,nhưng phần dọn dẹp chưa đc ok lắm ạ , giao hàng cũng nhanh'],
    ['thtn****', 5, '1 lưỡi dao', 'máy khỏe thân máy chắc chắn dao hàng đúng hẹn oke', ['thtn']],
    ['giah****', 5, '', 'mình thấy ép nhanh mà kiệt nước nữa nhan\nÉp sướng và nhanh vô cùng, âm thanh cũng không quá ồn. Quá ổn áp ạ'],
    ['wmqv****', 5, '', 'Vừa khui máy ép xong. Mong dùng tốt bền như quản cáo. 5 sao cho shop. Gói hàng kỷ. Ship nhanh'],
    ['uyen****', 4, '', 'Ép cà rốt thì bã vẫn còn hơi lợn cợn một chút, mình phải lọc lại thêm lần nữa mới được ly nước mịn như ý nha 🥹'],
    ['99th****', 5, '', 'máy chưa sài nhưng đầy đủ phụ kiện, tháo lắp dễ dàng', ['99th']],
    ['x*****8', 5, '', 'E xài rồi máy ok ạ. Nhưng kiểu ép nhanh nó k kiệt bã được đâu ạ! Nhiều loại khác nên mua thêm máy ép chậm!'],
    ['tran****', 5, '2 lưỡi dao', 'máy mạnh..ep dc nhiu nuoc…nen mua'],
    ['dong****', 5, '1 lưỡi dao', 'Máy xay ổn, nhưng tiếng ồn cũng to. Dùng cho gia đình xay nhiều tiện nha'],
    ['truo****', 5, '', 'Máy sài khá êm'],
    ['khan****', 5, '', 'Ép cóc nhanh và ngon.'],
    ['5emf****', 5, '', 'Máy ổn ép nhanh tiện lợi'],
    ['b90b****', 5, '2 lưỡi dao', 'tiện cho mỗi lần vệ sinh lưỡi dao\ndúng sản phẩm mình muốn\nNên mua']
  ],
  anhBinhLuan: 'anh/eco-967_dg_',

  // Popup: người mua thật, đã che tên. Nối Sheet thì lấy theo tab KHACH_DA_MUA
  daMua: ['nhun****', 'rosy****', 'duon****', 'kimm****', 'p*****u', 'pham****', 'nail****', 'thtn****', 'b90b****', 'tran****', '63ha****', 'truo****', 'khan****', 'toan****', 'm*****7', '99th****', 'vung****', 'huyb****']
    .map(ten => ({ ten }))
};
