/* MAT STORY × 3D Wrestling What-If — Real-Time Three.js 3D POV & Mandu-gwi v5 Broadcast Compositor */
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
    if (s.includes('빨간') || s.includes('레드') || s.includes('홍') || s.includes('red') || s.includes('crimson')) return { main: 0xc9262c, trim: 0x420b0f, shoe: 0x380d12 };
    if (s.includes('네이비') || s.includes('navy')) return { main: 0x1a3e8c, trim: 0x0b1a3d, shoe: 0x0e1d3d };
    if (s.includes('파란') || s.includes('블루') || s.includes('청') || s.includes('blue')) return { main: 0x1f64dc, trim: 0x0d2554, shoe: 0x102347 };
    if (s.includes('검정') || s.includes('블랙') || s.includes('black')) return { main: 0x242836, trim: 0x0c0e14, shoe: 0x12151f };
    if (s.includes('초록') || s.includes('그린') || s.includes('green')) return { main: 0x168a56, trim: 0x0a3824, shoe: 0x0d2b1d };
    return fallbackHex;
  }

  // Load Mandu-gwi v5 6-pack sprites once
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

  // Procedural Olympic Wrestling Mat texture
  function createWrestlingMatTexture() {
    const size = 1024;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const g = c.getContext('2d');
    const cx = size / 2, cy = size / 2;

    g.fillStyle = '#173056';
    g.fillRect(0, 0, size, size);

    // Mat seams
    g.strokeStyle = 'rgba(10, 22, 42, 0.55)';
    g.lineWidth = 3;
    for (let i = 1; i < 6; i++) {
      const p = (size * i) / 6;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, size); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(size, p); g.stroke();
    }

    // Golden outer ring
    g.fillStyle = '#c99324';
    g.beginPath(); g.arc(cx, cy, size * 0.40, 0, Math.PI * 2); g.fill();

    // Inner athletic tan mat
    g.fillStyle = '#644c34';
    g.beginPath(); g.arc(cx, cy, size * 0.378, 0, Math.PI * 2); g.fill();

    // Crimson passivity ring
    g.strokeStyle = '#a32124';
    g.lineWidth = size * 0.036;
    g.beginPath(); g.arc(cx, cy, size * 0.330, 0, Math.PI * 2); g.stroke();

    // Center highlight
    const rg = g.createRadialGradient(cx, cy, 0, cx, cy, size * 0.31);
    rg.addColorStop(0, 'rgba(130, 99, 68, 0.36)');
    rg.addColorStop(1, 'rgba(60, 44, 30, 0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(cx, cy, size * 0.31, 0, Math.PI * 2); g.fill();

    // Center circle
    g.strokeStyle = 'rgba(222, 194, 118, 0.88)';
    g.lineWidth = 6;
    g.beginPath(); g.arc(cx, cy, size * 0.082, 0, Math.PI * 2); g.stroke();

    // Starting lines
    g.fillStyle = '#2572e8';
    g.fillRect(cx - size * 0.15, cy - 36, 12, 72);
    g.fillStyle = '#d42c30';
    g.fillRect(cx + size * 0.15 - 12, cy - 36, 12, 72);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Articulated 3D Wrestler Rig
  function createWrestlerRig(palette, isDefender) {
    const root = new THREE.Group();
    const singletMat = new THREE.MeshStandardMaterial({ color: palette.main, roughness: 0.65, metalness: 0.04 });
    const trimMat = new THREE.MeshStandardMaterial({ color: palette.trim, roughness: 0.62 });
    const skinMat = new THREE.MeshStandardMaterial({ color: isDefender ? 0xc89572 : 0xbd8866, roughness: 0.56, metalness: 0.01 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x191a20, roughness: 0.82 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: palette.shoe, roughness: 0.50 });
    const tapeMat = new THREE.MeshStandardMaterial({ color: 0xe6e6e2, roughness: 0.88 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x101014, roughness: 0.3 });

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
    eyeAnchor.position.set(0, 0.07, 0.11);
    head.add(eyeAnchor);

    const headVisuals = new THREE.Group();
    head.add(headVisuals);
    headVisuals.add(mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.12, 12), skinMat, [0, -0.035, 0]));
    headVisuals.add(mesh(new THREE.SphereGeometry(0.105, 16, 14), skinMat, [0, 0.065, 0], [0.90, 1.08, 0.98]));
    headVisuals.add(mesh(new THREE.SphereGeometry(0.076, 12, 12), skinMat, [0, 0.0, 0.022], [0.90, 0.85, 0.94]));
    headVisuals.add(mesh(new THREE.CapsuleGeometry(0.014, 0.022, 6, 8), skinMat, [0, 0.048, 0.098], [1, 1, 1], [deg(-14), 0, 0]));
    headVisuals.add(mesh(new THREE.SphereGeometry(0.109, 16, 12), hairMat, [0, 0.092, -0.014], [0.93, 0.92, 1.02]));

    // Cauliflower ears
    const earR = isDefender ? 0.022 : 0.027;
    headVisuals.add(mesh(new THREE.SphereGeometry(earR, 10, 10), skinMat, [-0.098, 0.055, -0.004], [0.62, 1.15, 0.95]));
    headVisuals.add(mesh(new THREE.SphereGeometry(earR, 10, 10), skinMat, [0.098, 0.055, -0.004], [0.62, 1.15, 0.95]));

    // Brows & Eyes
    headVisuals.add(mesh(new THREE.BoxGeometry(0.038, 0.011, 0.016), hairMat, [-0.033, 0.080, 0.092], [1, 1, 1], [0, 0, deg(-12)]));
    headVisuals.add(mesh(new THREE.BoxGeometry(0.038, 0.011, 0.016), hairMat, [0.033, 0.080, 0.092], [1, 1, 1], [0, 0, deg(12)]));
    headVisuals.add(mesh(new THREE.SphereGeometry(0.012, 8, 8), eyeMat, [-0.033, 0.060, 0.092]));
    headVisuals.add(mesh(new THREE.SphereGeometry(0.012, 8, 8), eyeMat, [0.033, 0.060, 0.092]));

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

  // Key Wrestling Poses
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
    defFlared: () => ({
      ...POSES.defStance(), pos: [-0.68, 0, 0.02], pelvisY: 0.85, spinePitch: 14, headPitch: -10,
      shR: [-76, 56, -26], elR: -16, shL: [-66, -46, 22], elL: -22,
      legL: [-24, 34, -10, -8], legR: [10, 20, -30, 8]
    }),
    attLevelDrop: () => ({
      ...POSES.attStance(), pos: [0.42, 0, 0.04], pelvisY: 0.58, spinePitch: 44, headPitch: -34,
      shL: [-92, -20, 14], elL: -24, shR: [-90, 20, -14], elR: -24,
      legL: [-58, 92, -26, -12], legR: [18, 62, -62, 12]
    }),
    attShootImpact: () => ({
      ...POSES.attLevelDrop(), pos: [-0.08, 0, 0.03], pelvisY: 0.62, spinePitch: 38, headPitch: -26,
      shL: [-86, -26, 32], elL: -64, shR: [-88, 26, -32], elR: -64
    }),
    defSlammed: () => ({
      ...POSES.defFlared(), pos: [-1.05, 0, 0.14], pelvisY: 0.34, pelvisPitch: -56, pelvisRoll: 46,
      spinePitch: -6, headPitch: 10, shL: [-108, -50, 18], elL: -28, shR: [-102, 50, -18], elR: -28,
      legL: [-48, 38, 0, -18], legR: [-20, 30, 0, 18]
    }),
    defElbowTuck: () => ({
      ...POSES.defStance(), pos: [-0.62, 0, 0.08], yaw: 82, pelvisY: 0.77, spinePitch: 30, headPitch: -24,
      shR: [-42, 4, 18], elR: -92, shL: [-74, -18, 16], elL: -48
    }),
    defStepOutUnderhook: () => ({
      ...POSES.defElbowTuck(), pos: [-0.34, 0, 0.56], yaw: 128, pelvisY: 0.78, spinePitch: 30, headPitch: -22,
      shL: [-106, -14, 16], elL: -52, shR: [-52, 14, -12], elR: -76
    }),
    attOffBalance: () => ({
      ...POSES.attStance(), pos: [0.48, 0, 0.06], yaw: -74, pelvisY: 0.85, spinePitch: 2, spineYaw: 18, headPitch: 14,
      shR: [-118, 40, -10], elR: -26, shL: [-62, -38, 12], elL: -34
    }),
    attSnappedDown: () => ({
      ...POSES.attOffBalance(), pos: [0.76, 0, -0.26], yaw: -56, pelvisY: 0.34, pelvisPitch: 56, pelvisRoll: -24,
      spinePitch: 28, shL: [-85, -34, 10], elL: -30, shR: [-95, 38, -14], elR: -25,
      legL: [-62, 92, -20, -16], legR: [-52, 88, -20, 16]
    }),
    defDominantFinish: () => ({
      ...POSES.defStepOutUnderhook(), pos: [-0.08, 0, 0.34], yaw: 128, pelvisY: 0.80, spinePitch: 34, headPitch: -14,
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

  // Synthesized WebAudio SFX for live preview & video recording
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
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.55);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(gainVal, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.connect(g);
      g.connect(this.ctx.destination);
      g.connect(this.dest);
      osc.start(now);
      osc.stop(now + 0.68);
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
      this.aspect = opts.aspect || '16:9'; // '16:9' | '9:16'
      this.showAvatar = opts.showAvatar !== false;
      this.useRealClips = opts.useRealClips !== false;
      this.sfx = new SoundFX();

      this.w = this.aspect === '16:9' ? 1280 : 720;
      this.h = this.aspect === '16:9' ? 720 : 1280;
      this.canvas.width = this.w;
      this.canvas.height = this.h;

      // Offscreen Three.js WebGL renderer
      this.glCanvas = document.createElement('canvas');
      this.glCanvas.width = this.w;
      this.glCanvas.height = this.h;
      this.renderer = new THREE.WebGLRenderer({ canvas: this.glCanvas, antialias: true, preserveDrawingBuffer: true });
      this.renderer.setSize(this.w, this.h, false);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 0.96;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x0a0f1c);
      this.scene.fog = new THREE.Fog(0x0a0f1c, 9.5, 22);

      this.camera = new THREE.PerspectiveCamera(46, this.w / this.h, 0.06, 50);

      // Build Arena & Mat
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(36, 36),
        new THREE.MeshStandardMaterial({ color: 0x090e1a, roughness: 0.88 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.05;
      floor.receiveShadow = true;
      this.scene.add(floor);

      const matTex = createWrestlingMatTexture();
      const matSide = new THREE.MeshStandardMaterial({ color: 0x0f2140, roughness: 0.78 });
      const matTop = new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.72, metalness: 0.02 });
      const matMesh = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.10, 8.6), [matSide, matSide, matTop, matSide, matSide, matSide]);
      matMesh.position.y = -0.05;
      matMesh.receiveShadow = true;
      this.scene.add(matMesh);

      // Arena perimeter barrier + glowing orange trim
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x0d1424, roughness: 0.88 });
      const stripMat = new THREE.MeshStandardMaterial({ color: 0xe8611a, emissive: 0x8f3808, emissiveIntensity: 0.9 });
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        const dist = 7.2;
        const wall = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.85, 0.25), wallMat);
        wall.position.set(Math.sin(ang) * dist, 0.42, Math.cos(ang) * dist);
        wall.rotation.y = ang;
        this.scene.add(wall);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.05, 0.27), stripMat);
        strip.position.y = 0.43;
        wall.add(strip);
      }

      // Cinema Arena Lighting
      const key = new THREE.SpotLight(0xfff5e6, 75, 22, deg(48), 0.5, 1.3);
      key.position.set(0.5, 6.2, 2.5);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0005;
      this.scene.add(key);

      const rimBlue = new THREE.DirectionalLight(0x6bb8ff, 1.15);
      rimBlue.position.set(-4, 3.2, -3.2);
      this.scene.add(rimBlue);

      const rimAmber = new THREE.DirectionalLight(0xff9f57, 1.05);
      rimAmber.position.set(4.2, 3.0, -2.8);
      this.scene.add(rimAmber);

      const fill = new THREE.PointLight(0xd9e6ff, 8, 16);
      fill.position.set(0, 2.3, 3.6);
      this.scene.add(fill);

      this.scene.add(new THREE.AmbientLight(0x94a8cc, 0.85));

      // Wrestler Rigs (defender on left, attacker on right)
      this.defender = createWrestlerRig({ main: 0x1f64dc, trim: 0x0d2554, shoe: 0x102347 }, true);
      this.attacker = createWrestlerRig({ main: 0xc9262c, trim: 0x420b0f, shoe: 0x380d12 }, false);
      this.scene.add(this.defender.root);
      this.scene.add(this.attacker.root);

      // 3D Target Torus Ring
      this.ringMat = new THREE.MeshStandardMaterial({ color: 0xff7a1f, emissive: 0xf26b0f, emissiveIntensity: 1.2, roughness: 0.3 });
      this.targetRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.015, 12, 32), this.ringMat);
      this.targetRing.visible = false;
      this.scene.add(this.targetRing);

      // 3D Cyan Step-Out Arc Arrows
      this.counterArc = new THREE.Group();
      const cyanMat = new THREE.MeshStandardMaterial({ color: 0x1ee2fa, emissive: 0x12b8d6, emissiveIntensity: 1.1 });
      for (let i = 0; i < 7; i++) {
        const a = -0.35 + i * 0.24;
        const rad = 1.10;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.15, 10), cyanMat);
        cone.position.set(-0.05 - Math.cos(a) * rad * 0.55, 0.06, Math.sin(a) * rad * 0.85);
        cone.rotation.set(deg(90), -a + 0.45, 0);
        this.counterArc.add(cone);
      }
      this.counterArc.visible = false;
      this.scene.add(this.counterArc);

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
      const attPal = singletHexFromText(ep.attackerSinglet, { main: 0xc9262c, trim: 0x420b0f, shoe: 0x380d12 });
      const defPal = singletHexFromText(ep.defenderSinglet, { main: 0x1f64dc, trim: 0x0d2554, shoe: 0x102347 });
      this.attacker.setPalette(attPal);
      this.defender.setPalette(defPal);

      // Prepare optional real HTMLVideoElements for hybrid playback
      const slots = {
        source: mediaUrls.sourceClipUrl || '',
        attacker: mediaUrls.attacker_povVideoUrl || '',
        defender: mediaUrls.defender_failVideoUrl || '',
        whatif: mediaUrls.whatif_branchVideoUrl || ''
      };
      Object.entries(slots).forEach(([key, url]) => {
        if (!url) {
          this.mediaVideos[key] = null;
          return;
        }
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
      // Natural Korean speech cadence simulation when playing without uploaded WAV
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

      this.defender.setHeadVisible(true);
      this.attacker.setHeadVisible(true);
      this.targetRing.visible = false;
      this.counterArc.visible = false;
      this.camera.fov = this.aspect === '9:16' ? 58 : 46;

      let topLeftLabel = 'MAT STORY · 1:1 정밀 복기';
      let topLeftAccent = '#f57324';
      let topRightLabel = '● 3D TACTICAL ENGINE';
      let topRightBg = 'rgba(20, 32, 56, 0.92)';
      let hudTagText = '';
      let hudTagColor = '#ef4444';
      let povVignette = null;
      let showPOVBrackets = false;
      let showFreezeCallout = false;
      let showVhsGlitch = false;
      let showSpeedLines = false;
      let speedStrength = 0;
      let flashAlpha = 0;
      let forcedAvatar = null;
      let shakeX = 0, shakeY = 0;

      // Choose video source if user uploaded a real clip for this beat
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

      // 3D Choreography per beat
      if (beatIdx === 0) {
        // BEAT 0: Mat Overview -> FREEZE Tactical Breakdown
        const freezeAt = Math.min(1.4, dur * 0.25);
        const defP = POSES.defStance();
        const attP = POSES.attStance();
        if (beatSec < freezeAt) {
          const k = smoothstep(beatSec / freezeAt);
          defP.pos[0] = -0.74 + 0.12 * k;
          attP.pos[0] = 0.74 - 0.12 * k;
          defP.shR[0] = -56 - 22 * k;
          attP.shL[0] = -58 - 20 * k;
        } else {
          showFreezeCallout = true;
          topRightLabel = '⏸ FREEZE · 전술 분석 중';
          topRightBg = 'rgba(198, 34, 38, 0.95)';
          flashAlpha = Math.max(0, 1 - (beatSec - freezeAt) / 0.28) * 0.36;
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
          const pulse = 1 + 0.12 * Math.sin((beatSec - freezeAt) * 8);
          this.targetRing.scale.setScalar(pulse);
          this.targetRing.rotation.set(0, (beatSec - freezeAt) * 1.6, 0);
          this.ringMat.color.setHex(0xff7d1a);
          this.ringMat.emissive.setHex(0xf26408);
          if (p > 0.62) forcedAvatar = 'flash';
        }

      } else if (beatIdx === 1) {
        // BEAT 1: ATTACKER 1ST-PERSON 3D POV
        topLeftLabel = `POV 01 · 공격자 시점 (${ep.attackerName || '상대 선수'})`;
        topLeftAccent = '#eb343a';
        topRightLabel = '● REC · REALITY 3D POV';
        topRightBg = 'rgba(184, 30, 40, 0.94)';
        povVignette = 'rgba(185, 22, 28, 0.40)';
        showPOVBrackets = true;

        let defP, attP;
        if (p < 0.42) {
          const k = smoothstep(p / 0.42);
          defP = lerpPose(POSES.defStance(), POSES.defFlared(), k);
          const a1 = POSES.attStance();
          a1.pos[0] = 0.68; a1.shL = [-84, -26, 20]; a1.elL = -30;
          attP = lerpPose(POSES.attStance(), a1, k);
          hudTagText = 'OPEN TARGET · 팔꿈치 벌어짐!';
          hudTagColor = '#f03a30';
        } else if (p < 0.72) {
          const k = easeInOutCubic((p - 0.42) / 0.30);
          defP = POSES.defFlared();
          attP = lerpPose(POSES.attStance(), POSES.attLevelDrop(), k);
          hudTagText = 'LEVEL CHANGE · 다리 & 몸통 완전 노출!';
          hudTagColor = '#f53226';
        } else {
          const k = easeOutCubic((p - 0.72) / 0.28);
          defP = POSES.defFlared();
          defP.pos[0] = -0.68 - 0.18 * k;
          defP.spinePitch = 14 - 22 * k;
          attP = lerpPose(POSES.attLevelDrop(), POSES.attShootImpact(), k);
          showSpeedLines = true;
          speedStrength = clamp((p - 0.72) / 0.20, 0, 1);
          hudTagText = '⚡ SINGLE-LEG SHOOT · 파고들기!';
          hudTagColor = '#fa421e';
          if (p > 0.84) {
            shakeX = Math.sin(t * 70) * 8;
            shakeY = Math.cos(t * 82) * 6;
            if (this.isPlaying && !this.playedBeatSfx['b1_hit']) {
              this.playedBeatSfx['b1_hit'] = true;
              this.sfx.playBoom(0.20);
            }
          }
        }
        this.defender.applyPose(defP);
        this.attacker.applyPose(attP);
        this.attacker.root.updateMatrixWorld(true);

        const swoop = easeOutCubic(beatSec / 0.55);
        if (swoop > 0.68) this.attacker.setHeadVisible(false);

        const eyeLocal = new THREE.Vector3(0, 0.05, 0.08);
        const eyeWorld = this.attacker.eyeAnchor.localToWorld(eyeLocal.clone());
        eyeWorld.x += Math.cos(beatSec * 3.1) * 0.014;
        eyeWorld.y += Math.sin(beatSec * 4.5) * 0.016;
        const lookY = p < 0.45 ? 1.08 : lerp(1.08, 0.62, smoothstep((p - 0.45) / 0.45));
        const lookTarget = new THREE.Vector3(defP.pos[0], lookY, defP.pos[2]);
        const prevPos = new THREE.Vector3(Math.sin(0.28) * 3.25, 1.72, Math.cos(0.28) * 3.25);

        aimCamera(this.camera, prevPos.lerp(eyeWorld, swoop), new THREE.Vector3(0, 0.92, 0).lerp(lookTarget, swoop), 0);
        this.camera.fov = lerp(46, p > 0.70 ? 82 : 72, swoop);

        if (p >= 0.22 && p < 0.88) {
          this.targetRing.visible = true;
          this.targetRing.position.set(defP.pos[0] + 0.20, p > 0.48 ? 0.66 : 0.96, defP.pos[2] + 0.04);
          this.targetRing.scale.setScalar(1 + 0.14 * Math.sin(beatSec * 12));
          this.targetRing.rotation.set(0, deg(90), 0);
          this.ringMat.color.setHex(0xff2c26);
          this.ringMat.emissive.setHex(0xe81a14);
        }

      } else if (beatIdx === 2) {
        // BEAT 2: DEFENDER 1ST-PERSON 3D POV (FAIL + MAT SLAM!)
        topLeftLabel = `POV 02 · 방어자 시점 (${ep.defenderName || '30대 직장인'})`;
        topLeftAccent = '#3894fa';
        topRightLabel = '⚠ REALITY · 방어 실패 시점';
        topRightBg = 'rgba(194, 92, 20, 0.94)';
        povVignette = 'rgba(218, 56, 20, 0.40)';
        showPOVBrackets = true;

        this.defender.setHeadVisible(false);

        let defP, attP, rollDeg = 0;
        if (p < 0.56) {
          const k = smoothstep(p / 0.56);
          defP = lerpPose(POSES.defStance(), POSES.defFlared(), k);
          attP = lerpPose(POSES.attStance(), POSES.attLevelDrop(), clamp(k * 1.1, 0, 1));
          hudTagText = '⚠ WARNING · 힘으로 버티는 중 (시야 차단)';
          hudTagColor = '#f0761a';
        } else if (p < 0.78) {
          const k = easeInOutCubic((p - 0.56) / 0.22);
          defP = POSES.defFlared();
          attP = lerpPose(POSES.attLevelDrop(), POSES.attShootImpact(), k);
          showSpeedLines = true;
          speedStrength = k * 0.85;
          rollDeg = lerp(0, 16, k);
          hudTagText = '⚠ DANGER · 무게중심 붕괴!';
          hudTagColor = '#f02929';
        } else {
          const k = easeOutCubic((p - 0.78) / 0.22);
          defP = lerpPose(POSES.defFlared(), POSES.defSlammed(), clamp(k * 1.25, 0, 1));
          attP = POSES.attShootImpact();
          attP.pos[0] = -0.08 - 0.28 * k;
          rollDeg = lerp(16, 46, clamp(k * 1.3, 0, 1));
          const decay = Math.max(0, 1 - (p - 0.78) / 0.14);
          shakeX = Math.sin(t * 92) * 14 * decay;
          shakeY = Math.cos(t * 105) * 12 * decay;
          flashAlpha = decay * 0.30;
          hudTagText = '💥 3초 컷 · 매트에 그대로 꽂힘!';
          hudTagColor = '#e01e24';
          forcedAvatar = 'shock';
          if (this.isPlaying && !this.playedBeatSfx['b2_slam']) {
            this.playedBeatSfx['b2_slam'] = true;
            this.sfx.playBoom(0.32);
          }
        }
        if (p >= 0.70) forcedAvatar = 'shock';

        this.defender.applyPose(defP);
        this.attacker.applyPose(attP);
        this.defender.root.updateMatrixWorld(true);

        const eyeWorld = this.defender.eyeAnchor.localToWorld(new THREE.Vector3(0, 0.06, 0.15));
        eyeWorld.x += Math.sin(beatSec * 9) * 0.012;
        eyeWorld.y = Math.max(0.32, eyeWorld.y + Math.cos(beatSec * 7.5) * 0.012);
        aimCamera(this.camera, eyeWorld, new THREE.Vector3(attP.pos[0], p >= 0.78 ? 0.46 : 0.96, attP.pos[2]), rollDeg);
        this.camera.fov = p >= 0.78 ? 78 : 70;

      } else if (beatIdx === 3) {
        // BEAT 3: VHS REWIND (first 0.95s) -> WHAT IF 3D COUNTER POV!
        this.defender.setHeadVisible(false);
        const rewindDur = Math.min(0.95, dur * 0.14);

        if (beatSec < rewindDur) {
          const k = smoothstep(beatSec / rewindDur);
          const defP = lerpPose(POSES.defSlammed(), POSES.defStance(), k);
          const attP = lerpPose(POSES.attShootImpact(), POSES.attStance(), k);
          this.defender.applyPose(defP);
          this.attacker.applyPose(attP);
          this.defender.root.updateMatrixWorld(true);
          const eyeWorld = this.defender.eyeAnchor.localToWorld(new THREE.Vector3(0, 0.06, 0.15));
          eyeWorld.y = Math.max(0.34, eyeWorld.y);
          aimCamera(this.camera, eyeWorld, new THREE.Vector3(attP.pos[0], lerp(0.48, 1.02, k), attP.pos[2]), lerp(46, 0, k));
          this.camera.fov = 72;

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

          topLeftLabel = '⚡ WHAT IF · 3D 반격 POV (방어자)';
          topLeftAccent = '#1ae0fa';
          topRightLabel = '⚡ WHAT IF · 반격 성공 분기';
          topRightBg = 'rgba(14, 142, 178, 0.95)';
          povVignette = 'rgba(14, 184, 235, 0.28)';
          showPOVBrackets = true;
          flashAlpha = Math.max(0, 1 - dt / 0.24) * 0.34;
          if (this.isPlaying && !this.playedBeatSfx['b3_chime']) {
            this.playedBeatSfx['b3_chime'] = true;
            this.sfx.playCyanChime(0.12);
          }

          let defP, attP;
          if (cp < 0.30) {
            const k = smoothstep(cp / 0.30);
            defP = lerpPose(POSES.defStance(), POSES.defElbowTuck(), k);
            attP = POSES.attStance();
            hudTagText = '① 팔꿈치 닫기 · 손목 압박 해제!';
            hudTagColor = '#14addb';
          } else if (cp < 0.66) {
            const k = easeInOutCubic((cp - 0.30) / 0.36);
            defP = lerpPose(POSES.defElbowTuck(), POSES.defStepOutUnderhook(), k);
            attP = lerpPose(POSES.attStance(), POSES.attOffBalance(), k);
            this.counterArc.visible = true;
            hudTagText = '② 스텝 아웃 + 언더훅 · 상대 어깨 리프트!';
            hudTagColor = '#14c2e0';
          } else {
            const k = easeOutCubic((cp - 0.66) / 0.34);
            defP = lerpPose(POSES.defStepOutUnderhook(), POSES.defDominantFinish(), k);
            attP = lerpPose(POSES.attOffBalance(), POSES.attSnappedDown(), k);
            this.counterArc.visible = true;
            showSpeedLines = true;
            speedStrength = (1 - k) * 0.50;
            hudTagText = '③ 이마 압박 · 상대 중심 완전 붕괴! ✅';
            hudTagColor = '#19c77a';
            if (cp > 0.78 && cp < 0.92) {
              shakeX = Math.sin(t * 68) * 4;
              shakeY = Math.cos(t * 74) * 3;
            }
          }
          this.defender.applyPose(defP);
          this.attacker.applyPose(attP);
          this.defender.root.updateMatrixWorld(true);

          this.targetRing.visible = true;
          this.targetRing.position.set(attP.pos[0] - 0.14, cp > 0.66 ? 0.72 : 1.12, attP.pos[2] + 0.10);
          this.targetRing.scale.setScalar(1 + 0.12 * Math.sin(dt * 10));
          this.targetRing.rotation.set(0, dt * 2.2, 0);
          this.ringMat.color.setHex(0x1eeaff);
          this.ringMat.emissive.setHex(0x12d6fa);

          const eyeWorld = this.defender.eyeAnchor.localToWorld(new THREE.Vector3(0, 0.06, 0.10));
          eyeWorld.y += Math.sin(dt * 5) * 0.014;
          aimCamera(this.camera, eyeWorld, new THREE.Vector3(attP.pos[0], cp > 0.68 ? 0.56 : 1.06, attP.pos[2]), 0);
          this.camera.fov = 72;
          if (cp > 0.45) forcedAvatar = 'flash';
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

      // 1) Draw Base Layer: Either real uploaded video OR live Three.js 3D WebGL frame!
      const g = this.g;
      g.fillStyle = '#070b14';
      g.fillRect(0, 0, this.w, this.h);

      if (backingVideo && !showVhsGlitch) {
        // Aspect-fill crop real video cleanly
        const vw = backingVideo.videoWidth || this.w;
        const vh = backingVideo.videoHeight || this.h;
        const scale = Math.max(this.w / vw, this.h / vh);
        const dw = vw * scale, dh = vh * scale;
        const dx = (this.w - dw) / 2 + shakeX;
        const dy = (this.h - dh) / 2 + shakeY;
        g.drawImage(backingVideo, dx, dy, dw, dh);
      } else {
        this.renderer.render(this.scene, this.camera);
        g.drawImage(this.glCanvas, shakeX, shakeY, this.w, this.h);
      }

      // 2) POV Vignette & Brackets
      if (povVignette) {
        const rg = g.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.28, this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.62);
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
        g.strokeStyle = `rgba(255,255,255,${(0.24 * speedStrength).toFixed(2)})`;
        g.lineWidth = 2;
        for (let i = 0; i < 24; i++) {
          const ang = (i / 24) * Math.PI * 2 + t * 1.4;
          const r1 = Math.min(this.w, this.h) * 0.36 + Math.sin(i * 3.7 + t * 20) * 35;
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

      // 5) Beat 0 FREEZE Tactical Callout (3D-tracked when 3D is active!)
      if (showFreezeCallout) {
        const pDef = backingVideo ? { x: this.w * 0.36, y: this.h * 0.36 } : this.projectToCanvas(new THREE.Vector3(-0.72, 1.56, 0));
        const pAtt = backingVideo ? { x: this.w * 0.64, y: this.h * 0.36 } : this.projectToCanvas(new THREE.Vector3(0.72, 1.56, 0));
        const pWrist = backingVideo ? { x: this.w * 0.50, y: this.h * 0.50 } : this.projectToCanvas(new THREE.Vector3(0, 1.04, 0.04));

        // Player badges
        const tw = 148, th = 28;
        drawRoundRect(g, pDef.x - tw / 2, pDef.y - 36, tw, th, 8, 'rgba(34, 110, 240, 0.94)', null);
        g.font = '700 13.5px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText((ep.defenderName || '수비자').split('(')[0].trim(), pDef.x, pDef.y - 22);

        drawRoundRect(g, pAtt.x - tw / 2, pAtt.y - 36, tw, th, 8, 'rgba(216, 44, 54, 0.94)', null);
        g.fillStyle = '#fff';
        g.fillText((ep.attackerName || '공격자').split('(')[0].trim(), pAtt.x, pAtt.y - 22);

        // Yellow tactical callout box + arrow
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

        // Yellow Arrow pointing down to wrist/contact zone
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
        const tw = Math.min(440, this.w - 48), th = 38;
        const ty = this.aspect === '16:9' ? 76 : 128;
        drawRoundRect(g, this.w / 2 - tw / 2, ty, tw, th, 19, 'rgba(12, 20, 36, 0.90)', hudTagColor, 2.2);
        g.font = '700 16px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(hudTagText, this.w / 2, ty + th / 2);
      }

      // 7) Beat 4 3-Step Checklist
      if (beatIdx === 4) {
        const steps = ['① 팔꿈치 닫기', '② 스텝 아웃', '③ 반격 완성'];
        const pw = this.aspect === '16:9' ? 196 : 196;
        const ph = 40;
        const gap = 14;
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
      const tlW = this.aspect === '16:9' ? 350 : 310;
      drawRoundRect(g, 24, 22, tlW, 40, 10, 'rgba(14, 22, 40, 0.90)', topLeftAccent, 2);
      drawRoundRect(g, 34, 31, 5, 22, 2.5, topLeftAccent, null);
      g.font = '700 14.5px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
      g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText(topLeftLabel.slice(0, 28), 48, 42);

      const trW = this.aspect === '16:9' ? 236 : 210;
      drawRoundRect(g, this.w - trW - 24, 22, trW, 40, 20, topRightBg, null);
      g.font = '700 14px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif';
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(topRightLabel, this.w - trW / 2 - 24, 42);

      // 9) Subtitle / Speech Bubble + Mandu-gwi v5 Avatar!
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
        // 9:16 Shorts Bold Headline + Caption Card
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

        // Ambient glow behind Mandu-gwi
        const glowCol = forcedAvatar === 'shock' ? 'rgba(255,56,46,0.36)' : (beatIdx === 3 ? 'rgba(28,230,255,0.30)' : 'rgba(255,142,40,0.26)');
        const grd = g.createRadialGradient(avX + avSize / 2, avY + avSize * 0.5, 14, avX + avSize / 2, avY + avSize * 0.5, avSize * 0.58);
        grd.addColorStop(0, glowCol);
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = grd;
        g.fillRect(avX - 30, avY - 30, avSize + 60, avSize + 60);

        if (spr && spr.complete && spr.naturalWidth > 0) {
          g.drawImage(spr, avX, avY, avSize, avSize);
        }

        // "만두귀 대리 해설석 LIVE" pill + audio-reactive equalizer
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

      // 11) Bottom Player Bar (16:9 Broadcast Mode)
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
        g.fillText(`▶   ${fmt(totalElapsedSec)} / ${fmt(totalDurSec)}  ·  3D POV + 1:1 정밀 복기`, 24, this.h - 20);
        g.fillStyle = '#9aa8c4'; g.textAlign = 'right';
        g.fillText('MAT STORY @matstoryhq   CC  ⚙  HD 3D', this.w - 24, this.h - 20);
      }

      // 12) Impact Flash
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

    // Idle gentle animation when paused on a single beat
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

    // Record either full 5-beat composite OR a single beat directly in the browser!
    async recordVideo({ singleBeatIdx = null, onProgress = null } = {}) {
      if (!this.episode) throw new Error('에피소드가 없습니다.');
      if (typeof MediaRecorder === 'undefined') throw new Error('이 브라우저는 MediaRecorder 녹화를 지원하지 않습니다.');

      this.stopLoop();
      this.sfx.ensure();

      const stream = this.canvas.captureStream(30);
      // Mix WebAudio SFX stream if available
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
