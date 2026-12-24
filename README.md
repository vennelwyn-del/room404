# PHÒNG 404 — VÒNG LẶP ĐÊM NOEL

Website giới thiệu bối cảnh, mô phỏng 3D tương tác (Phòng 404, Khuôn viên KTX, Thang máy Tầng 4), nhóm chat trực tuyến bằng **Firebase Authentication + Realtime Database**, và trình xuất **Hồ sơ Sinh viên Turn 0** dành cho trò chơi nhập vai sinh tồn trên **GGAI**.

---

## 1. Cấu trúc thư mục chuẩn trên GitHub

> **Lưu ý dọn file cũ:** Sau khi nâng cấp, bạn hãy **xóa file `js/scene3d.js` cũ** vì đã tách nâng cấp thành `js/room3d.js` và `js/campus3d.js`.

```text
phong-404/
├── index.html
├── README.md
├── css/
│   ├── style.css
│   └── extras.css
├── js/
│   ├── config.js     <-- Gắn link Web Chính, GGAI, Firebase, Ảnh, Nhạc
│   ├── data.js       <-- Dữ liệu bề mặt nhân vật, khuôn viên, CFS
│   ├── audio.js      <-- Phát MP3 hoặc âm thanh KTX giả lập
│   ├── room3d.js     <-- Mô hình 3D Phòng 404 (Orbit + Đi bộ FPS + Cửa + Rèm)
│   ├── campus3d.js   <-- Sa bàn 3D Khuôn viên & Thang máy Tầng 4
│   ├── chat.js       <-- Nhóm chat thật (Login Tên tài khoản + Mật khẩu)
│   └── main.js       <-- Điều khiển chính
└── assets/           <-- (Tùy chọn) Tự tạo nếu muốn chứa ảnh/nhạc offline trong repo
    ├── images/
    └── audio/
```

---

## 2. Kiểm tra 1 dòng trong `index.html`

Đảm bảo ở phần cuối file `index.html`, bộ 3 script Firebase dùng **`firebase-database-compat.js`** (để khớp với Realtime Database `baoungdoinhau`):

```html
<script defer src="https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js"></script>
<script defer src="https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js"></script>
<script defer src="https://www.gstatic.com/firebasejs/10.14.1/firebase-database-compat.js"></script>
```

---

## 3. Đồng bộ Nhóm Chat vào Firebase (`baoungdoinhau`)

Toàn bộ dữ liệu chat của web này nằm gọn trong nhánh riêng **`phong404_chat`**, hoàn toàn tách biệt với `showrunner_board`, `nhatxuyen_tiphong`, `hethongbaoung_forum`, `comments`, `hearts`...

### Bước 1: Dán `firebaseConfig` vào `js/config.js`
1. Vào **Firebase Console** → chọn project **`baoungdoinhau`** → biểu tượng bánh răng **Project Settings** → kéo xuống mục **Your apps** (Web app).
2. Copy các giá trị `apiKey`, `authDomain`, `databaseURL`, `projectId`, `storageBucket`, `messagingSenderId`, `appId` dán vào mục `FIREBASE` trong file **`js/config.js`**.
3. Giữ nguyên `rtdbRootNode: "phong404_chat"`.

### Bước 2: Bật đăng nhập Email/Password
1. Ở menu trái Firebase Console, vào **Build → Authentication → Sign-in method**.
2. Bấm **Add new provider → Email/Password → Enable → Save**.
*(Người chơi trên web chỉ cần nhập **Tên tài khoản + Mật khẩu**; code tự ánh xạ ngầm thành `tai_khoan@phong404.app` để Firebase mã hóa mật khẩu an toàn).*

### Bước 3: Thêm nhánh `phong404_chat` vào Realtime Database Rules
Vào **Realtime Database → Rules**. **KHÔNG XÓA** các rule cũ của bạn, chỉ **chèn thêm** đoạn dưới đây vào bên trong `"rules": { ... }`:

```json
    "phong404_chat": {
      "users": {
        "$uid": {
          ".read": "auth != null",
          ".write": "auth != null && auth.uid === $uid"
        }
      },
      "messages": {
        ".read": "auth != null",
        ".indexOn": ["createdAt"],
        "$msgId": {
          ".write": "auth != null && ((!data.exists() && newData.child('uid').val() === auth.uid && newData.child('text').isString() && newData.child('text').val().length > 0 && newData.child('text').val().length <= 400) || (data.exists() && data.child('uid').val() === auth.uid && !newData.exists()))"
        }
      }
    }
```

---

## 4. Gắn Ảnh, Nhạc, Web Chính & Link GGAI

Mở file **`js/config.js`**:
- `LINKS.mainWebsite`: Gắn link website chính của bạn.
- `LINKS.ggaiPlay`: Gắn link phòng chơi **Phòng 404** trên GGAI.
- `IMAGES.characters`: Gắn link ảnh mạng hoặc đường dẫn tương đối như `"assets/images/ha_vy.jpg"`.
- `AUDIO_CHANNELS`: Gắn link `.mp3` hoặc `"assets/audio/noel.mp3"`. Nếu để trống `""`, web tự phát tiếng gió mùa tầng 4, mưa phùn nhẹ và giọt nước Khu A.
- `SETTINGS.enableElevatorIntro`: Đổi sang `true` nếu muốn bật màn hình 3D Thang máy Tầng 4 ngay khi mới vào web.