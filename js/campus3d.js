/* ==========================================================================
   SA BÀN 3D KHUÔN VIÊN TRƯỜNG & MÔ HÌNH THANG MÁY TẦNG 4 (THREE.JS)
   Hỗ trợ chuột PC, Android, iOS/iPad; tự tắt render khi ẩn để mát máy.
   ========================================================================== */

(function () {
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /* ========================================================================
     1. SA BÀN 3D KHUÔN VIÊN TRƯỜNG ĐẠI HỌC (7 KHU VỰC)
     ======================================================================== */
  class Campus3DScene {
    constructor(canvas, fallbackEl, onZoneSelect) {
      this.canvas = canvas;
      this.fallbackEl = fallbackEl;
      this.onZoneSelect = onZoneSelect;

      this.isVisible = true;
      this.zoneMeshes = [];
      this.zoneFocusMap = {};
      this.camLook = new THREE.Vector3(-4, 1.2, -2);
      this.desiredLook = new THREE.Vector3(-4, 1.2, -2);
      this.angle = 0.72;
      this.desiredAngle = 0.72;
      this.poolMesh = null;
      this.drag = { down: false, x: 0, moved: 0 };

      this.init();
    }

    init() {
      if (typeof THREE === "undefined" || !this.canvas) {
        if (this.canvas) this.canvas.hidden = true;
        if (this.fallbackEl) this.fallbackEl.hidden = false;
        return;
      }

      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: this.canvas,
          antialias: true,
          powerPreference: "high-performance"
        });
      } catch (e) {
        this.canvas.hidden = true;
        if (this.fallbackEl) this.fallbackEl.hidden = false;
        return;
      }

      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x070d0c);
      this.scene.fog = new THREE.FogExp2(0x070d0c, 0.024);

      this.camera = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 90);
      this.raycaster = new THREE.Raycaster();
      this.clock = new THREE.Clock();

      this.buildCampus();
      this.resize();
      this.bindEvents();
      this.setupObserver();
      this.animate();
    }

    addBuilding(group, zoneId, focusVec, angleHint) {
      group.traverse((c) => {
        c.userData.zoneId = zoneId;
      });
      this.zoneMeshes.push(group);
      this.zoneFocusMap[zoneId] = { look: focusVec, angle: angleHint };
      this.scene.add(group);
    }

    buildCampus() {
      this.scene.add(new THREE.AmbientLight(0x4b6e57, 0.85));
      const dir = new THREE.DirectionalLight(0xb5cbbf, 0.95);
      dir.position.set(12, 18, 10);
      this.scene.add(dir);

      const ground = new THREE.Mesh(
        new THREE.BoxGeometry(28, 0.3, 24),
        new THREE.MeshStandardMaterial({ color: 0x0f1a16, roughness: 0.95 })
      );
      ground.position.y = -0.15;
      this.scene.add(ground);

      const roadMat = new THREE.MeshStandardMaterial({ color: 0x192823, roughness: 0.9 });
      const roadH = new THREE.Mesh(new THREE.BoxGeometry(24, 0.04, 2.2), roadMat);
      roadH.position.set(0, 0.02, 0.5);
      const roadV = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 20), roadMat);
      roadV.position.set(-1.5, 0.02, 0);
      this.scene.add(roadH, roadV);

      // Hàng cây sân nội bộ và đèn đường nhỏ
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2a2119, roughness: 0.9 });
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x1d352a, roughness: 0.88 });
      [[-3.2, -2.2], [-3.2, 2.6], [0.4, -2.2], [0.4, 2.6], [4.5, -2.0]].forEach(([tx, tz]) => {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.65, 6), trunkMat);
        trunk.position.set(tx, 0.32, tz);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.15, 7), leafMat);
        crown.position.set(tx, 1.05, tz);
        this.scene.add(trunk, crown);
      });

      const buildingMat = new THREE.MeshStandardMaterial({ color: 0x20352d, roughness: 0.72 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x14221d, roughness: 0.8 });

      // 1. Tòa KTX Nữ chữ L (4 tầng) + chấm sáng góc 404
      const ktxNu = new THREE.Group();
      const nuArmA = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.8, 1.8), buildingMat);
      nuArmA.position.set(-6.5, 1.4, -5.2);
      const nuArmB = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.8, 4.4), buildingMat);
      nuArmB.position.set(-8.2, 1.4, -3.5);
      const marker404 = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.35, 0.25),
        new THREE.MeshStandardMaterial({ color: 0x7cc4b5, emissive: 0x519388, emissiveIntensity: 1.1 })
      );
      marker404.position.set(-4.2, 2.45, -4.3);
      ktxNu.add(nuArmA, nuArmB, marker404);
      this.addBuilding(ktxNu, "ktx_nu", new THREE.Vector3(-6.5, 1.2, -4.5), 0.72);

      // 2. Tòa KTX Nam chữ L
      const ktxNam = new THREE.Group();
      const namArmA = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.8, 1.8), buildingMat);
      namArmA.position.set(-6.4, 1.4, 5.2);
      const namArmB = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.8, 4.0), buildingMat);
      namArmB.position.set(-8.0, 1.4, 3.6);
      ktxNam.add(namArmA, namArmB);
      this.addBuilding(ktxNam, "ktx_nam", new THREE.Vector3(-6.4, 1.2, 4.4), 1.22);

      // 3. Văn phòng Quản lý KTX
      const bql = new THREE.Group();
      const bqlBox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 2.0), buildingMat);
      bqlBox.position.set(-3.8, 0.7, 0.5);
      bql.add(bqlBox);
      this.addBuilding(bql, "bql", new THREE.Vector3(-3.8, 0.7, 0.5), 0.9);

      // 4. Căn tin trường
      const cantin = new THREE.Group();
      const ctBox = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 2.8), buildingMat);
      ctBox.position.set(1.2, 0.75, -5.2);
      const ctWarm = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.3, 0.2),
        new THREE.MeshStandardMaterial({ color: 0xc7a66c, emissive: 0x8f6b32, emissiveIntensity: 0.75 })
      );
      ctWarm.position.set(1.2, 0.75, -3.75);
      cantin.add(ctBox, ctWarm);
      this.addBuilding(cantin, "cantin", new THREE.Vector3(1.2, 0.8, -5.2), 0.48);

      // 5. Khu Thể chất & Hồ bơi
      const sport = new THREE.Group();
      const gym = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.9, 3.4), roofMat);
      gym.position.set(2.4, 0.95, 5.4);
      this.poolMesh = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.2, 2.2),
        new THREE.MeshStandardMaterial({
          color: 0x2b5b53, emissive: 0x2d695e, emissiveIntensity: 0.65, roughness: 0.2
        })
      );
      this.poolMesh.position.set(6.5, 0.1, 5.4);
      sport.add(gym, this.poolMesh);
      this.addBuilding(sport, "sport", new THREE.Vector3(4.2, 0.8, 5.4), -0.45);

      // 6. Dãy tòa Giảng đường 7 tầng
      const academic = new THREE.Group();
      [[6.8, -4.8], [10.2, -4.8], [7.4, -0.5], [10.6, 0.2]].forEach(([ax, az]) => {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.4, 2.6), buildingMat);
        tower.position.set(ax, 2.2, az);
        const exitDot = new THREE.Mesh(
          new THREE.BoxGeometry(0.3, 0.18, 0.12),
          new THREE.MeshStandardMaterial({ color: 0x7cc4b5, emissive: 0x7cc4b5, emissiveIntensity: 1.0 })
        );
        exitDot.position.set(ax, 2.55, az + 1.32);
        academic.add(tower, exitDot);
      });
      this.addBuilding(academic, "academic", new THREE.Vector3(8.5, 2.0, -2.5), -0.55);

      // 7. WC các khu & Cổng trường
      const wc = new THREE.Group();
      const gate = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 0.7), roofMat);
      gate.position.set(0.2, 0.9, 9.6);
      const wcBox = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.5), buildingMat);
      wcBox.position.set(2.8, 0.55, -1.8);
      wc.add(gate, wcBox);
      this.addBuilding(wc, "wc", new THREE.Vector3(1.5, 0.8, 4.0), 0.15);
    }

    focusZone(zoneId) {
      const info = this.zoneFocusMap[zoneId];
      if (info) {
        this.desiredLook.copy(info.look);
        this.desiredAngle = info.angle;
      }
    }

    bindEvents() {
      window.addEventListener("resize", () => this.resize());

      this.canvas.addEventListener("mousedown", (e) => {
        this.drag.down = true;
        this.drag.x = e.clientX;
        this.drag.moved = 0;
      });
      window.addEventListener("mousemove", (e) => {
        if (!this.drag.down) return;
        const dx = e.clientX - this.drag.x;
        this.drag.x = e.clientX;
        this.drag.moved += Math.abs(dx);
        this.desiredAngle -= dx * 0.008;
      });
      window.addEventListener("mouseup", (e) => {
        if (this.drag.down && this.drag.moved < 6) {
          this.pickZone(e.clientX, e.clientY);
        }
        this.drag.down = false;
      });

      this.canvas.addEventListener("touchstart", (e) => {
        if (e.touches.length === 1) {
          this.drag.down = true;
          this.drag.x = e.touches[0].clientX;
          this.drag.moved = 0;
        }
      }, { passive: true });

      this.canvas.addEventListener("touchmove", (e) => {
        if (e.touches.length === 1 && this.drag.down) {
          const dx = e.touches[0].clientX - this.drag.x;
          this.drag.x = e.touches[0].clientX;
          this.drag.moved += Math.abs(dx);
          this.desiredAngle -= dx * 0.009;
        }
      }, { passive: true });

      this.canvas.addEventListener("touchend", (e) => {
        if (this.drag.down && this.drag.moved < 8 && e.changedTouches[0]) {
          this.pickZone(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
        }
        this.drag.down = false;
      });
    }

    pickZone(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hits = this.raycaster.intersectObjects(this.zoneMeshes, true);
      if (hits.length > 0 && hits[0].object.userData.zoneId) {
        const zId = hits[0].object.userData.zoneId;
        this.focusZone(zId);
        if (this.onZoneSelect) this.onZoneSelect(zId);
      }
    }

    resize() {
      const wrap = this.canvas ? this.canvas.parentElement : null;
      if (!this.renderer || !wrap) return;
      const w = wrap.clientWidth || 320;
      const h = wrap.clientHeight || 340;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    }

    setupObserver() {
      if (!("IntersectionObserver" in window)) return;
      new IntersectionObserver((entries) => {
        this.isVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 }).observe(this.canvas);
    }

    animate() {
      const tick = () => {
        requestAnimationFrame(tick);
        if (!this.isVisible) return;

        const t = this.clock.getElapsedTime();
        this.camLook.lerp(this.desiredLook, 0.07);
        this.angle = lerp(this.angle, this.desiredAngle, 0.07);

        const radius = 14.5;
        this.camera.position.set(
          this.camLook.x + Math.sin(this.angle) * radius,
          9.4,
          this.camLook.z + Math.cos(this.angle) * radius
        );
        this.camera.lookAt(this.camLook);

        if (this.poolMesh) {
          this.poolMesh.material.emissiveIntensity = 0.55 + Math.sin(t * 1.6) * 0.14;
        }
        this.renderer.render(this.scene, this.camera);
      };
      tick();
    }
  }

  /* ========================================================================
     2. MÔ HÌNH 3D THANG MÁY TẦNG 4 & BIỂN EXIT XANH (CỔNG CHÀO TÙY CHỌN)
     ======================================================================== */
  class Elevator3DScene {
    constructor(canvas) {
      this.canvas = canvas;
      this.active = false;
      this.built = false;
      this.yaw = 0;
      this.pitch = 0;
      this.desiredYaw = 0;
      this.desiredPitch = 0;
      this.drag = { down: false, x: 0, y: 0 };
    }

    build() {
      if (this.built || typeof THREE === "undefined" || !this.canvas) return;
      try {
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
      } catch (e) {
        return;
      }

      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x050908);
      this.scene.fog = new THREE.FogExp2(0x060c0a, 0.12);

      this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.05, 35);
      this.camera.position.set(0, 1.55, 0.35);

      // Cabin thang máy kim loại tối
      const metal = new THREE.MeshStandardMaterial({ color: 0x26322e, metalness: 0.72, roughness: 0.35 });
      const floorMat = new THREE.MeshStandardMaterial({ color: 0x161f1c, roughness: 0.85 });

      const floor = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 2.2), floorMat);
      floor.position.set(0, -0.05, 0);
      const ceil = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 2.2), metal);
      ceil.position.set(0, 2.45, 0);
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.5, 0.1), metal);
      back.position.set(0, 1.2, 1.1);
      const left = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.5, 2.2), metal);
      left.position.set(-1.05, 1.2, 0);
      const right = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.5, 2.2), metal);
      right.position.set(1.05, 1.2, 0);
      this.scene.add(floor, ceil, back, left, right);

      // Cửa thang máy mở hé nhìn ra hành lang tầng 4 tối
      const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.2, 0.06), metal);
      doorL.position.set(-0.78, 1.1, -1.05);
      const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.2, 0.06), metal);
      doorR.position.set(0.78, 1.1, -1.05);
      this.scene.add(doorL, doorR);

      // Hành lang tầng 4 ngoài cửa thang máy & biển EXIT xanh phát sáng
      const hallFloor = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.1, 10.0), floorMat);
      hallFloor.position.set(0, -0.05, -6.0);
      const hallWallL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.8, 10.0), new THREE.MeshStandardMaterial({ color: 0x1b2924 }));
      hallWallL.position.set(-1.8, 1.35, -6.0);
      const hallWallR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.8, 10.0), new THREE.MeshStandardMaterial({ color: 0x1b2924 }));
      hallWallR.position.set(1.8, 1.35, -6.0);
      this.scene.add(hallFloor, hallWallL, hallWallR);

      // Bảng EXIT vẽ bằng Canvas
      const c = document.createElement("canvas");
      c.width = 256; c.height = 128;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#0e2b25"; ctx.fillRect(0, 0, 256, 128);
      ctx.strokeStyle = "#7cc4b5"; ctx.lineWidth = 8; ctx.strokeRect(8, 8, 240, 112);
      ctx.fillStyle = "#a6f0e0"; ctx.font = "bold 66px monospace";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("EXIT", 128, 66);
      const exitTex = new THREE.CanvasTexture(c);

      const exitSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.32, 0.08),
        new THREE.MeshStandardMaterial({ map: exitTex, emissive: 0x519388, emissiveMap: exitTex, emissiveIntensity: 1.0 })
      );
      exitSign.position.set(0, 2.25, -4.6);
      this.scene.add(exitSign);

      // Ánh sáng cabin & ánh xanh biển EXIT
      this.scene.add(new THREE.AmbientLight(0x3a544c, 0.7));
      const cabLight = new THREE.PointLight(0xb5cbbf, 0.9, 5);
      cabLight.position.set(0, 2.28, 0.1);
      const exitLight = new THREE.PointLight(0x7cc4b5, 1.4, 8);
      exitLight.position.set(0, 2.0, -4.4);
      this.scene.add(cabLight, exitLight);

      // Điều khiển xoay nhìn quanh cabin 180°
      window.addEventListener("resize", () => this.resize());
      this.canvas.addEventListener("mousedown", (e) => {
        this.drag.down = true; this.drag.x = e.clientX; this.drag.y = e.clientY;
      });
      window.addEventListener("mousemove", (e) => {
        if (!this.active || !this.drag.down) return;
        this.desiredYaw = clamp(this.desiredYaw + (e.clientX - this.drag.x) * 0.005, -0.95, 0.95);
        this.desiredPitch = clamp(this.desiredPitch + (e.clientY - this.drag.y) * 0.004, -0.45, 0.45);
        this.drag.x = e.clientX; this.drag.y = e.clientY;
      });
      window.addEventListener("mouseup", () => { this.drag.down = false; });

      this.canvas.addEventListener("touchstart", (e) => {
        if (e.touches.length === 1) {
          this.drag.down = true; this.drag.x = e.touches[0].clientX; this.drag.y = e.touches[0].clientY;
        }
      }, { passive: true });
      this.canvas.addEventListener("touchmove", (e) => {
        if (!this.active || !this.drag.down || e.touches.length !== 1) return;
        this.desiredYaw = clamp(this.desiredYaw + (e.touches[0].clientX - this.drag.x) * 0.006, -0.95, 0.95);
        this.desiredPitch = clamp(this.desiredPitch + (e.touches[0].clientY - this.drag.y) * 0.005, -0.45, 0.45);
        this.drag.x = e.touches[0].clientX; this.drag.y = e.touches[0].clientY;
      }, { passive: true });
      this.canvas.addEventListener("touchend", () => { this.drag.down = false; });

      this.built = true;
      this.resize();
    }

    resize() {
      if (!this.built || !this.renderer) return;
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    }

    start() {
      this.build();
      this.active = true;
      this.resize();
      const loop = () => {
        if (!this.active || !this.renderer) return;
        requestAnimationFrame(loop);
        this.yaw = lerp(this.yaw, this.desiredYaw, 0.1);
        this.pitch = lerp(this.pitch, this.desiredPitch, 0.1);
        const look = new THREE.Vector3(
          -Math.sin(this.yaw),
          1.55 + Math.sin(this.pitch),
          0.35 - Math.cos(this.yaw) * 3.0
        );
        this.camera.lookAt(look);
        this.renderer.render(this.scene, this.camera);
      };
      loop();
    }

    stop() {
      this.active = false;
    }
  }

  window.Campus3DScene = Campus3DScene;
  window.Elevator3DScene = Elevator3DScene;
})();