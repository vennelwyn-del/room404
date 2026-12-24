/* ==========================================================================
   NHÓM CHAT THẬT — PHÒNG 404 (FIREBASE REALTIME DATABASE)
   Hỗ trợ: Mỗi người 1 tài khoản (Tên + Mật khẩu SHA-256), Đổi Avatar
   (dán link hoặc chọn ảnh từ máy tự nén 128x128), Đổi tên, Đồng bộ Real-time.
   ========================================================================== */

(function () {
  const SESSION_KEY = "p404_rtdb_session_v2";
  const DEMO_USERS_KEY = "p404_demo_users_v2";
  const DEMO_MSGS_KEY = "p404_demo_msgs_v2";

  class DormGroupChat {
    constructor(config, seedMessages, onToast) {
      this.fbConfig = (config && config.FIREBASE) || {};
      this.seedMessages = seedMessages || [];
      this.onToast = onToast || (() => {});

      this.rootNode =
        (this.fbConfig.rtdbRootNode || "phong404_chat").replace(/[^a-zA-Z0-9_-]/g, "") ||
        "phong404_chat";

      this.isLive = false;
      this.rtdb = null;
      this.mode = "login"; // "login" | "register"
      this.currentUser = null;

      this.usersMap = {};
      this.latestLiveMessages = [];
      this.msgRef = null;
      this.msgListener = null;
      this.usersRef = null;
      this.usersListener = null;
      this.lastSentAt = 0;

      this.cacheDOM();
      this.initBackend();
      this.bindEvents();
    }

    cacheDOM() {
      this.els = {
        badge: document.getElementById("chat-conn-badge"),
        authPanel: document.getElementById("chat-auth-panel"),
        roomPanel: document.getElementById("chat-room-panel"),
        tabLogin: document.getElementById("tab-login"),
        tabRegister: document.getElementById("tab-register"),
        authForm: document.getElementById("chat-auth-form"),
        userInp: document.getElementById("auth-user"),
        passInp: document.getElementById("auth-pass"),
        regFields: document.getElementById("auth-register-fields"),
        displayInp: document.getElementById("auth-display"),
        badgeSel: document.getElementById("auth-badge"),
        errorBox: document.getElementById("auth-error"),
        submitBtn: document.getElementById("btn-auth-submit"),

        meAvatar: document.getElementById("chat-me-avatar"),
        meLabel: document.getElementById("chat-me-label"),
        meSub: document.getElementById("chat-me-sub"),
        toggleProfBtn: document.getElementById("btn-toggle-profile"),
        logoutBtn: document.getElementById("btn-logout"),

        profDrawer: document.getElementById("chat-profile-drawer"),
        profPreview: document.getElementById("prof-avatar-preview"),
        profAvatarUrl: document.getElementById("prof-avatar-url"),
        profAvatarFile: document.getElementById("prof-avatar-file"),
        clearAvatarBtn: document.getElementById("btn-clear-avatar"),
        profDisplay: document.getElementById("prof-display"),
        profBadge: document.getElementById("prof-badge"),
        saveProfBtn: document.getElementById("btn-save-profile"),
        closeProfBtn: document.getElementById("btn-close-profile"),

        msgList: document.getElementById("chat-messages"),
        sendForm: document.getElementById("chat-send-form"),
        msgInp: document.getElementById("chat-input"),
        sendBtn: document.getElementById("btn-chat-send")
      };
    }

    initBackend() {
      const hasConfig =
        this.fbConfig.apiKey &&
        this.fbConfig.apiKey.trim() !== "" &&
        this.fbConfig.databaseURL &&
        this.fbConfig.databaseURL.trim() !== "" &&
        typeof window.firebase !== "undefined" &&
        typeof window.firebase.database === "function";

      if (hasConfig) {
        try {
          if (!window.firebase.apps.length) {
            window.firebase.initializeApp(this.fbConfig);
          }
          this.rtdb = window.firebase.database();
          this.isLive = true;
          this.setConnectionBadge("FIREBASE RTDB LIVE", true);
          this.restoreSession();
          return;
        } catch (err) {
          console.warn("Firebase RTDB init error, falling back to demo:", err);
        }
      }

      this.isLive = false;
      this.setConnectionBadge("DEMO CỤC BỘ", false);
      this.restoreSession();
    }

    setConnectionBadge(text, live) {
      if (!this.els.badge) return;
      this.els.badge.textContent = text;
      this.els.badge.classList.toggle("is-live", !!live);
      this.els.badge.classList.toggle("is-demo", !live);
    }

    setAuthMode(mode) {
      this.mode = mode === "register" ? "register" : "login";
      const isReg = this.mode === "register";

      if (this.els.tabLogin) this.els.tabLogin.classList.toggle("is-active", !isReg);
      if (this.els.tabRegister) this.els.tabRegister.classList.toggle("is-active", isReg);
      if (this.els.regFields) this.els.regFields.hidden = !isReg;
      if (this.els.submitBtn) {
        this.els.submitBtn.textContent = isReg
          ? "Tạo tài khoản & Vào nhóm"
          : "Đăng nhập vào Nhóm Chat";
      }
      if (this.els.passInp) {
        this.els.passInp.autocomplete = isReg ? "new-password" : "current-password";
      }
      this.showError("");
    }

    showError(msg) {
      if (!this.els.errorBox) return;
      if (!msg) {
        this.els.errorBox.hidden = true;
        this.els.errorBox.textContent = "";
      } else {
        this.els.errorBox.hidden = false;
        this.els.errorBox.textContent = msg;
      }
    }

    normalizeUsername(raw) {
      return (raw || "").trim().toLowerCase();
    }

    validateCreds(username, password) {
      if (!/^[a-z0-9_-]{3,24}$/.test(username)) {
        return "Tên tài khoản dài 3–24 ký tự, chỉ dùng chữ không dấu, số, dấu gạch dưới (_) hoặc gạch ngang (-).";
      }
      if (!password || password.length < 4) {
        return "Mật khẩu cần ít nhất 4 ký tự.";
      }
      return "";
    }

    sanitizeAvatarUrl(raw) {
      const s = (raw || "").trim();
      if (!s || s.length > 45000) return "";
      if (/^https?:\/\//i.test(s)) return s;
      if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[a-z0-9+/=]+$/i.test(s)) return s;
      return "";
    }

    async hashPassword(username, password) {
      const text = `p404_${username}_salt:${password}`;
      if (window.crypto && window.crypto.subtle && typeof TextEncoder !== "undefined") {
        const buf = await window.crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(text)
        );
        return Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      }
      let h1 = 2166136261;
      for (let i = 0; i < text.length; i++) {
        h1 ^= text.charCodeAt(i);
        h1 = Math.imul(h1, 16777619);
      }
      return "fb_" + (h1 >>> 0).toString(16);
    }

    compressAvatarFile(file) {
      return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith("image/")) {
          reject(new Error("Chỉ chọn file hình ảnh."));
          return;
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Không đọc được file ảnh."));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error("Ảnh bị lỗi định dạng."));
          img.onload = () => {
            const size = 128;
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");

            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

            const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
            resolve(dataUrl);
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }

    bindEvents() {
      if (this.els.tabLogin) {
        this.els.tabLogin.addEventListener("click", () => this.setAuthMode("login"));
      }
      if (this.els.tabRegister) {
        this.els.tabRegister.addEventListener("click", () => this.setAuthMode("register"));
      }
      if (this.els.authForm) {
        this.els.authForm.addEventListener("submit", (e) => {
          e.preventDefault();
          this.handleAuthSubmit();
        });
      }
      if (this.els.logoutBtn) {
        this.els.logoutBtn.addEventListener("click", () => this.logout());
      }
      if (this.els.sendForm) {
        this.els.sendForm.addEventListener("submit", (e) => {
          e.preventDefault();
          this.sendMessage();
        });
      }

      // Đóng / Mở ngăn kéo Đổi Avatar & Tên
      if (this.els.toggleProfBtn && this.els.profDrawer) {
        this.els.toggleProfBtn.addEventListener("click", () => {
          const open = this.els.profDrawer.hidden;
          this.els.profDrawer.hidden = !open;
          this.els.toggleProfBtn.setAttribute("aria-expanded", String(open));
          if (open) this.syncProfileDrawerInputs();
        });
      }

      if (this.els.closeProfBtn && this.els.profDrawer) {
        this.els.closeProfBtn.addEventListener("click", () => {
          this.els.profDrawer.hidden = true;
          if (this.els.toggleProfBtn) this.els.toggleProfBtn.setAttribute("aria-expanded", "false");
        });
      }

      if (this.els.profAvatarUrl) {
        this.els.profAvatarUrl.addEventListener("input", () => {
          this.renderAvatarInto(
            this.els.profPreview,
            (this.els.profDisplay && this.els.profDisplay.value) || (this.currentUser && this.currentUser.displayName) || "U",
            this.sanitizeAvatarUrl(this.els.profAvatarUrl.value)
          );
        });
      }

      if (this.els.profAvatarFile) {
        this.els.profAvatarFile.addEventListener("change", async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          try {
            const compressed = await this.compressAvatarFile(file);
            if (this.els.profAvatarUrl) this.els.profAvatarUrl.value = compressed;
            this.renderAvatarInto(
              this.els.profPreview,
              (this.els.profDisplay && this.els.profDisplay.value) || (this.currentUser && this.currentUser.displayName) || "U",
              compressed
            );
            this.onToast("Đã nén ảnh — bấm Lưu Avatar & Tên để đồng bộ.");
          } catch (err) {
            this.onToast(err.message || "Không thể xử lý ảnh.");
          }
          e.target.value = "";
        });
      }

      if (this.els.clearAvatarBtn) {
        this.els.clearAvatarBtn.addEventListener("click", () => {
          if (this.els.profAvatarUrl) this.els.profAvatarUrl.value = "";
          this.renderAvatarInto(
            this.els.profPreview,
            (this.els.profDisplay && this.els.profDisplay.value) || (this.currentUser && this.currentUser.displayName) || "U",
            ""
          );
        });
      }

      if (this.els.saveProfBtn) {
        this.els.saveProfBtn.addEventListener("click", () => this.saveProfile());
      }
    }

    async handleAuthSubmit() {
      const username = this.normalizeUsername(this.els.userInp && this.els.userInp.value);
      const password = (this.els.passInp && this.els.passInp.value) || "";
      const err = this.validateCreds(username, password);
      if (err) {
        this.showError(err);
        return;
      }

      const displayName =
        (this.els.displayInp && this.els.displayInp.value.trim()) || username;
      const badge = (this.els.badgeSel && this.els.badgeSel.value) || "Phòng 404";

      this.showError("");
      if (this.els.submitBtn) this.els.submitBtn.disabled = true;

      try {
        const passHash = await this.hashPassword(username, password);

        if (this.isLive && this.rtdb) {
          const userRef = this.rtdb.ref(`${this.rootNode}/users/${username}`);
          const snap = await userRef.once("value");

          if (this.mode === "register") {
            if (snap.exists()) {
              this.showError("Tên tài khoản này đã có người đăng ký.");
              return;
            }
            const userData = {
              username,
              displayName,
              badge,
              avatarUrl: "",
              passHash,
              createdAt: window.firebase.database.ServerValue.TIMESTAMP
            };
            await userRef.set(userData);
            this.finishLogin({ username, displayName, badge, avatarUrl: "", passHash });
            this.onToast("Đã tạo tài khoản và vào nhóm Phòng 404!");
          } else {
            if (!snap.exists()) {
              this.showError("Sai tên tài khoản hoặc mật khẩu.");
              return;
            }
            const data = snap.val() || {};
            if (data.passHash !== passHash) {
              this.showError("Sai tên tài khoản hoặc mật khẩu.");
              return;
            }
            this.finishLogin({
              username: data.username || username,
              displayName: data.displayName || username,
              badge: data.badge || "Phòng 404",
              avatarUrl: this.sanitizeAvatarUrl(data.avatarUrl),
              passHash
            });
            this.onToast("Đăng nhập thành công.");
          }
        } else {
          this.handleDemoAuth(username, passHash, displayName, badge);
        }
      } catch (e) {
        console.error(e);
        this.showError("Chưa cấp quyền đọc/ghi nhánh phong404_chat trong Realtime Database Rules.");
      } finally {
        if (this.els.submitBtn) this.els.submitBtn.disabled = false;
      }
    }

    finishLogin(userProfile) {
      this.currentUser = userProfile;
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(userProfile));
      } catch (_) {}
      this.togglePanels(true);
      this.updateMeHeader();

      if (this.isLive && this.rtdb) {
        this.subscribeRtdbData();
      } else {
        this.renderDemoData();
      }
    }

    restoreSession() {
      try {
        const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
        if (saved && saved.username) {
          this.finishLogin(saved);
          return;
        }
      } catch (_) {}
      this.togglePanels(false);
    }

    syncProfileDrawerInputs() {
      if (!this.currentUser) return;
      if (this.els.profAvatarUrl) this.els.profAvatarUrl.value = this.currentUser.avatarUrl || "";
      if (this.els.profDisplay) this.els.profDisplay.value = this.currentUser.displayName || "";
      if (this.els.profBadge) this.els.profBadge.value = this.currentUser.badge || "Phòng 404";
      this.renderAvatarInto(
        this.els.profPreview,
        this.currentUser.displayName || this.currentUser.username,
        this.currentUser.avatarUrl || ""
      );
    }

    async saveProfile() {
      if (!this.currentUser) return;
      const rawUrl = (this.els.profAvatarUrl && this.els.profAvatarUrl.value.trim()) || "";
      const cleanUrl = this.sanitizeAvatarUrl(rawUrl);
      if (rawUrl !== "" && cleanUrl === "") {
        this.onToast("Link ảnh không hợp lệ hoặc ảnh quá lớn (dùng link https:// hoặc Chọn ảnh từ máy).");
        return;
      }

      const newDisplay =
        (this.els.profDisplay && this.els.profDisplay.value.trim().slice(0, 28)) ||
        this.currentUser.username;
      const newBadge =
        (this.els.profBadge && this.els.profBadge.value) || this.currentUser.badge || "Phòng 404";

      if (this.els.saveProfBtn) this.els.saveProfBtn.disabled = true;

      try {
        if (this.isLive && this.rtdb) {
          const userRef = this.rtdb.ref(`${this.rootNode}/users/${this.currentUser.username}`);
          let passHash = this.currentUser.passHash;
          if (!passHash) {
            const snap = await userRef.once("value");
            passHash = snap.exists() && snap.val().passHash ? snap.val().passHash : "";
          }
          await userRef.set({
            username: this.currentUser.username,
            displayName: newDisplay,
            badge: newBadge,
            avatarUrl: cleanUrl,
            passHash,
            updatedAt: window.firebase.database.ServerValue.TIMESTAMP
          });
          this.currentUser.passHash = passHash;
        } else {
          const users = JSON.parse(localStorage.getItem(DEMO_USERS_KEY) || "{}");
          if (users[this.currentUser.username]) {
            users[this.currentUser.username].displayName = newDisplay;
            users[this.currentUser.username].badge = newBadge;
            users[this.currentUser.username].avatarUrl = cleanUrl;
            localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
          }
        }

        this.currentUser.displayName = newDisplay;
        this.currentUser.badge = newBadge;
        this.currentUser.avatarUrl = cleanUrl;
        localStorage.setItem(SESSION_KEY, JSON.stringify(this.currentUser));

        this.updateMeHeader();
        if (this.els.profDrawer) this.els.profDrawer.hidden = true;
        if (this.els.toggleProfBtn) this.els.toggleProfBtn.setAttribute("aria-expanded", "false");

        if (!this.isLive) this.renderDemoData();
        this.onToast("Đã cập nhật Avatar & Hồ sơ đồng bộ!");
      } catch (err) {
        console.error(err);
        this.onToast("Không lưu được hồ sơ. Kiểm tra lại Realtime Database Rules.");
      } finally {
        if (this.els.saveProfBtn) this.els.saveProfBtn.disabled = false;
      }
    }

    /* ---------------- DEMO CỤC BỘ ---------------- */
    handleDemoAuth(username, passHash, displayName, badge) {
      const users = JSON.parse(localStorage.getItem(DEMO_USERS_KEY) || "{}");
      if (this.mode === "register") {
        if (users[username]) {
          this.showError("Tên tài khoản này đã tồn tại trên trình duyệt.");
          return;
        }
        users[username] = { username, passHash, displayName, badge, avatarUrl: "" };
        localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
        this.finishLogin({ username, displayName, badge, avatarUrl: "", passHash });
      } else {
        const u = users[username];
        if (!u || u.passHash !== passHash) {
          this.showError("Sai tên tài khoản hoặc mật khẩu (Demo cục bộ).");
          return;
        }
        this.finishLogin({
          username: u.username,
          displayName: u.displayName,
          badge: u.badge,
          avatarUrl: this.sanitizeAvatarUrl(u.avatarUrl),
          passHash
        });
      }
    }

    renderDemoData() {
      try {
        const users = JSON.parse(localStorage.getItem(DEMO_USERS_KEY) || "{}");
        this.usersMap = users;
      } catch (_) {}

      let localMsgs = [];
      try {
        localMsgs = JSON.parse(localStorage.getItem(DEMO_MSGS_KEY) || "[]");
      } catch (_) {}
      this.renderMessages([...this.seedMessages, ...localMsgs]);
    }

    /* ---------------- ĐỒNG BỘ USER & TIN NHẮN REAL-TIME ---------------- */
    detachRtdbListeners() {
      if (this.msgRef && this.msgListener) {
        this.msgRef.off("value", this.msgListener);
        this.msgRef = null;
        this.msgListener = null;
      }
      if (this.usersRef && this.usersListener) {
        this.usersRef.off("value", this.usersListener);
        this.usersRef = null;
        this.usersListener = null;
      }
    }

    subscribeRtdbData() {
      if (!this.rtdb) return;
      this.detachRtdbListeners();

      // 1. Theo dõi thay đổi Avatar / Tên của mọi user để đồng bộ tức thì
      const uRef = this.rtdb.ref(`${this.rootNode}/users`);
      this.usersRef = uRef;
      this.usersListener = uRef.on("value", (snap) => {
        const nextMap = {};
        snap.forEach((child) => {
          const v = child.val() || {};
          nextMap[child.key] = {
            displayName: v.displayName || child.key,
            badge: v.badge || "Phòng 404",
            avatarUrl: this.sanitizeAvatarUrl(v.avatarUrl)
          };
        });
        this.usersMap = nextMap;

        if (this.currentUser && nextMap[this.currentUser.username]) {
          const meLive = nextMap[this.currentUser.username];
          this.currentUser.displayName = meLive.displayName;
          this.currentUser.badge = meLive.badge;
          this.currentUser.avatarUrl = meLive.avatarUrl;
          this.updateMeHeader();
        }
        this.renderMessages([...this.seedMessages, ...this.latestLiveMessages]);
      });

      // 2. Theo dõi 60 tin nhắn mới nhất theo thời gian thực
      const mRef = this.rtdb.ref(`${this.rootNode}/messages`).limitToLast(60);
      this.msgRef = mRef;
      this.msgListener = mRef.on(
        "value",
        (snapshot) => {
          const liveMsgs = [];
          snapshot.forEach((child) => {
            const d = child.val() || {};
            const ts = typeof d.createdAt === "number" ? new Date(d.createdAt) : new Date();
            liveMsgs.push({
              id: child.key,
              username: d.username || "",
              author: d.author || d.username || "Ẩn danh",
              badge: d.badge || "Sinh viên",
              text: d.text || "",
              time: this.formatTime(ts)
            });
          });
          this.latestLiveMessages = liveMsgs;
          this.renderMessages([...this.seedMessages, ...liveMsgs]);
        },
        () => {
          this.onToast("Lỗi đọc tin nhắn. Hãy kiểm tra Realtime Database Rules.");
        }
      );
    }

    renderAvatarInto(container, displayName, avatarUrl) {
      if (!container) return;
      container.innerHTML = "";
      const initial = ((displayName || "U").trim()[0] || "U").toUpperCase();
      const safeUrl = this.sanitizeAvatarUrl(avatarUrl);

      if (safeUrl) {
        const img = document.createElement("img");
        img.src = safeUrl;
        img.alt = displayName || "Avatar";
        img.loading = "lazy";
        img.onerror = () => {
          container.innerHTML = "";
          container.textContent = initial;
        };
        container.appendChild(img);
      } else {
        container.textContent = initial;
      }
    }

    updateMeHeader() {
      if (!this.currentUser) return;
      if (this.els.meLabel) this.els.meLabel.textContent = this.currentUser.displayName;
      if (this.els.meSub) {
        this.els.meSub.textContent = `@${this.currentUser.username} · ${this.currentUser.badge}`;
      }
      this.renderAvatarInto(
        this.els.meAvatar,
        this.currentUser.displayName || this.currentUser.username,
        this.currentUser.avatarUrl
      );
    }

    togglePanels(loggedIn) {
      if (this.els.authPanel) this.els.authPanel.hidden = !!loggedIn;
      if (this.els.roomPanel) this.els.roomPanel.hidden = !loggedIn;
      if (!loggedIn && this.els.profDrawer) this.els.profDrawer.hidden = true;
    }

    async sendMessage() {
      if (!this.currentUser || !this.els.msgInp) return;
      const text = this.els.msgInp.value.trim();
      if (!text) return;

      const nowMs = Date.now();
      if (nowMs - this.lastSentAt < 1400) {
        this.onToast("Nhắn chậm lại chút nhé.");
        return;
      }
      this.lastSentAt = nowMs;

      const clipped = text.slice(0, 400);
      this.els.msgInp.value = "";

      if (this.isLive && this.rtdb) {
        try {
          await this.rtdb.ref(`${this.rootNode}/messages`).push({
            username: this.currentUser.username,
            author: this.currentUser.displayName,
            badge: this.currentUser.badge,
            text: clipped,
            createdAt: window.firebase.database.ServerValue.TIMESTAMP
          });
        } catch (err) {
          this.onToast("Gửi thất bại. Kiểm tra quyền ghi trong Realtime Database Rules.");
        }
      } else {
        const localMsgs = JSON.parse(localStorage.getItem(DEMO_MSGS_KEY) || "[]");
        localMsgs.push({
          id: "local_" + nowMs,
          username: this.currentUser.username,
          author: this.currentUser.displayName,
          badge: this.currentUser.badge,
          text: clipped,
          time: this.formatTime(new Date())
        });
        localStorage.setItem(DEMO_MSGS_KEY, JSON.stringify(localMsgs.slice(-50)));
        this.renderDemoData();
      }
    }

    async deleteMessage(msgId) {
      if (!this.currentUser || !msgId) return;
      if (this.isLive && this.rtdb) {
        try {
          await this.rtdb.ref(`${this.rootNode}/messages/${msgId}`).remove();
        } catch (_) {
          this.onToast("Không xóa được tin nhắn.");
        }
      } else {
        const localMsgs = JSON.parse(localStorage.getItem(DEMO_MSGS_KEY) || "[]")
          .filter((m) => m.id !== msgId);
        localStorage.setItem(DEMO_MSGS_KEY, JSON.stringify(localMsgs));
        this.renderDemoData();
      }
    }

    renderMessages(list) {
      const box = this.els.msgList;
      if (!box) return;
      box.innerHTML = "";

      list.forEach((m) => {
        const isMine =
          this.currentUser &&
          m.username &&
          m.username === this.currentUser.username;

        const row = document.createElement("div");
        row.className = "msg-row" + (m.isSystem ? " is-system" : isMine ? " is-mine" : "");

        const userLive = m.username ? this.usersMap[m.username] : null;
        const displayAuthor = (userLive && userLive.displayName) || m.author;
        const displayBadge = (userLive && userLive.badge) || m.badge;
        const avatarUrl = (userLive && userLive.avatarUrl) || "";

        if (!m.isSystem) {
          const avEl = document.createElement("div");
          avEl.className = "msg-avatar";
          this.renderAvatarInto(avEl, displayAuthor, avatarUrl);
          row.appendChild(avEl);
        }

        const item = document.createElement("div");
        item.className = "msg-item";

        if (!m.isSystem) {
          const head = document.createElement("div");
          head.className = "msg-head";

          const authorEl = document.createElement("span");
          authorEl.className = "msg-author";
          authorEl.textContent = displayAuthor;

          const badgeEl = document.createElement("span");
          badgeEl.className = "msg-badge";
          badgeEl.textContent = displayBadge;

          const timeEl = document.createElement("span");
          timeEl.className = "msg-time";
          timeEl.textContent = m.time || "";

          head.append(authorEl, badgeEl, timeEl);

          if (isMine && m.id) {
            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "msg-del";
            delBtn.title = "Xóa tin nhắn";
            delBtn.textContent = "×";
            delBtn.addEventListener("click", () => this.deleteMessage(m.id));
            head.appendChild(delBtn);
          }

          item.appendChild(head);
        }

        const body = document.createElement("p");
        body.className = "msg-text";
        body.textContent = m.text;
        item.appendChild(body);

        row.appendChild(item);
        box.appendChild(row);
      });

      box.scrollTop = box.scrollHeight;
    }

    formatTime(d) {
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      return `${hh}:${mm}`;
    }

    logout() {
      this.detachRtdbListeners();
      try {
        localStorage.removeItem(SESSION_KEY);
      } catch (_) {}
      this.currentUser = null;
      this.togglePanels(false);
      this.onToast("Đã đăng xuất khỏi nhóm chat.");
    }
  }

  window.DormGroupChat = DormGroupChat;
})();