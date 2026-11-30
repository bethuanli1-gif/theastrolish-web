/* ==========================================================================
   THE ASTROLISH — HERO PLANET 3D VIEWER (Three.js)
   - Dựng hình cầu 3D cho 10 thiên thể chiêm tinh từ texture bản đồ bề mặt.
   - Đồng bộ với gamecore.js qua sự kiện window 'astrolish:planet'.
   - Nếu trình duyệt không hỗ trợ WebGL → giữ nguyên ảnh PNG cũ (fallback).
   ========================================================================== */
import * as THREE from '/vendor/three/three.module.js';

const TEX = '/planets-3d/textures/';
const DEG = Math.PI / 180;

// Cấu hình từng thiên thể: texture, độ nghiêng trục, tốc độ tự quay, màu viền neon
const PLANETS = {
  sun:     { map: '2k_sun.jpg',              tilt: 7.25,  spin: 0.05, rim: 0xffb347, emissive: true },
  moon:    { map: '2k_moon.jpg',             tilt: 6.7,   spin: 0.07, rim: 0x19b5ff },
  mercury: { map: '2k_mercury.jpg',          tilt: 2,     spin: 0.08, rim: 0x19b5ff },
  venus:   { map: '2k_venus_atmosphere.jpg', tilt: 177.4, spin: 0.04, rim: 0xffd9a0 },
  mars:    { map: '2k_mars.jpg',             tilt: 25.2,  spin: 0.09, rim: 0xff7a4d },
  jupiter: { map: '2k_jupiter.jpg',          tilt: 3.1,   spin: 0.14, rim: 0x19b5ff },
  saturn:  { map: '2k_saturn.jpg',           tilt: 26.7,  spin: 0.12, rim: 0x19b5ff, ring: '2k_saturn_ring_alpha.png' },
  uranus:  { map: '2k_uranus.jpg',           tilt: 97.8,  spin: 0.10, rim: 0x7fffff },
  neptune: { map: '2k_neptune.jpg',          tilt: 28.3,  spin: 0.10, rim: 0x3d7bff },
  pluto:   { map: 'pluto.jpg?v=3',           tilt: 17.0,  spin: 0.06, rim: 0x19b5ff, fallbackColor: 0xc9a98a }
};

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (_) {
    return false;
  }
}

function init() {
  const canvas = document.getElementById('gcHeroCanvas');
  const wrap = canvas && canvas.closest('.gc-hero-orb-wrap');
  if (!canvas || !wrap || !hasWebGL()) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Renderer / Scene / Camera ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  // Canvas lớn hơn khung hero 2.2 lần (xem CSS .gc-hero-canvas) để quầng sáng & vành đai
  // không bị cắt thành khung vuông. Khoảng cách camera giữ hành tinh bán kính 1 lấp ~89% khung hero.
  const CANVAS_SCALE = 2.2;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, (1.125 * CANVAS_SCALE) / Math.tan(15 * DEG));

  // Ánh sáng: nguồn chính trắng ấm + viền xanh neon phía sau
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
  keyLight.position.set(-3, 1.5, 4);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x19b5ff, 1.6);
  rimLight.position.set(3, -1, -3);
  scene.add(rimLight);

  /* ---------- Texture loader có cache ---------- */
  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const texCache = new Map();
  function loadTex(file) {
    if (!texCache.has(file)) {
      texCache.set(file, new Promise((resolve) => {
        loader.load(TEX + file, (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = Math.min(8, maxAniso);
          resolve(t);
        }, undefined, () => resolve(null));
      }));
    }
    return texCache.get(file);
  }

  /* ---------- Quầng sáng Mặt Trời (sprite gradient) ---------- */
  function makeGlowSprite(color, size) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    const col = new THREE.Color(color);
    const rgb = `${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)}`;
    grd.addColorStop(0, `rgba(${rgb},0.9)`);
    grd.addColorStop(0.35, `rgba(${rgb},0.35)`);
    grd.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sprite.scale.set(size, size, 1);
    return sprite;
  }

  /* ---------- Vành đai Sao Thổ (UV kéo dài theo bán kính) ---------- */
  function makeRing(tex, inner, outer) {
    const geo = new THREE.RingGeometry(inner, outer, 160, 1);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
    }
    const mat = new THREE.MeshStandardMaterial({
      map: tex || null,
      color: tex ? 0xffffff : 0xd8c8a8,
      transparent: true,
      opacity: tex ? 1 : 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
      roughness: 1,
      metalness: 0
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = -Math.PI / 2; // nằm trên mặt phẳng xích đạo
    return ring;
  }

  /* ---------- Dựng 1 thiên thể ---------- */
  const built = new Map();
  async function buildPlanet(key) {
    if (built.has(key)) return built.get(key);
    const cfg = PLANETS[key] || PLANETS.sun;
    const promise = (async () => {
      const r = cfg.radius || 1;
      const [mapTex, ringTex] = await Promise.all([
        loadTex(cfg.map),
        cfg.ring ? loadTex(cfg.ring) : Promise.resolve(null)
      ]);

      const root = new THREE.Group();
      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.z = cfg.tilt * DEG;
      root.add(tiltGroup);

      const geo = new THREE.SphereGeometry(r, 96, 96);
      const mat = cfg.emissive
        ? new THREE.MeshBasicMaterial({ map: mapTex, color: mapTex ? 0xffffff : 0xffb347 })
        : new THREE.MeshStandardMaterial({
            map: mapTex,
            color: mapTex ? 0xffffff : (cfg.fallbackColor || 0x888888),
            roughness: 0.95,
            metalness: 0
          });
      const body = new THREE.Mesh(geo, mat);
      tiltGroup.add(body);

      if (cfg.emissive) root.add(makeGlowSprite(cfg.rim, r * 3.1));
      if (cfg.ring) {
        tiltGroup.add(makeRing(ringTex, r * 1.24, r * 2.2));
      }

      return { root, body, cfg };
    })();
    built.set(key, promise);
    return promise;
  }

  /* ---------- Quản lý chuyển đổi hành tinh ---------- */
  let current = null;      // { root, body, cfg }
  let currentKey = null;
  let requestedKey = null;
  let scale = 0;           // hiệu ứng thu/phóng khi chuyển
  let targetScale = 1;
  let pending = null;

  async function show(key) {
    if (!PLANETS[key] || key === requestedKey) return;
    requestedKey = key;
    const p = await buildPlanet(key);
    if (requestedKey !== key) return; // người dùng đã chuyển tiếp hành tinh khác
    if (!current) {
      setCurrent(p, key);
      wrap.classList.add('is-3d');
      resize();
      requestAnimationFrame(resize);
    } else {
      pending = { p, key };
      targetScale = 0;
    }
  }

  function setCurrent(p, key) {
    if (current) scene.remove(current.root);
    current = p;
    currentKey = key;
    scene.add(p.root);
    scale = 0.001;
    targetScale = 1;
  }

  // Preload các texture còn lại khi trình duyệt rảnh
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
  idle(() => Object.keys(PLANETS).forEach((k) => buildPlanet(k)));

  /* ---------- Xoay khối 3D mượt theo hướng chuột di chuyển (tắt nếu data-interactive="false") ---------- */
  const isInteractive = canvas.dataset.interactive !== 'false';
  let targetMouseX = 0; // [-1..1] theo chiều ngang màn hình
  let targetMouseY = 0; // [-1..1] theo chiều dọc màn hình
  let smoothMouseX = 0;
  let smoothMouseY = 0;

  if (isInteractive) {
    window.addEventListener('mousemove', (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      targetMouseX = (e.clientX / w - 0.5) * 2;
      targetMouseY = (e.clientY / h - 0.5) * 2;
    }, { passive: true });
  }

  /* ---------- Resize theo khung hero (tính đúng kích thước thật của canvas 220% kể cả khi đang ẩn) ---------- */
  function resize() {
    const w = Math.round(canvas.clientWidth || (wrap.clientWidth * CANVAS_SCALE));
    const h = Math.round(canvas.clientHeight || (wrap.clientHeight * CANVAS_SCALE));
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(wrap);
  resize();

  /* ---------- Vòng lặp render ---------- */
  const clock = new THREE.Clock();
  const spinFactor = reduceMotion ? 0.25 : 1;
  let autoSpinAngle = 0;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!current) return;

    // Hiệu ứng chuyển: thu nhỏ → đổi hành tinh → phóng to
    scale += (targetScale - scale) * Math.min(1, dt * 9);
    if (pending && scale < 0.03) {
      const { p, key } = pending;
      pending = null;
      setCurrent(p, key);
    }
    current.root.scale.setScalar(Math.max(scale, 0.001));

    // Nội suy mượt theo vị trí chuột (nếu bật tương tác)
    if (isInteractive) {
      const lerp = Math.min(1, dt * 6);
      smoothMouseX += (targetMouseX - smoothMouseX) * lerp;
      smoothMouseY += (targetMouseY - smoothMouseY) * lerp;
    }

    // Tự quay quanh trục + xoay/nghiêng theo hướng di chuyển của chuột
    autoSpinAngle += (current.cfg.spin * spinFactor) * dt;
    current.body.rotation.y = autoSpinAngle + smoothMouseX * 0.85;

    const baseX = current.cfg.ring ? 0.32 : 0;
    current.root.rotation.x = baseX + smoothMouseY * 0.42;
    current.root.rotation.y = smoothMouseX * 0.35;

    renderer.render(scene, camera);
  });

  /* ---------- Kết nối với gamecore.js ---------- */
  window.addEventListener('astrolish:planet', (e) => show(e.detail && e.detail.key));
  const initialPlanet = canvas.dataset.planet || window.__astrolishPlanet || 'sun';
  show(initialPlanet);
  window.AstrolishPlanet3D = { show, get current() { return currentKey; } };
}

init();

