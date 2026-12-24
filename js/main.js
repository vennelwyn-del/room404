/* ==========================================================================
   ĐIỀU KHIỂN CHÍNH — PHÒNG 404
   Kết nối cấu hình link, Cổng thang máy 3D, Phòng 404 (Orbit + FPS),
   Sa bàn 3D, Nhóm Chat Firebase, Nhân vật & Trình tạo Hồ sơ GGAI.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const CONFIG = window.PHONG404_CONFIG || {};
  const DATA = window.PHONG404_DATA || {};

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     1. GẮN LINK NGOÀI & ĐỔI ÁNH SÁNG GIAO DIỆN
     ------------------------------------------------------------------------ */
  function applyExternalLinks() {
    const links = CONFIG.LINKS || {};
    const mainWebUrl = (links.mainWebsite || "").trim() || "#";
    const ggaiUrl = (links.ggaiPlay || "").trim() || "#";

    ["btn-main-web", "btn-main-web-foot"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = mainWebUrl;
    });

    ["btn-ggai-top", "btn-ggai-hero", "btn-ggai-builder", "btn-ggai-foot"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = ggaiUrl;
    });

    const heroImg = document.getElementById("hero-bg-img");
    const bannerUrl = (CONFIG.IMAGES && CONFIG.IMAGES.heroBanner) || "";
    if (heroImg && bannerUrl.trim() !== "") {
      heroImg.src = bannerUrl.trim();
    }
  }

  function setupThemeToggle() {
    const btn = document.getElementById("btn-theme-toggle");
    const label = document.getElementById("theme-label");
    let current = (CONFIG.SETTINGS && CONFIG.SETTINGS.defaultTheme) || "exit";

    const applyTheme = (mode) => {
      current = mode === "noel" ? "noel" : "exit";
      document.body.classList.toggle("theme-noel", current === "noel");
      document.body.classList.toggle("theme-exit", current !== "noel");
      if (label) {
        label.textContent = current === "noel" ? "Đêm Noel" : "Đèn EXIT";
      }
    };

    applyTheme(current);
    if (btn) {
      btn.addEventListener("click", () => {
        applyTheme(current === "exit" ? "noel" : "exit");
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. CỔNG THANG MÁY TẦNG 4 (3D TÙY CHỌN)
     ------------------------------------------------------------------------ */
  function setupElevatorGate() {
    const gate = document.getElementById("elevator-gate");
    const canvas = document.getElementById("elevator3d-canvas");
    const enterBtn = document.getElementById("btn-enter-gate");
    const skipBtn = document.getElementById("btn-skip-gate");
    const reopenBtn = document.getElementById("btn-open-elevator-3d");

    if (!gate || !canvas || typeof window.Elevator3DScene === "undefined") return;

    const elevatorScene = new window.Elevator3DScene(canvas);

    const openGate = () => {
      gate.hidden = false;
      document.body.style.overflow = "hidden";
      elevatorScene.start();
    };

    const closeGate = () => {
      gate.hidden = true;
      document.body.style.overflow = "";
      elevatorScene.stop();
      try {
        sessionStorage.setItem("p404_gate_seen", "1");
      } catch (_) {}
    };

    if (enterBtn) enterBtn.addEventListener("click", closeGate);
    if (skipBtn) skipBtn.addEventListener("click", closeGate);
    if (reopenBtn) reopenBtn.addEventListener("click", openGate);

    const shouldAutoOpen =
      CONFIG.SETTINGS && CONFIG.SETTINGS.enableElevatorIntro === true;
    let seen = false;
    try {
      seen = sessionStorage.getItem("p404_gate_seen") === "1";
    } catch (_) {}

    if (shouldAutoOpen && !seen) {
      openGate();
    }
  }

  /* ------------------------------------------------------------------------
     3. TRÌNH PHÁT ÂM THANH KTX
     ------------------------------------------------------------------------ */
  function setupAudio() {
    const drawerBtn = document.getElementById("btn-audio-drawer");
    const drawer = document.getElementById("audio-drawer");
    const engine = new window.DormAudioEngine(CONFIG.AUDIO_CHANNELS || []);

    engine.initUI({
      channelsWrap: document.getElementById("audio-channels"),
      playBtn: document.getElementById("btn-audio-play"),
      volInput: document.getElementById("audio-vol"),
      statusLabel: document.getElementById("audio-status-label")
    });

    if (drawerBtn && drawer) {
      drawerBtn.addEventListener("click", () => {
        const willOpen = drawer.hidden;
        drawer.hidden = !willOpen;
        drawerBtn.setAttribute("aria-expanded", String(willOpen));
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. THẺ NGHIÊNG 3D TRÊN PC
     ------------------------------------------------------------------------ */
  function bindTiltCards(root = document) {
    const allowTilt =
      (!CONFIG.SETTINGS || CONFIG.SETTINGS.enableCardTilt3D !== false) &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!allowTilt) return;

    root.querySelectorAll("[data-tilt]").forEach((card) => {
      if (card.dataset.tiltBound === "1") return;
      card.dataset.tiltBound = "1";

      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 7;
        const ry = (x - 0.5) * 8;
        card.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        card.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. PHÒNG 404 3D (XOAY 360° + ĐI BỘ FPS + CỬA + RÈM)
     ------------------------------------------------------------------------ */
  function setupRoom3D() {
    const canvas = document.getElementById("room3d-canvas");
    const wrap = document.getElementById("room3d-wrap");
    const fallback = document.getElementById("room3d-fallback");
    const hotspotCard = document.getElementById("room3d-hotspot-card");
    const hsMeta = document.getElementById("hotspot-meta");
    const hsTitle = document.getElementById("hotspot-title");
    const hsDesc = document.getElementById("hotspot-desc");
    const hsClose = document.getElementById("btn-close-hotspot");
    const hintEl = document.getElementById("stage-hint");
    const modeChip = document.getElementById("room3d-mode-chip");
    const fpsPad = document.getElementById("fps-pad");

    const openHotspot = (key) => {
      const info = (DATA.ROOM_HOTSPOTS || {})[key];
      if (!info || !hotspotCard) return;
      hsMeta.textContent = info.meta;
      hsTitle.textContent = info.title;
      hsDesc.textContent = info.desc;
      hotspotCard.hidden = false;
    };

    if (hsClose && hotspotCard) {
      hsClose.addEventListener("click", () => {
        hotspotCard.hidden = true;
      });
    }

    const roomScene = new window.Room404Scene(canvas, wrap, fallback, openHotspot);

    // Chuyển góc camera (cập nhật đồng bộ cả Orbit và FPS)
    const presetsWrap = document.getElementById("room3d-presets");
    if (presetsWrap) {
      presetsWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-preset]");
        if (!btn) return;
        presetsWrap.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const key = btn.dataset.preset;
        roomScene.setPreset(
          (DATA.CAMERA_PRESETS || {})[key],
          (DATA.FPS_PRESETS || {})[key]
        );
      });
    }

    // Chế độ ánh sáng 3D
    const lightsWrap = document.getElementById("room3d-lights");
    if (lightsWrap) {
      lightsWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-light]");
        if (!btn) return;
        lightsWrap.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const mode = btn.dataset.light;
        roomScene.applyLightMode(mode);
        if (hintEl) {
          hintEl.textContent =
            mode === "flashlight"
              ? "Rê chuột hoặc chạm trong khung hình để rọi đèn pin quanh phòng 404."
              : roomScene.navMode === "fps"
              ? "Dùng WASD hoặc nút mũi tên để bước đi, kéo màn hình để nhìn quanh."
              : "Chạm vào giường, cửa sổ, gương Khu A hoặc cửa gỗ để xem vị trí.";
        }
      });
    }

    // Chuyển đổi Xoay 360° <-> Đi bộ FPS
    const modeBtnsWrap = document.getElementById("room3d-mode-btns");
    if (modeBtnsWrap) {
      modeBtnsWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-nav]");
        if (!btn) return;
        const nav = roomScene.setNavMode(btn.dataset.nav);
        modeBtnsWrap.querySelectorAll(".hud-btn").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.nav === nav);
        });
        if (fpsPad) fpsPad.hidden = nav !== "fps";
        if (modeChip) {
          modeChip.textContent =
            nav === "fps" ? "PHÒNG 404 · TẦM MẮT NGƯỜI THẬT" : "PHÒNG 404 · XOAY QUAN SÁT";
        }
        if (hintEl) {
          hintEl.textContent =
            nav === "fps"
              ? "Dùng WASD hoặc nút mũi tên để bước đi, kéo màn hình để nhìn quanh."
              : "Chạm vào giường, cửa sổ, gương Khu A hoặc cửa gỗ để xem vị trí.";
        }
      });
    }

    // D-Pad di chuyển cho cảm ứng & chuột
    if (fpsPad) {
      fpsPad.querySelectorAll("[data-move]").forEach((btn) => {
        const dir = btn.dataset.move;
        const startMove = (e) => {
          e.preventDefault();
          roomScene.setMoveInput(dir, true);
        };
        const stopMove = () => roomScene.setMoveInput(dir, false);
        btn.addEventListener("pointerdown", startMove);
        btn.addEventListener("pointerup", stopMove);
        btn.addEventListener("pointerleave", stopMove);
        btn.addEventListener("pointercancel", stopMove);
      });
    }

    // Nút đóng / mở cửa gỗ 404
    const doorBtn = document.getElementById("btn-toggle-door");
    if (doorBtn) {
      doorBtn.addEventListener("click", () => {
        const st = roomScene.toggleDoor();
        doorBtn.textContent =
          st === "open"
            ? "🚪 Cửa 404: Đang mở rộng"
            : st === "closed"
            ? "🚪 Cửa 404: Đang đóng kín"
            : "🚪 Cửa 404: Đang hé mở";
      });
    }

    // Nút kéo / mở rèm cửa sổ
    const curtainBtn = document.getElementById("btn-toggle-curtain");
    if (curtainBtn) {
      curtainBtn.addEventListener("click", () => {
        const closed = roomScene.toggleCurtain();
        curtainBtn.textContent = closed
          ? "🪟 Rèm cửa sổ: Đang kéo che"
          : "🪟 Rèm cửa sổ: Đang mở";
      });
    }

    // Nút khóa xoay 360° (mobile) / Zoom chuột (PC)
    const lockBtn = document.getElementById("btn-toggle-3d-lock");
    const lockText = document.getElementById("lock-3d-text");
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (lockText && !isTouch) lockText.textContent = "Bật Zoom cuộn chuột";

    if (lockBtn) {
      lockBtn.addEventListener("click", () => {
        const nextLocked = roomScene.setOrbitLocked(!roomScene.orbitLocked);
        lockBtn.classList.toggle("is-active", nextLocked);
        if (lockText) {
          if (isTouch) {
            lockText.textContent = nextLocked
              ? "Đang xoay 360° (Bấm để cuộn trang)"
              : "Mở khóa xoay 360°";
          } else {
            lockText.textContent = nextLocked ? "Đang bật Zoom cuộn" : "Bật Zoom cuộn chuột";
          }
        }
      });
    }

    const resetBtn = document.getElementById("btn-reset-cam");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        roomScene.resetCamera();
        if (presetsWrap) {
          presetsWrap.querySelectorAll(".pill-btn").forEach((b) => {
            b.classList.toggle("is-active", b.dataset.preset === "overview");
          });
        }
      });
    }

    // Bảng đối chiếu 2D
    const bpBtn = document.getElementById("btn-toggle-blueprint");
    const bpPanel = document.getElementById("room-blueprint-panel");
    if (bpBtn && bpPanel) {
      bpBtn.addEventListener("click", () => {
        const open = bpPanel.hidden;
        bpPanel.hidden = !open;
        bpBtn.setAttribute("aria-expanded", String(open));
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. SA BÀN KHUÔN VIÊN 3D
     ------------------------------------------------------------------------ */
  function setupCampus3D() {
    const zones = DATA.CAMPUS_ZONES || [];
    const tabsWrap = document.getElementById("campus-zone-tabs");
    const tagEl = document.getElementById("campus-zone-tag");
    const hoursEl = document.getElementById("campus-zone-hours");
    const titleEl = document.getElementById("campus-zone-title");
    const descEl = document.getElementById("campus-zone-desc");

    let campusScene = null;

    const selectZone = (zoneId, fromScene) => {
      const z = zones.find((item) => item.id === zoneId) || zones[0];
      if (!z) return;

      if (tabsWrap) {
        tabsWrap.querySelectorAll(".pill-btn").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.zone === z.id);
        });
      }
      if (tagEl) tagEl.textContent = z.tag;
      if (hoursEl) hoursEl.textContent = z.hours;
      if (titleEl) titleEl.textContent = z.title;
      if (descEl) descEl.textContent = z.desc;

      if (!fromScene && campusScene) campusScene.focusZone(z.id);
    };

    if (tabsWrap) {
      tabsWrap.innerHTML = "";
      zones.forEach((z, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pill-btn" + (idx === 0 ? " is-active" : "");
        btn.dataset.zone = z.id;
        btn.textContent = z.tag;
        btn.addEventListener("click", () => selectZone(z.id, false));
        tabsWrap.appendChild(btn);
      });
    }

    campusScene = new window.Campus3DScene(
      document.getElementById("campus3d-canvas"),
      document.getElementById("campus3d-fallback"),
      (zId) => selectZone(zId, true)
    );

    if (zones[0]) selectZone(zones[0].id, true);
  }

  /* ------------------------------------------------------------------------
     7. DANH SÁCH NHÂN VẬT & MODAL
     ------------------------------------------------------------------------ */
  let currentFilter = "all";
  let syncedRoute = "all";
  let visibleChars = [];
  let activeModalIndex = 0;

  function getPortraitHTML(char) {
    const imgMap = (CONFIG.IMAGES && CONFIG.IMAGES.characters) || {};
    const url = (imgMap[char.id] || "").trim();
    const parts = char.name.trim().split(/\s+/);
    const initials = parts.length >= 2
      ? parts[parts.length - 2][0] + parts[parts.length - 1][0]
      : char.name.slice(0, 2);

    const fallbackHTML = `
      <div class="char-placeholder-svg">
        <div class="char-monogram">${initials.toUpperCase()}</div>
        <span class="char-code">${char.code}</span>
      </div>
    `;

    if (url) {
      return `<img src="${url}" alt="${char.name}" loading="lazy" onerror="this.outerHTML=\`${fallbackHTML.replace(/`/g, "")}\`" />`;
    }
    return fallbackHTML;
  }

  function renderCharacters() {
    const grid = document.getElementById("char-grid");
    const notice = document.getElementById("char-route-notice");
    if (!grid) return;

    visibleChars = (DATA.CHARACTERS || []).filter((c) => {
      if (currentFilter !== "all" && c.group !== currentFilter) return false;
      if (syncedRoute === "1" && c.routeOnly === "nam") return false;
      if (syncedRoute === "2" && c.routeOnly === "nu") return false;
      return true;
    });

    if (notice) {
      if (syncedRoute === "1") {
        notice.textContent = "Đang đồng bộ Tuyến [1] Nữ · Đủ 6 bạn nam (Hạ Vy không xuất hiện)";
      } else if (syncedRoute === "2") {
        notice.textContent = "Đang đồng bộ Tuyến [2] Nam · Hạ Vy giữ #1 (Quốc Khánh không xuất hiện)";
      } else {
        notice.textContent = "Đang hiển thị đầy đủ 18 hồ sơ · Chọn Tuyến ở mục Hồ sơ để đồng bộ";
      }
    }

    grid.innerHTML = "";
    visibleChars.forEach((char, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "char-card";
      btn.setAttribute("data-tilt", "");

      let slotNote = "";
      if (char.routeOnly === "nam") slotNote = " · Chỉ Tuyến Nam";
      if (char.routeOnly === "nu") slotNote = " · Chỉ Tuyến Nữ";

      btn.innerHTML = `
        <div class="card-glare"></div>
        <div class="char-thumb">
          <span class="char-badge">${char.code}${slotNote}</span>
          ${getPortraitHTML(char)}
        </div>
        <div class="char-info">
          <h3>${char.name}</h3>
          <span class="char-major">${char.age} tuổi · ${char.major}</span>
          <p class="char-bunk">${char.bunk}</p>
        </div>
      `;

      btn.addEventListener("click", () => openCharModal(idx));
      grid.appendChild(btn);
    });

    bindTiltCards(grid);
  }

  function setupCharacterControls() {
    const filters = document.getElementById("char-filters");
    if (filters) {
      filters.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-filter]");
        if (!btn) return;
        filters.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        currentFilter = btn.dataset.filter || "all";
        renderCharacters();
      });
    }
    renderCharacters();
  }

  function openCharModal(idx) {
    const modal = document.getElementById("char-modal");
    if (!modal || !visibleChars[idx]) return;
    activeModalIndex = idx;
    const c = visibleChars[idx];

    document.getElementById("modal-badge").textContent = `${c.code} // HỒ SƠ BỀ MẶT`;
    document.getElementById("modal-portrait").innerHTML = getPortraitHTML(c);
    document.getElementById("modal-bunk").textContent = c.bunk;
    document.getElementById("modal-name").textContent = c.name;
    document.getElementById("modal-sub").textContent = `${c.age} tuổi · ${c.major}`;
    document.getElementById("modal-look").textContent = c.look;
    document.getElementById("modal-scent").textContent = c.scent;
    document.getElementById("modal-style").textContent = c.style;
    document.getElementById("modal-note").textContent = c.note;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeCharModal() {
    const modal = document.getElementById("char-modal");
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  function setupModal() {
    const modal = document.getElementById("char-modal");
    const closeBtn = document.getElementById("modal-close");
    const prevBtn = document.getElementById("modal-prev");
    const nextBtn = document.getElementById("modal-next");

    if (closeBtn) closeBtn.addEventListener("click", closeCharModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeCharModal();
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (!visibleChars.length) return;
        openCharModal((activeModalIndex - 1 + visibleChars.length) % visibleChars.length);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (!visibleChars.length) return;
        openCharModal((activeModalIndex + 1) % visibleChars.length);
      });
    }

    document.addEventListener("keydown", (e) => {
      if (!modal || modal.hidden) return;
      if (e.key === "Escape") closeCharModal();
      if (e.key === "ArrowLeft" && prevBtn) prevBtn.click();
      if (e.key === "ArrowRight" && nextBtn) nextBtn.click();
    });
  }

  /* ------------------------------------------------------------------------
     8. NHÓM CHAT FIREBASE & CONFESSION BỀ MẶT
     ------------------------------------------------------------------------ */
  function setupCommunity() {
    if (typeof window.DormGroupChat !== "undefined") {
      new window.DormGroupChat(CONFIG, DATA.CHAT_SEED_MESSAGES || [], showToast);
    }

    const wrap = document.getElementById("cfs-list");
    if (!wrap) return;
    wrap.innerHTML = "";
    (DATA.CONFESSIONS || []).forEach((item) => {
      const card = document.createElement("article");
      card.className = "cfs-card";
      card.innerHTML = `
        <div class="cfs-head">
          <span>${item.id}</span>
          <span>${item.time}</span>
        </div>
        <p>${item.text}</p>
        <div class="cfs-reply">${item.reply}</div>
      `;
      wrap.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     9. TRÌNH TẠO HỒ SƠ TURN 0 CHUẨN GGAI
     ------------------------------------------------------------------------ */
  function setupBuilder() {
    let selectedRoute = "1";

    const routeBtn1 = document.getElementById("route-btn-1");
    const routeBtn2 = document.getElementById("route-btn-2");
    const fName = document.getElementById("f-name");
    const fAge = document.getElementById("f-age");
    const fPronoun = document.getElementById("f-pronoun");
    const fAddress = document.getElementById("f-address");
    const fMajor = document.getElementById("f-major");
    const fLook = document.getElementById("f-look");
    const fTrait = document.getElementById("f-trait");
    const fRomance = document.getElementById("f-romance");
    const fMode18 = document.getElementById("f-mode18");
    const fSecret = document.getElementById("f-secret");
    const preview = document.getElementById("sheet-preview");

    const valOrAuto = (el) => {
      const v = el ? el.value.trim() : "";
      return v !== "" ? v : "[Tự động]";
    };

    const buildText = () => {
      const routeLine =
        selectedRoute === "1"
          ? "[1] Tuyến Nữ (Vị trí #1 — giường trên bên trong sát cửa sổ phòng 404, đối đầu giường trống; đủ 6 nam sang chơi Noel)"
          : "[2] Tuyến Nam (1 trong 6 nam Tòa Nam sang 404 đêm Noel; Hạ Vy giữ vị trí #1)";

      const nameVal = valOrAuto(fName);
      const ageVal = fAge ? fAge.value : "19";
      const identityLine =
        nameVal === "[Tự động]" && ageVal === "Tự động"
          ? "[Tự động]"
          : `${nameVal} | ${ageVal === "Tự động" ? "19 tuổi" : ageVal + " tuổi"}`;

      const pronounVal = valOrAuto(fPronoun);
      const addressVal = valOrAuto(fAddress);
      const pronounLine =
        pronounVal === "[Tự động]" && addressVal === "[Tự động]"
          ? "[Tự động]"
          : `${pronounVal} | ${addressVal}`;

      return `‿̩͙⊱༒︎༻HỒ SƠ SINH VIÊN — PHÒNG 404༺༒︎⊰‿̩͙

,˚˙✧˖° I. CHỌN TUYẾN & ĐỊNH DANH 𓂃 ࣪ ִֶָ་༘࿐

⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Tuyến chơi: ${routeLine}

⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Họ tên & Tuổi (18+): ${identityLine}

⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Đại từ ngôi 3 & Xưng hô: ${pronounLine}

⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Ngành học: ${valOrAuto(fMajor)}

⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Ngoại hình, Đồ đêm Noel & Mùi hương: ${valOrAuto(fLook)}

⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Tính cách & Đồ mang theo: ${valOrAuto(fTrait)}

˚────୨ৎ────ִֶָ

,｡‎ꫂ᭪݁｡ II. TÌNH CẢM, BÍ MẬT ,,་༘

⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Tình cảm (Đa tuyến): ${fRomance ? fRomance.value : "Tự do"}

⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Ngôn ngữ 18+: ${fMode18 ? fMode18.value : "[1] Tiết chế Điện ảnh"}

⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Bí mật cá nhân: ${valOrAuto(fSecret)}

˚────୨ৎ────ִֶָ`;
    };

    const updatePreview = () => {
      if (preview) preview.textContent = buildText();
    };

    const setRoute = (r) => {
      selectedRoute = r === "2" ? "2" : "1";
      if (routeBtn1) routeBtn1.classList.toggle("is-active", selectedRoute === "1");
      if (routeBtn2) routeBtn2.classList.toggle("is-active", selectedRoute === "2");
      syncedRoute = selectedRoute;
      renderCharacters();
      updatePreview();
    };

    if (routeBtn1) routeBtn1.addEventListener("click", () => setRoute("1"));
    if (routeBtn2) routeBtn2.addEventListener("click", () => setRoute("2"));

    [fName, fAge, fPronoun, fAddress, fMajor, fLook, fTrait, fRomance, fMode18, fSecret].forEach((el) => {
      if (!el) return;
      el.addEventListener("input", updatePreview);
      el.addEventListener("change", updatePreview);
    });

    const randomBtn = document.getElementById("btn-random-sheet");
    if (randomBtn) {
      randomBtn.addEventListener("click", () => {
        const pool = (DATA.RANDOM_PROFILES || {})[selectedRoute] || [];
        if (!pool.length) return;
        const sample = pool[Math.floor(Math.random() * pool.length)];
        fName.value = sample.name;
        fAge.value = sample.age;
        fPronoun.value = sample.pronoun;
        fAddress.value = sample.address;
        fMajor.value = sample.major;
        fLook.value = sample.look;
        fTrait.value = sample.trait;
        fSecret.value = sample.secret;
        updatePreview();
        showToast("Đã điền mẫu ngẫu nhiên hợp Tuyến.");
      });
    }

    const copyBtn = document.getElementById("btn-copy-sheet");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const text = buildText();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            throw new Error("Fallback");
          }
        } catch (_) {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        }
        showToast("Đã sao chép Hồ sơ Turn 0 — Dán thẳng vào GGAI!");
      });
    }

    updatePreview();
  }

  applyExternalLinks();
  setupThemeToggle();
  setupElevatorGate();
  setupAudio();
  bindTiltCards();
  setupRoom3D();
  setupCampus3D();
  setupCharacterControls();
  setupModal();
  setupCommunity();
  setupBuilder();
});