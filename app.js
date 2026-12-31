import * as THREE from "./vendor/three.module.min.js";
import {
  EXPRESSIONS,
  HAT_LABELS,
  MUSTACHE_LABELS,
  drawChuzyFace,
  hexToRgbTuple,
} from "./face-engine.js?v=6";

const SHELL_THEMES = {
  obsidian: { name: "Obsidiana", color: 0x171c26, roughness: 0.42, metalness: 0.25 },
  olive: { name: "Oliva Retro", color: 0x6f7b52, roughness: 0.48, metalness: 0.14 },
  violet: { name: "Violeta Mate", color: 0x6e4aa8, roughness: 0.44, metalness: 0.18 },
  arctic: { name: "Titanio Claro", color: 0xd9dde3, roughness: 0.36, metalness: 0.2 },
};

const COLOR_OPTIONS = [
  "#00e5ff",
  "#38ff8c",
  "#b066ff",
  "#ff4fa3",
  "#ffb020",
  "#ff5252",
  "#4d8dff",
  "#f2f7ff",
];

const state = {
  color: "#00e5ff",
  shell: "obsidian",
  hat: "cap",
  mustache: "none",
  expr: "happy",
  userSelectedExpr: false,
  speakingUntil: 0,
  pomodoroActive: false,
  pomodoroProgress: 0.35,
  bounceEnergy: 0,
  pointerX: 0,
  pointerY: 0,
};

// Elementos DOM
const heroCanvas = document.getElementById("hero-3d-canvas");
const studioCanvas = document.getElementById("studio-face-canvas");
const heroStageWrap = document.getElementById("hero-stage-wrap");
const stageCard = document.getElementById("stage-card") || (heroCanvas ? heroCanvas.parentElement : null);
const stageBadgeText = document.getElementById("stage-badge-text");
const scrollProgressBar = document.getElementById("scroll-progress");
const mobileNavBtn = document.getElementById("mobile-nav-btn");
const mobileNavDrawer = document.getElementById("mobile-nav-drawer");
const mobileRandomBtn = document.getElementById("mobile-random-btn");
const dockCloseBtn = document.getElementById("dock-close-btn");
const dockReopenBtn = document.getElementById("dock-reopen-btn");
const heroGlowEl = document.querySelector(".hero-glow");
const studioSummaryTitle = document.getElementById("studio-summary-title");
const studioSummarySub = document.getElementById("studio-summary-sub");
const studioColorHex = document.getElementById("studio-color-hex");
const studioShellName = document.getElementById("studio-shell-name");

let dockDismissed = false;
let currentScrollSection = "top";
let scrollChoreoRotY = 0;
let scrollChoreoRotX = 0;
let scrollChoreoActive = false;

// ---------- Sincronización de tema & UI ----------
function syncUiLabels() {
  document.documentElement.style.setProperty("--chuzy-accent", state.color);
  document.documentElement.style.setProperty("--chuzy-accent-rgb", hexToRgbTuple(state.color));

  const hatMeta = HAT_LABELS[state.hat] || HAT_LABELS.cap;
  const musMeta = MUSTACHE_LABELS[state.mustache] || MUSTACHE_LABELS.none;
  const shellMeta = SHELL_THEMES[state.shell] || SHELL_THEMES.obsidian;
  const exprMeta = EXPRESSIONS.find((e) => e.id === state.expr) || EXPRESSIONS[0];

  if (studioColorHex) studioColorHex.textContent = state.color.toUpperCase();
  if (studioShellName) studioShellName.textContent = shellMeta.name;
  if (stageBadgeText && !stageCard?.classList.contains("is-docked")) {
    stageBadgeText.textContent = `En vivo 3D · Carcasa ${shellMeta.name} · ${exprMeta.name}`;
  }
  if (studioSummaryTitle) {
    studioSummaryTitle.textContent = `${state.color.toUpperCase()} · ${hatMeta.label}`;
  }
  if (studioSummarySub) {
    studioSummarySub.textContent = `Carcasa ${shellMeta.name} · ${musMeta.label}`;
  }

  document.querySelectorAll("#studio-color-swatches .swatch-dot").forEach((el) => {
    el.classList.toggle("active", el.dataset.color === state.color);
  });
  document.querySelectorAll("#studio-shell-options .choice-pill").forEach((el) => {
    el.classList.toggle("active", el.dataset.shell === state.shell);
  });
  document.querySelectorAll("[data-hat]").forEach((el) => {
    el.classList.toggle("active", el.dataset.hat === state.hat);
  });
  document.querySelectorAll("[data-mustache]").forEach((el) => {
    el.classList.toggle("active", el.dataset.mustache === state.mustache);
  });
}

// ---------- Escena 3D Three.js ----------
function createRoundedBoxGeometry(width, height, depth, radius, smoothness = 6) {
  const shape = new THREE.Shape();
  const eps = 0.00001;
  const r = radius - eps;
  shape.absarc(-width / 2 + r, -height / 2 + r, r, Math.PI, Math.PI * 1.5, false);
  shape.absarc(width / 2 - r, -height / 2 + r, r, Math.PI * 1.5, Math.PI * 2, false);
  shape.absarc(width / 2 - r, height / 2 - r, r, 0, Math.PI * 0.5, false);
  shape.absarc(-width / 2 + r, height / 2 - r, r, Math.PI * 0.5, Math.PI, false);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: depth - radius * 2,
    bevelEnabled: true,
    bevelSegments: smoothness,
    steps: 1,
    bevelSize: radius,
    bevelThickness: radius,
    curveSegments: smoothness,
  });
  geometry.center();
  return geometry;
}

// Estado Three.js
let renderer = null;
let scene = null;
let camera = null;
let robotPivot = null;
let chassisMat = null;
let accentPointLight = null;
let haloRingMat = null;
let haloMat = null;
let starsMat = null;

// Textura 2D para pantalla frontal 3D
const screenCanvas = document.createElement("canvas");
screenCanvas.width = 768;
screenCanvas.height = 576;
const screenCtx = screenCanvas.getContext("2d");
const screenTexture = new THREE.CanvasTexture(screenCanvas);
screenTexture.colorSpace = THREE.SRGBColorSpace;
screenTexture.minFilter = THREE.LinearFilter;

let targetRotY = -0.18;
let targetRotX = 0.06;
let currentRotY = -0.18;
let currentRotX = 0.06;
let isDragging3D = false;
let dragStartX = 0;
let dragStartY = 0;
let dragRotY0 = 0;
let dragRotX0 = 0;

function init3DScene() {
  if (!heroCanvas) return;

  renderer = new THREE.WebGLRenderer({
    canvas: heroCanvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(36, 1.2, 0.1, 100);
  camera.position.set(0, 0.35, 6.2);

  // Iluminación de estudio
  scene.add(new THREE.AmbientLight(0xd9ecff, 0.72));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(4.5, 6, 5.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x88d8ff, 0.85);
  rimLight.position.set(-5, 3, -4);
  scene.add(rimLight);

  accentPointLight = new THREE.PointLight(0x00e5ff, 2.1, 8.5);
  accentPointLight.position.set(0, -1.2, 2.6);
  scene.add(accentPointLight);

  robotPivot = new THREE.Group();
  robotPivot.position.y = -0.12;
  scene.add(robotPivot);

  // Carcasa 3D redondeada estilo escritorio
  const initialShell = SHELL_THEMES[state.shell];
  chassisMat = new THREE.MeshStandardMaterial({
    color: initialShell.color,
    roughness: initialShell.roughness,
    metalness: initialShell.metalness,
  });

  const bodyMesh = new THREE.Mesh(
    createRoundedBoxGeometry(2.55, 2.08, 1.56, 0.32, 7),
    chassisMat
  );
  robotPivot.add(bodyMesh);

  // Marco oscuro del visor
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x05080d,
    roughness: 0.2,
    metalness: 0.45,
  });
  const bezelMesh = new THREE.Mesh(
    createRoundedBoxGeometry(2.14, 1.62, 0.14, 0.2, 5),
    bezelMat
  );
  bezelMesh.position.set(0, 0, 0.76);
  robotPivot.add(bezelMesh);

  // Pantalla OLED viva (CanvasTexture)
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 1.44), screenMat);
  screenMesh.position.set(0, 0, 0.842);
  robotPivot.add(screenMesh);

  // Altavoces laterales y detalles traseros
  const earMat = new THREE.MeshStandardMaterial({
    color: 0x0b0f17,
    roughness: 0.5,
    metalness: 0.35,
  });
  for (const sx of [-1.32, 1.32]) {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 24), earMat);
    ear.rotation.z = Math.PI / 2;
    ear.position.set(sx, 0, -0.05);
    robotPivot.add(ear);

    haloMat = haloMat || new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 0.9,
    });
    const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 10, 28), haloMat);
    earRing.rotation.y = Math.PI / 2;
    earRing.position.set(sx + (sx > 0 ? 0.08 : -0.08), 0, -0.05);
    robotPivot.add(earRing);
  }

  // Peana / patas minimalistas de escritorio (carcasa limpia sin implementos arriba)
  for (const px of [-0.62, 0.62]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.18, 22), earMat);
    foot.position.set(px, -1.12, 0.08);
    robotPivot.add(foot);
  }

  // Base luminosa flotante debajo de Chuzy
  haloRingMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
    transparent: true,
    opacity: 0.45,
  });
  const floorRing = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.022, 12, 64), haloRingMat);
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.y = -1.36;
  scene.add(floorRing);

  const floorDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 48),
    new THREE.MeshBasicMaterial({
      color: 0x040910,
      transparent: true,
      opacity: 0.65,
    })
  );
  floorDisc.rotation.x = -Math.PI / 2;
  floorDisc.position.y = -1.37;
  scene.add(floorDisc);

  // Partículas 3D orbitales
  const count = 48;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const rad = 2.0 + (i % 5) * 0.36;
    positions[i * 3] = Math.cos(angle) * rad;
    positions[i * 3 + 1] = ((i % 7) - 3) * 0.42;
    positions[i * 3 + 2] = Math.sin(angle) * rad;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  starsMat = new THREE.PointsMaterial({
    color: 0x00e5ff,
    size: 0.055,
    transparent: true,
    opacity: 0.72,
  });
  const pCloud = new THREE.Points(pGeo, starsMat);
  pCloud.name = "orbitCloud";
  scene.add(pCloud);

  // Controles drag 3D + seguimiento de puntero
  heroCanvas.addEventListener("pointerdown", (e) => {
    isDragging3D = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragRotY0 = targetRotY;
    dragRotX0 = targetRotX;
    heroCanvas.setPointerCapture(e.pointerId);
  });

  window.addEventListener("pointermove", (e) => {
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    state.pointerX = Math.max(-1, Math.min(1, nx));
    state.pointerY = Math.max(-1, Math.min(1, ny));

    if (!isDragging3D) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    targetRotY = dragRotY0 + dx * 0.011;
    targetRotX = Math.max(-0.45, Math.min(0.45, dragRotX0 + dy * 0.006));
  });

  const endDrag = (e) => {
    if (!isDragging3D) return;
    const moved = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
    isDragging3D = false;
    if (moved < 6) {
      state.expr = "happy";
      state.bounceEnergy = 1;
      state.speakingUntil = performance.now() + 900;
    }
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  resize3D();
  window.addEventListener("resize", resize3D);
}

function resize3D() {
  if (!renderer || !camera || !stageCard) return;
  const w = Math.max(180, stageCard.clientWidth);
  const h = Math.max(200, stageCard.clientHeight);
  const aspect = w / h;
  renderer.setSize(w, h, false);
  camera.aspect = aspect;
  camera.position.z = aspect < 1.15 ? 6.2 + (1.15 - aspect) * 2.3 : 6.2;
  camera.updateProjectionMatrix();
}

function apply3DColorAndShell() {
  const c = new THREE.Color(state.color);
  if (accentPointLight) accentPointLight.color.copy(c);
  if (haloRingMat) haloRingMat.color.copy(c);
  if (starsMat) starsMat.color.copy(c);
  if (haloMat) {
    haloMat.color.copy(c);
    haloMat.emissive.copy(c);
  }
  if (chassisMat) {
    const sh = SHELL_THEMES[state.shell] || SHELL_THEMES.obsidian;
    chassisMat.color.setHex(sh.color);
    chassisMat.roughness = sh.roughness;
    chassisMat.metalness = sh.metalness;
  }
}

// ---------- Galería de 19 Gestos ----------
const gestureCanvases = [];

function buildGesturesGallery(filter = "all") {
  const wrap = document.getElementById("gestures-gallery");
  if (!wrap) return;
  wrap.innerHTML = "";
  gestureCanvases.length = 0;

  const list = EXPRESSIONS.filter((e) => filter === "all" || e.cat === filter);
  for (const item of list) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "gesture-card revealed-card" + (state.expr === item.id ? " active" : "");
    card.style.animationDelay = `${Math.min(18, gestureCanvases.length) * 28}ms`;
    card.dataset.exprId = item.id;

    const c = document.createElement("canvas");
    c.width = 240;
    c.height = 150;
    c.className = "gesture-mini-canvas";

    const title = document.createElement("div");
    title.className = "gesture-card-name";
    title.textContent = `${item.emoji} ${item.name}`;

    const desc = document.createElement("div");
    desc.className = "gesture-card-desc";
    desc.textContent = item.desc;

    card.appendChild(c);
    card.appendChild(title);
    card.appendChild(desc);
    wrap.appendChild(card);

    gestureCanvases.push({
      id: item.id,
      canvas: c,
      ctx: c.getContext("2d"),
      card,
    });

    card.addEventListener("click", () => {
      state.expr = item.id;
      state.userSelectedExpr = true;
      state.bounceEnergy = 0.85;
      syncUiLabels();
      document.querySelectorAll(".gesture-card").forEach((el) => {
        el.classList.toggle("active", el.dataset.exprId === item.id);
      });
    });
  }
}

// ---------- Eventos interactivos ----------
function triggerBounce(speakMs = 0) {
  state.bounceEnergy = 1;
  if (speakMs > 0) {
    state.speakingUntil = performance.now() + speakMs;
  }
}

function wireControls() {
  document.querySelectorAll("#studio-color-swatches .swatch-dot").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.color = btn.dataset.color || "#00e5ff";
      syncUiLabels();
      apply3DColorAndShell();
      triggerBounce();
    });
  });

  document.querySelectorAll("#studio-shell-options .choice-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.shell = btn.dataset.shell || "obsidian";
      syncUiLabels();
      apply3DColorAndShell();
      triggerBounce();
    });
  });

  document.querySelectorAll("[data-wardrobe-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.wardrobeTab;
      document.querySelectorAll("[data-wardrobe-tab]").forEach((t) => {
        t.classList.toggle("active", t === btn);
      });
      const hatsP = document.getElementById("studio-panel-hats");
      const musP = document.getElementById("studio-panel-mustaches");
      if (hatsP) hatsP.classList.toggle("hidden", tab !== "hats");
      if (musP) musP.classList.toggle("hidden", tab !== "mustaches");
    });
  });

  document.querySelectorAll("[data-hat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.hat = btn.dataset.hat || "cap";
      syncUiLabels();
      triggerBounce();
    });
  });

  document.querySelectorAll("[data-mustache]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mustache = btn.dataset.mustache || "none";
      syncUiLabels();
      triggerBounce();
    });
  });

  document.querySelectorAll("[data-quick-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.dataset.quickPreset;
      document.querySelectorAll("[data-quick-preset]").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      if (p === "classic") {
        state.color = "#00e5ff";
        state.shell = "obsidian";
        state.expr = "cool";
        state.pomodoroActive = false;
      } else if (p === "starry") {
        state.color = "#b066ff";
        state.shell = "violet";
        state.expr = "starry";
        state.pomodoroActive = false;
      } else if (p === "love") {
        state.color = "#ff4fa3";
        state.shell = "olive";
        state.expr = "love";
        state.pomodoroActive = false;
      } else if (p === "pomodoro") {
        state.color = "#38ff8c";
        state.shell = "arctic";
        state.expr = "thinking";
        state.pomodoroActive = true;
      }
      state.userSelectedExpr = true;
      syncUiLabels();
      apply3DColorAndShell();
      triggerBounce(900);
    });
  });

  if (dockCloseBtn) {
    dockCloseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      dockDismissed = true;
      updateScrollChoreography();
    });
  }
  if (dockReopenBtn) {
    dockReopenBtn.addEventListener("click", () => {
      dockDismissed = false;
      updateScrollChoreography();
      triggerBounce();
    });
  }

  const randomizeStyle = () => {
    const hats = Object.keys(HAT_LABELS).filter((k) => k !== "none");
    const musts = Object.keys(MUSTACHE_LABELS);
    const shells = Object.keys(SHELL_THEMES);
    const exprs = EXPRESSIONS.map((e) => e.id);
    state.color = COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)];
    state.hat = hats[Math.floor(Math.random() * hats.length)];
    state.mustache = musts[Math.floor(Math.random() * musts.length)];
    state.shell = shells[Math.floor(Math.random() * shells.length)];
    state.expr = exprs[Math.floor(Math.random() * exprs.length)];
    syncUiLabels();
    apply3DColorAndShell();
    triggerBounce(1000);
  };

  const closeMobileNav = () => {
    if (!mobileNavDrawer || !mobileNavBtn) return;
    mobileNavDrawer.classList.add("hidden");
    mobileNavBtn.setAttribute("aria-expanded", "false");
    mobileNavBtn.textContent = "☰";
  };

  if (mobileNavBtn && mobileNavDrawer) {
    mobileNavBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = mobileNavDrawer.classList.contains("hidden");
      mobileNavDrawer.classList.toggle("hidden", !willOpen);
      mobileNavBtn.setAttribute("aria-expanded", String(willOpen));
      mobileNavBtn.textContent = willOpen ? "✕" : "☰";
    });
    mobileNavDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileNav);
    });
    document.addEventListener("click", (e) => {
      if (
        !mobileNavDrawer.classList.contains("hidden") &&
        !mobileNavDrawer.contains(e.target) &&
        e.target !== mobileNavBtn
      ) {
        closeMobileNav();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1023) closeMobileNav();
    });
  }

  document.getElementById("nav-random-btn")?.addEventListener("click", randomizeStyle);
  document.getElementById("studio-random-btn")?.addEventListener("click", randomizeStyle);
  mobileRandomBtn?.addEventListener("click", () => {
    randomizeStyle();
    closeMobileNav();
  });

  document.getElementById("reset-camera-btn")?.addEventListener("click", () => {
    targetRotY = -0.18;
    targetRotX = 0.06;
    state.userSelectedExpr = false;
    triggerBounce();
  });

  document.getElementById("hero-speak-btn")?.addEventListener("click", () => {
    state.expr = "laugh";
    triggerBounce(1800);
  });

  document.getElementById("hero-blink-btn")?.addEventListener("click", () => {
    state.expr = "complicit";
    triggerBounce(750);
  });

  document.querySelectorAll("[data-expr-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-expr-cat]").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      buildGesturesGallery(btn.dataset.exprCat || "all");
    });
  });
}

// ---------- Coreografía y animaciones al hacer scroll ----------
const SCROLL_SCENES = [
  { id: "top", label: "Inicio", rotY: -0.18, rotX: 0.06, expr: null, pomodoro: false },
  { id: "personaliza", label: "Estudio · Carcasa y color", rotY: 0.36, rotX: 0.04, expr: "curious", pomodoro: false },
  { id: "gestos", label: "Explorando 19 gestos", rotY: -0.06, rotX: -0.03, expr: "laugh", pomodoro: false },
  { id: "funciones", label: "Modo Pomodoro y voz", rotY: 0.24, rotX: 0.06, expr: "thinking", pomodoro: true },
  { id: "arquitectura", label: "Diseño listo para hardware", rotY: -0.44, rotX: 0.05, expr: "confident", pomodoro: false },
  { id: "faq", label: "Preguntas frecuentes", rotY: 0.08, rotX: 0.03, expr: "happy", pomodoro: false },
];

function updateScrollChoreography() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
  if (scrollProgressBar) {
    scrollProgressBar.style.width = `${(progress * 100).toFixed(1)}%`;
  }
  if (heroGlowEl) {
    heroGlowEl.style.transform = `translate3d(${(-progress * 90).toFixed(1)}px, ${(window.scrollY * 0.16).toFixed(1)}px, 0)`;
  }

  // Detectar sección activa en el centro de la pantalla
  const probeY = window.innerHeight * 0.42;
  let activeScene = SCROLL_SCENES[0];
  for (const s of SCROLL_SCENES) {
    const el = document.getElementById(s.id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= probeY && rect.bottom >= 90) {
      activeScene = s;
    }
  }

  document.querySelectorAll(".nav-links a").forEach((link) => {
    const href = link.getAttribute("href") || "";
    link.classList.toggle("active", href === `#${activeScene.id}`);
  });

  // Dock flotante del robot 3D al bajar en pantallas de escritorio/tablet horizontal (>= 1024px)
  let dockedNow = false;
  if (heroStageWrap && stageCard) {
    const heroRect = heroStageWrap.getBoundingClientRect();
    const canDockDesktop =
      window.innerWidth >= 1024 && window.innerHeight >= 580 && heroRect.bottom <= 115;
    dockedNow = canDockDesktop && !dockDismissed;

    const wasDocked = stageCard.classList.contains("is-docked");
    stageCard.classList.toggle("is-docked", dockedNow);
    if (dockReopenBtn) {
      dockReopenBtn.classList.toggle("hidden", !(canDockDesktop && dockDismissed));
    }
    if (wasDocked !== dockedNow) {
      resize3D();
    }
  }

  // Coreografía automática cuando baja por la web
  scrollChoreoActive = activeScene.id !== "top";
  if (activeScene.id === "top") {
    const heroFrac = heroStageWrap
      ? Math.max(0, Math.min(1, window.scrollY / 420))
      : 0;
    scrollChoreoRotY = heroFrac * 0.45;
    scrollChoreoRotX = -heroFrac * 0.08;
  } else {
    scrollChoreoRotY = activeScene.rotY;
    scrollChoreoRotX = activeScene.rotX;
  }

  if (activeScene.id !== currentScrollSection) {
    currentScrollSection = activeScene.id;
    if (activeScene.id !== "top") {
      if (activeScene.expr && !state.userSelectedExpr) {
        state.expr = activeScene.expr;
      }
      if (!state.userSelectedExpr) {
        state.pomodoroActive = activeScene.pomodoro;
      }
      triggerBounce(activeScene.id === "faq" ? 950 : 0);
    }
  }

  if (stageBadgeText) {
    if (dockedNow) {
      stageBadgeText.textContent = activeScene.label;
    } else {
      syncUiLabels();
    }
  }
}

function setupScrollReveal() {
  const els = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("revealed"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
  }

  window.addEventListener("scroll", updateScrollChoreography, { passive: true });
  window.addEventListener("resize", updateScrollChoreography);
  updateScrollChoreography();
}

// ---------- Bucle de animación 60 FPS ----------
function resizeStudioCanvas() {
  if (!studioCanvas) return;
  const parent = studioCanvas.parentElement;
  if (!parent) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(180, parent.clientWidth);
  const h = Math.max(180, parent.clientHeight);
  const tw = Math.floor(w * dpr);
  const th = Math.floor(h * dpr);
  if (studioCanvas.width !== tw || studioCanvas.height !== th) {
    studioCanvas.width = tw;
    studioCanvas.height = th;
  }
}

let lastFrame = performance.now();

function animate(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;

  if (state.pomodoroActive) {
    state.pomodoroProgress = (state.pomodoroProgress + dt * 0.08) % 1;
  }
  state.bounceEnergy = Math.max(0, state.bounceEnergy - dt * 2.2);

  const isSpeaking = now < state.speakingUntil;
  const gazeX = isDragging3D ? 0 : state.pointerX * 0.7;
  const gazeY = isDragging3D ? 0 : state.pointerY * 0.6;

  // 1) Actualizar textura de pantalla dentro del robot 3D (carcasa pura y limpia sin sombreros arriba; muestra el bigote si lo eliges)
  if (screenCtx) {
    drawChuzyFace(screenCtx, screenCanvas.width, screenCanvas.height, {
      color: state.color,
      hat: "none",
      mustache: state.mustache,
      expr: state.expr,
      gazeX,
      gazeY,
      speaking: isSpeaking,
      pomodoroProgress: state.pomodoroActive ? state.pomodoroProgress : 0,
      show2DHat: false,
      now,
    });
    screenTexture.needsUpdate = true;
  }

  // 2) Animar robot 3D (incluye movimiento y ángulo dinámico al bajar por la página)
  if (robotPivot && renderer && scene && camera) {
    const idleFloat = Math.sin(now * 0.0022) * 0.07;
    const bounceLift = Math.sin(state.bounceEnergy * Math.PI) * 0.16;
    robotPivot.position.y = -0.12 + idleFloat + bounceLift;

    const autoAimY = isDragging3D ? 0 : state.pointerX * 0.14;
    const autoAimX = isDragging3D ? 0 : state.pointerY * 0.08;
    const desiredRotY = scrollChoreoActive ? scrollChoreoRotY : targetRotY + scrollChoreoRotY;
    const desiredRotX = scrollChoreoActive ? scrollChoreoRotX : targetRotX + scrollChoreoRotX;
    currentRotY += (desiredRotY + autoAimY - currentRotY) * Math.min(1, dt * 6.5);
    currentRotX += (desiredRotX + autoAimX - currentRotX) * Math.min(1, dt * 6.5);
    robotPivot.rotation.y = currentRotY;
    robotPivot.rotation.x = currentRotX;

    const cloud = scene.getObjectByName("orbitCloud");
    if (cloud) cloud.rotation.y += dt * 0.25;

    renderer.render(scene, camera);
  }

  // 3) Espejo OLED en sección Personaliza (con sombrero 2D sobre el óvalo)
  if (studioCanvas) {
    resizeStudioCanvas();
    const sCtx = studioCanvas.getContext("2d");
    if (sCtx) {
      drawChuzyFace(sCtx, studioCanvas.width, studioCanvas.height, {
        color: state.color,
        hat: state.hat,
        mustache: state.mustache,
        expr: state.expr,
        gazeX,
        gazeY,
        speaking: isSpeaking,
        pomodoroProgress: state.pomodoroActive ? state.pomodoroProgress : 0,
        show2DHat: true,
        now,
      });
    }
  }

  // 4) Mini lienzos de la galería de 19 gestos
  for (const g of gestureCanvases) {
    drawChuzyFace(g.ctx, g.canvas.width, g.canvas.height, {
      color: state.color,
      hat: "none",
      mustache: "none",
      expr: g.id,
      gazeX: 0,
      gazeY: 0,
      speaking: g.id === "laugh",
      show2DHat: false,
      compact: true,
      now,
    });
  }

  requestAnimationFrame(animate);
}

// Arranque
init3DScene();
buildGesturesGallery("all");
wireControls();
syncUiLabels();
apply3DColorAndShell();
setupScrollReveal();
requestAnimationFrame(animate);
