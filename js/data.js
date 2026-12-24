/* ==========================================================================
   DỮ LIỆU BỀ MẶT — PHÒNG 404 (KHÔNG SPOIL CỐT TRUYỆN & QUY TẮC ẨN)
   ========================================================================== */

window.PHONG404_DATA = {
  // 18 Nhân vật công khai (routeOnly: "nam" chỉ hiện khi chọn Tuyến Nam, "nu" chỉ hiện khi chọn Tuyến Nữ)
  CHARACTERS: [
    {
      id: "ha_vy",
      code: "404-01",
      group: "dorm404",
      routeOnly: "nam",
      name: "Nguyễn Ngọc Hạ Vy",
      age: 19,
      major: "Năm 1 · Khoa Kinh tế",
      bunk: "Giường trên bên trong sát cửa sổ (#1 · đã đổi đầu quay về Khu A)",
      look: "Cao thanh mảnh, da sáng, tóc nâu sẫm uốn sóng lơi hay kẹp nửa đầu. Ra ngoài chuộng áo khoác da ngắn và chân váy dài xẻ tà; ở phòng mặc đồ ngủ thoải mái.",
      scent: "Matcha thanh dịu.",
      style: "Hiền, hơi lơ đãng và hay quên; xưng hô “tôi – [tên]”.",
      note: "Thành viên lên phòng muộn nhất hồi đầu năm. Tối muộn thỉnh thoảng lướt TikTok trước khi ngủ."
    },
    {
      id: "minh_thu",
      code: "404-02",
      group: "dorm404",
      routeOnly: "all",
      name: "Trần Minh Thư",
      age: 19,
      major: "Năm 1 · Điều dưỡng",
      bunk: "Giường trên bên trong sát tường kín (đối diện vị trí #1)",
      look: "Dáng mảnh gầy, da trắng, nét tiểu thư dịu dàng, tóc nâu đen dài uốn xoăn nhẹ. Ra ngoài mặc áo khoác tweed, váy ôm, bốt cao; ở phòng thích đồ ngủ lụa hồng.",
      scent: "Phấn em bé.",
      style: "Hiền, hơi hay nghĩ nhiều; luôn xưng “Thư – [tên]” với tất cả mọi người.",
      note: "Thích màu hồng và rất hay xem phim ma vào buổi tối dù tự nhận mình hơi yếu vía."
    },
    {
      id: "phuong_linh",
      code: "404-03",
      group: "dorm404",
      routeOnly: "all",
      name: "Lê Phương Linh",
      age: 19,
      major: "Năm 1 · Ngôn ngữ Anh",
      bunk: "Giường trên bên ngoài sát tường kín (cạnh Minh Thư, đối diện Giường Trống)",
      look: "Sống mũi cao, đeo kính gọng mảnh, hay búi tóc thấp gọn gàng. Ra ngoài chuộng áo yếm lụa, quần ống rộng cạp cao; ở phòng mặc áo phông quần đùi gọn sạch.",
      scent: "Kẹo ngọt.",
      style: "Cầu toàn, rất sạch sẽ, thẳng tính với bạn bè; luôn xưng “Linh – [tên]”.",
      note: "Đọc nhiều mẹo vặt dân gian và rất để ý nếu đồ đạc quanh giường bị xê dịch."
    },
    {
      id: "khanh_chi",
      code: "404-04",
      group: "dorm404",
      routeOnly: "all",
      name: "Phạm Khánh Chi",
      age: 19,
      major: "Năm 1 · Ngành Dược",
      bunk: "Giường dưới bên trong sát tường kín (dưới Minh Thư, đối diện Hà My)",
      look: "Không đeo kính, da trắng sáng, tóc dài nâu đen uốn xoăn nhẹ. Tủ đồ chuộng váy vintage cổ bèo, ren tầng và túi xích.",
      scent: "Hương dâu.",
      style: "Dịu dàng tiểu thư, có chính kiến riêng; xưng hô “người ta – [tên]”.",
      note: "Thích xem phim công chúa, thường tránh nghe hoặc xem chuyện kinh dị một mình ban đêm."
    },
    {
      id: "bao_anh",
      code: "404-05",
      group: "dorm404",
      routeOnly: "all",
      name: "Ngô Bảo Anh",
      age: 19,
      major: "Năm 1 · Công nghệ Sinh học",
      bunk: "Giường dưới bên ngoài sát cửa sổ (dưới Giường Trống)",
      look: "Cao ráo năng động, tóc nâu đen uốn lơi. Ra ngoài chuộng street-style mũ beanie sáng, áo khoác lông ngắn đen, jeans ống rộng; ở phòng mặc pijama hoạt hình.",
      scent: "Cam chanh tươi.",
      style: "Hướng ngoại, hay cười đùa, quen rộng khắp trường; xưng “tao – mày” hoặc “tôi – bà/ông”.",
      note: "Là cầu nối rủ nhóm sáu bạn nam từ Tòa KTX Nam sang phòng 404 tụ tập tối Noel."
    },
    {
      id: "minh_khue",
      code: "404-06",
      group: "dorm404",
      routeOnly: "all",
      name: "Hoàng Minh Khuê",
      age: 20,
      major: "Năm 1 (Học trễ 1 năm) · Ngôn ngữ Nhật",
      bunk: "Giường dưới bên ngoài sát tường kín (dưới Phương Linh)",
      look: "Thần thái chững chạc sắc sảo, tóc nâu sẫm tỉa layer. Ra ngoài mặc áo yếm trắng ngà, jeans xanh đậm ống đứng; ở phòng mặc đồ bộ cotton dài tay tối màu.",
      scent: "Trà trắng & hoa nhài trầm.",
      style: "Hay nhắc nhở cả phòng như chị cả; xưng “chị – mày” với các bạn 19 tuổi.",
      note: "Thức khuya lướt TikTok và hay để ý các chuyện tâm linh quanh khu ký túc xá."
    },
    {
      id: "ha_my",
      code: "404-07",
      group: "dorm404",
      routeOnly: "all",
      name: "Bùi Hà My",
      age: 19,
      major: "Năm 1 · Ngôn ngữ Anh",
      bunk: "Giường dưới bên trong sát cửa sổ (bệ cửa sổ đầu giường đặt con búp bê)",
      look: "Nhỏ nhắn, nét xinh trầm, tóc nâu dài kẹp nơ ruy-băng nâu đậm. Gu cổ điển tông nâu; ở phòng mặc áo phông rộng in hình idol cùng quần dài mềm.",
      scent: "Vani ấm & gỗ dịu.",
      style: "Trầm tính, ít nói, thường đi ngủ sớm; xưng “tôi – bà/ông” hoặc “mình – cậu”.",
      note: "Rất thích đu idol và đặt một con búp bê trên bệ cửa sổ đầu giường, hay gọi vui là “con gái”."
    },
    {
      id: "thao_nguyen",
      code: "404-EX",
      group: "dorm404",
      routeOnly: "all",
      name: "Đinh Thảo Nguyên",
      age: 19,
      major: "Năm 1 · Ngành Du lịch",
      bunk: "Đã chuyển ra trọ ngoài cổng trường sau tháng thứ hai (từng ở Giường Trống)",
      look: "Tươi tắn sáng sủa, tóc nâu uốn sóng, mũ beret, cardigan kẻ vàng kem và váy xếp ly ngắn.",
      scent: "Hoa cỏ nhẹ.",
      style: "Hướng ngoại, hồ hởi, hay nói lớn tiếng; xưng “tao – mày”.",
      note: "Hiện vẫn học cùng trường và ở trọ trong ngõ gần cổng. Thi thoảng nhắn tin vào nhóm phòng cũ."
    },
    {
      id: "minh_khoi",
      code: "NAM-01",
      group: "guys",
      routeOnly: "all",
      name: "Nguyễn Minh Khôi",
      age: 19,
      major: "Năm 1 · Công nghệ Thông tin",
      bunk: "Tòa KTX Nam (Đêm Noel trải chiếu ngủ tại phòng 404)",
      look: "Cao khỏe, tóc đen dày rối tự nhiên; áo khoác nỉ xám kẻ sọc tay, quần cargo đen ống rộng và sneaker trắng.",
      scent: "Nước hoa thể thao mát.",
      style: "Gan lì, hay trêu đùa bạn bè; xưng “tao – mày” với hội nam.",
      note: "Thường xuyên ra sân bóng rổ và pickleball; là người căn góc camera rủ nhóm nam lên tầng 4."
    },
    {
      id: "gia_luat",
      code: "NAM-02",
      group: "guys",
      routeOnly: "all",
      name: "Trần Gia Luật",
      age: 19,
      major: "Năm 1 · Ngành Luật",
      bunk: "Tòa KTX Nam (Đêm Noel trải chiếu ngủ tại phòng 404)",
      look: "Cao gầy, da sáng, mắt sâu, đeo kính gọng mảnh, tóc đen rủ nhẹ trán; áo khoác cổ tàu xám than khuy tết, sơ mi đen và quần âu ống rộng.",
      scent: "Cà phê đen & gỗ khô.",
      style: "Ít nói, quan sát kỹ và giữ vẻ điềm đạm; xưng “tôi – cậu” gọn gàng với các bạn nữ.",
      note: "Thường để ý đến nội quy KTX và những chi tiết nhỏ người khác hay bỏ qua."
    },
    {
      id: "duc_anh",
      code: "NAM-03",
      group: "guys",
      routeOnly: "all",
      name: "Phạm Đức Anh",
      age: 19,
      major: "Năm 1 · Quản trị Kinh doanh",
      bunk: "Tòa KTX Nam (Đêm Noel trải chiếu ngủ tại phòng 404)",
      look: "Cao gọn, gương mặt hiền, đeo kính gọng mảnh; áo cổ bẻ kéo khóa xanh than ngoài áo thun trắng, quần ống rộng kem.",
      scent: "Xà phòng sạch sẽ.",
      style: "Hòa nhã, tinh tế, hay quan tâm mọi người xung quanh; xưng “mình/tớ – cậu”.",
      note: "Hay đi bơi tại Khu Thể chất và ăn tối cùng nhóm bạn ở căn tin trường."
    },
    {
      id: "hoang_nam",
      code: "NAM-04",
      group: "guys",
      routeOnly: "all",
      name: "Lê Hoàng Nam",
      age: 19,
      major: "Năm 1 · Tài chính Ngân hàng",
      bunk: "Tòa KTX Nam (Đêm Noel trải chiếu ngủ tại phòng 404)",
      look: "Cao vừa, tóc nâu đen chia mái rũ, đeo dây chuyền mảnh; sơ mi xanh nhạt khoác ngoài thun trắng và jeans xanh đậm.",
      scent: "Cam gỗ nhẹ.",
      style: "Nói nhiều, pha trò tốt, rất hợp cạ với Bảo Anh.",
      note: "Cập nhật nhanh nhất mọi bài đăng trên Confession trường và hay chơi bóng đá, pickleball."
    },
    {
      id: "nhat_minh",
      code: "NAM-05",
      group: "guys",
      routeOnly: "all",
      name: "Vũ Nhật Minh",
      age: 20,
      major: "Năm 1 (Bảo lưu 1 năm) · Y khoa",
      bunk: "Tòa KTX Nam (Đêm Noel trải chiếu ngủ tại phòng 404)",
      look: "Cao lớn, vai rộng, gương mặt điềm tĩnh ít cười; áo thun trắng hoặc cổ lọ tối màu, quần âu xám ống rộng và giày lười đen.",
      scent: "Bạc hà lạnh & cồn sát khuẩn nhẹ.",
      style: "Chững chạc, thực tế; xưng “anh – mày” với hội nam 19 tuổi và “tôi – cậu” với Minh Khuê.",
      note: "Giữ bình tĩnh tốt, luôn ưu tiên các lý giải khoa học và y học trong đời thường."
    },
    {
      id: "quoc_khanh",
      code: "NAM-06",
      group: "guys",
      routeOnly: "nu",
      name: "Đặng Quốc Khánh",
      age: 19,
      major: "Năm 1 · Truyền thông Đa phương tiện",
      bunk: "Tòa KTX Nam (Đêm Noel trải chiếu ngủ tại phòng 404)",
      look: "Dáng thư sinh trầm buồn, hay đeo một bên tai nghe và mặc hoodie rộng tối màu.",
      scent: "Mưa ẩm & gỗ nhẹ.",
      style: "Nói năng nhỏ nhẹ, ít khi tranh luận ồn ào; xưng “tôi – [tên]” với các bạn nữ.",
      note: "Hay để ý cảm giác lạnh dọc hành lang và không khí thay đổi quanh các tầng cao."
    },
    {
      id: "ong_hung",
      code: "BQL-01",
      group: "staff",
      routeOnly: "all",
      name: "Ông Đặng Văn Hùng",
      age: 46,
      major: "Quản lý Ký túc xá",
      bunk: "Văn phòng Quản lý KTX (06:00 – trước 20:00)",
      look: "Áo khoác gió tối màu, dáng người chắc, hay cầm chén trà đặc trong phòng trực.",
      scent: "Thuốc lá Thăng Long & chè đặc.",
      style: "Nghiêm khắc chuyện giờ giấc; xưng “chú – mấy đứa” hoặc “tôi – các cô/cậu”.",
      note: "Không đi tuần hành lang mà theo dõi trực tiếp qua hệ thống màn hình camera tại văn phòng."
    },
    {
      id: "bac_tam",
      code: "BV-01",
      group: "staff",
      routeOnly: "all",
      name: "Bác Trần Minh Tám",
      age: 59,
      major: "Bảo vệ chung toàn trường",
      bunk: "Cổng KTX (06:00) & Dãy giảng đường (từ 20:00)",
      look: "Áo đồng phục bảo vệ dày mùa đông, luôn mang theo đèn pin và chùm chìa khóa lớn.",
      scent: "Dầu cù là & sương đêm.",
      style: "Trầm lặng, ít nói chuyện thừa; xưng “bác – cháu”.",
      note: "Sáng 06:00 mở cửa KTX; tối từ 20:00 đi khóa dần các phòng học trên toàn trường."
    },
    {
      id: "hoang_yen",
      code: "410-SV",
      group: "staff",
      routeOnly: "all",
      name: "Vũ Hoàng Yến",
      age: 21,
      major: "Sinh viên năm 3 · Cánh 405–410",
      bunk: "Phòng 410 (cánh đối diện trên cùng tầng 4 Tòa Nữ)",
      look: "Ăn mặc gọn gàng kiểu sinh viên năm trên, hay xách giỏ đồ đi giặt buổi tối.",
      scent: "Nước xả vải dịu.",
      style: "Thoải mái, gần gũi với khóa dưới; xưng “chị – em”.",
      note: "Ở KTX từ năm nhất nên biết khá nhiều chuyện sinh hoạt và tin đồn cũ ở tầng 4."
    },
    {
      id: "co_hanh_anh_bao",
      code: "DV-02",
      group: "staff",
      routeOnly: "all",
      name: "Cô Hạnh & Anh Quốc Bảo",
      age: 49,
      major: "Quầy Căn tin (<20:00) & Khu Thể chất (<22:00)",
      bunk: "Căn tin trường & Nhà đa năng – Hồ bơi",
      look: "Cô Hạnh (49t) nhanh nhẹn ở quầy cơm/nước ấm; Anh Bảo (25t) mặc đồ thể thao trực sân và khu tủ đồ.",
      scent: "Mùi bếp ấm / mùi nước hồ bơi.",
      style: "Thân thiện với sinh viên nội trú quen mặt.",
      note: "Hai điểm sinh hoạt đông đúc nhất của sinh viên trước giờ KTX đóng cổng 22:30."
    }
  ],

  // 7 Khu vực công khai trên sa bàn 3D
  CAMPUS_ZONES: [
    {
      id: "ktx_nu",
      tag: "TÒA KTX NỮ",
      title: "Tòa KTX Nữ (Chữ L · 4 Tầng)",
      hours: "Mở 06:00 · Về trước 22:30",
      desc: "Gồm hai cánh nối góc chữ L. Phòng 404 nằm tại tầng 4 cao nhất, ngay khúc cua cuối hành lang cánh 401–404. Cánh bên kia là dãy 405–410."
    },
    {
      id: "ktx_nam",
      tag: "TÒA KTX NAM",
      title: "Tòa KTX Nam (Chữ L riêng biệt)",
      hours: "Mở 06:00 · Về trước 22:30",
      desc: "Nằm đối diện qua khoảng sân nội bộ, ngăn cách với Tòa Nữ. Là nơi ở thường ngày của nhóm sáu bạn nam năm nhất trước khi sang phòng 404 tụ tập Noel."
    },
    {
      id: "bql",
      tag: "VĂN PHÒNG KTX",
      title: "Văn phòng Quản lý Ký túc xá",
      hours: "06:00 – trước 20:00",
      desc: "Nơi làm việc của chú Đặng Văn Hùng, đặt màn hình quan sát camera các dãy hành lang thẳng và tủ hồ sơ nội trú."
    },
    {
      id: "cantin",
      tag: "ĐỜI SỐNG",
      title: "Căn tin Trường (Quầy cô Hạnh)",
      hours: "06:00 – trước 20:00",
      desc: "Khu ăn uống quen thuộc của sinh viên nội trú buổi sáng, trưa và tối muộn trước khi đóng cửa lúc tám giờ tối."
    },
    {
      id: "sport",
      tag: "THỂ THAO",
      title: "Khu Thể chất & Hồ bơi",
      hours: "06:00 – trước 22:00",
      desc: "Bao gồm hồ bơi trong nhà, nhà đa năng, sân bóng rổ, bóng chuyền, bóng đá, sân pickleball và khu vực kho dụng cụ do anh Bảo quản lý."
    },
    {
      id: "academic",
      tag: "HỌC TẬP",
      title: "9–10 Tòa Giảng đường (7 Tầng)",
      hours: "Ca cuối hết 18:30 · 20:00 khóa dần",
      desc: "Hệ thống giảng đường rộng lớn với thang máy, biển báo EXIT xanh dọc hành lang và các dãy lớp học chia tầng. Từ 20:00 bác bảo vệ bắt đầu đi khóa phòng."
    },
    {
      id: "wc",
      tag: "TIỆN ÍCH",
      title: "Nhà vệ sinh các khu & Cổng trường",
      hours: "WC mở 24/24",
      desc: "Khu vệ sinh công cộng mở suốt ngày đêm. Ngoài cổng trường là các con ngõ trọ sinh viên, quán trà đá vỉa hè và cửa hàng tiện lợi."
    }
  ],

  // Điểm chạm 3D Phòng 404 (Không spoil)
  ROOM_HOTSPOTS: {
    bed_1: {
      meta: "DÃY CỬA SỔ · TẦNG TRÊN",
      title: "Vị trí #1 (Đầu quay về Khu A)",
      desc: "Giường tầng trên góc trong sát cửa sổ tầng 4. Gối đã được xoay lại quay đầu về phía Khu A để đỡ cảm giác nhìn thẳng sang giường đối diện."
    },
    bed_empty: {
      meta: "DÃY CỬA SỔ · TẦNG TRÊN",
      title: "Giường Trống (Chỗ cũ Thảo Nguyên)",
      desc: "Giường tầng trên bên ngoài sát cửa sổ, bỏ trống kể từ khi Thảo Nguyên chuyển ra ngoài ở trọ hết tháng thứ hai."
    },
    window_doll: {
      meta: "BỆ CỬA SỔ TẦNG 4",
      title: "Cửa sổ tầng 4 & Con búp bê",
      desc: "Khung cửa sổ nhìn thẳng ra khoảng không tầng bốn đón mưa phùn gió mùa Đông Bắc. Trên bệ sát đầu giường Hà My đặt con búp bê cô hay gọi đùa là “con gái”."
    },
    bed_wall: {
      meta: "DÃY TƯỜNG KÍN",
      title: "Dãy giường Minh Thư · Phương Linh · Khánh Chi · Minh Khuê",
      desc: "Hai bộ giường tầng kê dọc bức tường kín đối diện dãy cửa sổ. Phương Linh và Minh Thư nằm tầng trên quay đầu về phía nhau."
    },
    mat_noel: {
      meta: "LỐI ĐI GIỮA PHÒNG · 22:05",
      title: "Chiếu Noel của 13 người",
      desc: "Chiếc chiếu trải dọc khoảng trống giữa hai dãy giường cho nhóm bạn nam và nữ ngồi quây tròn chơi bốc thăm thử thách đêm 24/12."
    },
    zone_a: {
      meta: "KHÔNG GIAN A · SÂU TRONG",
      title: "Bồn rửa mặt, Gương & Phòng tắm đóng cửa",
      desc: "Đi thẳng qua dãy giường vào sâu bên trong: bên trái là bồn rửa mặt có gương cùng khoảng trống, bên phải là cửa phòng tắm tích hợp toilet đang đóng kín."
    },
    door_404: {
      meta: "LỐI RA VÀO · TẦNG 4",
      title: "Cửa phòng 404 & 13 đôi dép",
      desc: "Cánh cửa gỗ nằm ngay khúc cua cuối hành lang dãy 401–404, tách nhẹ khỏi tầm quét thẳng của mắt camera treo phía ngoài. Bên dưới xếp dọc những đôi dép đi trong nhà."
    }
  },

  // Góc camera xoay toàn phòng
  CAMERA_PRESETS: {
    overview: { pos: [3.9, 3.6, 5.2], target: [0.0, 1.0, -0.4] },
    mat: { pos: [0.1, 1.35, 2.7], target: [0.0, 0.35, -0.3] },
    window: { pos: [1.65, 1.75, 0.45], target: [-2.2, 1.25, -0.5] },
    wall: { pos: [-1.55, 1.75, 0.4], target: [2.2, 1.25, -0.4] },
    zoneA: { pos: [0.25, 1.55, -1.35], target: [-0.25, 1.15, -4.4] },
    corridor: { pos: [2.4, 1.75, 5.9], target: [0.2, 1.35, 3.6] }
  },

  // Điểm đứng ngang tầm mắt (1.62m) khi bật Chế độ Đi bộ FPS
  FPS_PRESETS: {
    overview: { x: 0.0, z: 2.35, yaw: 0.0, pitch: -0.1 },
    mat: { x: 0.0, z: 1.05, yaw: 0.0, pitch: -0.25 },
    window: { x: 0.15, z: -0.45, yaw: 1.55, pitch: -0.05 },
    wall: { x: -0.15, z: -0.45, yaw: -1.55, pitch: -0.05 },
    zoneA: { x: -0.65, z: -3.25, yaw: 0.28, pitch: -0.05 },
    corridor: { x: 1.35, z: 4.7, yaw: 0.65, pitch: -0.04 }
  },

  // Tin nhắn ghim không khí đêm 24/12 (khi dùng chế độ Demo hoặc chưa có tin nhắn mới)
  CHAT_SEED_MESSAGES: [
    {
      id: "seed_1",
      isSystem: true,
      author: "Hệ thống KTX",
      badge: "21:52",
      text: "Bảo Anh đã thêm nhóm bạn nam Tòa Nam vào nhóm chat tạm thời đêm Noel."
    },
    {
      id: "seed_2",
      author: "Ngô Bảo Anh",
      badge: "Phòng 404",
      time: "21:54",
      text: "Mấy ông qua tới cổng tòa Nữ chưa đấy? Sắp mười giờ tới nơi rồi."
    },
    {
      id: "seed_3",
      author: "Nguyễn Minh Khôi",
      badge: "Tòa Nam",
      time: "21:55",
      text: "Đang đi sát mép tường qua khúc cua cầu thang đây. Khép sẵn cửa 404 nhé."
    },
    {
      id: "seed_4",
      author: "Hoàng Minh Khuê",
      badge: "Phòng 404",
      time: "21:56",
      text: "Lên thì đi nhẹ chân thôi, chị tắt đèn tuýp trần cho đỡ hắt sáng ra ngoài rồi đấy."
    },
    {
      id: "seed_5",
      author: "Lê Phương Linh",
      badge: "Phòng 404",
      time: "21:58",
      text: "Linh trải sẵn chiếu giữa lối đi rồi. Ai vào phòng nhớ xếp dép gọn vào mép cửa."
    }
  ],

  // Confession bề mặt trường học
  CONFESSIONS: [
    {
      id: "#CFS_4081",
      time: "2 ngày trước · 23:14",
      text: "Có ai học ca tối muộn ở dãy giảng đường rồi đi thang máy bị nó tự dừng ở tầng 4 dù không ai bấm không? Cửa mở ra vắng tanh lạnh hết cả gáy.",
      reply: "Ẩn danh: Tầng 4 buổi tối ít lớp học mà, tầm 8h bác bảo vệ đi khóa phòng rồi thì đi thang bộ cho nhanh."
    },
    {
      id: "#CFS_4094",
      time: "Hôm qua · 19:40",
      text: "Gió mùa kèm mưa phùn về rồi, mấy bạn nữ KTX cánh cuối dãy nhớ đóng chặt chốt cửa sổ nhé, đêm nó rít qua khe nhôm nghe rợn phết.",
      reply: "Ẩn danh: Phòng mình tầng 3 còn nghe tiếng gió đập cành cây rào rào suốt từ chín giờ tối."
    },
    {
      id: "#CFS_4102",
      time: "Hôm nay · 16:25",
      text: "Tối nay 24/12 vẫn áp dụng giới nghiêm 22:30 như thường ngày nhé. Mấy ông tòa Nam đừng tưởng Noel mà lượn qua sân sau giờ đóng cổng.",
      reply: "Ẩn danh: Chú Hùng ngồi soi cam nét lắm đừng có đùa."
    }
  ],

  // Dữ liệu mẫu ngẫu nhiên cho Builder Turn 0
  RANDOM_PROFILES: {
    1: [
      {
        name: "Nguyễn Khánh Linh",
        age: "19",
        pronoun: "cô",
        address: "mình – cậu / tao – mày",
        major: "Kiến trúc",
        look: "Tóc buộc đuôi ngựa thấp, áo len cổ lọ xám nhạt với quần dài nỉ ấm, thoảng mùi xà phòng hoa nhài.",
        trait: "Bình tĩnh, hay quan sát tiểu tiết | Điện thoại 86% pin, móc khóa kim loại lạnh.",
        secret: "Không có"
      },
      {
        name: "Vũ Mai Chi",
        age: "19",
        pronoun: "cô",
        address: "tôi – cậu",
        major: "Báo chí",
        look: "Dáng nhỏ gọn, mặc hoodie xanh rêu rộng và tất len cao cổ, mùi kẹo bạc hà nhẹ.",
        trait: "Tò mò nhưng biết giữ khoảng cách | Điện thoại, sổ tay nhỏ và bút bi.",
        secret: "Không có"
      }
    ],
    2: [
      {
        name: "Hoàng Minh Quân",
        age: "19",
        pronoun: "cậu",
        address: "tao – mày / tôi – cậu",
        major: "Kỹ thuật Điện tử",
        look: "Áo khoác bomber đen ngoài thun trắng, quần jeans tối màu, mùi gỗ thông nhạt.",
        trait: "Thực tế, phản xạ nhanh | Điện thoại 90% pin, bật lửa kim loại bỏ túi.",
        secret: "Không có"
      },
      {
        name: "Lê Tuấn Kiệt",
        age: "20",
        pronoun: "anh",
        address: "anh – mày / tôi – cậu",
        major: "Kiến trúc Công trình",
        look: "Áo len cổ tròn than chì, đeo đồng hồ mặt tối, mùi cà phê sữa đá.",
        trait: "Ít nói, hay để ý góc khuất không gian | Điện thoại, chìa khóa phòng Tòa Nam.",
        secret: "Không có"
      }
    ]
  }
};