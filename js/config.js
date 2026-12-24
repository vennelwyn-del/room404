/* ==========================================================================
   FILE CẤU HÌNH TRUNG TÂM — PHÒNG 404
   Chỉ cần điền link / key vào file này, toàn bộ website sẽ tự đồng bộ.
   ========================================================================== */

window.PHONG404_CONFIG = {
  // 1. CÁC LIÊN KẾT CHÍNH
  LINKS: {
    // Link Website chính của bạn (nút "Web Chính" ở thanh trên cùng & chân trang)
    mainWebsite: "vennelwyn-del.github.io/baoungdoinhau",

    // Dán link phòng chat / bot PHÒNG 404 trên GGAI vào đây
    ggaiPlay: "https://gemini.google.com/",

    // Tuỳ chọn: link cộng đồng nếu có
    community: ""
  },

  // 2. CẤU HÌNH FIREBASE CHO NHÓM CHAT THẬT (Authentication + Cloud Firestore)
  // Dán đoạn firebaseConfig lấy từ Firebase Console vào đây.
  // Nếu tạm để trống "", nhóm chat sẽ tự chạy ở Chế độ Demo cục bộ trên trình duyệt.
  FIREBASE: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  },

  // 3. HÌNH ẢNH (Hỗ trợ link ảnh mạng hoặc đường dẫn cục bộ như "assets/images/ten_anh.jpg")
  IMAGES: {
    // Ảnh nền mờ ở phần đầu trang (Hero). Để "" nếu dùng nền tối xanh lạnh mặc định.
    heroBanner: "",

    // Ảnh đại diện từng nhân vật (Để "" web tự vẽ thẻ chữ cái ký túc xá)
    characters: {
      ha_vy: "",
      minh_thu: "",
      phuong_linh: "",
      khanh_chi: "",
      bao_anh: "",
      minh_khue: "",
      ha_my: "",
      thao_nguyen: "",
      minh_khoi: "",
      gia_luat: "",
      duc_anh: "",
      hoang_nam: "",
      nhat_minh: "",
      quoc_khanh: "",
      ong_hung: "",
      bac_tam: "",
      hoang_yen: "",
      co_hanh_anh_bao: ""
    }
  },

  // 4. NHẠC NỀN / ÂM THANH MÔI TRƯỜNG (3 KÊNH)
  // Dán link .mp3 / .ogg hoặc "assets/audio/nhac.mp3". Để "" sẽ tự phát âm thanh KTX giả lập.
  AUDIO_CHANNELS: [
    {
      id: "wind_dorm",
      freq: "CH-01",
      title: "Gió Mùa & Mưa Phùn",
      subtitle: "Tiếng gió lạnh tầng 4 & mưa đêm Hà Nội ngoài khung cửa sổ",
      url: ""
    },
    {
      id: "noel_404",
      freq: "CH-02",
      title: "Phòng 404 · 22:05",
      subtitle: "Không khí đêm Noel tĩnh lặng trước giờ giới nghiêm",
      url: ""
    },
    {
      id: "corridor_a",
      freq: "CH-03",
      title: "Hành Lang & Thang Máy",
      subtitle: "Tiếng tĩnh sâu dãy hành lang vắng và giọt nước Khu A",
      url: ""
    }
  ],

  // 5. CÀI ĐẶT HIỂN THỊ & TRẢI NGHIỆM 3D
  SETTINGS: {
    // "exit" (xanh lạnh hành lang) hoặc "noel" (pha ánh đèn học đêm Noel)
    defaultTheme: "exit",

    // Hiệu ứng thẻ nghiêng 3D trên PC/Laptop
    enableCardTilt3D: true,

    // Đổi thành true nếu bạn muốn hiện Cổng Thang Máy 3D ngay lúc mới mở trang web
    // (Khi để false, khách vẫn có thể bấm nút xem mô hình 3D Thang máy ở mục 03)
    enableElevatorIntro: false
  }
};