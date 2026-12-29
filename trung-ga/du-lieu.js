/* THANH TRỨNG GÀ & FOOD - MỌI THỨ CẦN ĐỔI NẰM Ở FILE NÀY
   - Đổi giá: sửa "gia" (đồng/quả). Trang tự tính lại giá mỗi cây, mỗi ký, mỗi tháng.
   - Đổi nguồn trứng: sửa khối "nguon". Chỉ ghi giấy tờ của đúng trại đang giao.
   - Nhiều nguồn cùng lúc: thêm một khối { ... } nữa vào "nguon". */
window.TRUNG = {
  sdt: '0765875198',
  giaoTu: 50,          // số cây tối thiểu mỗi đợt để giao tận nơi
  quaMoiCay: 300,
  baoGia: {            // mẫu báo giá xuất ra ảnh
    nguoi: 'Lê Hoài Thanh',
    hieuLuc: 3,        // số ngày giữ giá
    vatCongTy: 0,      // bán cho công ty, hợp tác xã: không phải kê khai, tính nộp VAT (từ 01/01/2026)
    vatKhac: 5         // bán cho hộ kinh doanh, cá nhân, đơn vị khác: 5%
  },
  gia: [               // kg = trọng lượng cả cây, gồm vỉ giấy. gia: null = báo giá riêng. cho = cách gọi theo ký ngoài thị trường
    { co: 'SO',   kg: [null, 14.5], gia: 1800, cho: '' },
    { co: 'S',    kg: [14.5, 15.4], gia: 1900, cho: '15 ký' },
    { co: 'M',    kg: [15.4, 16.9], gia: 2000, cho: '16 ký' },
    { co: 'L',    kg: [16.9, 18.4], gia: 2100, cho: '17, 18 ký' },
    { co: 'XL',   kg: [18.4, 19.9], gia: 2200, cho: '19 ký' },
    { co: 'XXL',  kg: [19.9, 20.8], gia: 2300, cho: '20 ký' },
    { co: 'XXXL', kg: [20.8, 22],   gia: 2400, cho: '21, 22 ký' }
  ],
  nguon: [
    {
      ten: 'Mebi Farm',
      noi: 'Trang trại tại xã Sơn Mỹ, tỉnh Lâm Đồng. Sản phẩm trứng gà nâu ORI3.',
      sanLuong: 'Sản lượng ghi trên giấy chứng nhận chuỗi TP.HCM: 55.872.000 quả mỗi năm.',
      giayTo: [
        ['Chuỗi thực phẩm an toàn TP.HCM', 'Cấp 06/2026', 'Sở An toàn thực phẩm TP.HCM cấp, giá trị 3 năm.'],
        ['ISO 22000:2018', 'Đến 28/08/2028', 'Hệ thống quản lý an toàn thực phẩm.'],
        ['ISO 9001:2015', 'Đến 10/06/2029', 'Hệ thống quản lý chất lượng.'],
        ['Bản tự công bố sản phẩm', '19/09/2026', 'Số 02/2026/MEBIFARM.']
      ]
    }
  ],
  // Để trống '' nếu không còn làm đại diện cho đơn vị nào
  daiDien: 'Đại diện bán hàng Công ty TNHH Thực phẩm Vivifoods (MST 3703106358).'
};
