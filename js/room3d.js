/* ==========================================================================
   MÔ HÌNH 3D PHÒNG 404 CHÂN THỰC CAO (THREE.JS)
   Nâng cấp: CubeCamera phản chiếu gương Khu A, bumpMap vật liệu, trần nhà
   1 chiều, thang leo giường tầng, chăn gập, rèm xếp nếp, ống nước bồn rửa,
   tủ đồ có tay nắm/khe gió và khử sạch sọc shadow.
   ========================================================================== */

(function () {
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function makeTexture(type) {
    const canvas = document.createElement("canvas");
    const size = 512;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    if (type === "tile") {
      ctx.fillStyle = "#1f2b27";
      ctx.fillRect(0, 0, size, size);
      const step = 128;
      for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
          const s = 32 + Math.floor(Math.random() * 8);
          ctx.fillStyle = `rgb(${s}, ${s + 11}, ${s + 8})`;
          ctx.fillRect(x + 3, y + 3, step - 6, step - 6);
          // Vệt phản quang nhẹ trên gạch men
          ctx.fillStyle = "rgba(181, 203, 191, 0.03)";
          ctx.fillRect(x + 6, y + 6, step - 16, 18);
        }
      }
      ctx.strokeStyle = "#101715";
      ctx.lineWidth = 3;
      for (let i = 0; i <= size; i += step) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
      }
    } else if (type === "wall") {
      ctx.fillStyle = "#2b3a34";
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 4500; i++) {
        const a = 0.015 + Math.random() * 0.03;
        ctx.fillStyle = Math.random() > 0.5 ? `rgba(181,203,191,${a})` : `rgba(7,12,11,${a})`;
        ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
      }
    } else if (type === "wood") {
      ctx.fillStyle = "#473524";
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 3) {
        const t = 46 + Math.floor(Math.sin(y * 0.14) * 7 + Math.random() * 6);
        ctx.fillStyle = `rgb(${t + 22}, ${t + 7}, ${t - 7})`;
        ctx.fillRect(0, y, size, 2);
      }
    } else if (type === "mat") {
      ctx.fillStyle = "#6a593d";
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? "rgba(199,166,108,0.22)" : "rgba(35,30,26,0.24)";
        ctx.fillRect(0, y, size, 2);
      }
      ctx.strokeStyle = "rgba(30,24,18,0.22)";
      for (let x = 0; x < size; x += 24) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
      }
    } else if (type === "plaque404") {
      ctx.fillStyle = "#18221e";
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = "#7cc4b5";
      ctx.lineWidth = 14;
      ctx.strokeRect(24, 24, size - 48, size - 48);
      ctx.fillStyle = "#d7e2e0";
      ctx.font = "bold 170px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("404", size / 2, size / 2);
    } else if (type === "exit") {
      ctx.fillStyle = "#0e2b25";
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = "#7cc4b5";
      ctx.lineWidth = 16;
      ctx.strokeRect(20, 20, size - 40, size - 40);
      ctx.fillStyle = "#9de7d7";
      ctx.font = "bold 148px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("EXIT", size / 2, size / 2);
    } else if (type === "phone") {
      ctx.fillStyle = "#0c1714";
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = "#7cc4b5";
      ctx.font = "bold 100px monospace";
      ctx.textAlign = "center";
      ctx.fillText("22:05", size / 2, 220);
      ctx.fillStyle = "#b5cbbf";
      ctx.font = "38px sans-serif";
      ctx.fillText("Thứ Ba · 24/12", size / 2, 300);
    } else if (type === "fabric") {
      ctx.fillStyle = "#3c544b";
      ctx.fillRect(0, 0, size, size);
      for (let x = 0; x < size; x += 24) {
        const g = ctx.createLinearGradient(x, 0, x + 24, 0);
        g.addColorStop(0, "rgba(7,12,11,0.38)");
        g.addColorStop(0.5, "rgba(181,203,191,0.14)");
        g.addColorStop(1, "rgba(7,12,11,0.38)");
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, 24, size);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    if (type === "tile" || type === "wall") {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 3);
    }
    return tex;
  }

  class Room404Scene {
    constructor(canvas, wrap, fallbackEl, onHotspotSelect) {
      this.canvas = canvas;
      this.wrap = wrap;
      this.fallbackEl = fallbackEl;
      this.onHotspotSelect = onHotspotSelect;

      this.isVisible = true;
      this.isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
      this.orbitLocked = false;
      this.navMode = "orbit";
      this.lightMode = "noel";

      this.interactives = [];
      this.fairyLights = [];
      this.rainPoints = null;
      this.dustPoints = null;
      this.mirrorCubeCam = null;
      this.needMirrorRefresh = true;

      this.doorState = "ajar";
      this.doorTargetAngle = 0.28;
      this.curtainClosed = false;
      this.curtainProgress = 0;

      this.defaultPreset = { pos: [3.9, 3.6, 5.2], target: [0.0, 1.0, -0.4] };
      this.target = new THREE.Vector3(0, 1.0, -0.4);
      this.desiredTarget = new THREE.Vector3(0, 1.0, -0.4);
      this.spherical = { radius: 6.8, theta: 0.62, phi: 1.05 };
      this.desiredSpherical = { radius: 6.8, theta: 0.62, phi: 1.05 };

      this.fpsPos = new THREE.Vector3(0.0, 1.62, 2.35);
      this.fpsDesiredPos = new THREE.Vector3(0.0, 1.62, 2.35);
      this.fpsYaw = 0.0;
      this.fpsPitch = -0.08;
      this.fpsDesiredYaw = 0.0;
      this.fpsDesiredPitch = -0.08;
      this.moveKeys = { fwd: false, back: false, left: false, right: false };

      this.pointer = { down: false, x: 0, y: 0, moved: 0, pinchDist: 0 };
      this.mouseNDC = new THREE.Vector2(0, 0);

      this.init();
    }

    init() {
      if (typeof THREE === "undefined") {
        this.showFallback();
        return;
      }

      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: this.canvas,
          antialias: true,
          powerPreference: "high-performance"
        });
      } catch (e) {
        this.showFallback();
        return;
      }

      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isTouchDevice ? 1.5 : 1.85));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x050908);
      this.scene.fog = new THREE.FogExp2(0x060b0a, 0.036);

      this.camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 65);
      this.raycaster = new THREE.Raycaster();
      this.clock = new THREE.Clock();

      this.buildMaterials();
      this.buildRoomArchitecture();
      this.buildBunksAndFurniture();
      this.buildChristmasMat();
      this.buildZoneA();
      this.buildCorridorCorner();
      this.buildAtmosphereLights();
      this.setPreset(this.defaultPreset);
      this.applyLightMode("noel");

      this.resize();
      this.bindControls();
      this.setupObserver();
      this.startLoop();
    }

    showFallback() {
      if (this.canvas) this.canvas.hidden = true;
      if (this.fallbackEl) this.fallbackEl.hidden = false;
    }

    buildMaterials() {
      this.texTile = makeTexture("tile");
      this.texWall = makeTexture("wall");
      this.texWood = makeTexture("wood");
      this.texMat = makeTexture("mat");
      this.tex404 = makeTexture("plaque404");
      this.texExit = makeTexture("exit");
      this.texPhone = makeTexture("phone");
      this.texFabric = makeTexture("fabric");

      this.matFloor = new THREE.MeshStandardMaterial({
        map: this.texTile,
        bumpMap: this.texTile,
        bumpScale: 0.018,
        roughness: 0.56,
        metalness: 0.12
      });

      this.matWall = new THREE.MeshStandardMaterial({
        map: this.texWall,
        bumpMap: this.texWall,
        bumpScale: 0.012,
        roughness: 0.92,
        metalness: 0.02
      });

      this.matTrim = new THREE.MeshStandardMaterial({
        color: 0x16221e,
        roughness: 0.72,
        metalness: 0.1
      });

      this.matIron = new THREE.MeshStandardMaterial({
        color: 0x202a27,
        roughness: 0.42,
        metalness: 0.55
      });

      this.matWood = new THREE.MeshStandardMaterial({
        map: this.texWood,
        bumpMap: this.texWood,
        bumpScale: 0.015,
        roughness: 0.74,
        metalness: 0.05
      });

      this.matLocker = new THREE.MeshStandardMaterial({
        color: 0x283e36,
        roughness: 0.58,
        metalness: 0.28
      });
    }

    tagInteractive(mesh, hotspotKey) {
      mesh.userData.hotspotKey = hotspotKey;
      mesh.traverse((child) => {
        child.userData.hotspotKey = hotspotKey;
      });
      this.interactives.push(mesh);
    }

    buildRoomArchitecture() {
      const floor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.1, 9.0), this.matFloor);
      floor.position.set(0, -0.05, -0.9);
      floor.receiveShadow = true;
      this.scene.add(floor);

      // Trần nhà 1 chiều (FrontSide hướng xuống): nhìn từ trên cao vẫn xuyên thấy phòng, nhìn từ trong lên thấy trần thật!
      const ceiling = new THREE.Mesh(
        new THREE.PlaneGeometry(5.3, 9.1),
        new THREE.MeshStandardMaterial({ color: 0x22302b, roughness: 0.95, side: THREE.FrontSide })
      );
      ceiling.rotation.x = Math.PI / 2;
      ceiling.position.set(0, 3.0, -0.9);
      this.scene.add(ceiling);

      // Máng đèn tuýp đôi gắn trần
      const fixture = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 1.35), this.matIron);
      fixture.position.set(0, 2.97, -0.1);
      this.tubeBulbMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 1.26, 10),
        new THREE.MeshStandardMaterial({ color: 0xd7e2e0, emissive: 0x99bdb4, emissiveIntensity: 0.05 })
      );
      this.tubeBulbMesh.rotation.x = Math.PI / 2;
      this.tubeBulbMesh.position.set(0, 2.93, -0.1);
      this.scene.add(fixture, this.tubeBulbMesh);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 9.0), this.matWall);
      rightWall.position.set(2.67, 1.5, -0.9);
      rightWall.receiveShadow = true;
      this.scene.add(rightWall);

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.34, 3.0, 0.14), this.matWall);
      backWall.position.set(0, 1.5, -5.45);
      backWall.receiveShadow = true;
      this.scene.add(backWall);

      // Len chân tường chạy dọc phòng (tạo độ khối kiến trúc)
      const baseR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 9.0), this.matTrim);
      baseR.position.set(2.58, 0.06, -0.9);
      const baseB = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 0.04), this.matTrim);
      baseB.position.set(0, 0.06, -5.36);
      const baseL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 9.0), this.matTrim);
      baseL.position.set(-2.58, 0.06, -0.9);
      this.scene.add(baseR, baseB, baseL);

      // Ổ cắm điện tường phải
      const outlet = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.11, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x9aa8a2, roughness: 0.4 })
      );
      outlet.position.set(2.59, 0.72, -0.2);
      this.scene.add(outlet);

      // Tường trái chừa khung Cửa sổ tầng 4
      const leftWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 2.7), this.matWall);
      leftWallBack.position.set(-2.67, 1.5, -4.05);
      leftWallBack.receiveShadow = true;
      const leftWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 2.4), this.matWall);
      leftWallFront.position.set(-2.67, 1.5, 2.45);
      leftWallFront.receiveShadow = true;
      const winBottom = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 3.95), this.matWall);
      winBottom.position.set(-2.67, 0.425, -0.75);
      winBottom.receiveShadow = true;
      const winTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 3.95), this.matWall);
      winTop.position.set(-2.67, 2.68, -0.75);
      winTop.receiveShadow = true;
      this.scene.add(leftWallBack, leftWallFront, winBottom, winTop);

      // Cửa sổ + Bệ gỗ + Rèm nếp gấp + Búp bê chi tiết
      const windowGroup = new THREE.Group();
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 3.94), this.matWood);
      sill.position.set(-2.56, 0.87, -0.75);
      sill.castShadow = true;
      sill.receiveShadow = true;
      windowGroup.add(sill);

      [-2.68, -1.4, -0.1, 1.2].forEach((zPos) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.52, 0.06), this.matIron);
        bar.position.set(-2.64, 1.62, zPos);
        bar.castShadow = true;
        windowGroup.add(bar);
      });
      const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 3.9), this.matIron);
      midBar.position.set(-2.64, 1.65, -0.75);
      windowGroup.add(midBar);

      const hinge = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.14, 0.04),
        new THREE.MeshStandardMaterial({ color: 0xa2b8b0, metalness: 0.85, roughness: 0.25 })
      );
      hinge.position.set(-2.6, 2.22, -2.55);
      windowGroup.add(hinge);

      const glassPane = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 1.48, 3.84),
        new THREE.MeshPhysicalMaterial({
          color: 0x162b26, transparent: true, opacity: 0.36, roughness: 0.1, metalness: 0.15
        })
      );
      glassPane.position.set(-2.66, 1.62, -0.75);
      windowGroup.add(glassPane);

      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 4.1, 8), this.matIron);
      rod.rotation.x = Math.PI / 2;
      rod.position.set(-2.5, 2.38, -0.75);
      windowGroup.add(rod);

      const curtainMat = new THREE.MeshStandardMaterial({
        map: this.texFabric,
        bumpMap: this.texFabric,
        bumpScale: 0.025,
        roughness: 0.92,
        side: THREE.DoubleSide
      });
      this.curtainLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.64, 1.98), curtainMat);
      this.curtainLeft.position.set(-2.5, 1.56, -2.42);
      this.curtainLeft.scale.z = 0.24;

      this.curtainRight = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.64, 1.98), curtainMat);
      this.curtainRight.position.set(-2.5, 1.56, 0.92);
      this.curtainRight.scale.z = 0.24;
      windowGroup.add(this.curtainLeft, this.curtainRight);

      // Búp bê trên bệ cửa sổ (chi tiết váy, cổ áo, tay, mái tóc)
      const dollGroup = new THREE.Group();
      const dollSkirt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.1, 0.18, 14),
        new THREE.MeshStandardMaterial({ color: 0x455853, roughness: 0.85 })
      );
      dollSkirt.position.y = 0.09;
      const dollTorso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.045, 0.09, 12),
        new THREE.MeshStandardMaterial({ color: 0x6c7f79, roughness: 0.82 })
      );
      dollTorso.position.y = 0.21;
      const dollHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xc2cbc7, roughness: 0.65 })
      );
      dollHead.position.y = 0.295;
      const dollHair = new THREE.Mesh(
        new THREE.SphereGeometry(0.056, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
        new THREE.MeshStandardMaterial({ color: 0x161310, roughness: 0.9 })
      );
      dollHair.position.y = 0.302;
      [-0.05, 0.05].forEach((ax) => {
        const arm = new THREE.Mesh(
          new THREE.CylinderGeometry(0.013, 0.011, 0.12, 8),
          new THREE.MeshStandardMaterial({ color: 0xc2cbc7, roughness: 0.7 })
        );
        arm.position.set(ax, 0.19, 0.01);
        arm.rotation.z = ax < 0 ? 0.18 : -0.18;
        dollGroup.add(arm);
      });
      dollGroup.add(dollSkirt, dollTorso, dollHead, dollHair);
      dollGroup.position.set(-2.52, 0.91, -2.05);
      dollGroup.rotation.y = Math.PI * 0.38;
      windowGroup.add(dollGroup);

      // Cảnh đêm ngoài cửa sổ tầng 4
      const outsideBackdrop = new THREE.Mesh(
        new THREE.PlaneGeometry(7.6, 4.6),
        new THREE.MeshBasicMaterial({ color: 0x050908 })
      );
      outsideBackdrop.position.set(-5.8, 1.3, -0.75);
      outsideBackdrop.rotation.y = Math.PI / 2;
      this.scene.add(outsideBackdrop);

      for (let i = 0; i < 7; i++) {
        const distantWin = new THREE.Mesh(
          new THREE.PlaneGeometry(0.28, 0.16),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x3b695e : 0x5c4b30 })
        );
        distantWin.position.set(-5.7, 0.55 + (i % 3) * 0.65, -2.3 + i * 0.56);
        distantWin.rotation.y = Math.PI / 2;
        this.scene.add(distantWin);
      }

      const rainCount = 140;
      const rainPos = new Float32Array(rainCount * 3);
      for (let i = 0; i < rainCount; i++) {
        rainPos[i * 3] = -3.0 - Math.random() * 2.2;
        rainPos[i * 3 + 1] = Math.random() * 3.2;
        rainPos[i * 3 + 2] = -2.8 + Math.random() * 4.2;
      }
      const rainGeo = new THREE.BufferGeometry();
      rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
      this.rainPoints = new THREE.Points(
        rainGeo,
        new THREE.PointsMaterial({ color: 0x8fb5aa, size: 0.03, transparent: true, opacity: 0.55 })
      );
      this.scene.add(this.rainPoints);

      this.tagInteractive(windowGroup, "window_doll");
      this.scene.add(windowGroup);

      // Tường trước & Cửa gỗ Phòng 404 có khung bao cửa
      const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(2.05, 3.0, 0.14), this.matWall);
      frontLeft.position.set(-1.58, 1.5, 3.6);
      const frontRight = new THREE.Mesh(new THREE.BoxGeometry(2.05, 3.0, 0.14), this.matWall);
      frontRight.position.set(1.58, 1.5, 3.6);
      const frontTop = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.85, 0.14), this.matWall);
      frontTop.position.set(0, 2.58, 3.6);
      this.scene.add(frontLeft, frontRight, frontTop);

      this.doorGroup = new THREE.Group();
      const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.12, 0.06), this.matWood);
      doorLeaf.position.set(0.53, 1.06, 0);
      doorLeaf.castShadow = true;

      const doorPlaque = new THREE.Mesh(
        new THREE.PlaneGeometry(0.24, 0.24),
        new THREE.MeshStandardMaterial({ map: this.tex404, roughness: 0.4 })
      );
      doorPlaque.position.set(0.53, 1.56, 0.036);

      const knob = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xa4b3ac, metalness: 0.85, roughness: 0.22 })
      );
      knob.position.set(0.95, 1.0, 0.045);

      this.doorGroup.add(doorLeaf, doorPlaque, knob);
      this.doorGroup.position.set(-0.53, 0, 3.6);
      this.doorGroup.rotation.y = this.doorTargetAngle;
      this.tagInteractive(this.doorGroup, "door_404");
      this.scene.add(this.doorGroup);

      // 13 đôi dép ở cửa
      const slipperMatA = new THREE.MeshStandardMaterial({ color: 0x263833, roughness: 0.85 });
      const slipperMatB = new THREE.MeshStandardMaterial({ color: 0x4b4036, roughness: 0.85 });
      for (let i = 0; i < 13; i++) {
        const pair = new THREE.Group();
        const m = i % 2 === 0 ? slipperMatA : slipperMatB;
        const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.21), m);
        const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.21), m);
        s1.position.x = -0.05;
        s2.position.x = 0.05;
        pair.add(s1, s2);
        const side = i < 7 ? -1 : 1;
        const idx = i < 7 ? i : i - 7;
        pair.position.set(side * (0.72 + (idx % 2) * 0.24), 0.015, 2.35 + Math.floor(idx / 2) * 0.28);
        pair.rotation.y = side * 0.2 + (Math.random() - 0.5) * 0.25;
        this.scene.add(pair);
      }
    }

    createBunkUnit(xPos, zPos, options) {
      const group = new THREE.Group();
      const w = 0.98;
      const l = 1.98;
      const h = 1.98;
      const innerSide = xPos < 0 ? w / 2 : -w / 2;

      // 4 trụ khung thép vuông
      [[-w / 2, -l / 2], [w / 2, -l / 2], [-w / 2, l / 2], [w / 2, l / 2]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.048, h, 0.048), this.matIron);
        post.position.set(px, h / 2, pz);
        post.castShadow = true;
        group.add(post);
      });

      // Khung thành giường 2 tầng
      [0.38, 1.42].forEach((yLvl) => {
        const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, l), this.matWood);
        base.position.set(0, yLvl, 0);
        base.castShadow = true;
        base.receiveShadow = true;
        group.add(base);
      });

      // Lan can ống thanh mảnh có trụ dọc (thay cho tấm khối phẳng cũ)
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 1.32), this.matIron);
      railTop.position.set(innerSide, 1.72, 0);
      group.add(railTop);
      [-0.62, -0.2, 0.2, 0.62].forEach((rz) => {
        const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.28, 0.024), this.matIron);
        vBar.position.set(innerSide, 1.58, rz);
        group.add(vBar);
      });

      // Thang leo giường tầng
      const ladderZ = zPos < 0 ? 0.82 : -0.82;
      [-0.14, 0.14].forEach((dz) => {
        const lPole = new THREE.Mesh(new THREE.BoxGeometry(0.028, 1.45, 0.028), this.matIron);
        lPole.position.set(innerSide, 0.72, ladderZ + dz);
        group.add(lPole);
      });
      [0.38, 0.72, 1.06, 1.38].forEach((ry) => {
        const rung = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.28), this.matIron);
        rung.position.set(innerSide, ry, ladderZ);
        group.add(rung);
      });

      // Nệm + chăn gập + gối tầng dưới
      const bMat = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.08, 0.085, l - 0.08),
        new THREE.MeshStandardMaterial({ color: 0xb2c3bc, roughness: 0.9 })
      );
      bMat.position.set(0, 0.448, 0);
      bMat.receiveShadow = true;
      const bBlanket = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.05, 0.045, 1.18),
        new THREE.MeshStandardMaterial({ color: options.bottomColor, roughness: 0.88 })
      );
      bBlanket.position.set(0, 0.5, -options.bottomPillowZ * 0.42);
      bBlanket.castShadow = true;
      const bPillow = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.075, 0.26),
        new THREE.MeshStandardMaterial({ color: 0xd7e2e0, roughness: 0.9 })
      );
      bPillow.position.set(0, 0.52, options.bottomPillowZ);
      group.add(bMat, bBlanket, bPillow);

      // Tầng trên: nếu là Giường Trống thì hiện nan dát gỗ + nệm cuộn mỏng
      if (options.isEmptyTop) {
        for (let sz = -0.82; sz <= 0.82; sz += 0.22) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.015, 0.1), this.matWood);
          slat.position.set(0, 1.455, sz);
          group.add(slat);
        }
        const rolled = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.72, 14),
          new THREE.MeshStandardMaterial({ color: 0x3b4843, roughness: 0.9 })
        );
        rolled.rotation.z = Math.PI / 2;
        rolled.position.set(0, 1.56, 0.65);
        group.add(rolled);
      } else {
        const tMat = new THREE.Mesh(
          new THREE.BoxGeometry(w - 0.08, 0.085, l - 0.08),
          new THREE.MeshStandardMaterial({ color: 0xb2c3bc, roughness: 0.9 })
        );
        tMat.position.set(0, 1.488, 0);
        tMat.receiveShadow = true;
        const tBlanket = new THREE.Mesh(
          new THREE.BoxGeometry(w - 0.05, 0.045, 1.18),
          new THREE.MeshStandardMaterial({ color: options.topColor, roughness: 0.86 })
        );
        tBlanket.position.set(0, 1.54, -options.topPillowZ * 0.42);
        tBlanket.castShadow = true;
        const tPillow = new THREE.Mesh(
          new THREE.BoxGeometry(0.48, 0.075, 0.26),
          new THREE.MeshStandardMaterial({ color: 0xd7e2e0, roughness: 0.9 })
        );
        tPillow.position.set(0, 1.56, options.topPillowZ);
        group.add(tMat, tBlanket, tPillow);
      }

      group.position.set(xPos, 0, zPos);
      return group;
    }

    createLocker(lx, lz, faceAngle) {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.78, 0.46), this.matLocker);
      body.position.y = 0.89;
      body.castShadow = true;
      body.receiveShadow = true;

      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.015, 1.68, 0.02), this.matIron);
      seam.position.set(0, 0.89, 0.232);

      [-0.06, 0.06].forEach((hx) => {
        const handle = new THREE.Mesh(
          new THREE.BoxGeometry(0.015, 0.12, 0.025),
          new THREE.MeshStandardMaterial({ color: 0x9aa8a2, metalness: 0.8, roughness: 0.3 })
        );
        handle.position.set(hx, 0.94, 0.24);
        grp.add(handle);
      });

      grp.add(body, seam);
      grp.position.set(lx, 0, lz);
      grp.rotation.y = faceAngle;
      return grp;
    }

    buildBunksAndFurniture() {
      const bunkLeftInner = this.createBunkUnit(-2.04, -1.35, {
        topColor: 0x455a53, bottomColor: 0x5c4536, topPillowZ: -0.74, bottomPillowZ: -0.74, isEmptyTop: false
      });
      this.tagInteractive(bunkLeftInner, "bed_1");
      this.scene.add(bunkLeftInner);

      const bunkLeftOuter = this.createBunkUnit(-2.04, 0.9, {
        bottomColor: 0x3b5851, bottomPillowZ: 0.72, isEmptyTop: true
      });
      this.tagInteractive(bunkLeftOuter, "bed_empty");
      this.scene.add(bunkLeftOuter);

      const bunkRightInner = this.createBunkUnit(2.04, -1.35, {
        topColor: 0x825e68, bottomColor: 0x62535a, topPillowZ: 0.72, bottomPillowZ: -0.72, isEmptyTop: false
      });
      this.tagInteractive(bunkRightInner, "bed_wall");
      this.scene.add(bunkRightInner);

      const bunkRightOuter = this.createBunkUnit(2.04, 0.9, {
        topColor: 0x3e4d48, bottomColor: 0x2f3b37, topPillowZ: -0.72, bottomPillowZ: 0.72, isEmptyTop: false
      });
      this.tagInteractive(bunkRightOuter, "bed_wall");
      this.scene.add(bunkRightOuter);

      // 8 tủ đồ hướng mặt vào trong phòng
      [
        [-2.25, 2.38, Math.PI / 2],
        [-2.25, 2.9, Math.PI / 2],
        [-1.72, 3.22, Math.PI],
        [-1.18, 3.22, Math.PI],
        [2.25, 2.38, -Math.PI / 2],
        [2.25, 2.9, -Math.PI / 2],
        [1.72, 3.22, Math.PI],
        [1.18, 3.22, Math.PI]
      ].forEach(([lx, lz, rot]) => {
        this.scene.add(this.createLocker(lx, lz, rot));
      });
    }

    buildChristmasMat() {
      const matGroup = new THREE.Group();

      const matMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.025, 3.1),
        new THREE.MeshStandardMaterial({ map: this.texMat, bumpMap: this.texMat, bumpScale: 0.015, roughness: 0.92 })
      );
      matMesh.position.set(0, 0.015, -0.2);
      matMesh.receiveShadow = true;
      matGroup.add(matMesh);

      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.085, 0.14, 16),
        new THREE.MeshStandardMaterial({ color: 0x274038, roughness: 0.55 })
      );
      cup.position.set(0, 0.09, -0.15);
      matGroup.add(cup);

      for (let i = 0; i < 7; i++) {
        const slip = new THREE.Mesh(
          new THREE.BoxGeometry(0.045, 0.01, 0.06),
          new THREE.MeshStandardMaterial({ color: i === 6 ? 0x9ec0b6 : 0xd7e2e0, roughness: 0.8 })
        );
        const angle = (i / 7) * Math.PI * 2;
        slip.position.set(Math.cos(angle) * 0.24, 0.032, -0.15 + Math.sin(angle) * 0.22);
        slip.rotation.y = angle * 0.7;
        matGroup.add(slip);
      }

      const phoneMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.015, 0.17),
        new THREE.MeshStandardMaterial({
          map: this.texPhone, emissive: 0x4b877a, emissiveMap: this.texPhone, emissiveIntensity: 0.9
        })
      );
      phoneMesh.position.set(-0.42, 0.038, 0.35);
      phoneMesh.rotation.y = 0.35;
      matGroup.add(phoneMesh);

      for (let i = 0; i < 3; i++) {
        const pack = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.12, 0.28),
          new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x2e453e : 0x3b332a, roughness: 0.9 })
        );
        pack.position.set(-0.45 + i * 0.45, 0.075, 1.02);
        matGroup.add(pack);
      }

      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.04, 12), this.matIron);
      lampBase.position.set(0.62, 0.03, -1.35);
      const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8), this.matIron);
      lampStem.position.set(0.62, 0.2, -1.35);
      const lampHead = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.14, 12),
        new THREE.MeshStandardMaterial({ color: 0xc7a66c, emissive: 0x9e7735, emissiveIntensity: 0.6 })
      );
      lampHead.position.set(0.56, 0.36, -1.32);
      lampHead.rotation.z = 0.55;
      matGroup.add(lampBase, lampStem, lampHead);

      for (let i = 0; i < 8; i++) {
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.028, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0xe6c88a, emissive: 0xc79e54, emissiveIntensity: 0.85 })
        );
        bulb.position.set(2.55, 2.28 + Math.sin(i * 0.8) * 0.08, -2.0 + i * 0.55);
        this.scene.add(bulb);
        this.fairyLights.push(bulb);
      }

      this.tagInteractive(matGroup, "mat_noel");
      this.scene.add(matGroup);
    }

    buildZoneA() {
      const zoneA = new THREE.Group();

      const midDivider = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.75, 2.3), this.matWall);
      midDivider.position.set(0.2, 1.38, -4.25);
      const bathWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.75, 0.12), this.matWall);
      bathWall.position.set(1.98, 1.38, -3.15);

      const bathDoor = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 2.15, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x354741, roughness: 0.55 })
      );
      bathDoor.position.set(0.84, 1.08, -3.15);

      // Tay nắm cửa & chớp thông gió cửa phòng tắm
      const bathKnob = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.025, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xa4b3ac, metalness: 0.8, roughness: 0.25 })
      );
      bathKnob.position.set(0.36, 1.02, -3.12);
      const vent = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.22, 0.07),
        new THREE.MeshStandardMaterial({ color: 0x1a2622, roughness: 0.8 })
      );
      vent.position.set(0.84, 0.34, -3.15);

      // Gạch ốp tường sau bồn rửa mặt
      const splash = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.3, 0.03),
        new THREE.MeshStandardMaterial({ map: this.texTile, roughness: 0.4 })
      );
      splash.position.set(-1.6, 1.45, -5.36);

      // Bàn đá bồn rửa + ống xi-phông bên dưới + chậu sứ + vòi inox + cốc bàn chải
      const counter = new THREE.Mesh(
        new THREE.BoxGeometry(1.24, 0.1, 0.62),
        new THREE.MeshStandardMaterial({ color: 0xa2b3ad, roughness: 0.28 })
      );
      counter.position.set(-1.6, 0.84, -5.05);

      const drainPipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.8, 10),
        new THREE.MeshStandardMaterial({ color: 0x8ea39b, metalness: 0.7, roughness: 0.35 })
      );
      drainPipe.position.set(-1.6, 0.4, -5.12);

      const sinkBowl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.18, 0.15, 18),
        new THREE.MeshStandardMaterial({ color: 0xd4e0dc, roughness: 0.22 })
      );
      sinkBowl.position.set(-1.6, 0.87, -5.02);

      const faucet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.022, 0.18, 10),
        new THREE.MeshStandardMaterial({ color: 0xbacbc5, metalness: 0.88, roughness: 0.2 })
      );
      faucet.position.set(-1.6, 0.96, -5.24);

      const cupTooth = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.035, 0.1, 10),
        new THREE.MeshStandardMaterial({ color: 0x519388, roughness: 0.5 })
      );
      cupTooth.position.set(-1.14, 0.94, -5.15);

      // Đèn hắt phía trên gương Khu A
      const mirrorLamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.05, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xd7e2e0, emissive: 0x7cc4b5, emissiveIntensity: 0.65 })
      );
      mirrorLamp.position.set(-1.6, 2.26, -5.32);

      const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.0, 0.04), this.matIron);
      mirrorFrame.position.set(-1.6, 1.68, -5.34);

      // Gương soi thật dùng CubeCamera chụp phản chiếu phòng (không bao giờ đen thui!)
      let mirrorMat;
      try {
        const cubeRT = new THREE.WebGLCubeRenderTarget(128, {
          generateMipmaps: true,
          minFilter: THREE.LinearMipmapLinearFilter
        });
        this.mirrorCubeCam = new THREE.CubeCamera(0.15, 16, cubeRT);
        this.mirrorCubeCam.position.set(-1.6, 1.65, -4.95);
        this.scene.add(this.mirrorCubeCam);

        mirrorMat = new THREE.MeshStandardMaterial({
          color: 0xc8ded8,
          envMap: cubeRT.texture,
          metalness: 0.94,
          roughness: 0.08
        });
      } catch (_) {
        mirrorMat = new THREE.MeshStandardMaterial({
          color: 0x62857c,
          emissive: 0x152723,
          metalness: 0.5,
          roughness: 0.2
        });
      }

      this.mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.9), mirrorMat);
      this.mirrorGlass.position.set(-1.6, 1.68, -5.31);

      zoneA.add(
        midDivider, bathWall, bathDoor, bathKnob, vent,
        splash, counter, drainPipe, sinkBowl, faucet, cupTooth,
        mirrorLamp, mirrorFrame, this.mirrorGlass
      );
      this.tagInteractive(zoneA, "zone_a");
      this.scene.add(zoneA);
    }

    buildCorridorCorner() {
      const corridor = new THREE.Group();

      const cFloor = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.1, 2.2), this.matFloor);
      cFloor.position.set(1.8, -0.05, 4.75);
      const outerWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.35, 0.14), this.matWall);
      outerWall.position.set(1.8, 0.68, 5.9);
      const endWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 2.3), this.matWall);
      endWall.position.set(-2.67, 1.5, 4.75);

      const exitBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.24, 0.1),
        new THREE.MeshStandardMaterial({
          map: this.texExit, emissive: 0x459c8b, emissiveMap: this.texExit, emissiveIntensity: 0.9
        })
      );
      exitBox.position.set(4.1, 2.35, 4.5);
      exitBox.rotation.y = -Math.PI / 2;

      const camBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.14, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x8fa19a, roughness: 0.4 })
      );
      camBox.position.set(4.4, 2.55, 3.85);
      camBox.rotation.y = 0.25;

      corridor.add(cFloor, outerWall, endWall, exitBox, camBox);
      this.scene.add(corridor);
    }

    buildAtmosphereLights() {
      this.ambientLight = new THREE.AmbientLight(0x4b6e64, 0.72);
      this.scene.add(this.ambientLight);

      // Ánh sáng bán cầu giúp phòng không bị đen gắt ở các góc khuất trần/sàn
      this.hemiLight = new THREE.HemisphereLight(0x95b8ae, 0x161f1c, 0.35);
      this.scene.add(this.hemiLight);

      this.moonLight = new THREE.SpotLight(0x7cc4b5, 1.35, 12, Math.PI / 3.1, 0.72);
      this.moonLight.position.set(-4.3, 2.4, -0.7);
      this.moonLight.target.position.set(0.4, 0.5, -0.8);
      this.moonLight.castShadow = true;
      this.moonLight.shadow.mapSize.set(1024, 1024);
      this.moonLight.shadow.bias = -0.0015;
      this.moonLight.shadow.normalBias = 0.025;
      this.scene.add(this.moonLight, this.moonLight.target);

      this.noelLampLight = new THREE.PointLight(0xd9b06c, 1.65, 7.6, 1.7);
      this.noelLampLight.position.set(0.55, 0.68, -1.25);
      this.noelLampLight.castShadow = true;
      this.noelLampLight.shadow.bias = -0.0015;
      this.scene.add(this.noelLampLight);

      this.tubeLight = new THREE.PointLight(0xd2eae3, 0.0, 12, 1.35);
      this.tubeLight.position.set(0, 2.75, 0);
      this.scene.add(this.tubeLight);

      this.zoneALight = new THREE.PointLight(0x88c7b9, 0.7, 4.5, 1.8);
      this.zoneALight.position.set(-1.6, 2.15, -4.9);
      this.scene.add(this.zoneALight);

      this.corridorLight = new THREE.PointLight(0x7cc4b5, 1.05, 8.5, 1.6);
      this.corridorLight.position.set(1.8, 2.55, 4.75);
      this.scene.add(this.corridorLight);

      this.flashLight = new THREE.SpotLight(0xe4f0ec, 0.0, 11, Math.PI / 6.5, 0.5, 1.3);
      this.flashTarget = new THREE.Object3D();
      this.scene.add(this.flashTarget);
      this.flashLight.target = this.flashTarget;
      this.scene.add(this.flashLight);

      const count = 65;
      const posArr = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        posArr[i * 3] = (Math.random() - 0.5) * 4.8;
        posArr[i * 3 + 1] = 0.2 + Math.random() * 2.5;
        posArr[i * 3 + 2] = -4.8 + Math.random() * 8.2;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      this.dustPoints = new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({ color: 0xb5cbbf, size: 0.022, transparent: true, opacity: 0.3 })
      );
      this.scene.add(this.dustPoints);
    }

    applyLightMode(mode) {
      this.lightMode = mode;
      if (!this.scene) return;

      if (mode === "noel") {
        this.ambientLight.intensity = 0.68;
        this.hemiLight.intensity = 0.35;
        this.noelLampLight.intensity = 1.65;
        this.tubeLight.intensity = 0.0;
        if (this.tubeBulbMesh) this.tubeBulbMesh.material.emissiveIntensity = 0.05;
        this.moonLight.intensity = this.curtainClosed ? 0.32 : 1.2;
        this.zoneALight.intensity = 0.72;
        this.corridorLight.intensity = 1.05;
        this.flashLight.intensity = 0.0;
      } else if (mode === "fluorescent") {
        this.ambientLight.intensity = 1.15;
        this.hemiLight.intensity = 0.62;
        this.noelLampLight.intensity = 0.25;
        this.tubeLight.intensity = 2.05;
        if (this.tubeBulbMesh) this.tubeBulbMesh.material.emissiveIntensity = 1.2;
        this.moonLight.intensity = this.curtainClosed ? 0.2 : 0.65;
        this.zoneALight.intensity = 0.95;
        this.corridorLight.intensity = 1.25;
        this.flashLight.intensity = 0.0;
      } else if (mode === "flashlight") {
        this.ambientLight.intensity = 0.16;
        this.hemiLight.intensity = 0.08;
        this.noelLampLight.intensity = 0.0;
        this.tubeLight.intensity = 0.0;
        if (this.tubeBulbMesh) this.tubeBulbMesh.material.emissiveIntensity = 0.0;
        this.moonLight.intensity = this.curtainClosed ? 0.12 : 0.42;
        this.zoneALight.intensity = 0.18;
        this.corridorLight.intensity = 0.65;
        this.flashLight.intensity = 3.1;
      }
      this.needMirrorRefresh = true;
    }

    toggleDoor() {
      if (this.doorState === "ajar") {
        this.doorState = "open";
        this.doorTargetAngle = 1.35;
      } else if (this.doorState === "open") {
        this.doorState = "closed";
        this.doorTargetAngle = 0.02;
      } else {
        this.doorState = "ajar";
        this.doorTargetAngle = 0.28;
      }
      this.needMirrorRefresh = true;
      return this.doorState;
    }

    toggleCurtain() {
      this.curtainClosed = !this.curtainClosed;
      this.applyLightMode(this.lightMode);
      return this.curtainClosed;
    }

    setNavMode(mode) {
      this.navMode = mode === "fps" ? "fps" : "orbit";
      return this.navMode;
    }

    setMoveInput(dir, active) {
      if (dir in this.moveKeys) this.moveKeys[dir] = !!active;
    }

    setPreset(orbitPreset, fpsPreset) {
      if (orbitPreset) {
        const dx = orbitPreset.pos[0] - orbitPreset.target[0];
        const dy = orbitPreset.pos[1] - orbitPreset.target[1];
        const dz = orbitPreset.pos[2] - orbitPreset.target[2];
        const radius = Math.sqrt(dx * dx + dy * dy + dz * dz) || 5.0;
        const phi = Math.acos(clamp(dy / radius, -0.99, 0.99));
        const theta = Math.atan2(dx, dz);

        this.desiredTarget.set(orbitPreset.target[0], orbitPreset.target[1], orbitPreset.target[2]);
        this.desiredSpherical = { radius: clamp(radius, 2.1, 10.5), theta, phi: clamp(phi, 0.35, 1.48) };
      }

      if (fpsPreset) {
        this.fpsDesiredPos.set(fpsPreset.x, 1.62, fpsPreset.z);
        this.fpsDesiredYaw = fpsPreset.yaw;
        this.fpsDesiredPitch = fpsPreset.pitch;
      }
    }

    resetCamera() {
      this.setPreset(this.defaultPreset, { x: 0.0, z: 2.35, yaw: 0.0, pitch: -0.08 });
    }

    setOrbitLocked(locked) {
      this.orbitLocked = !!locked;
      if (this.wrap) this.wrap.classList.toggle("is-orbit-locked", this.orbitLocked);
      return this.orbitLocked;
    }

    updateMouseNDC(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      this.mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    pickHotspot(clientX, clientY) {
      this.updateMouseNDC(clientX, clientY);
      this.raycaster.setFromCamera(this.mouseNDC, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactives, true);
      if (hits.length > 0 && hits[0].object.userData.hotspotKey && this.onHotspotSelect) {
        this.onHotspotSelect(hits[0].object.userData.hotspotKey);
      }
    }

    bindControls() {
      window.addEventListener("resize", () => this.resize());

      this.canvas.addEventListener("mousedown", (e) => {
        this.pointer.down = true;
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
        this.pointer.moved = 0;
      });

      window.addEventListener("mousemove", (e) => {
        this.updateMouseNDC(e.clientX, e.clientY);
        if (!this.pointer.down) return;
        const dx = e.clientX - this.pointer.x;
        const dy = e.clientY - this.pointer.y;
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
        this.pointer.moved += Math.abs(dx) + Math.abs(dy);

        if (this.navMode === "fps") {
          this.fpsDesiredYaw += dx * 0.0055;
          this.fpsDesiredPitch = clamp(this.fpsDesiredPitch + dy * 0.0045, -0.85, 0.75);
        } else {
          this.desiredSpherical.theta -= dx * 0.0065;
          this.desiredSpherical.phi = clamp(this.desiredSpherical.phi - dy * 0.0055, 0.35, 1.48);
        }
      });

      window.addEventListener("mouseup", (e) => {
        if (this.pointer.down && this.pointer.moved < 6) {
          this.pickHotspot(e.clientX, e.clientY);
        }
        this.pointer.down = false;
      });

      this.canvas.addEventListener(
        "wheel",
        (e) => {
          if (this.navMode === "fps" || (!this.orbitLocked && !e.ctrlKey)) return;
          e.preventDefault();
          this.desiredSpherical.radius = clamp(this.desiredSpherical.radius + e.deltaY * 0.0045, 2.1, 10.5);
        },
        { passive: false }
      );

      const keyMap = { KeyW: "fwd", ArrowUp: "fwd", KeyS: "back", ArrowDown: "back", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right" };
      window.addEventListener("keydown", (e) => {
        if (this.navMode !== "fps") return;
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (keyMap[e.code]) {
          e.preventDefault();
          this.moveKeys[keyMap[e.code]] = true;
        }
      });
      window.addEventListener("keyup", (e) => {
        if (keyMap[e.code]) this.moveKeys[keyMap[e.code]] = false;
      });

      this.canvas.addEventListener(
        "touchstart",
        (e) => {
          if (e.touches.length === 1) {
            this.pointer.down = true;
            this.pointer.x = e.touches[0].clientX;
            this.pointer.y = e.touches[0].clientY;
            this.pointer.moved = 0;
            this.updateMouseNDC(this.pointer.x, this.pointer.y);
          } else if (e.touches.length === 2) {
            this.pointer.down = false;
            this.pointer.pinchDist = Math.hypot(
              e.touches[0].clientX - e.touches[1].clientX,
              e.touches[0].clientY - e.touches[1].clientY
            );
          }
        },
        { passive: true }
      );

      this.canvas.addEventListener(
        "touchmove",
        (e) => {
          if (e.touches.length === 2 && this.navMode === "orbit") {
            if (this.orbitLocked) e.preventDefault();
            const dist = Math.hypot(
              e.touches[0].clientX - e.touches[1].clientX,
              e.touches[0].clientY - e.touches[1].clientY
            );
            const delta = this.pointer.pinchDist - dist;
            this.pointer.pinchDist = dist;
            this.desiredSpherical.radius = clamp(this.desiredSpherical.radius + delta * 0.015, 2.1, 10.5);
            return;
          }

          if (e.touches.length === 1 && this.pointer.down) {
            const tx = e.touches[0].clientX;
            const ty = e.touches[0].clientY;
            const dx = tx - this.pointer.x;
            const dy = ty - this.pointer.y;
            this.pointer.x = tx;
            this.pointer.y = ty;
            this.pointer.moved += Math.abs(dx) + Math.abs(dy);
            this.updateMouseNDC(tx, ty);

            if (this.orbitLocked || this.navMode === "fps" || Math.abs(dx) > Math.abs(dy) * 1.1) {
              if (this.orbitLocked || this.navMode === "fps") e.preventDefault();
              if (this.navMode === "fps") {
                this.fpsDesiredYaw += dx * 0.0065;
                this.fpsDesiredPitch = clamp(this.fpsDesiredPitch + dy * 0.0055, -0.85, 0.75);
              } else {
                this.desiredSpherical.theta -= dx * 0.0075;
                if (this.orbitLocked) {
                  this.desiredSpherical.phi = clamp(this.desiredSpherical.phi - dy * 0.0065, 0.35, 1.48);
                }
              }
            }
          }
        },
        { passive: false }
      );

      this.canvas.addEventListener("touchend", (e) => {
        if (this.pointer.down && this.pointer.moved < 8 && e.changedTouches[0]) {
          this.pickHotspot(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
        }
        this.pointer.down = false;
      });
    }

    resize() {
      if (!this.renderer || !this.wrap) return;
      const w = this.wrap.clientWidth || 320;
      const h = this.wrap.clientHeight || 360;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    }

    setupObserver() {
      if (!("IntersectionObserver" in window)) return;
      new IntersectionObserver((entries) => {
        this.isVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 }).observe(this.wrap);
    }

    startLoop() {
      const renderFrame = () => {
        requestAnimationFrame(renderFrame);
        if (!this.isVisible) return;

        const dt = Math.min(this.clock.getDelta(), 0.05);
        const t = this.clock.elapsedTime;

        if (this.doorGroup) {
          this.doorGroup.rotation.y = lerp(this.doorGroup.rotation.y, this.doorTargetAngle, 0.1);
        }
        const targetCurtain = this.curtainClosed ? 1 : 0;
        this.curtainProgress = lerp(this.curtainProgress, targetCurtain, 0.08);
        if (this.curtainLeft && this.curtainRight) {
          const s = lerp(0.24, 1.02, this.curtainProgress);
          this.curtainLeft.scale.z = s;
          this.curtainRight.scale.z = s;
          this.curtainLeft.position.z = lerp(-2.42, -1.72, this.curtainProgress);
          this.curtainRight.position.z = lerp(0.92, 0.22, this.curtainProgress);
        }

        if (this.navMode === "fps") {
          const speed = 2.3 * dt;
          const sinY = Math.sin(this.fpsYaw);
          const cosY = Math.cos(this.fpsYaw);
          if (this.moveKeys.fwd) {
            this.fpsDesiredPos.x -= sinY * speed;
            this.fpsDesiredPos.z -= cosY * speed;
          }
          if (this.moveKeys.back) {
            this.fpsDesiredPos.x += sinY * speed;
            this.fpsDesiredPos.z += cosY * speed;
          }
          if (this.moveKeys.left) {
            this.fpsDesiredPos.x -= cosY * speed;
            this.fpsDesiredPos.z += sinY * speed;
          }
          if (this.moveKeys.right) {
            this.fpsDesiredPos.x += cosY * speed;
            this.fpsDesiredPos.z -= sinY * speed;
          }
          this.fpsDesiredPos.x = clamp(this.fpsDesiredPos.x, -1.45, 2.2);
          this.fpsDesiredPos.z = clamp(this.fpsDesiredPos.z, -4.65, 5.2);

          this.fpsPos.lerp(this.fpsDesiredPos, 0.14);
          this.fpsYaw = lerp(this.fpsYaw, this.fpsDesiredYaw, 0.16);
          this.fpsPitch = lerp(this.fpsPitch, this.fpsDesiredPitch, 0.16);

          this.camera.position.copy(this.fpsPos);
          const lookAt = new THREE.Vector3(
            this.fpsPos.x - Math.sin(this.fpsYaw) * Math.cos(this.fpsPitch),
            this.fpsPos.y + Math.sin(this.fpsPitch),
            this.fpsPos.z - Math.cos(this.fpsYaw) * Math.cos(this.fpsPitch)
          );
          this.camera.lookAt(lookAt);
        } else {
          this.target.lerp(this.desiredTarget, 0.08);
          this.spherical.radius = lerp(this.spherical.radius, this.desiredSpherical.radius, 0.08);
          this.spherical.theta = lerp(this.spherical.theta, this.desiredSpherical.theta, 0.08);
          this.spherical.phi = lerp(this.spherical.phi, this.desiredSpherical.phi, 0.08);

          const sinPhi = Math.sin(this.spherical.phi);
          this.camera.position.set(
            this.target.x + this.spherical.radius * sinPhi * Math.sin(this.spherical.theta),
            this.target.y + this.spherical.radius * Math.cos(this.spherical.phi),
            this.target.z + this.spherical.radius * sinPhi * Math.cos(this.spherical.theta)
          );
          this.camera.lookAt(this.target);
        }

        if (this.lightMode === "flashlight") {
          this.flashLight.position.copy(this.camera.position);
          const dir = new THREE.Vector3(this.mouseNDC.x, this.mouseNDC.y, 0.5)
            .unproject(this.camera)
            .sub(this.camera.position)
            .normalize();
          this.flashTarget.position.copy(this.camera.position).add(dir.multiplyScalar(4.5));
        }

        if (this.lightMode === "noel") {
          this.fairyLights.forEach((b, i) => {
            b.material.emissiveIntensity = 0.65 + Math.sin(t * 1.4 + i * 0.9) * 0.25;
          });
        }

        if (this.rainPoints) {
          const arr = this.rainPoints.geometry.attributes.position.array;
          for (let i = 0; i < arr.length; i += 3) {
            arr[i + 1] -= 3.2 * dt;
            arr[i + 2] += 0.45 * dt;
            if (arr[i + 1] < 0) arr[i + 1] = 3.2;
            if (arr[i + 2] > 1.6) arr[i + 2] = -2.8;
          }
          this.rainPoints.geometry.attributes.position.needsUpdate = true;
        }

        if (this.dustPoints) {
          this.dustPoints.rotation.y = t * 0.018;
        }

        // Chụp phản chiếu thật cho gương Khu A khi ánh sáng/cửa đổi
        if (this.mirrorCubeCam && this.needMirrorRefresh && this.mirrorGlass) {
          this.needMirrorRefresh = false;
          this.mirrorGlass.visible = false;
          this.mirrorCubeCam.update(this.renderer, this.scene);
          this.mirrorGlass.visible = true;
        }

        this.renderer.render(this.scene, this.camera);
      };
      renderFrame();
    }
  }

  window.Room404Scene = Room404Scene;
})();