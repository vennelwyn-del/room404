/* ==========================================================================
   SA BÀN KIẾN TRÚC 3D KHUÔN VIÊN & THANG MÁY TẦNG 4 (THREE.JS)
   Nâng cấp chi tiết: Mặt đứng cửa sổ từng tầng, bồn nước mái KTX, mái vòm
   nhà đa năng, sân thể thao kẻ vạch, đèn đường đổ bóng & vòng chọn khu vực.
   ========================================================================== */

(function () {
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function makeCampusTex(type, opts) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    if (type === "facade") {
      const floors = (opts && opts.floors) || 4;
      const cols = (opts && opts.cols) || 8;
      ctx.fillStyle = "#24352f";
      ctx.fillRect(0, 0, 512, 512);

      const fh = 512 / floors;
      const cw = 512 / cols;

      for (let f = 0; f < floors; f++) {
        // Viền sàn bê tông từng tầng
        ctx.fillStyle = "#17231f";
        ctx.fillRect(0, f * fh, 512, 8);

        for (let col = 0; col < cols; col++) {
          const wx = col * cw + 10;
          const wy = f * fh + 18;
          const ww = cw - 20;
          const wh = fh - 34;

          // Khung cửa sổ
          ctx.fillStyle = "#0e1714";
          ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

          // Một vài phòng còn sáng đèn (ngẫu nhiên dịu)
          const r = Math.sin((f + 1) * 19.3 + (col + 1) * 7.7);
          if (r > 0.72) {
            ctx.fillStyle = r > 0.86 ? "#b8965c" : "#5a9a8d";
          } else {
            ctx.fillStyle = "#13201c";
          }
          ctx.fillRect(wx, wy, ww, wh);
        }
      }
    } else if (type === "ground") {
      ctx.fillStyle = "#0e1915";
      ctx.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 32) {
        for (let x = 0; x < 512; x += 32) {
          ctx.fillStyle = (x + y) % 64 === 0 ? "rgba(38,67,54,0.16)" : "rgba(7,12,11,0.14)";
          ctx.fillRect(x, y, 30, 30);
        }
      }
    } else if (type === "court") {
      ctx.fillStyle = "#1c3830";
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = "#86a68d";
      ctx.lineWidth = 6;
      ctx.strokeRect(26, 26, 460, 460);
      ctx.beginPath();
      ctx.moveTo(26, 256);
      ctx.lineTo(486, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(256, 256, 62, 0, Math.PI * 2);
      ctx.stroke();
    } else if (type === "exit") {
      ctx.fillStyle = "#0e2b25";
      ctx.fillRect(0, 0, 512, 256);
      ctx.strokeStyle = "#7cc4b5";
      ctx.lineWidth = 14;
      ctx.strokeRect(14, 14, 484, 228);
      ctx.fillStyle = "#a6f0e0";
      ctx.font = "bold 132px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("EXIT", 256, 132);
    }

    const tex = new THREE.CanvasTexture(c);
    if (type === "ground") {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(4, 4);
    }
    return tex;
  }

  /* ========================================================================
     1. SA BÀN KIẾN TRÚC 3D KHUÔN VIÊN ĐẠI HỌC
     ======================================================================== */
  class Campus3DScene {
    constructor(canvas, fallbackEl, onZoneSelect) {
      this.canvas = canvas;
      this.fallbackEl = fallbackEl;
      this.onZoneSelect = onZoneSelect;

      this.isVisible = true;
      this.zoneMeshes = [];
      this.zoneFocusMap = {};
      this.camLook = new THREE.Vector3(-6.2, 1.2, -4.4);
      this.desiredLook = new THREE.Vector3(-6.2, 1.2, -4.4);
      this.angle = 0.72;
      this.desiredAngle = 0.72;
      this.poolMesh = null;
      this.selectRing = null;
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

      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.1;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x060b0a);
      this.scene.fog = new THREE.FogExp2(0x070d0c, 0.02);

      this.camera = new THREE.PerspectiveCamera(40, 4 / 3, 0.1, 100);
      this.raycaster = new THREE.Raycaster();
      this.clock = new THREE.Clock();

      this.buildCampus();
      this.resize();
      this.bindEvents();
      this.setupObserver();
      this.animate();
    }

    addBuilding(group, zoneId, focusVec, angleHint, ringPos, ringScale) {
      group.traverse((c) => {
        c.userData.zoneId = zoneId;
        if (c.isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
      this.zoneMeshes.push(group);
      this.zoneFocusMap[zoneId] = {
        look: focusVec,
        angle: angleHint,
        ringPos: ringPos || focusVec,
        ringScale: ringScale || 2.8
      };
      this.scene.add(group);
    }

    makeDormBlock(w, h, d, facadeMat, roofMat) {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), facadeMat);
      body.position.y = h / 2;

      // Viền gờ sân thượng & tum cầu thang
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.14, d + 0.16), roofMat);
      parapet.position.y = h + 0.05;

      const roofPad = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.08, d - 0.1), roofMat);
      roofPad.position.y = h + 0.02;

      grp.add(body, parapet, roofPad);
      return grp;
    }

    makeWaterTank(x, y, z) {
      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.52, 12),
        new THREE.MeshStandardMaterial({ color: 0x99aca5, metalness: 0.78, roughness: 0.3 })
      );
      tank.rotation.z = Math.PI / 2;
      tank.position.set(x, y, z);
      return tank;
    }

    makeTree(x, z, scale) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.12, 0.7, 7),
        new THREE.MeshStandardMaterial({ color: 0x2d2219, roughness: 0.9 })
      );
      trunk.position.y = 0.35;
      trunk.castShadow = true;

      const leafMat = new THREE.MeshStandardMaterial({ color: 0x1e3c30, roughness: 0.88 });
      [[0, 0.95, 0, 0.45], [-0.22, 0.78, 0.14, 0.32], [0.2, 0.82, -0.15, 0.34]].forEach(([lx, ly, lz, r]) => {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
        puff.position.set(lx, ly, lz);
        puff.castShadow = true;
        tree.add(puff);
      });

      tree.add(trunk);
      tree.position.set(x, 0, z);
      tree.scale.setScalar(scale || 1);
      return tree;
    }

    makeLampPost(x, z) {
      const grp = new THREE.Group();
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.045, 1.85, 6),
        new THREE.MeshStandardMaterial({ color: 0x24302c, metalness: 0.5 })
      );
      pole.position.y = 0.92;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xdfbe84, emissive: 0xc79e54, emissiveIntensity: 1.2 })
      );
      bulb.position.y = 1.88;
      grp.add(pole, bulb);
      grp.position.set(x, 0, z);
      this.scene.add(grp);
    }

    buildCampus() {
      const texGround = makeCampusTex("ground");
      const texDorm4 = makeCampusTex("facade", { floors: 4, cols: 8 });
      const texAcad7 = makeCampusTex("facade", { floors: 7, cols: 6 });
      const texCourt = makeCampusTex("court");

      const matDorm = new THREE.MeshStandardMaterial({
        map: texDorm4, bumpMap: texDorm4, bumpScale: 0.02, roughness: 0.82
      });
      const matAcad = new THREE.MeshStandardMaterial({
        map: texAcad7, bumpMap: texAcad7, bumpScale: 0.02, roughness: 0.78
      });
      const matRoof = new THREE.MeshStandardMaterial({ color: 0x16221e, roughness: 0.86 });
      const matConcrete = new THREE.MeshStandardMaterial({ color: 0x23342e, roughness: 0.85 });

      // Ánh sáng tổng thể & đèn hắt bóng
      this.scene.add(new THREE.AmbientLight(0x4c6e60, 0.78));
      const moon = new THREE.DirectionalLight(0xaad1c7, 0.95);
      moon.position.set(14, 22, 12);
      moon.castShadow = true;
      moon.shadow.mapSize.set(1024, 1024);
      moon.shadow.camera.left = -16;
      moon.shadow.camera.right = 16;
      moon.shadow.camera.top = 16;
      moon.shadow.camera.bottom = -16;
      moon.shadow.bias = -0.001;
      this.scene.add(moon);

      // Nền đất lát gạch khuôn viên
      const ground = new THREE.Mesh(
        new THREE.BoxGeometry(30, 0.4, 26),
        new THREE.MeshStandardMaterial({ map: texGround, roughness: 0.94 })
      );
      ground.position.y = -0.2;
      ground.receiveShadow = true;
      this.scene.add(ground);

      // Đường nhựa nội bộ & vỉa hè nổi nhẹ
      const roadMat = new THREE.MeshStandardMaterial({ color: 0x121b18, roughness: 0.92 });
      const curbMat = new THREE.MeshStandardMaterial({ color: 0x263932, roughness: 0.88 });
      const roadH = new THREE.Mesh(new THREE.BoxGeometry(25, 0.04, 2.1), roadMat);
      roadH.position.set(0, 0.02, 0.5);
      roadH.receiveShadow = true;
      const roadV = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.04, 22), roadMat);
      roadV.position.set(-1.5, 0.02, 0);
      roadV.receiveShadow = true;
      const plaza = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.03, 5.2), curbMat);
      plaza.position.set(-5.8, 0.015, 0.2);
      plaza.receiveShadow = true;
      this.scene.add(roadH, roadV, plaza);

      // Đèn đường sân trường & Cây xanh nhiều tầng
      [[-2.8, -2.5], [-2.8, 3.2], [0.2, -2.5], [0.2, 3.2], [4.4, -1.6], [4.4, 2.4]].forEach(([lx, lz]) => {
        this.makeLampPost(lx, lz);
      });
      [
        [-3.4, -3.0, 0.95], [-3.4, 2.2, 1.05], [-5.2, -1.4, 0.85], [-5.2, 1.9, 0.9],
        [0.4, -1.8, 1.0], [3.6, -6.2, 1.1], [3.4, 1.9, 0.95], [7.2, 2.2, 1.05]
      ].forEach(([tx, tz, sc]) => {
        this.scene.add(this.makeTree(tx, tz, sc));
      });

      // Vòng sáng định vị tòa nhà đang chọn
      this.selectRing = new THREE.Mesh(
        new THREE.RingGeometry(0.88, 1.0, 40),
        new THREE.MeshBasicMaterial({ color: 0x7cc4b5, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
      );
      this.selectRing.rotation.x = -Math.PI / 2;
      this.selectRing.position.set(-6.5, 0.06, -4.4);
      this.selectRing.scale.setScalar(3.3);
      this.scene.add(this.selectRing);

      // 1. TÒA KTX NỮ CHỮ L (4 TẦNG) + Tum mái + Bồn nước + Phòng 404 góc tầng 4
      const ktxNu = new THREE.Group();
      const nuA = this.makeDormBlock(5.4, 2.8, 1.9, matDorm, matRoof);
      nuA.position.set(-6.5, 0, -5.4);
      const nuB = this.makeDormBlock(1.9, 2.8, 4.4, matDorm, matRoof);
      nuB.position.set(-8.25, 0, -3.65);

      const tumNu = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 1.1), matRoof);
      tumNu.position.set(-8.25, 3.05, -5.4);
      const tankNu1 = this.makeWaterTank(-7.2, 3.12, -5.4);
      const tankNu2 = this.makeWaterTank(-6.5, 3.12, -5.4);

      // Ô cửa sổ tầng 4 góc 404 hắt sáng dịu nhẹ
      const glow404 = new THREE.Mesh(
        new THREE.PlaneGeometry(0.46, 0.28),
        new THREE.MeshBasicMaterial({ color: 0x9de7d7 })
      );
      glow404.position.set(-4.1, 2.38, -4.44);
      const light404 = new THREE.PointLight(0x7cc4b5, 0.7, 3.2);
      light404.position.set(-4.1, 2.38, -4.1);

      ktxNu.add(nuA, nuB, tumNu, tankNu1, tankNu2, glow404, light404);
      this.addBuilding(ktxNu, "ktx_nu", new THREE.Vector3(-6.4, 1.3, -4.6), 0.72, new THREE.Vector3(-6.8, 0.06, -4.8), 3.6);

      // 2. TÒA KTX NAM CHỮ L (4 TẦNG)
      const ktxNam = new THREE.Group();
      const namA = this.makeDormBlock(5.2, 2.8, 1.9, matDorm, matRoof);
      namA.position.set(-6.4, 0, 5.4);
      const namB = this.makeDormBlock(1.9, 2.8, 4.2, matDorm, matRoof);
      namB.position.set(-8.05, 0, 3.7);
      const tumNam = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 1.1), matRoof);
      tumNam.position.set(-8.05, 3.05, 5.4);
      const tankNam = this.makeWaterTank(-6.8, 3.12, 5.4);

      ktxNam.add(namA, namB, tumNam, tankNam);
      this.addBuilding(ktxNam, "ktx_nam", new THREE.Vector3(-6.4, 1.3, 4.6), 1.25, new THREE.Vector3(-6.7, 0.06, 4.8), 3.5);

      // 3. VĂN PHÒNG QUẢN LÝ KTX
      const bql = new THREE.Group();
      const bqlBody = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.25, 1.9), matConcrete);
      bqlBody.position.set(-4.0, 0.625, 0.5);
      const bqlCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.6), matRoof);
      bqlCanopy.position.set(-4.0, 1.0, 1.6);
      const bqlWin = new THREE.Mesh(
        new THREE.PlaneGeometry(1.4, 0.45),
        new THREE.MeshBasicMaterial({ color: 0x6ba698 })
      );
      bqlWin.position.set(-4.0, 0.68, 1.46);
      bql.add(bqlBody, bqlCanopy, bqlWin);
      this.addBuilding(bql, "bql", new THREE.Vector3(-4.0, 0.7, 0.5), 0.92, new THREE.Vector3(-4.0, 0.06, 0.5), 2.1);

      // 4. CĂN TIN TRƯỜNG (Mái hiên + Cửa kính ấm + Bàn ghế ngoài sân)
      const cantin = new THREE.Group();
      const ctBody = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.5, 2.7), matConcrete);
      ctBody.position.set(1.6, 0.75, -5.2);
      const ctRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 3.2), matRoof);
      ctRoof.position.set(1.6, 1.52, -5.0);
      const ctGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(2.5, 0.78),
        new THREE.MeshBasicMaterial({ color: 0xd6b06b })
      );
      ctGlass.position.set(1.6, 0.68, -3.84);
      const ctLight = new THREE.PointLight(0xd9b06c, 0.85, 4.2);
      ctLight.position.set(1.6, 0.9, -3.3);
      [0.8, 1.6, 2.4].forEach((bx) => {
        const tbl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.45), matRoof);
        tbl.position.set(bx, 0.15, -3.15);
        cantin.add(tbl);
      });
      cantin.add(ctBody, ctRoof, ctGlass, ctLight);
      this.addBuilding(cantin, "cantin", new THREE.Vector3(1.6, 0.8, -5.0), 0.48, new THREE.Vector3(1.6, 0.06, -4.9), 2.6);

      // 5. KHU THỂ CHẤT, HỒ BƠI & SÂN BÓNG RỔ / PICKLEBALL
      const sport = new THREE.Group();
      const gymBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.4, 3.2), matConcrete);
      gymBase.position.set(2.2, 0.7, 5.6);
      const gymArch = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 1.6, 4.2, 16, 1, false, 0, Math.PI),
        matRoof
      );
      gymArch.rotation.z = Math.PI / 2;
      gymArch.rotation.x = -Math.PI / 2;
      gymArch.scale.set(1, 1, 0.55);
      gymArch.position.set(2.2, 1.4, 5.6);

      const court = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.05, 2.8),
        new THREE.MeshStandardMaterial({ map: texCourt, roughness: 0.88 })
      );
      court.position.set(6.4, 0.03, 3.0);

      const poolRim = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.14, 2.4), matConcrete);
      poolRim.position.set(6.5, 0.07, 6.1);
      this.poolMesh = new THREE.Mesh(
        new THREE.BoxGeometry(3.1, 0.16, 2.0),
        new THREE.MeshStandardMaterial({
          color: 0x3b8679, emissive: 0x265c52, emissiveIntensity: 0.7, roughness: 0.14, metalness: 0.1
        })
      );
      this.poolMesh.position.set(6.5, 0.08, 6.1);
      sport.add(gymBase, gymArch, court, poolRim, this.poolMesh);
      this.addBuilding(sport, "sport", new THREE.Vector3(4.3, 0.9, 5.2), -0.45, new THREE.Vector3(4.4, 0.06, 5.2), 4.0);

      // 6. DÃY CÁC TÒA GIẢNG ĐƯỜNG 7 TẦNG + BIỂN EXIT TẦNG 4
      const academic = new THREE.Group();
      [[6.6, -5.0], [10.0, -5.0], [7.2, -0.6], [10.4, -0.2]].forEach(([ax, az]) => {
        const tower = this.makeDormBlock(2.4, 4.4, 2.6, matAcad, matRoof);
        tower.position.set(ax, 0, az);
        const exitDot = new THREE.Mesh(
          new THREE.PlaneGeometry(0.32, 0.16),
          new THREE.MeshBasicMaterial({ color: 0x8be6d3 })
        );
        exitDot.position.set(ax, 2.45, az + 1.31);
        academic.add(tower, exitDot);
      });
      this.addBuilding(academic, "academic", new THREE.Vector3(8.5, 2.0, -2.7), -0.58, new THREE.Vector3(8.5, 0.06, -2.7), 4.2);

      // 7. CỔNG TRƯỜNG & NHÀ VỆ SINH MỞ 24/24
      const wc = new THREE.Group();
      const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.0, 0.45), matConcrete);
      pillarL.position.set(-2.9, 1.0, 9.6);
      const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.0, 0.45), matConcrete);
      pillarR.position.set(0.1, 1.0, 9.6);
      const archTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 0.55), matRoof);
      archTop.position.set(-1.4, 2.1, 9.6);
      const guardHouse = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), matConcrete);
      guardHouse.position.set(-3.9, 0.55, 9.4);

      const wcPavilion = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.4), matConcrete);
      wcPavilion.position.set(3.2, 0.5, -1.8);
      const wcSign = new THREE.Mesh(
        new THREE.PlaneGeometry(0.4, 0.18),
        new THREE.MeshBasicMaterial({ color: 0x7cc4b5 })
      );
      wcSign.position.set(3.2, 0.8, -1.09);

      wc.add(pillarL, pillarR, archTop, guardHouse, wcPavilion, wcSign);
      this.addBuilding(wc, "wc", new THREE.Vector3(0.4, 0.8, 4.4), 0.18, new THREE.Vector3(-1.4, 0.06, 9.4), 2.5);
    }

    focusZone(zoneId) {
      const info = this.zoneFocusMap[zoneId];
      if (!info) return;
      this.desiredLook.copy(info.look);
      this.desiredAngle = info.angle;
      if (this.selectRing && info.ringPos) {
        this.selectRing.position.copy(info.ringPos);
        this.selectRing.scale.setScalar(info.ringScale || 2.8);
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

        const radius = 14.2;
        this.camera.position.set(
          this.camLook.x + Math.sin(this.angle) * radius,
          9.6,
          this.camLook.z + Math.cos(this.angle) * radius
        );
        this.camera.lookAt(this.camLook);

        if (this.poolMesh) {
          this.poolMesh.material.emissiveIntensity = 0.58 + Math.sin(t * 1.6) * 0.14;
        }
        if (this.selectRing) {
          this.selectRing.material.opacity = 0.48 + Math.sin(t * 2.4) * 0.22;
        }
        this.renderer.render(this.scene, this.camera);
      };
      tick();
    }
  }

  /* ========================================================================
     2. MÔ HÌNH 3D THANG MÁY TẦNG 4 & BIỂN EXIT XANH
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
      this.scene.fog = new THREE.FogExp2(0x060c0a, 0.11);

      this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.05, 35);
      this.camera.position.set(0, 1.55, 0.38);

      const metal = new THREE.MeshStandardMaterial({ color: 0x2a3833, metalness: 0.78, roughness: 0.28 });
      const floorMat = new THREE.MeshStandardMaterial({ color: 0x18221f, roughness: 0.75 });
      const railMat = new THREE.MeshStandardMaterial({ color: 0x8ea39b, metalness: 0.85, roughness: 0.25 });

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

      // Tay vịn inox bên trong cabin thang máy
      const railL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.7, 8), railMat);
      railL.rotation.x = Math.PI / 2;
      railL.position.set(-0.92, 0.92, 0);
      const railR = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.7, 8), railMat);
      railR.rotation.x = Math.PI / 2;
      railR.position.set(0.92, 0.92, 0);
      const railB = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.8, 8), railMat);
      railB.rotation.z = Math.PI / 2;
      railB.position.set(0, 0.92, 0.96);
      this.scene.add(railL, railR, railB);

      // Bảng nút bấm thang máy (nút tầng 4 sáng xanh)
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.04), metal);
      panel.position.set(0.78, 1.15, -0.98);
      const btn4 = new THREE.Mesh(
        new THREE.CircleGeometry(0.025, 12),
        new THREE.MeshBasicMaterial({ color: 0x7cc4b5 })
      );
      btn4.position.set(0.78, 1.22, -0.958);
      this.scene.add(panel, btn4);

      // Cửa thang máy mở hé nhìn ra hành lang tầng 4 tối
      const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.2, 0.06), metal);
      doorL.position.set(-0.78, 1.1, -1.05);
      const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.2, 0.06), metal);
      doorR.position.set(0.78, 1.1, -1.05);
      this.scene.add(doorL, doorR);

      // Hành lang giảng đường tầng 4 ngoài cửa
      const hallFloor = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.1, 10.0), floorMat);
      hallFloor.position.set(0, -0.05, -6.0);
      const hallWallL = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 2.8, 10.0),
        new THREE.MeshStandardMaterial({ color: 0x1d2c27 })
      );
      hallWallL.position.set(-1.8, 1.35, -6.0);
      const hallWallR = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 2.8, 10.0),
        new THREE.MeshStandardMaterial({ color: 0x1d2c27 })
      );
      hallWallR.position.set(1.8, 1.35, -6.0);
      this.scene.add(hallFloor, hallWallL, hallWallR);

      const exitTex = makeCampusTex("exit");
      const exitSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.32, 0.08),
        new THREE.MeshStandardMaterial({
          map: exitTex, emissive: 0x519388, emissiveMap: exitTex, emissiveIntensity: 1.05
        })
      );
      exitSign.position.set(0, 2.25, -4.6);
      this.scene.add(exitSign);

      this.scene.add(new THREE.AmbientLight(0x3f5d54, 0.78));
      const cabLight = new THREE.PointLight(0xb5cbbf, 1.0, 5);
      cabLight.position.set(0, 2.28, 0.1);
      const exitLight = new THREE.PointLight(0x7cc4b5, 1.45, 8);
      exitLight.position.set(0, 2.0, -4.4);
      this.scene.add(cabLight, exitLight);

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
          0.38 - Math.cos(this.yaw) * 3.0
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