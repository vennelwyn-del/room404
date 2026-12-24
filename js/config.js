/* ==========================================================================
   FILE CẤU HÌNH TRUNG TÂM — PHÒNG 404
   Chỉ cần điền link / key vào file này, toàn bộ website sẽ tự đồng bộ.
   ========================================================================== */

window.PHONG404_CONFIG = {
  // 1. CÁC LIÊN KẾT CHÍNH
  LINKS: {
    mainWebsite: "https://vennelwyn-del.github.io/The-Showrunner-rz/",
    ggaiPlay: "https://gemini.google.com/",
    community: ""
  },

  // 2. CẤU HÌNH FIREBASE REALTIME DATABASE (Đã điền sẵn cho project baoungdoinhau)
  FIREBASE: {
    apiKey: "AIzaSyB4FWI8zc2ZpclY0bDTiwZg8Krd5wsArHA",
    authDomain: "baoungdoinhau.firebaseapp.com",
    databaseURL: "https://baoungdoinhau-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "baoungdoinhau",
    storageBucket: "baoungdoinhau.firebasestorage.app",
    messagingSenderId: "950637415083",
    appId: "1:950637415083:web:a0e37b9f609571a03f45ee",
    // Nhánh dữ liệu riêng của Phòng 404 trên Realtime Database
    rtdbRootNode: "phong404_chat"
  },

  // 3. HÌNH ẢNH
  IMAGES: {
    heroBanner: "",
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
    defaultTheme: "exit",
    enableCardTilt3D: true,
    enableElevatorIntro: false
  }
};