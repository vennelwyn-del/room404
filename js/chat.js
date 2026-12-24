/* ==========================================================================
   NHÓM CHAT THẬT — PHÒNG 404 (FIREBASE AUTHENTICATION + CLOUD FIRESTORE)
   Người dùng đăng nhập chỉ bằng Tên tài khoản & Mật khẩu.
   Tự động chuyển sang Demo cục bộ (localStorage) nếu config chưa gắn key Firebase.
   ========================================================================== */

(function () {
  const DEMO_USERS_KEY = "p404_demo_users_v1";
  const DEMO_SESSION_KEY = "p404_demo_session_v1";
  const DEMO_MSGS_KEY = "p404_demo_msgs_v1";

  class DormGroupChat {
    constructor(config, seedMessages, onToast) {
      this.fbConfig = (config && config.FIREBASE) || {};
      this.seedMessages = seedMessages || [];
      this.onToast = onToast || (() => {});

      this.isLive = false;
      this.auth = null;
      this.db = null;
      this.mode = "login"; // "login" | "register"
      this.currentUser = null;
      this.unsubscribeMsgs = null;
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
        meLabel: document.getElementById("chat-me-label"),
        logoutBtn: document.getElementById("btn-logout"),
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
        this.fbConfig.projectId &&
        this.fbConfig.projectId.trim() !== "" &&
        typeof window.firebase !== "undefined";

      if (hasConfig) {
        try {
          if (!window.firebase.apps.length) {
            window.firebase.initializeApp(this.fbConfig);
          }
          this.auth = window.firebase.auth();
          this.db = window.firebase.firestore();
          this.isLive = true;
          this.setConnectionBadge("FIREBASE LIVE", true);

          this.auth.onAuthStateChanged((user) => this.handleFirebaseAuth(user));
          return;
        } catch (err) {
          console.warn("Firebase init error, falling back to demo mode:", err);
        }
      }

      // Chế độ Demo cục bộ khi chưa điền Firebase config
      this.isLive = false;
      this.setConnectionBadge("DEMO CỤC BỘ", false);
      this.restoreDemoSession();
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
      if (!/^[a-z0-9._-]{3,24}$/.test(username)) {
        return "Tên tài khoản dài 3–24 ký tự, chỉ dùng chữ không dấu, số hoặc dấu _ . -";
      }
      if (!password || password.length < 6) {
        return "Mật khẩu phải có ít nhất 6 ký tự.";
      }
      return "";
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
        if (this.isLive) {
          const fakeEmail = `${username}@phong404.app`;
          if (this.mode === "register") {
            const cred = await this.auth.createUserWithEmailAndPassword(fakeEmail, password);
            await cred.user.updateProfile({ displayName });
            await this.db.collection("users").doc(cred.user.uid).set({
              username,
              displayName,
              badge,
              createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
            });
            this.onToast("Đã tạo tài khoản và vào nhóm Phòng 404.");
          } else {
            await this.auth.signInWithEmailAndPassword(fakeEmail, password);
            this.onToast("Đăng nhập thành công.");
          }
        } else {
          this.handleDemoAuth(username, password, displayName, badge);
        }
      } catch (e) {
        this.showError(this.translateFirebaseError(e));
      } finally {
        if (this.els.submitBtn) this.els.submitBtn.disabled = false;
      }
    }

    translateFirebaseError(err) {
      const code = (err && err.code) || "";
      if (code === "auth/email-already-in-use") return "Tên tài khoản này đã có người đăng ký.";
      if (
        code === "auth/wrong-password" ||
        code === "auth/user-not-found" ||
        code === "auth/invalid-credential"
      ) {
        return "Sai tên tài khoản hoặc mật khẩu.";
      }
      if (code === "auth/weak-password") return "Mật khẩu cần ít nhất 6 ký tự.";
      if (code === "auth/too-many-requests") return "Thao tác quá nhanh, vui lòng thử lại sau ít phút.";
      return "Không thể kết nối máy chủ xác thực. Kiểm tra lại cấu hình Firebase.";
    }

    async handleFirebaseAuth(user) {
      if (this.unsubscribeMsgs) {
        this.unsubscribeMsgs();
        this.unsubscribeMsgs = null;
      }

      if (!user) {
        this.currentUser = null;
        this.togglePanels(false);
        return;
      }

      let profile = {
        uid: user.uid,
        username: (user.email || "").split("@")[0],
        displayName: user.displayName || (user.email || "").split("@")[0],
        badge: "Phòng 404"
      };

      try {
        const doc = await this.db.collection("users").doc(user.uid).get();
        if (doc.exists) {
          const d = doc.data();
          profile.displayName = d.displayName || profile.displayName;
          profile.badge = d.badge || profile.badge;
          profile.username = d.username || profile.username;
        }
      } catch (_) {}

      this.currentUser = profile;
      this.togglePanels(true);
      this.subscribeFirebaseMessages();
    }

    subscribeFirebaseMessages() {
      if (!this.db) return;
      this.unsubscribeMsgs = this.db
        .collection("messages")
        .orderBy("createdAt", "asc")
        .limitToLast(60)
        .onSnapshot((snap) => {
          const liveMsgs = [];
          snap.forEach((doc) => {
            const d = doc.data();
            const dt = d.createdAt && d.createdAt.toDate ? d.createdAt.toDate() : new Date();
            liveMsgs.push({
              id: doc.id,
              uid: d.uid,
              author: d.author || d.username || "Ẩn danh",
              badge: d.badge || "Sinh viên",
              text: d.text || "",
              time: this.formatTime(dt)
            });
          });
          this.renderMessages([...this.seedMessages, ...liveMsgs]);
        });
    }

    /* ---------------- CHẾ ĐỘ DEMO CỤC BỘ KHI CHƯA GẮN FIREBASE ---------------- */
    handleDemoAuth(username, password, displayName, badge) {
      const users = JSON.parse(localStorage.getItem(DEMO_USERS_KEY) || "{}");
      if (this.mode === "register") {
        if (users[username]) {
          this.showError("Tên tài khoản này đã tồn tại trên trình duyệt.");
          return;
        }
        users[username] = { username, password, displayName, badge };
        localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
        this.currentUser = { uid: "demo_" + username, username, displayName, badge };
      } else {
        const u = users[username];
        if (!u || u.password !== password) {
          this.showError("Sai tên tài khoản hoặc mật khẩu (Demo cục bộ).");
          return;
        }
        this.currentUser = {
          uid: "demo_" + u.username,
          username: u.username,
          displayName: u.displayName,
          badge: u.badge
        };
      }

      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(this.currentUser));
      this.togglePanels(true);
      this.renderDemoMessages();
      this.onToast("Đang dùng chế độ Demo cục bộ (gắn Firebase để chat online).");
    }

    restoreDemoSession() {
      try {
        const saved = JSON.parse(localStorage.getItem(DEMO_SESSION_KEY) || "null");
        if (saved && saved.username) {
          this.currentUser = saved;
          this.togglePanels(true);
          this.renderDemoMessages();
          return;
        }
      } catch (_) {}
      this.togglePanels(false);
    }

    renderDemoMessages() {
      let localMsgs = [];
      try {
        localMsgs = JSON.parse(localStorage.getItem(DEMO_MSGS_KEY) || "[]");
      } catch (_) {}
      this.renderMessages([...this.seedMessages, ...localMsgs]);
    }

    /* ---------------- GỬI / XÓA / HIỂN THỊ TIN NHẮN AN TOÀN XSS ---------------- */
    togglePanels(loggedIn) {
      if (this.els.authPanel) this.els.authPanel.hidden = !!loggedIn;
      if (this.els.roomPanel) this.els.roomPanel.hidden = !loggedIn;
      if (loggedIn && this.currentUser && this.els.meLabel) {
        this.els.meLabel.textContent = `${this.currentUser.displayName} (@${this.currentUser.username}) · ${this.currentUser.badge}`;
      }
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

      if (this.isLive && this.db) {
        try {
          await this.db.collection("messages").add({
            uid: this.currentUser.uid,
            username: this.currentUser.username,
            author: this.currentUser.displayName,
            badge: this.currentUser.badge,
            text: clipped,
            createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
          });
        } catch (err) {
          this.onToast("Gửi tin nhắn thất bại. Kiểm tra quyền Firestore Rules.");
        }
      } else {
        const localMsgs = JSON.parse(localStorage.getItem(DEMO_MSGS_KEY) || "[]");
        localMsgs.push({
          id: "local_" + nowMs,
          uid: this.currentUser.uid,
          author: this.currentUser.displayName,
          badge: this.currentUser.badge,
          text: clipped,
          time: this.formatTime(new Date())
        });
        localStorage.setItem(DEMO_MSGS_KEY, JSON.stringify(localMsgs.slice(-50)));
        this.renderDemoMessages();
      }
    }

    async deleteMessage(msgId) {
      if (!this.currentUser) return;
      if (this.isLive && this.db) {
        try {
          await this.db.collection("messages").doc(msgId).delete();
        } catch (_) {
          this.onToast("Không xóa được tin nhắn.");
        }
      } else {
        const localMsgs = JSON.parse(localStorage.getItem(DEMO_MSGS_KEY) || "[]")
          .filter((m) => m.id !== msgId);
        localStorage.setItem(DEMO_MSGS_KEY, JSON.stringify(localMsgs));
        this.renderDemoMessages();
      }
    }

    renderMessages(list) {
      const box = this.els.msgList;
      if (!box) return;
      box.innerHTML = "";

      list.forEach((m) => {
        const isMine = this.currentUser && m.uid && m.uid === this.currentUser.uid;
        const item = document.createElement("div");
        item.className = "msg-item" + (m.isSystem ? " is-system" : isMine ? " is-mine" : "");

        if (!m.isSystem) {
          const head = document.createElement("div");
          head.className = "msg-head";

          const authorEl = document.createElement("span");
          authorEl.className = "msg-author";
          authorEl.textContent = m.author;

          const badgeEl = document.createElement("span");
          badgeEl.className = "msg-badge";
          badgeEl.textContent = m.badge;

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

        box.appendChild(item);
      });

      box.scrollTop = box.scrollHeight;
    }

    formatTime(d) {
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      return `${hh}:${mm}`;
    }

    async logout() {
      if (this.isLive && this.auth) {
        await this.auth.signOut();
      } else {
        localStorage.removeItem(DEMO_SESSION_KEY);
        this.currentUser = null;
        this.togglePanels(false);
      }
      this.onToast("Đã đăng xuất khỏi nhóm chat.");
    }
  }

  window.DormGroupChat = DormGroupChat;
})();