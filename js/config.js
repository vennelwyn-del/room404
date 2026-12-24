/* ==========================================================================
   FILE CẤU HÌNH TRUNG TÂM — PHÒNG 404
   Chỉ cần điền link / key vào file này, toàn bộ website sẽ tự đồng bộ.
   ========================================================================== */

window.PHONG404_CONFIG = {
  // 1. CÁC LIÊN KẾT CHÍNH
  LINKS: {
    mainWebsite: "vennelwyn-del.github.io/baoungdoinhau",
    ggaiPlay: "https://aistudio.google.com/app/prompts?state=%7B%22ids%22:%5B%221PBci5fC0xRP5nDC7u5bzvg7Mpg6yhDcP%22%5D,%22action%22:%22open%22,%22userId%22:%22114854970864132339618%22,%22resourceKeys%22:%7B%7D%7D&usp=sharing",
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
    heroBanner: "assets/bg.png",
    characters: {
      ha_vy: "assets/npc1.png",
      minh_thu: "assets/npc2.png",
      phuong_linh: "assets/npc3.png",
      khanh_chi: "assets/npc4.png",
      bao_anh: "assets/npc5.png",
      minh_khue: "assets/npc6.png",
      ha_my: "assets/npc7.png",
      thao_nguyen: "assets/npc8.png",
      minh_khoi: "assets/npc9.png",
      gia_luat: "assets/npc10.png",
      duc_anh: "assets/npc11.png",
      hoang_nam: "assets/npc12.png",
      nhat_minh: "assets/npc13.png",
      quoc_khanh: "assets/npc14.png",
      ong_hung: "assets/npc15.png",
      bac_tam: "assets/npc16.png",
      hoang_yen: "assets/npc17.png",
      co_hanh_anh_bao: "assets/npc18.png"
    }
  },

  // 4. NHẠC NỀN / ÂM THANH MÔI TRƯỜNG (3 KÊNH)
  AUDIO_CHANNELS: [
    {
      id: "From Rotting Fantasylands",
      freq: "CH-01",
      title: "In Aisles",
      subtitle: "Nero's Day at Disneyland",
      url: "assets/audio1.mp3"
    }
  ],

  // 5. CÀI ĐẶT HIỂN THỊ & TRẢI NGHIỆM 3D
  SETTINGS: {
    defaultTheme: "exit",
    enableCardTilt3D: true,
    enableElevatorIntro: false
  }
};