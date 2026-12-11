/* MAT STORY × 3D Wrestling What-If — Ultra-Wide 105° GoPro Action-Cam 3D POV Engine + Mandu-gwi v5 Compositor */
(() => {
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const lerp = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
  const smoothstep = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
  const easeOutCubic = (t) => { const x = 1 - clamp(t, 0, 1); return 1 - x * x * x; };
  const easeInOutCubic = (t) => { const x = clamp(t, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const deg = (d) => (d * Math.PI) / 180;

  function singletHexFromText(text, fallbackHex) {
    const s = String(text || '').toLowerCase();
    if (s.includes('노란') || s.includes('옐로') || s.includes('yellow') || s.includes('gold')) return { main: 0xd9a416, trim: 0x3b2a04, shoe: 0x261d08 };
    if (s.includes('빨간') || s.includes('레드') || s.includes('홍') || s.includes('red') || s.includes('crimson')) return { main: 0xd6282e, trim: 0x450b0f, shoe: 0x2b0b0e };
    if (s.includes('네이비') || s.includes('navy')) return { main: 0x1a3e8c, trim: 0x0b1a3d, shoe: 0x0e1d3d };
    if (s.includes('파란') || s.includes('블루') || s.includes('청') || s.includes('blue')) return { main: 0x1f64dc, trim: 0x0d2554, shoe: 0x102347 };
    if (s.includes('검정') || s.includes('블랙') || s.includes('black')) return { main: 0x242836, trim: 0x0c0e14, shoe: 0x12151f };
    if (s.includes('초록') || s.includes('그린') || s.includes('green')) return { main: 0x168a56, trim: 0x0a3824, shoe: 0x0d2b1d };
    return fallbackHex;
  }

  // Load Mandu-gwi v5 6-pack sprites
  const AVATAR_PATHS = {
    idle: './assets/avatar/01_idle.png',
    talk: './assets/avatar/02_talk.png',
    blink: './assets/avatar/03_blink.png',
    talkBlink: './assets/avatar/04_talk_blink.png',
    flash: './assets/avatar/05_glasses_flash.png',
    shock: './assets/avatar/06_shock.png'
  };
  const avatarImages = {};
  Object.entries(AVATAR_PATHS).forEach(([k, src]) => {
    const img = new Image();
    img.src = src;
    avatarImages[k] = img;
  });

  // Authentic Olympic / Real Wrestling Gym Mat Texture (blue & vivid orange-yellow like IIS TV / MMA gym refs!)
  function createWrestlingMatTexture() {
    const size = 1024;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const g = c.getContext('2d');
    const cx = size / 2, cy = size / 2;

    // Bright athletic royal-navy outer gym mat
    g.fillStyle = '#244682';
    g.fillRect(0, 0, size, size);

    // Realistic mat panel seam lines
    g.strokeStyle = 'rgba(12, 24, 50, 0.35)';
    g.lineWidth = 3;
    for (let i = 1; i < 8; i++) {
      const p = (size * i) / 8;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, size); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(size, p); g.stroke();
    }

    // Vivid orange-yellow Olympic protection band (just like IIS TV reference!)
    g.fillStyle = '#e89618';
    g.beginPath(); g.arc(cx, cy, size * 0.41, 0, Math.PI * 2); g.fill();

    // Inner wrestling circle (rich Olympic royal blue)
    g.fillStyle = '#2c4f94';
    g.beginPath(); g.arc(cx, cy, size * 0.355, 0, Math.PI * 2); g.fill();

    // Subtle gym spotlight center sheen
    const rg = g.createRadialGradient(cx, cy, 0, cx, cy, size * 0.34);
    rg.addColorStop(0, 'rgba(130, 175, 255, 0.22)');
    rg.addColorStop(1, 'rgba(20, 40, 80, 0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(cx, cy, size * 0.34, 0, Math.PI * 2); g.fill();

    // Inner passivity dashed/thin orange ring
    g.strokeStyle = '#f0a224';
    g.lineWidth = 10;
    g.beginPath(); g.arc(cx, cy, size * 0.085, 0, Math.PI * 2); g.stroke();

    // Starting lines (Blue & Red)
    g.fillStyle = '#3b82f6';
    g.fillRect(cx - size * 0.14, cy - 36, 12, 72);
    g.fillStyle = '#ef4444';
    g.fillRect(cx + size * 0.14 - 12, cy - 36, 12, 72);

    // Subtle vinyl mat scuff/grain
    let seed = 918273;
    g.fillStyle = 'rgba(255,255,255,0.028)';
    for (let i = 0; i < 2400; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const gx = seed % size;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const gy = seed % size;
      g.fillRect(gx, gy, 3, 3);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Gym Wall Padding Banner Texture (authentic MMA/Wrestling gym walls like reference Shorts!)
  function createGymWallTexture() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#1b2232';
    g.fillRect(0, 0, 1024, 256);

    // Padded vertical wall cushion seams
    for (let x = 0; x < 1024; x += 64) {
      g.fillStyle = x % 128 === 0 ? '#20293d' : '#192030';
      g.fillRect(x, 40, 62, 216);
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.fillRect(x + 62, 40, 2, 216);
    }
    // Bold gym typography stripe ("MAT STORY WRESTLING")
    g.fillStyle = 'rgba(225, 45, 45, 0.82)';
    g.fillRect(0, 0, 1024, 38);
    g.font = '900 92px -apple-system, BlinkMacSystemFont, Impact, sans-serif';
    g.fillStyle = 'rgba(235, 62, 48, 0.24)';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('MAT STORY · WRESTLING', 512, 148);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Dedicated First-Person Action-Cam Viewmodel Arms (Just like f_7gzRB6QTo & IeDM7r4ci80!)
  // Mounted directly to camera so viewer's own left/right forearms & grasping hands frame lower-left/right cleanly!
  function createFirstPersonArms() {
    const group = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc99672, roughness: 0.54, metalness: 0.02 });
    const tapeMat = new THREE.MeshStandardMaterial({ color: 0xf0f0ec, roughness: 0.85 });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x1f64dc, roughness: 0.62 });

    function makeFPArm(side) {
      // side: -1 left, +1 right
      const armRoot = new THREE.Group();
      // Forearm coming in from bottom-corner toward forward (-Z in camera space!)
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.34, 8, 14), skinMat);
      forearm.rotation.x = deg(90);
      forearm.position.set(0, 0, -0.17);
      armRoot.add(forearm);

      // Colored sleeve/wristband indicator (tints to match current POV fighter's singlet!)
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.052, 0.12, 14), bandMat);
      sleeve.rotation.x = deg(90);
      sleeve.position.set(0, 0, -0.02);
      armRoot.add(sleeve);

      // Crisp white athletic wrist tape
      const tape = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.042, 0.068, 14), tapeMat);
      tape.rotation.x = deg(90);
      tape.position.set(0, 0, -0.31);
      armRoot.add(tape);

      // Articulated grappling hand (open/curled active hand-fighting pose!)
      const hand = new THREE.Group();
      hand.position.set(0, 0, -0.37);
      armRoot.add(hand);

      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.036, 0.088), skinMat);
      hand.add(palm);

      // 4 slightly curled fingers reaching forward (-Z)
      for (let f = 0; f < 4; f++) {
        const fx = (f - 1.5) * 0.019;
        const fBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.042, 4, 8), skinMat);
        fBase.position.set(fx, -0.006, -0.062);
        fBase.rotation.x = deg(72);
        hand.add(fBase);
      }
      // Opposable thumb on inner side
      const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0115, 0.042, 4, 8), skinMat);
      thumb.position.set(-side * 0.046, 0.006, -0.024);
      thumb.rotation.set(deg(75), 0, deg(-side * 42));
      hand.add(thumb);

      return { root: armRoot, hand };
    }

    const left = makeFPArm(-1);
    const right = makeFPArm(1);
    group.add(left.root);
    group.add(right.root);
    group.visible = false;

    return {
      group,
      left,
      right,
      setTint(hex) { bandMat.color.setHex(hex); },
      // Pose helper: lx/ly/lz, rx/ry/rz in camera local coordinates (-Z is forward!)
      pose(lPos, lRot, rPos, rRot) {
        left.root.position.set(lPos[0], lPos[1], lPos[2]);
        left.root.rotation.set(deg(lRot[0]), deg(lRot[1]), deg(lRot[2]));
        right.root.position.set(rPos[0], rPos[1], rPos[2]);
        right.root.rotation.set(deg(rRot[0]), deg(rRot[1]), deg(rRot[2]));
      }
    };
  }

  // Articulated 3D Wrestler Rig (Full-Body Opponent + Overview)
  function createWrestlerRig(palette, isDefender) {
    const root = new THREE.Group();
    const singletMat = new THREE.MeshStandardMaterial({ color: palette.main, roughness: 0.62, metalness: 0.04 });
    const trimMat = new THREE.MeshStandardMaterial({ color: palette.trim, roughness: 0.60 });
    const skinMat = new THREE.MeshStandardMaterial({ color: isDefender ? 0xc89572 : 0xbd8866, roughness: 0.54, metalness: 0.01 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x16171d, roughness: 0.80 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: palette.shoe, roughness: 0.48 });
    const tapeMat = new THREE.MeshStandardMaterial({ color: 0xebebea, roughness: 0.86 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0c0c10, roughness: 0.25 });
    const whiteEyeMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.35 });

    const mesh = (geo, mat, pos = [0, 0, 0], scale = [1, 1, 1], rot = [0, 0, 0]) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(pos[0], pos[1], pos[2]);
      m.scale.set(scale[0], scale[1], scale[2]);
      m.rotation.set(rot[0], rot[1], rot[2]);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    const pelvis = new THREE.Group();
    pelvis.position.set(0, 0.82, 0);
    root.add(pelvis);

    pelvis.add(mesh(new THREE.CapsuleGeometry(0.135, 0.12, 8, 14), singletMat, [0, 0, 0], [1.16, 0.92, 0.84], [0, 0, deg(90)]));
    pelvis.add(mesh(new THREE.CylinderGeometry(0.140, 0.140, 0.028, 16), trimMat, [0, 0.045, 0], [1.10, 1, 0.82]));

    const spine = new THREE.Group();
    spine.position.set(0, 0.08, 0);
    pelvis.add(spine);
    spine.add(mesh(new THREE.CapsuleGeometry(0.132, 0.14, 8, 14), singletMat, [0, 0.14, 0], [1.12, 1, 0.82]));

    const chest = new THREE.Group();
    chest.position.set(0, 0.25, 0);
    spine.add(chest);
    chest.add(mesh(new THREE.CapsuleGeometry(0.155, 0.14, 8, 16), singletMat, [0, 0.10, 0], [1.22, 0.98, 0.82], [0, 0, deg(90)]));
    chest.add(mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.024, 16), trimMat, [0, 0.01, 0], [1.06, 1, 0.80]));
    chest.add(mesh(new THREE.CapsuleGeometry(0.088, 0.10, 8, 12), skinMat, [0, 0.20, -0.01], [1.18, 0.72, 0.78], [0, 0, deg(90)]));

    const neck = new THREE.Group();
    neck.position.set(0, 0.23, 0.01);
    chest.add(neck);

    const head = new THREE.Group();
    head.position.set(0, 0.09, 0.01);
    neck.add(head);

    const eyeAnchor = new THREE.Object3D();
    eyeAnchor.position.set(0, 0.07, 0.10);
    head.add(eyeAnchor);

    const headVisuals = new THREE.Group();
    head.add(headVisuals);
    headVisuals.add(mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.12, 12), skinMat, [0, -0.035, 0]));
    headVisuals.add(mesh(new THREE.SphereGeometry(0.105, 16, 14), skinMat, [0, 0.065, 0], [0.90, 1.08, 0.98]));
    headVisuals.add(mesh(new THREE.SphereGeometry(0.076, 12, 12), skinMat, [0, 0.0, 0.022], [0.90, 0.85, 0.94]));
    headVisuals.add(mesh(new THREE.CapsuleGeometry(0.014, 0.022, 6, 8), skinMat, [0, 0.048, 0.098], [1, 1, 1], [deg(-14), 0, 0]));
    headVisuals.add(mesh(new THREE.SphereGeometry(0.109, 16, 12), hairMat, [0, 0.092, -0.014], [0.93, 0.92, 1.02]));

    // Cauliflower ears
    const earR = isDefender ? 0.022 : 0.028;
    headVisuals.add(mesh(new THREE.SphereGeometry(earR, 10, 10), skinMat, [-0.098, 0.055, -0.004], [0.62, 1.15, 0.95]));
    headVisuals.add(mesh(new THREE.SphereGeometry(earR, 10, 10), skinMat, [0.098, 0.055, -0.004], [0.62, 1.15, 0.95]));

    // Expressive intense face (looks awesome when opponent lunges into the GoPro lens!)
    headVisuals.add(mesh(new THREE.BoxGeometry(0.042, 0.012, 0.016), hairMat, [-0.034, 0.082, 0.093], [1, 1, 1], [0, 0, deg(-14)]));
    headVisuals.add(mesh(new THREE.BoxGeometry(0.042, 0.012, 0.016), hairMat, [0.034, 0.082, 0.093], [1, 1, 1], [0, 0, deg(14)]));
    headVisuals.add(mesh(new THREE.SphereGeometry(0.015, 8, 8), whiteEyeMat, [-0.033, 0.062, 0.089]));
    headVisuals.add(mesh(new THREE.SphereGeometry(0.015, 8, 8), whiteEyeMat, [0.033, 0.062, 0.089]));
    headVisuals.add(mesh(new THREE.SphereGeometry(0.009, 8, 8), eyeMat, [-0.033, 0.062, 0.100]));
    headVisuals.add(mesh(new THREE.SphereGeometry(0.009, 8, 8), eyeMat, [0.033, 0.062, 0.100]));
    // Focused mouth line
    headVisuals.add(mesh(new THREE.BoxGeometry(0.036, 0.009, 0.010), trimMat, [0, 0.015, 0.094]));

    function buildArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.23, 0.165, 0);
      chest.add(shoulder);
      shoulder.add(mesh(new THREE.SphereGeometry(0.072, 12, 12), skinMat, [0, -0.01, 0]));
      shoulder.add(mesh(new THREE.CapsuleGeometry(0.054, 0.20, 8, 12), skinMat, [0, -0.145, 0]));

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.29, 0);
      shoulder.add(elbow);
      elbow.add(mesh(new THREE.SphereGeometry(0.048, 10, 10), skinMat));
      elbow.add(mesh(new THREE.CapsuleGeometry(0.045, 0.18, 8, 12), skinMat, [0, -0.13, 0]));
      elbow.add(mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.06, 12), tapeMat, [0, -0.235, 0]));

      const wrist = new THREE.Group();
      wrist.position.set(0, -0.27, 0);
      elbow.add(wrist);
      wrist.add(mesh(new THREE.BoxGeometry(0.074, 0.086, 0.038), skinMat, [0, -0.042, 0.008]));
      for (let f = 0; f < 4; f++) {
        const fx = (f - 1.5) * 0.018;
        wrist.add(mesh(new THREE.CapsuleGeometry(0.0095, 0.034, 4, 6), skinMat, [fx, -0.088, 0.025], [1, 1, 1], [deg(42), 0, 0]));
      }
      wrist.add(mesh(new THREE.CapsuleGeometry(0.011, 0.032, 4, 6), skinMat, [-side * 0.040, -0.048, 0.028], [1, 1, 1], [deg(25), 0, deg(side * 35)]));
      return { shoulder, elbow, wrist };
    }

    function buildLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.118, -0.04, 0);
      pelvis.add(hip);
      hip.add(mesh(new THREE.CapsuleGeometry(0.084, 0.14, 8, 12), singletMat, [0, -0.13, 0]));
      hip.add(mesh(new THREE.CapsuleGeometry(0.072, 0.12, 8, 12), skinMat, [0, -0.31, 0]));

      const knee = new THREE.Group();
      knee.position.set(0, -0.43, 0);
      hip.add(knee);
      knee.add(mesh(new THREE.SphereGeometry(0.062, 10, 10), trimMat, [0, 0, 0.010]));
      knee.add(mesh(new THREE.CapsuleGeometry(0.058, 0.26, 8, 12), skinMat, [0, -0.20, -0.006]));

      const ankle = new THREE.Group();
      ankle.position.set(0, -0.41, 0);
      knee.add(ankle);
      ankle.add(mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.11, 12), shoeMat, [0, 0.025, 0]));
      ankle.add(mesh(new THREE.BoxGeometry(0.102, 0.078, 0.24), shoeMat, [0, -0.032, 0.05]));
      ankle.add(mesh(new THREE.BoxGeometry(0.106, 0.016, 0.245), tapeMat, [0, -0.068, 0.05]));
      return { hip, knee, ankle };
    }

    const armL = buildArm(-1);
    const armR = buildArm(1);
    const legL = buildLeg(-1);
    const legR = buildLeg(1);

    return {
      root, pelvis, spine, chest, head, headVisuals, eyeAnchor,
      armL, armR, legL, legR, singletMat, trimMat, shoeMat,
      setPalette(pal) {
        singletMat.color.setHex(pal.main);
        trimMat.color.setHex(pal.trim);
        shoeMat.color.setHex(pal.shoe);
      },
      setVisible(v) { root.visible = v; },
      setHeadVisible(v) { headVisuals.visible = v; },
      applyPose(p) {
        root.position.set(p.pos[0], p.pos[1], p.pos[2]);
        root.rotation.set(0, deg(p.yaw), 0);
        pelvis.position.set(0, p.pelvisY, 0);
        pelvis.rotation.set(deg(p.pelvisPitch), 0, deg(p.pelvisRoll));
        spine.rotation.set(deg(p.spinePitch), deg(p.spineYaw), 0);
        head.rotation.set(deg(p.headPitch), deg(p.headYaw), 0);
        armL.shoulder.rotation.set(deg(p.shL[0]), deg(p.shL[2]), deg(p.shL[1]));
        armL.elbow.rotation.set(deg(p.elL), 0, 0);
        armR.shoulder.rotation.set(deg(p.shR[0]), deg(p.shR[2]), deg(p.shR[1]));
        armR.elbow.rotation.set(deg(p.elR), 0, 0);
        legL.hip.rotation.set(deg(p.legL[0]), 0, deg(p.legL[3]));
        legL.knee.rotation.set(deg(p.legL[1]), 0, 0);
        legL.ankle.rotation.set(deg(p.legL[2]), 0, 0);
        legR.hip.rotation.set(deg(p.legR[0]), 0, deg(p.legR[3]));
        legR.knee.rotation.set(deg(p.legR[1]), 0, 0);
        legR.ankle.rotation.set(deg(p.legR[2]), 0, 0);
      }
    };
  }

  // Key Wrestling Poses (Realistic spacing for ultra-wide 105° GoPro head-to-toe framing!)
  const POSES = {
    defStance: () => ({
      pos: [-0.62, 0, 0], yaw: 90, pelvisY: 0.80, pelvisPitch: 0, pelvisRoll: 0,
      spinePitch: 28, spineYaw: 0, headPitch: -22, headYaw: 0,
      shL: [-66, -16, 12], elL: -44, shR: [-78, 16, -12], elR: -34,
      legL: [-36, 52, -16, -8], legR: [14, 28, -42, 8]
    }),
    attStance: () => ({
      pos: [0.62, 0, 0], yaw: -90, pelvisY: 0.79, pelvisPitch: 0, pelvisRoll: 0,
      spinePitch: 30, spineYaw: 0, headPitch: -24, headYaw: 0,
      shL: [-78, -16, 12], elL: -34, shR: [-66, 18, -12], elR: -44,
      legL: [14, 28, -42, -8], legR: [-36, 52, -16, 8]
    }),
    // Wide spacing for GoPro full-body opponent framing (like f_7gzRB6QTo & qpxmu95y9IA!)
    defFacingWide: () => ({
      ...POSES.defStance(), pos: [-0.95, 0, 0], pelvisY: 0.84, spinePitch: 22, headPitch: -18,
      shL: [-62, -28, 14], elL: -46, shR: [-72, 34, -18], elR: -28,
      legL: [-32, 46, -14, -10], legR: [12, 24, -36, 10]
    }),
    defFlaredWide: () => ({
      ...POSES.defFacingWide(), pos: [-0.95, 0, 0.04], pelvisY: 0.86, spinePitch: 16, headPitch: -12,
      shR: [-66, 32, -16], elR: -38, shL: [-60, -28, 16], elL: -42,
      legL: [-26, 36, -12, -10], legR: [12, 22, -32, 10]
    }),
    attFacingWide: () => ({
      ...POSES.attStance(), pos: [0.95, 0, 0], pelvisY: 0.80, spinePitch: 28, headPitch: -22,
      shL: [-72, -24, 14], elL: -44, shR: [-68, 24, -14], elR: -44,
      legL: [12, 26, -38, -10], legR: [-34, 48, -14, 10]
    }),
    attLevelDropWide: () => ({
      ...POSES.attFacingWide(), pos: [0.42, 0, 0.02], pelvisY: 0.56, spinePitch: 48, headPitch: -38,
      shL: [-94, -18, 14], elL: -20, shR: [-94, 18, -14], elR: -20,
      legL: [-58, 92, -26, -12], legR: [18, 62, -62, 12]
    }),
    attLungeIntoLens: () => ({
      ...POSES.attLevelDropWide(), pos: [-0.52, 0, 0.02], pelvisY: 0.68, spinePitch: 42, headPitch: -26,
      shL: [-96, -24, 34], elL: -58, shR: [-96, 24, -34], elR: -58
    }),
    attOffBalance: () => ({
      ...POSES.attFacingWide(), pos: [0.48, 0, 0.04], yaw: -74, pelvisY: 0.88, spinePitch: -4, spineYaw: 22, headPitch: 18,
      shR: [-126, 46, -12], elR: -22, shL: [-68, -42, 14], elL: -30
    }),
    attSnappedDown: () => ({
      ...POSES.attOffBalance(), pos: [0.68, 0, -0.22], yaw: -54, pelvisY: 0.34, pelvisPitch: 58, pelvisRoll: -26,
      spinePitch: 28, shL: [-85, -34, 10], elL: -30, shR: [-95, 38, -14], elR: -25,
      legL: [-62, 92, -20, -16], legR: [-52, 88, -20, 16]
    }),
    defDominantFinish: () => ({
      ...POSES.defStance(), pos: [-0.08, 0, 0.34], yaw: 128, pelvisY: 0.80, spinePitch: 34, headPitch: -14,
      shL: [-78, -16, 16], elL: -42, shR: [-72, 18, -14], elR: -46
    })
  };

  function lerpPose(a, b, t) {
    return {
      pos: [lerp(a.pos[0], b.pos[0], t), lerp(a.pos[1], b.pos[1], t), lerp(a.pos[2], b.pos[2], t)],
      yaw: lerp(a.yaw, b.yaw, t),
      pelvisY: lerp(a.pelvisY, b.pelvisY, t),
      pelvisPitch: lerp(a.pelvisPitch, b.pelvisPitch, t),
      pelvisRoll: lerp(a.pelvisRoll, b.pelvisRoll, t),
      spinePitch: lerp(a.spinePitch, b.spinePitch, t),
      spineYaw: lerp(a.spineYaw, b.spineYaw, t),
      headPitch: lerp(a.headPitch, b.headPitch, t),
      headYaw: lerp(a.headYaw, b.headYaw, t),
      shL: [lerp(a.shL[0], b.shL[0], t), lerp(a.shL[1], b.shL[1], t), lerp(a.shL[2], b.shL[2], t)],
      elL: lerp(a.elL, b.elL, t),
      shR: [lerp(a.shR[0], b.shR[0], t), lerp(a.shR[1], b.shR[1], t), lerp(a.shR[2], b.shR[2], t)],
      elR: lerp(a.elR, b.elR, t),
      legL: [lerp(a.legL[0], b.legL[0], t), lerp(a.legL[1], b.legL[1], t), lerp(a.legL[2], b.legL[2], t), lerp(a.legL[3], b.legL[3], t)],
      legR: [lerp(a.legR[0], b.legR[0], t), lerp(a.legR[1], b.legR[1], t), lerp(a.legR[2], b.legR[2], t), lerp(a.legR[3], b.legR[3], t)]
    };
  }

  function aimCamera(cam, fromVec, toVec, rollDeg = 0) {
    cam.position.copy(fromVec);
    const f = new THREE.Vector3().subVectors(toVec, fromVec).normalize();
    let r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0));
    if (r.lengthSq() < 1e-6) r.set(1, 0, 0);
    r.normalize();
    const u = new THREE.Vector3().crossVectors(r, f).normalize();
    const rad = deg(rollDeg);
    const upRolled = new THREE.Vector3()
      .addScaledVector(u, Math.cos(rad))
      .addScaledVector(r, Math.sin(rad))
      .normalize();
    cam.up.copy(upRolled);
    cam.lookAt(toVec);
  }

  function drawRoundRect(g, x, y, w, h, r, fill, stroke, lw = 2) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  }

  function wrapKoreanLines(g, text, maxW, maxLines = 2) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (g.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
        if (lines.length === maxLines - 1) break;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines.slice(0, maxLines);
  }

  class SoundFX {
    constructor() {
      this.ctx = null;
      this.dest = null;
      this.enabled = true;
    }
    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.dest = this.ctx.createMediaStreamDestination();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    }
    playBoom(gainVal = 0.25) {
      if (!this.enabled) return;
      this.ensure();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.58);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(gainVal, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      osc.connect(g);
      g.connect(this.ctx.destination);
      g.connect(this.dest);
      osc.start(now);
      osc.stop(now + 0.70);
    }
    playRewind(gainVal = 0.14) {
      if (!this.enabled) return;
      this.ensure();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(650, now);
      osc.frequency.linearRampToValueAtTime(1950, now + 0.35);
      osc.frequency.linearRampToValueAtTime(820, now + 0.72);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(gainVal, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
      osc.connect(g);
      g.connect(this.ctx.destination);
      g.connect(this.dest);
      osc.start(now);
      osc.stop(now + 0.78);
    }
    playCyanChime(gainVal = 0.12) {
      if (!this.enabled) return;
      this.ensure();
      const now = this.ctx.currentTime;
      [523.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        g.gain.setValueAtTime(0.001, now + idx * 0.04);
        g.gain.linearRampToValueAtTime(gainVal * 0.5, now + idx * 0.04 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
        osc.connect(g);
        g.connect(this.ctx.destination);
        g.connect(this.dest);
        osc.start(now + idx * 0.04);
        osc.stop(now + 0.72);
      });
    }
  }

  class MatStory3DEngine {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.g = canvas.getContext('2d');
      this.aspect = opts.aspect || '16:9';
      this.showAvatar = opts.showAvatar !== false;
      this.useRealClips = opts.useRealClips !== false;
      this.sfx = new SoundFX();

      this.w = this.aspect === '16:9' ? 1280 : 720;
      this.h = this.aspect === '16:9' ? 720 : 1280;
      this.canvas.width = this.w;
      this.canvas.height = this.h;

      this.glCanvas = document.createElement('canvas');
      this.glCanvas.width = this.w;
      this.glCanvas.height = this.h;
      this.renderer = new THREE.WebGLRenderer({ canvas: this.glCanvas, antialias: true, preserveDrawingBuffer: true });
      this.renderer.setSize(this.w, this.h, false);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.04;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x161d2c);
      this.scene.fog = new THREE.Fog(0x161d2c, 12, 28);

      this.camera = new THREE.PerspectiveCamera(48, this.w / this.h, 0.04, 50);
      this.scene.add(this.camera);

      // Attach dedicated GoPro 1st-Person Viewmodel Arms directly to camera!
      this.fpArms = createFirstPersonArms();
      this.camera.add(this.fpArms.group);

      // Authentic Bright Wrestling Gym Room (Floor + Mat + Padded Walls + Overhead Fluorescent Strips!)
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(36, 36),
        new THREE.MeshStandardMaterial({ color: 0x161c28, roughness: 0.85 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.05;
      floor.receiveShadow = true;
      this.scene.add(floor);

      const matTex = createWrestlingMatTexture();
      const matSide = new THREE.MeshStandardMaterial({ color: 0x162b52, roughness: 0.72 });
      const matTop = new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.56, metalness: 0.04 });
      const matMesh = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.10, 10.5), [matSide, matSide, matTop, matSide, matSide, matSide]);
      matMesh.position.y = -0.05;
      matMesh.receiveShadow = true;
      this.scene.add(matMesh);

      // Padded Wrestling Gym Walls (visible in 105° ultra-wide GoPro POV!)
      const wallTex = createGymWallTexture();
      const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.78 });
      const upperWallMat = new THREE.MeshStandardMaterial({ color: 0x262f42, roughness: 0.88 });
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        const dist = 6.2;
        const pad = new THREE.Mesh(new THREE.BoxGeometry(12.4, 2.2, 0.18), wallMat);
        pad.position.set(Math.sin(ang) * dist, 1.1, Math.cos(ang) * dist);
        pad.rotation.y = ang;
        this.scene.add(pad);

        const upper = new THREE.Mesh(new THREE.BoxGeometry(12.4, 2.4, 0.16), upperWallMat);
        upper.position.set(Math.sin(ang) * dist, 3.4, Math.cos(ang) * dist);
        upper.rotation.y = ang;
        this.scene.add(upper);
      }

      // Gym Ceiling + Bright Overhead Fluorescent Light Strips (spins past your eyes during mat slam just like f_7gzRB6QTo!)
      const ceil = new THREE.Mesh(
        new THREE.PlaneGeometry(13, 13),
        new THREE.MeshStandardMaterial({ color: 0x1e2536, roughness: 0.9 })
      );
      ceil.rotation.x = Math.PI / 2;
      ceil.position.y = 4.55;
      this.scene.add(ceil);

      const beamMat = new THREE.MeshStandardMaterial({ color: 0x131926, roughness: 0.8 });
      const fluorMat = new THREE.MeshBasicMaterial({ color: 0xf6f9ff });
      for (let z = -3.8; z <= 3.8; z += 1.9) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.16, 0.22), beamMat);
        beam.position.set(0, 4.46, z);
        this.scene.add(beam);

        for (let x = -3.2; x <= 3.2; x += 3.2) {
          const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.18), fluorMat);
          lamp.position.set(x, 4.35, z);
          this.scene.add(lamp);
        }
      }

      // Bright Crisp Gym Lighting
      const key = new THREE.SpotLight(0xfffaf2, 95, 24, deg(60), 0.55, 1.2);
      key.position.set(0.4, 5.4, 2.2);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0005;
      this.scene.add(key);

      const hemi = new THREE.HemisphereLight(0xeef4ff, 0x263c66, 1.25);
      this.scene.add(hemi);

      const rimBlue = new THREE.DirectionalLight(0x7cc4ff, 0.85);
      rimBlue.position.set(-4, 3.6, -3.0);
      this.scene.add(rimBlue);

      const rimAmber = new THREE.DirectionalLight(0xffb570, 0.75);
      rimAmber.position.set(4.2, 3.4, -2.5);
      this.scene.add(rimAmber);

      // Wrestler Rigs
      this.defender = createWrestlerRig({ main: 0x1f64dc, trim: 0x0d2554, shoe: 0x102347 }, true);
      this.attacker = createWrestlerRig({ main: 0xd6282e, trim: 0x450b0f, shoe: 0x2b0b0e }, false);
      this.scene.add(this.defender.root);
      this.scene.add(this.attacker.root);

      // 3D Target Torus Ring
      this.ringMat = new THREE.MeshStandardMaterial({ color: 0xff7a1f, emissive: 0xf26b0f, emissiveIntensity: 1.2, roughness: 0.3 });
      this.targetRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 12, 32), this.ringMat);
      this.targetRing.visible = false;
      this.scene.add(this.targetRing);

      // 3D Cyan Step-Out Arc Arrows
      this.counterArc = new THREE.Group();
      const cyanMat = new THREE.MeshStandardMaterial({ color: 0x1ee2fa, emissive: 0x12b8d6, emissiveIntensity: 1.1 });
      for (let i = 0; i < 7; i++) {
        const a = -0.35 + i * 0.24;
        const rad = 1.15;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.15, 10), cyanMat);
        cone.position.set(-0.05 - Math.cos(a) * rad * 0.55, 0.06, Math.sin(a) * rad * 0.85);
        cone.rotation.set(deg(90), -a + 0.45, 0);
        this.counterArc.add(cone);
      }
      this.counterArc.visible = false;
      this.scene.add(this.counterArc);

      this.attPalette = { main: 0xd6282e, trim: 0x450b0f, shoe: 0x2b0b0e };
      this.defPalette = { main: 0x1f64dc, trim: 0x0d2554, shoe: 0x102347 };
      this.episode = null;
      this.mediaVideos = {};
      this.rafId = null;
      this.isPlaying = false;
      this.beatIndex = 0;
      this.beatTime = 0;
      this.lastTs = 0;
      this.playedBeatSfx = {};
      this.audioAnalyser = null;
      this.audioData = null;
    }

    setConfig({ aspect, showAvatar, useRealClips, sfxEnabled }) {
      if (aspect && aspect !== this.aspect) {
        this.aspect = aspect;
        this.w = aspect === '16:9' ? 1280 : 720;
        this.h = aspect === '16:9' ? 720 : 1280;
        this.canvas.width = this.w;
        this.canvas.height = this.h;
        this.glCanvas.width = this.w;
        this.glCanvas.height = this.h;
        this.renderer.setSize(this.w, this.h, false);
        this.camera.aspect = this.w / this.h;
        this.camera.updateProjectionMatrix();
      }
      if (typeof showAvatar === 'boolean') this.showAvatar = showAvatar;
      if (typeof useRealClips === 'boolean') this.useRealClips = useRealClips;
      if (typeof sfxEnabled === 'boolean') this.sfx.enabled = sfxEnabled;
    }

    setEpisode(ep, mediaUrls = {}) {
      this.episode = ep;
      this.attPalette = singletHexFromText(ep.attackerSinglet, { main: 0xd6282e, trim: 0x450b0f, shoe: 0x2b0b0e });
      this.defPalette = singletHexFromText(ep.defenderSinglet, { main: 0x1f64dc, trim: 0x0d2554, shoe: 0x102347 });
      this.attacker.setPalette(this.attPalette);
      this.defender.setPalette(this.defPalette);

      const slots = {
        source: mediaUrls.sourceClipUrl || '',
        attacker: mediaUrls.attacker_povVideoUrl || '',
        defender: mediaUrls.defender_failVideoUrl || '',
        whatif: mediaUrls.whatif_branchVideoUrl || ''
      };
      Object.entries(slots).forEach(([key, url]) => {
        if (!url) { this.mediaVideos[key] = null; return; }
        if (this.mediaVideos[key] && this.mediaVideos[key].dataset.src === url) return;
        const v = document.createElement('video');
        v.src = url;
        v.dataset.src = url;
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = 'auto';
        v.play().catch(() => {});
        this.mediaVideos[key] = v;
      });
    }

    attachAudioElement(audioEl) {
      if (!audioEl) { this.audioAnalyser = null; return; }
      try {
        this.sfx.ensure();
        const src = this.sfx.ctx.createMediaElementSource(audioEl);
        const analyser = this.sfx.ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        analyser.connect(this.sfx.ctx.destination);
        analyser.connect(this.sfx.dest);
        this.audioAnalyser = analyser;
        this.audioData = new Uint8Array(analyser.frequencyBinCount);
      } catch (_) {
        this.audioAnalyser = null;
      }
    }

    getVoiceRms(t) {
      if (this.audioAnalyser && this.audioData) {
        this.audioAnalyser.getByteTimeDomainData(this.audioData);
        let sum = 0;
        for (let i = 0; i < this.audioData.length; i++) {
          const v = (this.audioData[i] - 128) / 128;
          sum += v * v;
        }
        return clamp(Math.sqrt(sum / this.audioData.length) * 4.5, 0, 1);
      }
      if (!this.isPlaying) return 0.18;
      const phrase = Math.sin(t * 2.1) > -0.45 ? 1 : 0;
      const syl = Math.max(0, Math.sin(t * 14.5) * 0.55 + Math.sin(t * 9.2) * 0.45);
      return phrase * syl * 0.85;
    }

    projectToCanvas(worldVec) {
      const v = worldVec.clone().project(this.camera);
      return {
        x: (v.x * 0.5 + 0.5) * this.w,
        y: (-v.y * 0.5 + 0.5) * this.h
      };
    }

    renderAt(beatIdx, beatSec, totalElapsedSec, totalDurSec) {
      const ep = this.episode;
      if (!ep) return;
      const sc = ep.scenes[beatIdx] || ep.scenes[0];
      const dur = Math.max(2, Number(sc.durationSec || 6));
      const p = clamp(beatSec / dur, 0, 1);
      const t = totalElapsedSec;

      this.defender.setVisible(true);
      this.attacker.setVisible(true);
      this.defender.setHeadVisible(true);
      this.attacker.setHeadVisible(true);
      this.fpArms.group.visible = false;
      this.targetRing.visible = false;
      this.counterArc.visible = false;
      this.camera.fov = this.aspect === '9:16' ? 60 : 48;

      let topLeftLabel = 'MAT STORY · 1:1 정밀 복기';
      let topLeftAccent = '#f57324';
      let topRightLabel = '● 3D ACTION-CAM ENGINE';
      let topRightBg = 'rgba(20, 32, 56, 0.92)';
      let hudTagText = '';
      let hudTagColor = '#ef4444';
      let povVignette = null;
      let showPOVBrackets = false;
      let showFreezeCallout = false;
      let showVhsGlitch = false;
      let showSpeedLines = false;
      let speedStrength = 0;
      let koTunnelStrength = 0; // f_7gzRB6QTo grayscale radial tunnel-vision knockout/slam effect!
      let flashAlpha = 0;
      let forcedAvatar = null;
      let shakeX = 0, shakeY = 0;

      // Optional uploaded real clip backing
      let backingVideo = null;
      if (this.useRealClips) {
        if ((beatIdx === 0 || beatIdx === 4) && this.mediaVideos.source && this.mediaVideos.source.readyState >= 2) {
          backingVideo = this.mediaVideos.source;
        } else if (beatIdx === 1 && this.mediaVideos.attacker && this.mediaVideos.attacker.readyState >= 2) {
          backingVideo = this.mediaVideos.attacker;
        } else if (beatIdx === 2 && this.mediaVideos.defender && this.mediaVideos.defender.readyState >= 2) {
          backingVideo = this.mediaVideos.defender;
        } else if (beatIdx === 3 && this.mediaVideos.whatif && this.mediaVideos.whatif.readyState >= 2) {
          backingVideo = this.mediaVideos.whatif;
        }
      }

      // === 5-BEAT CHOREOGRAPHY (105° GoPro Action-Cam POV inspired by ref Shorts!) ===
      if (beatIdx === 0) {
        // BEAT 0: Mat Overview -> FREEZE Tactical Analysis
        const freezeAt = Math.min(1.4, dur * 0.24);
        const defP = POSES.defStance();
        const attP = POSES.attStance();
        if (beatSec < freezeAt) {
          const k = smoothstep(beatSec / freezeAt);
          defP.pos[0] = -0.78 + 0.16 * k;
          attP.pos[0] = 0.78 - 0.16 * k;
          defP.shR[0] = -56 - 22 * k;
          attP.shL[0] = -58 - 20 * k;
        } else {
          showFreezeCallout = true;
          topRightLabel = '⏸ FREEZE · 전술 분석 중';
          topRightBg = 'rgba(198, 34, 38, 0.95)';
          flashAlpha = Math.max(0, 1 - (beatSec - freezeAt) / 0.28) * 0.34;
          if (this.isPlaying && !this.playedBeatSfx['b0_freeze']) {
            this.playedBeatSfx['b0_freeze'] = true;
            this.sfx.playBoom(0.24);
          }
        }
        this.defender.applyPose(defP);
        this.attacker.applyPose(attP);

        const pF = beatSec < freezeAt ? 0 : smoothstep((beatSec - freezeAt) / Math.max(0.1, dur - freezeAt));
        const ang = beatSec < freezeAt ? lerp(-0.14, 0, smoothstep(beatSec / freezeAt)) : lerp(0, 0.28, pF);
        const dist = (this.aspect === '9:16' ? 4.4 : 3.55) - pF * 0.30;
        const camY = (this.aspect === '9:16' ? 2.1 : 1.85) - pF * 0.12;
        aimCamera(this.camera, new THREE.Vector3(Math.sin(ang) * dist, camY, Math.cos(ang) * dist), new THREE.Vector3(0, 0.92, 0), 0);

        if (beatSec >= freezeAt) {
          this.targetRing.visible = true;
          this.targetRing.position.set(0, 1.04, 0.04);
          this.targetRing.scale.setScalar(1 + 0.12 * Math.sin((beatSec - freezeAt) * 8));
          this.targetRing.rotation.set(0, (beatSec - freezeAt) * 1.6, 0);
          this.ringMat.color.setHex(0xff7d1a);
          this.ringMat.emissive.setHex(0xf26408);
          if (p > 0.62) forcedAvatar = 'flash';
        }

      } else if (beatIdx === 1) {
        // BEAT 1: ATTACKER 105° GOPRO HEADCAM 1ST-PERSON POV!
        // Viewer IS Attacker (full-body Defender standing 1.9m ahead -> wrist clear -> explosive level-change shoot!)
        topLeftLabel = `GOPRO POV 01 · 공격자 (${ep.attackerName || '상대 선수'})`;
        topLeftAccent = '#eb343a';
        topRightLabel = '● 105° HEADCAM · ATTACK';
        topRightBg = 'rgba(184, 30, 40, 0.94)';
        povVignette = 'rgba(185, 22, 28, 0.32)';
        showPOVBrackets = true;

        this.attacker.setVisible(false); // Replaced by crisp GoPro 1st-person viewmodel arms!
        this.fpArms.group.visible = true;
        this.fpArms.setTint(this.attPalette.main);

        // Organic wrestling footwork head-bob (just like IeDM7r4ci80 & f_7gzRB6QTo!)
        const bobX = Math.sin(beatSec * 5.2) * 0.045;
        const bobY = Math.abs(Math.sin(beatSec * 5.2)) * 0.032;

        let defP, camPos, camLook, fovNow;
        if (p < 0.42) {
          // Phase 1: Full-body opponent circling head-to-toe in ultra-wide 100° GoPro view; left hand reaches & clears wrist!
          const k = smoothstep(p / 0.42);
          defP = lerpPose(POSES.defFacingWide(), POSES.defFlaredWide(), k);
          defP.pos[2] = Math.sin(beatSec * 2.4) * 0.14;
          camPos = new THREE.Vector3(lerp(0.98, 0.72, k) + bobX, 1.48 + bobY, defP.pos[2] * 0.4);
          camLook = new THREE.Vector3(defP.pos[0], 1.02, defP.pos[2]);
          fovNow = this.aspect === '9:16' ? 104 : 94;

          // Active GoPro guard hands framing bottom-left & bottom-right (left hand snaps forward!)
          const snap = Math.sin(k * Math.PI);
          this.fpArms.pose(
            [-0.28 + snap * 0.12, -0.22 + snap * 0.08, -0.02 - snap * 0.24], [8 + snap * 10, -14 - snap * 16, 12],
            [0.30, -0.25 + Math.sin(beatSec * 6) * 0.02, -0.04], [6, 16, -10]
          );
          hudTagText = 'OPEN TARGET · 팔꿈치 벌어지며 몸통·다리 노출!';
          hudTagColor = '#f03a30';
        } else if (p < 0.70) {
          // Phase 2: Explosive GoPro LEVEL CHANGE drop toward opponent's lead knee!
          const k = easeInOutCubic((p - 0.42) / 0.28);
          defP = POSES.defFlaredWide();
          camPos = new THREE.Vector3(lerp(0.72, 0.28, k), lerp(1.48, 0.84, k), lerp(0.05, 0.02, k));
          camLook = new THREE.Vector3(defP.pos[0], lerp(1.02, 0.66, k), 0.02);
          fovNow = lerp(this.aspect === '9:16' ? 104 : 94, this.aspect === '9:16' ? 114 : 104, k);

          // Hands drop & coil ready to shoot!
          this.fpArms.pose(
            [lerp(-0.28, -0.22, k), lerp(-0.22, -0.16, k), lerp(-0.04, -0.16, k)], [14, -10, 8],
            [lerp(0.30, 0.22, k), lerp(-0.25, -0.16, k), lerp(-0.04, -0.16, k)], [14, 10, -8]
          );
          hudTagText = 'LEVEL CHANGE · 시야 급강하 → 앞다리 포착!';
          hudTagColor = '#f53226';
        } else {
          // Phase 3: BLAZING SINGLE-LEG DRIVE straight into opponent's leg!
          const k = easeOutCubic((p - 0.70) / 0.30);
          defP = POSES.defFlaredWide();
          defP.pos[0] = -0.95 - 0.22 * k;
          defP.spinePitch = 10 - 28 * k;
          camPos = new THREE.Vector3(lerp(0.28, -0.34, k), lerp(0.84, 0.76, k), 0.02);
          camLook = new THREE.Vector3(defP.pos[0], lerp(0.66, 0.78, k), 0.02);
          fovNow = this.aspect === '9:16' ? 116 : 106;

          // Both foreground arms lunge forward wrapping around Blue's leg!
          this.fpArms.pose(
            [lerp(-0.22, -0.14, k), -0.14, lerp(-0.16, -0.32, k)], [10, -24, 6],
            [lerp(0.22, 0.14, k), -0.14, lerp(-0.16, -0.32, k)], [10, 24, -6]
          );
          showSpeedLines = true;
          speedStrength = clamp((p - 0.70) / 0.18, 0, 1);
          hudTagText = '⚡ SINGLE-LEG SHOOT · 그대로 파고들기!';
          hudTagColor = '#fa421e';
          if (p > 0.84) {
            shakeX = Math.sin(t * 75) * 9;
            shakeY = Math.cos(t * 88) * 7;
            if (this.isPlaying && !this.playedBeatSfx['b1_hit']) {
              this.playedBeatSfx['b1_hit'] = true;
              this.sfx.playBoom(0.22);
            }
          }
        }

        this.defender.applyPose(defP);
        aimCamera(this.camera, camPos, camLook, Math.sin(beatSec * 3.5) * 2.5);
        this.camera.fov = fovNow;

        if (p >= 0.22 && p < 0.88) {
          this.targetRing.visible = true;
          this.targetRing.position.set(defP.pos[0] + 0.18, p > 0.45 ? 0.64 : 0.98, defP.pos[2] + 0.04);
          this.targetRing.scale.setScalar(1 + 0.14 * Math.sin(beatSec * 12));
          this.targetRing.rotation.set(0, deg(90), 0);
          this.ringMat.color.setHex(0xff2c26);
          this.ringMat.emissive.setHex(0xe81a14);
        }

      } else if (beatIdx === 2) {
        // BEAT 2: DEFENDER 105° GOPRO POV — OPPONENT LUNGES INTO LENS + VIOLENT CEILING-SPIN MAT SLAM!
        // Directly mirrors f_7gzRB6QTo (Nickita Darii) + qpxmu95y9IA (레슬링왕_털형)!
        topLeftLabel = `GOPRO POV 02 · 방어자 (${ep.defenderName || '30대 직장인'})`;
        topLeftAccent = '#3894fa';
        topRightLabel = '⚠ 105° HEADCAM · FAIL';
        topRightBg = 'rgba(194, 92, 20, 0.94)';
        povVignette = 'rgba(218, 56, 20, 0.34)';
        showPOVBrackets = true;

        this.defender.setVisible(false);
        this.fpArms.group.visible = true;
        this.fpArms.setTint(this.defPalette.main);

        const anxX = Math.sin(beatSec * 8.5) * 0.025;
        const anxY = Math.cos(beatSec * 7.2) * 0.020;

        let attP, camPos, camLook, rollDeg = 0, fovNow = this.aspect === '9:16' ? 105 : 95;
        if (p < 0.48) {
          // Phase 1: Full-body opponent staring straight into your GoPro lens, feinting & coiling down!
          const k = smoothstep(p / 0.48);
          attP = lerpPose(POSES.attFacingWide(), POSES.attLevelDropWide(), k);
          attP.pos[2] = Math.sin(beatSec * 3.8) * 0.12;
          camPos = new THREE.Vector3(-0.98 + anxX, 1.50 + anxY, 0);
          camLook = new THREE.Vector3(attP.pos[0], lerp(1.16, 0.90, k), attP.pos[2]);

          // Viewer's own panicked arms flared wide at edges (mistake!)
          this.fpArms.pose(
            [-0.32 - k * 0.06, -0.20, -0.08], [6, -6, 16],
            [0.32 + k * 0.06, -0.20, -0.08], [6, 6, -16]
          );
          hudTagText = '⚠ WARNING · 힘으로 버티는 중 (상대 레벨 체인지!)';
          hudTagColor = '#f0761a';
        } else if (p < 0.72) {
          // Phase 2: TERRIFYING CLOSE-UP — Opponent's head & shoulders rocket right into your lens!
          const k = easeInOutCubic((p - 0.48) / 0.24);
          attP = lerpPose(POSES.attLevelDropWide(), POSES.attLungeIntoLens(), k);
          camPos = new THREE.Vector3(-0.98, lerp(1.50, 1.28, k), 0);
          camLook = new THREE.Vector3(attP.pos[0], lerp(0.90, 0.98, k), 0.02);
          fovNow = lerp(this.aspect === '9:16' ? 105 : 95, this.aspect === '9:16' ? 116 : 106, k);
          rollDeg = lerp(0, 18, k);

          // Arms thrown up in panic as impact hits!
          this.fpArms.pose(
            [-0.30, lerp(-0.20, -0.04, k), -0.10], [28 * k, -14, 22],
            [0.30, lerp(-0.20, -0.04, k), -0.10], [28 * k, 14, -22]
          );
          showSpeedLines = true;
          speedStrength = k * 0.92;
          hudTagText = '⚠ DANGER · 정면 돌파 허용!';
          hudTagColor = '#f02929';
        } else {
          // Phase 3: MAT SLAM + CEILING SPIN + GRAYSCALE TUNNEL-VISION (Exact f_7gzRB6QTo impact!)
          const k = easeOutCubic((p - 0.72) / 0.28);
          attP = POSES.attLungeIntoLens();
          attP.pos[0] = -0.52 - 0.18 * k;
          camPos = new THREE.Vector3(lerp(-0.98, -1.55, k), lerp(1.28, 0.34, k), lerp(0, 0.28, k));
          // Look tilts up past the opponent toward the spinning gym fluorescent ceiling lights!
          camLook = new THREE.Vector3(attP.pos[0] + 0.15, lerp(0.98, 2.35, k), lerp(0, -0.35, k));
          rollDeg = lerp(18, 76, clamp(k * 1.25, 0, 1));
          fovNow = this.aspect === '9:16' ? 115 : 105;

          this.fpArms.pose(
            [-0.24, 0.04, -0.16], [42, -20, 32],
            [0.24, 0.04, -0.16], [42, 20, -32]
          );
          koTunnelStrength = clamp(k * 1.2, 0, 0.95);
          const decay = Math.max(0, 1 - (p - 0.72) / 0.14);
          shakeX = Math.sin(t * 95) * 16 * decay;
          shakeY = Math.cos(t * 108) * 14 * decay;
          flashAlpha = decay * 0.38;
          hudTagText = '💥 3초 컷 · 매트에 그대로 꽂힘!';
          hudTagColor = '#e01e24';
          forcedAvatar = 'shock';
          if (this.isPlaying && !this.playedBeatSfx['b2_slam']) {
            this.playedBeatSfx['b2_slam'] = true;
            this.sfx.playBoom(0.34);
          }
        }
        if (p >= 0.66) forcedAvatar = 'shock';

        this.attacker.applyPose(attP);
        aimCamera(this.camera, camPos, camLook, rollDeg);
        this.camera.fov = fovNow;

      } else if (beatIdx === 3) {
        // BEAT 3: VHS REWIND -> WHAT IF 105° GOPRO COUNTER POV!
        this.defender.setVisible(false);
        this.fpArms.group.visible = true;
        this.fpArms.setTint(this.defPalette.main);
        const rewindDur = Math.min(0.95, dur * 0.14);

        if (beatSec < rewindDur) {
          const k = smoothstep(beatSec / rewindDur);
          const attP = lerpPose(POSES.attLungeIntoLens(), POSES.attFacingWide(), k);
          this.attacker.applyPose(attP);
          const camPos = new THREE.Vector3(lerp(-1.55, -0.98, k), lerp(0.34, 1.48, k), lerp(0.28, 0, k));
          const camLook = new THREE.Vector3(attP.pos[0], lerp(2.35, 1.12, k), lerp(-0.35, 0, k));
          aimCamera(this.camera, camPos, camLook, lerp(76, 0, k));
          this.camera.fov = this.aspect === '9:16' ? 108 : 98;
          this.fpArms.pose([-0.30, -0.18, -0.06], [8, -10, 12], [0.30, -0.18, -0.06], [8, 10, -12]);

          topLeftLabel = '⏪ REWIND · 시점 되감기';
          topLeftAccent = '#24e0fa';
          topRightLabel = '⏪ VHS REWIND';
          topRightBg = 'rgba(14, 114, 158, 0.94)';
          showVhsGlitch = true;
          if (this.isPlaying && !this.playedBeatSfx['b3_rewind']) {
            this.playedBeatSfx['b3_rewind'] = true;
            this.sfx.playRewind(0.14);
          }
        } else {
          const dt = beatSec - rewindDur;
          const cp = clamp(dt / Math.max(0.1, dur - rewindDur), 0, 1);

          topLeftLabel = '⚡ WHAT IF · 105° 반격 POV';
          topLeftAccent = '#1ae0fa';
          topRightLabel = '⚡ WHAT IF · 반격 성공';
          topRightBg = 'rgba(14, 142, 178, 0.95)';
          povVignette = 'rgba(14, 184, 235, 0.28)';
          showPOVBrackets = true;
          flashAlpha = Math.max(0, 1 - dt / 0.24) * 0.32;
          if (this.isPlaying && !this.playedBeatSfx['b3_chime']) {
            this.playedBeatSfx['b3_chime'] = true;
            this.sfx.playCyanChime(0.12);
          }

          let attP, camPos, camLook, rollDeg = 0;
          const fovBase = this.aspect === '9:16' ? 105 : 96;

          if (cp < 0.30) {
            // ① Right elbow snaps TIGHT inward breaking Red's grip!
            const k = smoothstep(cp / 0.30);
            attP = POSES.attFacingWide();
            camPos = new THREE.Vector3(lerp(-0.98, -0.82, k), lerp(1.48, 1.38, k), lerp(0, 0.12, k));
            camLook = new THREE.Vector3(attP.pos[0], 1.12, 0);
            this.fpArms.pose(
              [-0.28, -0.20, -0.06], [10, -12, 10],
              [lerp(0.34, 0.16, k), lerp(-0.20, -0.26, k), lerp(-0.08, 0.04, k)], [-10, 26 * k, -18]
            );
            hudTagText = '① 팔꿈치 닫기 · 손목 압박 즉시 해제!';
            hudTagColor = '#14addb';
          } else if (cp < 0.66) {
            // ② BLAZING LATERAL STEP-OUT ARC around Red's flank + DEEP LEFT UNDERHOOK LIFT!
            const k = easeInOutCubic((cp - 0.30) / 0.36);
            attP = lerpPose(POSES.attFacingWide(), POSES.attOffBalance(), k);
            // Whole gym whips sideways in ultra-wide 105° as you circle off-line!
            camPos = new THREE.Vector3(lerp(-0.82, -0.28, k), 1.40 + Math.sin(dt * 6) * 0.02, lerp(0.12, 0.96, k));
            camLook = new THREE.Vector3(attP.pos[0], 1.16, attP.pos[2]);
            rollDeg = -Math.sin(k * Math.PI) * 9;
            // Left arm thrusts forward & UP in deep underhook!
            this.fpArms.pose(
              [lerp(-0.28, -0.14, k), lerp(-0.20, -0.06, k), lerp(-0.06, -0.26, k)], [24 * k, -22, 14],
              [0.24, -0.22, -0.08], [8, 18, -12]
            );
            this.counterArc.visible = true;
            hudTagText = '② 스텝 아웃 + 언더훅 · 상대 어깨 리프트!';
            hudTagColor = '#14c2e0';
          } else {
            // ③ FOREHEAD DRIVE -> OPPONENT COLLAPSES TO MAT IN FRONT OF YOUR EYES!
            const k = easeOutCubic((cp - 0.66) / 0.34);
            attP = lerpPose(POSES.attOffBalance(), POSES.attSnappedDown(), k);
            camPos = new THREE.Vector3(lerp(-0.28, -0.05, k), lerp(1.40, 1.32, k), lerp(0.96, 0.72, k));
            camLook = new THREE.Vector3(attP.pos[0], lerp(1.16, 0.56, k), attP.pos[2]);
            this.fpArms.pose(
              [-0.22, lerp(-0.06, -0.18, k), lerp(-0.26, -0.18, k)], [-8 * k, -16, 10],
              [0.22, -0.20, -0.16], [-6 * k, 16, -10]
            );
            this.counterArc.visible = true;
            showSpeedLines = true;
            speedStrength = (1 - k) * 0.55;
            hudTagText = '③ 이마 압박 · 상대 중심 완전 붕괴! ✅';
            hudTagColor = '#19c77a';
            if (cp > 0.78 && cp < 0.92) {
              shakeX = Math.sin(t * 68) * 5;
              shakeY = Math.cos(t * 74) * 4;
            }
          }

          this.attacker.applyPose(attP);
          aimCamera(this.camera, camPos, camLook, rollDeg);
          this.camera.fov = fovBase;

          this.targetRing.visible = true;
          this.targetRing.position.set(attP.pos[0] - 0.10, cp > 0.66 ? 0.66 : 1.12, attP.pos[2] + 0.10);
          this.targetRing.scale.setScalar(1 + 0.12 * Math.sin(dt * 10));
          this.targetRing.rotation.set(0, dt * 2.2, 0);
          this.ringMat.color.setHex(0x1eeaff);
          this.ringMat.emissive.setHex(0x12d6fa);
          if (cp > 0.44) forcedAvatar = 'flash';
        }

      } else {
        // BEAT 4: 3D HERO ORBIT REPLAY + 3-STEP CHECKLIST
        topLeftLabel = 'MAT STORY · 1:1 정밀 복기';
        topLeftAccent = '#f57324';
        topRightLabel = '✅ 핵심 요약 · 3D REPLAY';
        topRightBg = 'rgba(24, 142, 92, 0.94)';

        this.defender.applyPose(POSES.defDominantFinish());
        this.attacker.applyPose(POSES.attSnappedDown());
        this.counterArc.visible = true;

        const ang = lerp(-0.32, 0.58, smoothstep(p));
        const rad = (this.aspect === '9:16' ? 4.1 : 3.35) - smoothstep(p) * 0.40;
        aimCamera(this.camera, new THREE.Vector3(0.22 + Math.sin(ang) * rad, lerp(1.75, 1.55, p), Math.cos(ang) * rad), new THREE.Vector3(0.28, 0.72, 0.02), 0);
        if (p > 0.55) forcedAvatar = 'flash';
      }

      this.camera.updateProjectionMatrix();

      // 1) Draw Base Layer (Real uploaded video OR live Three.js GoPro 3D frame!)
      const g = this.g;
      g.fillStyle = '#0c1220';
      g.fillRect(0, 0, this.w, this.h);

      g.save();
      // Apply f_7gzRB6QTo-style dramatic grayscale + contrast impact filter during defender slam!
      if (koTunnelStrength > 0.05) {
        g.filter = `grayscale(${Math.round(koTunnelStrength * 92)}%) contrast(${Math.round(100 + koTunnelStrength * 26)}%)`;
      }
      if (backingVideo && !showVhsGlitch) {
        const vw = backingVideo.videoWidth || this.w;
        const vh = backingVideo.videoHeight || this.h;
        const scale = Math.max(this.w / vw, this.h / vh);
        const dw = vw * scale, dh = vh * scale;
        g.drawImage(backingVideo, (this.w - dw) / 2 + shakeX, (this.h - dh) / 2 + shakeY, dw, dh);
      } else {
        this.renderer.render(this.scene, this.camera);
        g.drawImage(this.glCanvas, shakeX, shakeY, this.w, this.h);
      }
      g.restore();

      // Dramatic tunnel-vision blackout vignette during defender mat slam (like f_7gzRB6QTo!)
      if (koTunnelStrength > 0.05) {
        const tg = g.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.16, this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.58);
        tg.addColorStop(0, 'rgba(0,0,0,0)');
        tg.addColorStop(0.65, `rgba(0,0,0,${(0.45 * koTunnelStrength).toFixed(2)})`);
        tg.addColorStop(1, `rgba(0,0,0,${(0.88 * koTunnelStrength).toFixed(2)})`);
        g.fillStyle = tg;
        g.fillRect(0, 0, this.w, this.h);
      }

      // 2) POV Vignette & Action-Cam Brackets
      if (povVignette) {
        const rg = g.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.30, this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.64);
        rg.addColorStop(0, 'rgba(0,0,0,0)');
        rg.addColorStop(1, povVignette);
        g.fillStyle = rg;
        g.fillRect(0, 0, this.w, this.h);
      }
      if (showPOVBrackets) {
        g.strokeStyle = topLeftAccent;
        g.globalAlpha = 0.72;
        g.lineWidth = 3;
        const m = 22, L = 32;
        const bot = this.aspect === '16:9' ? this.h - 54 : this.h - 28;
        [[m, m, 1, 1], [this.w - m, m, -1, 1], [m, bot, 1, -1], [this.w - m, bot, -1, -1]].forEach(([cx, cy, dx, dy]) => {
          g.beginPath();
          g.moveTo(cx, cy + dy * L); g.lineTo(cx, cy); g.lineTo(cx + dx * L, cy);
          g.stroke();
        });
        g.globalAlpha = 1;
      }

      // 3) Speed lines
      if (showSpeedLines && speedStrength > 0.05) {
        g.strokeStyle = `rgba(255,255,255,${(0.28 * speedStrength).toFixed(2)})`;
        g.lineWidth = 2.2;
        for (let i = 0; i < 28; i++) {
          const ang = (i / 28) * Math.PI * 2 + t * 1.6;
          const r1 = Math.min(this.w, this.h) * 0.34 + Math.sin(i * 3.7 + t * 20) * 35;
          const r2 = Math.max(this.w, this.h) * 0.72;
          g.beginPath();
          g.moveTo(this.w / 2 + Math.cos(ang) * r1, this.h / 2 + Math.sin(ang) * r1);
          g.lineTo(this.w / 2 + Math.cos(ang) * r2, this.h / 2 + Math.sin(ang) * r2);
          g.stroke();
        }
      }

      // 4) VHS Rewind Glitch
      if (showVhsGlitch) {
        g.fillStyle = 'rgba(12, 198, 245, 0.14)';
        g.fillRect(0, 0, this.w, this.h);
        g.fillStyle = 'rgba(0,0,0,0.25)';
        for (let y = 0; y < this.h; y += 6) g.fillRect(0, y, this.w, 2);
        const bandY = ((t * 480) % this.h);
        g.fillStyle = 'rgba(255,255,255,0.22)';
        g.fillRect(0, bandY, this.w, 24);
        const bw = Math.min(440, this.w - 60), bh = 80;
        drawRoundRect(g, this.w / 2 - bw / 2, this.h / 2 - bh / 2, bw, bh, 16, 'rgba(10, 24, 46, 0.92)', '#1eeaff', 3);
        g.font = '800 30px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        g.fillStyle = '#33f2ff';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('⏪ REWIND · WHAT IF?', this.w / 2, this.h / 2);
      }

      // 5) Beat 0 FREEZE Tactical Callout
      if (showFreezeCallout) {
        const pDef = backingVideo ? { x: this.w * 0.36, y: this.h * 0.36 } : this.projectToCanvas(new THREE.Vector3(-0.72, 1.56, 0));
        const pAtt = backingVideo ? { x: this.w * 0.64, y: this.h * 0.36 } : this.projectToCanvas(new THREE.Vector3(0.72, 1.56, 0));
        const pWrist = backingVideo ? { x: this.w * 0.50, y: this.h * 0.50 } : this.projectToCanvas(new THREE.Vector3(0, 1.04, 0.04));

        const tw = 148, th = 28;
        drawRoundRect(g, pDef.x - tw / 2, pDef.y - 36, tw, th, 8, 'rgba(34, 110, 240, 0.94)', null);
        g.font = '700 13.5px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText((ep.defenderName || '수비자').split('(')[0].trim(), pDef.x, pDef.y - 22);

        drawRoundRect(g, pAtt.x - tw / 2, pAtt.y - 36, tw, th, 8, 'rgba(216, 44, 54, 0.94)', null);
        g.fillStyle = '#fff';
        g.fillText((ep.attackerName || '공격자').split('(')[0].trim(), pAtt.x, pAtt.y - 22);

        const bw = Math.min(430, this.w - 48), bh = 68;
        const bx = clamp(pWrist.x - bw / 2, 24, this.w - bw - 24);
        const by = this.aspect === '16:9' ? 86 : 150;
        drawRoundRect(g, bx, by, bw, bh, 12, 'rgba(12, 20, 38, 0.93)', '#fac738', 2.5);
        g.font = '800 16px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        g.fillStyle = '#ffd646';
        g.fillText('승부처 디테일 ① 분기점 분석', bx + bw / 2, by + 23);
        g.font = '600 13.5px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        g.fillStyle = '#fff';
        const shortAlt = (ep.altOutcome || '').length > 34 ? ep.altOutcome.slice(0, 34) + '…' : ep.altOutcome;
        g.fillText(shortAlt || sc.headline, bx + bw / 2, by + 48);

        const arrowX = pWrist.x;
        const tipY = Math.max(by + bh + 28, pWrist.y - 34);
        g.strokeStyle = '#fac738';
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(arrowX, by + bh); g.lineTo(arrowX, tipY - 12); g.stroke();
        g.fillStyle = '#fac738';
        g.beginPath();
        g.moveTo(arrowX, tipY); g.lineTo(arrowX - 10, tipY - 16); g.lineTo(arrowX + 10, tipY - 16);
        g.closePath(); g.fill();
      }

      // 6) Mid-Top Tactical Pill Tag
      if (hudTagText) {
        const tw = Math.min(450, this.w - 48), th = 38;
        const ty = this.aspect === '16:9' ? 76 : 128;
        drawRoundRect(g, this.w / 2 - tw / 2, ty, tw, th, 19, 'rgba(12, 20, 36, 0.90)', hudTagColor, 2.2);
        g.font = '700 15.5px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(hudTagText, this.w / 2, ty + th / 2);
      }

      // 7) Beat 4 3-Step Checklist
      if (beatIdx === 4) {
        const steps = ['① 팔꿈치 닫기', '② 스텝 아웃', '③ 반격 완성'];
        const pw = 196, ph = 40, gap = 14;
        const totW = pw * 3 + gap * 2;
        const sx = (this.w - totW) / 2 - (this.aspect === '16:9' ? 40 : 0);
        const sy = this.aspect === '16:9' ? 86 : 148;
        steps.forEach((st, idx) => {
          const ap = easeOutCubic((beatSec - idx * 0.45) / 0.35);
          if (ap > 0.02) {
            g.globalAlpha = ap;
            const px = sx + idx * (pw + gap);
            drawRoundRect(g, px, sy + (1 - ap) * 14, pw, ph, 11, 'rgba(14, 30, 50, 0.92)', '#1ee6fa', 2);
            g.font = '800 16px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
            g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText(st, px + pw / 2, sy + (1 - ap) * 14 + ph / 2);
            g.globalAlpha = 1;
          }
        });
      }

      // 8) Top-Left & Top-Right Broadcast HUD Badges
      const tlW = this.aspect === '16:9' ? 355 : 315;
      drawRoundRect(g, 24, 22, tlW, 40, 10, 'rgba(14, 22, 40, 0.90)', topLeftAccent, 2);
      drawRoundRect(g, 34, 31, 5, 22, 2.5, topLeftAccent, null);
      g.font = '700 14.5px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
      g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText(topLeftLabel.slice(0, 29), 48, 42);

      const trW = this.aspect === '16:9' ? 236 : 210;
      drawRoundRect(g, this.w - trW - 24, 22, trW, 40, 20, topRightBg, null);
      g.font = '700 13.5px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(topRightLabel, this.w - trW / 2 - 24, 42);

      // 9) Subtitle / Speech Bubble + Mandu-gwi v5 Avatar
      const rms = this.getVoiceRms(t);
      const isTalking = rms > 0.16;

      if (this.aspect === '16:9') {
        const subW = this.showAvatar ? 910 : 1196;
        const subX = 42, subY = this.h - 156, subH = 92;
        drawRoundRect(g, subX, subY, subW, subH, 14, 'rgba(14, 20, 36, 0.92)', '#f5c73d', 2.2);
        if (this.showAvatar) {
          g.fillStyle = 'rgba(14, 20, 36, 0.92)';
          g.beginPath();
          g.moveTo(subX + subW, subY + 34);
          g.lineTo(subX + subW + 24, subY + 46);
          g.lineTo(subX + subW, subY + 58);
          g.closePath(); g.fill();
        }
        g.font = '800 20px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        const lines = wrapKoreanLines(g, sc.narration || sc.headline, subW - 44, 2);
        if (lines.length === 2) {
          g.fillStyle = '#ffe057';
          g.fillText(`"${lines[0]}`, subX + subW / 2, subY + 31);
          g.fillStyle = '#ffffff';
          g.fillText(`${lines[1]}"`, subX + subW / 2, subY + 63);
        } else if (lines.length === 1) {
          g.fillStyle = '#ffe057';
          g.fillText(`"${lines[0]}"`, subX + subW / 2, subY + 46);
        }
      } else {
        const cardW = this.showAvatar ? 460 : 656;
        const cardX = 28, cardY = this.h - 245, cardH = 190;
        drawRoundRect(g, cardX, cardY, cardW, cardH, 16, 'rgba(10, 14, 26, 0.88)', topLeftAccent, 2.2);
        g.font = '800 24px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        g.fillStyle = '#ffe057'; g.textAlign = 'left'; g.textBaseline = 'middle';
        const hLines = wrapKoreanLines(g, sc.headline, cardW - 36, 2);
        hLines.forEach((ln, idx) => g.fillText(ln, cardX + 18, cardY + 38 + idx * 30));

        g.font = '600 18px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        g.fillStyle = '#f1f5f9';
        const nLines = wrapKoreanLines(g, sc.narration, cardW - 36, 3);
        nLines.forEach((ln, idx) => g.fillText(ln, cardX + 18, cardY + 108 + idx * 26));
      }

      // 10) Mandu-gwi v5 PNGTuber Avatar Overlay
      if (this.showAvatar) {
        const blinkCycle = t % 3.4;
        const isBlinking = blinkCycle > 3.24;
        let spr = avatarImages.idle;
        if (forcedAvatar === 'shock') spr = avatarImages.shock;
        else if (forcedAvatar === 'flash') spr = avatarImages.flash;
        else if (isTalking && isBlinking) spr = avatarImages.talkBlink;
        else if (isTalking) spr = avatarImages.talk;
        else if (isBlinking) spr = avatarImages.blink;

        const bounce = (isTalking ? Math.min(10, rms * 14) : Math.sin(t * 2.4) * 2) + (forcedAvatar === 'shock' ? Math.abs(Math.sin(t * 26)) * 12 : 0);
        const avSize = this.aspect === '16:9' ? 244 : 210;
        const avX = this.w - avSize - 18;
        const avY = (this.aspect === '16:9' ? this.h - avSize - 88 : this.h - avSize - 82) - bounce;

        const glowCol = forcedAvatar === 'shock' ? 'rgba(255,56,46,0.36)' : (beatIdx === 3 ? 'rgba(28,230,255,0.30)' : 'rgba(255,142,40,0.26)');
        const grd = g.createRadialGradient(avX + avSize / 2, avY + avSize * 0.5, 14, avX + avSize / 2, avY + avSize * 0.5, avSize * 0.58);
        grd.addColorStop(0, glowCol);
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = grd;
        g.fillRect(avX - 30, avY - 30, avSize + 60, avSize + 60);

        if (spr && spr.complete && spr.naturalWidth > 0) {
          g.drawImage(spr, avX, avY, avSize, avSize);
        }

        const pillW = this.aspect === '16:9' ? 224 : 204;
        const pillH = 34;
        const pillX = this.w - pillW - 22;
        const pillY = this.aspect === '16:9' ? this.h - 98 : this.h - 86;
        drawRoundRect(g, pillX, pillY, pillW, pillH, 17, 'rgba(14, 20, 36, 0.95)', '#f57a24', 1.8);
        for (let b = 0; b < 5; b++) {
          const wave = 0.25 + 0.75 * Math.abs(Math.sin(t * 14 + b * 1.15));
          const bh = 4 + (isTalking ? rms * 18 * wave : 3);
          drawRoundRect(g, pillX + 14 + b * 6, pillY + pillH / 2 - bh / 2, 3.5, bh, 1.5, '#ff8a24', null);
        }
        g.font = '700 13px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText('만두귀 대리 해설석 LIVE', pillX + 50, pillY + pillH / 2);
      }

      // 11) Bottom Player Bar (16:9)
      if (this.aspect === '16:9') {
        g.fillStyle = 'rgba(8, 10, 18, 0.95)';
        g.fillRect(0, this.h - 42, this.w, 42);
        g.fillStyle = 'rgba(64, 72, 92, 0.85)';
        g.fillRect(16, this.h - 42, this.w - 32, 4);
        const prog = clamp(totalElapsedSec / Math.max(1, totalDurSec), 0, 1);
        g.fillStyle = '#f53d38';
        g.fillRect(16, this.h - 42, (this.w - 32) * prog, 4);
        g.beginPath();
        g.arc(16 + (this.w - 32) * prog, this.h - 40, 5, 0, Math.PI * 2);
        g.fill();

        const fmt = (sec) => `0:${String(Math.floor(sec)).padStart(2, '0')}`;
        g.font = '600 13px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        g.fillStyle = '#d8e0ef'; g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText(`▶   ${fmt(totalElapsedSec)} / ${fmt(totalDurSec)}  ·  105° GoPro 3D POV + 1:1 정밀 복기`, 24, this.h - 20);
        g.fillStyle = '#9aa8c4'; g.textAlign = 'right';
        g.fillText('MAT STORY @matstoryhq   CC  ⚙  HD 3D', this.w - 24, this.h - 20);
      }

      if (flashAlpha > 0.01) {
        g.fillStyle = `rgba(255,255,255,${flashAlpha.toFixed(3)})`;
        g.fillRect(0, 0, this.w, this.h);
      }
    }

    startLoop(onBeatChange) {
      this.stopLoop();
      this.isPlaying = true;
      this.lastTs = performance.now();
      this.playedBeatSfx = {};

      const tick = (now) => {
        if (!this.isPlaying || !this.episode) return;
        const dt = Math.min(0.08, (now - this.lastTs) / 1000);
        this.lastTs = now;
        this.beatTime += dt;

        const sc = this.episode.scenes[this.beatIndex] || this.episode.scenes[0];
        const dur = Math.max(2, Number(sc.durationSec || 6));
        if (this.beatTime >= dur) {
          this.beatTime = 0;
          this.beatIndex = (this.beatIndex + 1) % this.episode.scenes.length;
          if (this.beatIndex === 0) this.playedBeatSfx = {};
          if (onBeatChange) onBeatChange(this.beatIndex);
        }

        const totalDur = this.episode.scenes.reduce((a, s) => a + Math.max(2, Number(s.durationSec || 6)), 0);
        let elapsedBefore = 0;
        for (let i = 0; i < this.beatIndex; i++) elapsedBefore += Math.max(2, Number(this.episode.scenes[i].durationSec || 6));

        this.renderAt(this.beatIndex, this.beatTime, elapsedBefore + this.beatTime, totalDur);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    renderStaticBeat(beatIdx, sampleFraction = 0.52) {
      this.beatIndex = beatIdx;
      this.beatTime = 0;
      if (!this.episode) return;
      const sc = this.episode.scenes[beatIdx] || this.episode.scenes[0];
      const dur = Math.max(2, Number(sc.durationSec || 6));
      const totalDur = this.episode.scenes.reduce((a, s) => a + Math.max(2, Number(s.durationSec || 6)), 0);
      let elapsedBefore = 0;
      for (let i = 0; i < beatIdx; i++) elapsedBefore += Math.max(2, Number(this.episode.scenes[i].durationSec || 6));
      this.renderAt(beatIdx, dur * sampleFraction, elapsedBefore + dur * sampleFraction, totalDur);
    }

    stopLoop() {
      this.isPlaying = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    async recordVideo({ singleBeatIdx = null, onProgress = null } = {}) {
      if (!this.episode) throw new Error('에피소드가 없습니다.');
      if (typeof MediaRecorder === 'undefined') throw new Error('이 브라우저는 MediaRecorder 녹화를 지원하지 않습니다.');

      this.stopLoop();
      this.sfx.ensure();

      const stream = this.canvas.captureStream(30);
      if (this.sfx.dest) {
        this.sfx.dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
      }

      const mimeCandidates = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm'
      ];
      const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 4_500_000 } : { videoBitsPerSecond: 4_500_000 });
      const chunks = [];
      recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

      const beats = singleBeatIdx !== null ? [singleBeatIdx] : this.episode.scenes.map((_, i) => i);
      const totalDur = beats.reduce((acc, idx) => acc + Math.max(2, Number(this.episode.scenes[idx].durationSec || 6)), 0);

      return new Promise((resolve) => {
        recorder.onstop = () => {
          const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
          const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
          resolve({ blob, ext, url: URL.createObjectURL(blob) });
        };

        this.isPlaying = true;
        this.playedBeatSfx = {};
        recorder.start(250);

        let bPos = 0;
        let bTime = 0;
        let elapsed = 0;
        let prevNow = performance.now();

        const step = (now) => {
          const dt = Math.min(0.06, (now - prevNow) / 1000);
          prevNow = now;
          bTime += dt;
          elapsed += dt;

          const curBeatIdx = beats[bPos];
          const dur = Math.max(2, Number(this.episode.scenes[curBeatIdx].durationSec || 6));
          this.renderAt(curBeatIdx, Math.min(bTime, dur), Math.min(elapsed, totalDur), totalDur);
          if (onProgress) onProgress(clamp(elapsed / totalDur, 0, 1), curBeatIdx);

          if (bTime >= dur) {
            bPos++;
            bTime = 0;
          }

          if (bPos < beats.length) {
            requestAnimationFrame(step);
          } else {
            this.isPlaying = false;
            setTimeout(() => recorder.stop(), 120);
          }
        };
        requestAnimationFrame(step);
      });
    }

    dispose() {
      this.stopLoop();
      try { this.renderer.dispose(); } catch (_) {}
    }
  }

  window.MatStory3DEngine = MatStory3DEngine;
})();
