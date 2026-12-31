// Motor sincronizado 1:1 con el rostro OLED real de Chuzy (looi-voice-assistant/face/static/face.js).

export const EXPRESSIONS = [
  { id: "happy", name: "Feliz", desc: "Ojos en arco feliz con rubor y sonrisa", cat: "joy", emoji: "😄" },
  { id: "laugh", name: "Risa", desc: "Arcos alegres con chispas neón y boca abierta", cat: "joy", emoji: "😆" },
  { id: "love", name: "Enamorado", desc: "Ojos de corazón latiendo y corazones flotantes", cat: "joy", emoji: "😍" },
  { id: "starry", name: "Deslumbrado", desc: "Estrellas doradas en ojos y destellos alrededor", cat: "joy", emoji: "🤩" },
  { id: "cool", name: "Genial", desc: "Gafas neón futuristas con reflejo y destello", cat: "joy", emoji: "😎" },
  { id: "complicit", name: "Complicidad", desc: "Guiño asimétrico pícaro con estrella giratoria", cat: "joy", emoji: "😏" },
  { id: "confident", name: "Seguro", desc: "Mirada inclinada firme con rayos radiales", cat: "joy", emoji: "💪" },
  { id: "curious", name: "Curioso", desc: "Cabeza inclinada y ojo derecho más grande", cat: "react", emoji: "🤔" },
  { id: "skeptical", name: "Escéptico", desc: "Ceja asimétrica dudosa y signo ? flotante", cat: "react", emoji: "🤨" },
  { id: "oops", name: "Oops", desc: "Mirada apenada con gotita de sudor animada", cat: "react", emoji: "😅" },
  { id: "shy", name: "Vergüenza", desc: "Párpados suaves y líneas de rubor rosado", cat: "react", emoji: "😳" },
  { id: "surprised", name: "Sorpresa", desc: "Ojos bien abiertos y boca en O", cat: "react", emoji: "😲" },
  { id: "shock", name: "Shock", desc: "Vibración rápida, boca abierta y gota nerviosa", cat: "react", emoji: "😱" },
  { id: "dizzy", name: "Mareado", desc: "Espirales giratorias y halo orbitando arriba", cat: "mood", emoji: "😵" },
  { id: "sleepy", name: "Dormido", desc: "Párpados pesados, bostezo suave y Zzz", cat: "mood", emoji: "😴" },
  { id: "angry", name: "Enfado", desc: "Ceño inclinado, ceño rojo y aura coral", cat: "mood", emoji: "😠" },
  { id: "sad", name: "Tristeza", desc: "Lágrimas anchas luminosas cayendo con brillo", cat: "mood", emoji: "😢" },
  { id: "thinking", name: "Pensando", desc: "Nubecita animada, mirada alta y puntos", cat: "mood", emoji: "💭" },
  { id: "listening", name: "Escuchando", desc: "Ondas sonoras a los lados y ecualizador", cat: "mood", emoji: "🎙" },
];

export const HAT_LABELS = {
  cap: { icon: "🧢", label: "Gorra" },
  tophat: { icon: "🎩", label: "Copa" },
  beanie: { icon: "🧶", label: "Gorro" },
  crown: { icon: "👑", label: "Corona" },
  wizard: { icon: "🧙", label: "Mago" },
  cowboy: { icon: "🤠", label: "Vaquero" },
  beret: { icon: "🎨", label: "Boina" },
  party: { icon: "🥳", label: "Fiesta" },
  none: { icon: "🚫", label: "Sin sombrero" },
};

export const MUSTACHE_LABELS = {
  none: { icon: "🚫", label: "Sin bigote" },
  handlebar: { icon: "🤵", label: "Manillar" },
  classic: { icon: "👨", label: "Clásico" },
  walrus: { icon: "🦭", label: "Morsa" },
  pencil: { icon: "🕴", label: "Fino" },
  imperial: { icon: "👑", label: "Imperial" },
  dali: { icon: "🎨", label: "Dalí" },
  viking: { icon: "⚔", label: "Vikingo" },
  cat: { icon: "🐱", label: "Bigotes" },
};

export function hexToRgbTuple(hex) {
  const clean = (hex || "#00e5ff").replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 229;
  const b = parseInt(clean.slice(4, 6), 16) || 255;
  return `${r}, ${g}, ${b}`;
}

export function shiftBrightness(hex, delta) {
  const clean = (hex || "#00e5ff").replace("#", "");
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
  const r = clamp((parseInt(clean.slice(0, 2), 16) || 0) + delta);
  const g = clamp((parseInt(clean.slice(2, 4), 16) || 0) + delta);
  const b = clamp((parseInt(clean.slice(4, 6), 16) || 0) + delta);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

// Buffer transparente compartido para recortar párpados exactamente igual que Chuzy real
const eyeBuf = document.createElement("canvas");
eyeBuf.width = 420;
eyeBuf.height = 420;
const eyeCtx = eyeBuf.getContext("2d");

function resolvePalette(expr, baseColor) {
  const baseEye = baseColor || "#00e5ff";
  const baseRgb = hexToRgbTuple(baseEye);
  if (expr === "love") return { eye: "#ff66b2", aura: "255, 102, 178" };
  if (expr === "starry") return { eye: shiftBrightness(baseEye, 24), aura: "255, 224, 102" };
  if (expr === "cool") return { eye: baseEye, aura: baseRgb };
  if (expr === "sleepy") return { eye: shiftBrightness(baseEye, -34), aura: baseRgb };
  if (expr === "laugh" || expr === "happy") return { eye: shiftBrightness(baseEye, 20), aura: baseRgb };
  if (expr === "confident") return { eye: shiftBrightness(baseEye, 16), aura: baseRgb };
  if (expr === "angry") return { eye: baseEye, aura: "255, 78, 108" };
  if (expr === "shy") return { eye: baseEye, aura: "255, 105, 175" };
  if (expr === "sad") return { eye: shiftBrightness(baseEye, -18), aura: baseRgb };
  return { eye: baseEye, aura: baseRgb };
}

function computeExprPose(expr, gazeX, gazeY, speaking, now) {
  const p = {
    scaleX: 1,
    scaleY: 1,
    arch: 0,
    gazeX: gazeX * 24,
    gazeY: gazeY * 14,
    mouthOpen: 0,
    mouthSmile: 0.3,
    glow: 1,
    listenPulse: 0,
    thinkPulse: 0,
    cheekGlow: 0.22,
    tilt: 0,
    lidTop: 0,
    lidAsym: 0,
    lidSlant: 0,
    crescentL: 0,
    crescentR: 0,
    eyeAsym: 0,
    sleepy: 0,
  };

  if (expr === "happy") {
    p.crescentL = 1;
    p.crescentR = 1;
    p.cheekGlow = 0.55;
    p.mouthSmile = 0.62;
  } else if (expr === "laugh") {
    p.crescentL = 1;
    p.crescentR = 1;
    p.cheekGlow = 0.85;
    p.mouthOpen = 0.34;
    p.mouthSmile = 0.72;
    p.gazeY -= Math.abs(Math.sin(now * 0.016)) * 5;
  } else if (expr === "complicit") {
    p.lidTop = 0.36;
    p.lidSlant = 0.18;
    p.crescentR = 0.96;
    p.eyeAsym = -0.1;
    p.gazeX += 12;
    p.tilt = -0.08;
    p.mouthSmile = 0.52;
  } else if (expr === "confident") {
    p.lidTop = 0.28;
    p.lidSlant = 0.44;
    p.scaleX = 1.08;
    p.mouthSmile = 0.42;
    p.glow = 1.18;
  } else if (expr === "oops") {
    p.lidTop = 0.28;
    p.lidSlant = -0.26;
    p.arch = 0.34;
    p.mouthOpen = 0.2;
    p.mouthSmile = 0;
    p.tilt = 0.04;
  } else if (expr === "shy") {
    p.lidTop = 0.42;
    p.crescentL = 0.32;
    p.crescentR = 0.32;
    p.mouthSmile = 0.26;
    p.tilt = 0.08;
  } else if (expr === "curious") {
    p.tilt = 0.13;
    p.gazeX += 18;
    p.gazeY -= 11;
    p.eyeAsym = 0.24;
  } else if (expr === "surprised") {
    p.scaleX = 1.18;
    p.scaleY = 1.32;
    p.mouthOpen = 0.44;
    p.mouthSmile = 0;
    p.glow = 1.32;
  } else if (expr === "shock") {
    p.scaleX = 1.16;
    p.scaleY = 1.28;
    p.gazeX += -7 + Math.sin(now * 0.055) * 2.5;
    p.gazeY -= 5;
    p.mouthOpen = 0.5;
    p.mouthSmile = 0;
    p.glow = 1.35;
  } else if (expr === "angry") {
    p.lidTop = 0.4;
    p.lidSlant = 0.84;
    p.mouthSmile = -0.34;
    p.cheekGlow = 0;
    p.tilt = -0.055;
    p.glow = 1.25;
  } else if (expr === "sad") {
    p.lidTop = 0.34;
    p.lidSlant = -0.68;
    p.gazeY += 8;
    p.mouthSmile = -0.36;
    p.cheekGlow = 0;
    p.tilt = 0.06;
  } else if (expr === "love") {
    p.scaleX = 1.06;
    p.scaleY = 1.06;
    p.cheekGlow = 0.85;
    p.mouthSmile = 0.68;
    p.glow = 1.32;
    p.tilt = Math.sin(now * 0.004) * 0.05;
  } else if (expr === "starry") {
    p.scaleX = 1.15;
    p.scaleY = 1.24;
    p.cheekGlow = 0.72;
    p.mouthOpen = 0.28;
    p.mouthSmile = 0.65;
    p.glow = 1.42;
  } else if (expr === "dizzy") {
    p.scaleX = 1.06;
    p.scaleY = 1.06;
    p.gazeX += Math.sin(now * 0.008) * 14;
    p.gazeY += Math.cos(now * 0.008) * 8;
    p.tilt = Math.sin(now * 0.006) * 0.11;
    p.mouthOpen = 0.22;
    p.mouthSmile = -0.08;
    p.cheekGlow = 0;
  } else if (expr === "sleepy") {
    const breathe = Math.sin(now * 0.002);
    p.sleepy = 1;
    p.lidTop = 0.6 + breathe * 0.07;
    p.gazeY += 9;
    p.tilt = 0.06 + breathe * 0.025;
    p.glow = 0.72;
    p.mouthSmile = 0.04;
    p.mouthOpen = 0.18 + Math.max(0, Math.sin(now * 0.0025)) * 0.18;
    p.cheekGlow = 0.05;
  } else if (expr === "skeptical") {
    p.lidTop = 0.3;
    p.lidAsym = 0.28;
    p.lidSlant = -0.1;
    p.gazeX -= 14;
    p.gazeY -= 4;
    p.eyeAsym = 0.18;
    p.tilt = 0.09;
    p.mouthSmile = -0.1;
  } else if (expr === "cool") {
    p.lidTop = 0.16;
    p.mouthSmile = 0.62;
    p.tilt = -0.05;
    p.glow = 1.25;
  } else if (expr === "thinking") {
    const wave = Math.sin(now * 0.0032);
    p.scaleX = 0.96;
    p.scaleY = 0.85 + Math.sin(now * 0.006) * 0.06;
    p.gazeX = wave * 22;
    p.gazeY = -15 + Math.cos(now * 0.004) * 4;
    p.mouthSmile = 0;
    p.glow = 0.95 + Math.sin(now * 0.008) * 0.25;
    p.thinkPulse = 1;
    p.cheekGlow = 0.1;
    p.tilt = wave * 0.032;
  } else if (expr === "listening") {
    p.scaleX = 1.11;
    p.scaleY = 1.18;
    p.gazeX = Math.sin(now * 0.0022) * 5;
    p.gazeY = -4;
    p.mouthSmile = 0.22;
    p.glow = 1.38;
    p.listenPulse = 0.95;
    p.cheekGlow = 0.4;
    p.tilt = -0.045 + Math.sin(now * 0.0024) * 0.025;
  }

  if (speaking) {
    p.mouthOpen = Math.max(p.mouthOpen, 0.26 + Math.abs(Math.sin(now * 0.016)) * 0.54);
    p.cheekGlow = Math.max(p.cheekGlow, 0.55);
  }
  return p;
}

function drawRoundedEye(
  ctx,
  cx,
  cy,
  w,
  h,
  radius,
  blinkAmount,
  pose,
  now,
  sideSign,
  crescentAmount,
  eyeColor,
  lidTopActual,
  eyeShape
) {
  ctx.save();
  ctx.translate(cx, cy);

  const effectiveH = Math.max(6, h * (1 - blinkAmount * 0.94));
  const r = Math.min(radius, w / 2, effectiveH / 2);

  ctx.shadowColor = eyeColor;
  ctx.shadowBlur = 28 * pose.glow;

  // Corazón brillante para expresión "love"
  if (eyeShape === "love") {
    const beat = 1 + Math.sin(now * 0.01) * 0.07;
    const hw = w * 0.56 * beat;
    const hh = h * 0.46 * beat;
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.moveTo(0, hh * 0.92);
    ctx.bezierCurveTo(-hw * 1.15, hh * 0.2, -hw * 0.95, -hh * 0.95, 0, -hh * 0.34);
    ctx.bezierCurveTo(hw * 0.95, -hh * 0.95, hw * 1.15, hh * 0.2, 0, hh * 0.92);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
    ctx.beginPath();
    ctx.ellipse(-hw * 0.34, -hh * 0.34, hw * 0.14, hh * 0.12, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Espiral giratoria pura para expresión "dizzy"
  if (eyeShape === "dizzy") {
    const rot = now * 0.008 * sideSign;
    const maxR = Math.min(w, h) * 0.46;
    ctx.strokeStyle = eyeColor;
    ctx.lineWidth = Math.max(4.5, w * 0.095);
    ctx.lineCap = "round";
    ctx.beginPath();
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const ang = rot + frac * Math.PI * 4.6;
      const rr = frac * maxR;
      const px = Math.cos(ang) * rr;
      const py = Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Modo arco feliz invertido (^ ^) o guiño asimétrico
  if (crescentAmount > 0.45 && blinkAmount < 0.5) {
    const arcW = w * 0.92;
    const arcH = effectiveH * 0.42 * crescentAmount;
    ctx.strokeStyle = eyeColor;
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(6.5, w * 0.16);
    ctx.beginPath();
    ctx.moveTo(-arcW / 2, arcH * 0.42);
    ctx.quadraticCurveTo(0, -arcH * 1.15, arcW / 2, arcH * 0.42);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Buffer transparente para recortes suaves sin caja negra sobre el aura
  eyeCtx.setTransform(1, 0, 0, 1, 0, 0);
  eyeCtx.clearRect(0, 0, eyeBuf.width, eyeBuf.height);
  eyeCtx.save();
  eyeCtx.translate(210, 210);
  eyeCtx.fillStyle = eyeColor;

  eyeCtx.beginPath();
  eyeCtx.roundRect(-w / 2, -effectiveH / 2, w, effectiveH, r);
  eyeCtx.fill();

  eyeCtx.save();
  eyeCtx.beginPath();
  eyeCtx.roundRect(-w / 2, -effectiveH / 2, w, effectiveH, r);
  eyeCtx.clip();

  // Gradiente OLED interior
  const specX = -w * 0.16 + pose.gazeX * 0.35;
  const specY = -effectiveH * 0.22 + pose.gazeY * 0.35;
  const grad = eyeCtx.createRadialGradient(specX, specY, w * 0.04, 0, 0, Math.max(w, effectiveH) * 0.78);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.34)");
  grad.addColorStop(0.45, "rgba(0, 229, 255, 0.06)");
  grad.addColorStop(1, "rgba(0, 120, 165, 0.24)");
  eyeCtx.fillStyle = grad;
  eyeCtx.fillRect(-w / 2, -effectiveH / 2, w, effectiveH);

  // Reflejo especular
  if (effectiveH > 22) {
    eyeCtx.fillStyle = "rgba(255, 255, 255, 0.42)";
    eyeCtx.beginPath();
    eyeCtx.ellipse(
      -w * 0.21 + pose.gazeX * 0.25,
      -effectiveH * 0.26 + pose.gazeY * 0.25,
      w * 0.11,
      Math.max(2.5, effectiveH * 0.075),
      -0.35,
      0,
      Math.PI * 2
    );
    eyeCtx.fill();
  }

  // Scanlines OLED
  eyeCtx.fillStyle = "rgba(0, 18, 28, 0.08)";
  for (let y = -effectiveH / 2; y < effectiveH / 2; y += 5) {
    eyeCtx.fillRect(-w / 2, y, w, 1.5);
  }

  // Barrido holográfico cuando piensa
  if (pose.thinkPulse > 0.05) {
    const scanY = ((now * 0.12) % (effectiveH + 40)) - effectiveH / 2 - 20;
    const scanGrad = eyeCtx.createLinearGradient(0, scanY - 16, 0, scanY + 16);
    scanGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
    scanGrad.addColorStop(0.5, `rgba(255, 255, 255, ${0.32 * pose.thinkPulse})`);
    scanGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    eyeCtx.fillStyle = scanGrad;
    eyeCtx.fillRect(-w / 2, scanY - 16, w, 32);
  }

  // Estrella interior en expresión "starry"
  if (eyeShape === "starry" && effectiveH > 24) {
    const starScale = 1 + Math.sin(now * 0.01) * 0.12;
    const starR = Math.min(w, effectiveH) * 0.28 * starScale;
    eyeCtx.save();
    eyeCtx.translate(pose.gazeX * 0.25, pose.gazeY * 0.25);
    eyeCtx.rotate(Math.sin(now * 0.003) * 0.18);
    eyeCtx.fillStyle = "#fff5a8";
    eyeCtx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rr = i % 2 === 0 ? starR : starR * 0.36;
      const px = Math.cos(ang) * rr;
      const py = Math.sin(ang) * rr;
      if (i === 0) eyeCtx.moveTo(px, py);
      else eyeCtx.lineTo(px, py);
    }
    eyeCtx.closePath();
    eyeCtx.fill();
    eyeCtx.restore();
  }

  eyeCtx.restore();

  // Recortes transparentes de párpado
  eyeCtx.globalCompositeOperation = "destination-out";
  eyeCtx.fillStyle = "#000000";

  if ((lidTopActual > 0.02 || Math.abs(pose.lidSlant) > 0.02) && effectiveH > 16) {
    const baseCut = -effectiveH / 2 + effectiveH * lidTopActual;
    const slantDelta = effectiveH * 0.34 * pose.lidSlant;
    const leftDrop = sideSign < 0 ? baseCut - slantDelta * 0.55 : baseCut + slantDelta * 0.55;
    const rightDrop = sideSign < 0 ? baseCut + slantDelta * 0.55 : baseCut - slantDelta * 0.55;
    eyeCtx.beginPath();
    eyeCtx.moveTo(-w * 0.62, -effectiveH * 0.72);
    eyeCtx.lineTo(w * 0.62, -effectiveH * 0.72);
    eyeCtx.lineTo(w * 0.62, rightDrop);
    eyeCtx.lineTo(-w * 0.62, leftDrop);
    eyeCtx.closePath();
    eyeCtx.fill();
  }

  if (pose.arch > 0.05 && effectiveH > 20) {
    const cutLift = pose.arch * effectiveH * 0.28;
    eyeCtx.beginPath();
    eyeCtx.moveTo(-w * 0.6, effectiveH * 0.55);
    eyeCtx.quadraticCurveTo(0, effectiveH * 0.55 - cutLift * 1.9, w * 0.6, effectiveH * 0.55);
    eyeCtx.lineTo(w * 0.6, effectiveH * 0.82);
    eyeCtx.lineTo(-w * 0.6, effectiveH * 0.82);
    eyeCtx.closePath();
    eyeCtx.fill();
  }

  eyeCtx.restore();
  ctx.drawImage(eyeBuf, -210, -210);
  ctx.restore();
}

function drawExpressionAccents(ctx, leftEyeX, rightEyeX, eyeW, eyeH, eyeY, scale, now, palette, expr, ovalCx, ovalCy, compact) {
  ctx.save();

  if (expr === "laugh") {
    ctx.strokeStyle = "#8cff66";
    ctx.shadowColor = "#8cff66";
    ctx.shadowBlur = 14;
    ctx.lineWidth = Math.max(2, 3.2 * scale);
    ctx.lineCap = "round";
    const cy = eyeY - eyeH * 0.65;
    for (const sx of [leftEyeX - eyeW * 0.38, rightEyeX + eyeW * 0.38]) {
      for (let k = -1; k <= 1; k++) {
        const ang = -Math.PI / 2 + k * 0.48;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(ang) * 10 * scale, cy + Math.sin(ang) * 10 * scale);
        ctx.lineTo(sx + Math.cos(ang) * 24 * scale, cy + Math.sin(ang) * 24 * scale);
        ctx.stroke();
      }
    }
    const midX = (leftEyeX + rightEyeX) / 2;
    const midY = eyeY - eyeH * 0.8;
    ctx.beginPath();
    ctx.moveTo(midX - 8 * scale, midY);
    ctx.lineTo(midX + 8 * scale, midY);
    ctx.moveTo(midX, midY - 8 * scale);
    ctx.lineTo(midX, midY + 8 * scale);
    ctx.stroke();
  }

  if (expr === "complicit") {
    const sx = rightEyeX + eyeW * 0.82;
    const sy = eyeY - eyeH * 0.58;
    const rot = now * 0.0028;
    ctx.strokeStyle = "#8cff66";
    ctx.shadowColor = "#8cff66";
    ctx.shadowBlur = 16;
    ctx.lineWidth = Math.max(2, 3 * scale);
    for (let i = 0; i < 4; i++) {
      const a = rot + (i * Math.PI) / 4;
      const r = (i % 2 === 0 ? 17 : 11) * scale;
      ctx.beginPath();
      ctx.moveTo(sx - Math.cos(a) * r, sy - Math.sin(a) * r);
      ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
      ctx.stroke();
    }
  }

  if (expr === "confident") {
    ctx.strokeStyle = "#8cff66";
    ctx.shadowColor = "#8cff66";
    ctx.shadowBlur = 14;
    ctx.lineWidth = Math.max(2, 3 * scale);
    ctx.lineCap = "round";
    const midX = (leftEyeX + rightEyeX) / 2;
    for (let i = 0; i < 10; i++) {
      const a = Math.PI + (i / 9) * Math.PI;
      const rx = 200 * scale;
      const ry = 115 * scale;
      ctx.beginPath();
      ctx.moveTo(midX + Math.cos(a) * rx * 0.9, eyeY + Math.sin(a) * ry * 0.9);
      ctx.lineTo(midX + Math.cos(a) * rx * 1.07, eyeY + Math.sin(a) * ry * 1.07);
      ctx.stroke();
    }
  }

  if (expr === "oops" || expr === "shock") {
    const bob = Math.sin(now * 0.009) * 4 * scale;
    const dx = rightEyeX + eyeW * 0.78;
    const dy = eyeY - eyeH * 0.3 + bob;
    ctx.fillStyle = "#9eff57";
    ctx.shadowColor = "#9eff57";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 16 * scale);
    ctx.quadraticCurveTo(dx + 12 * scale, dy + 3 * scale, dx, dy + 14 * scale);
    ctx.quadraticCurveTo(dx - 12 * scale, dy + 3 * scale, dx, dy - 16 * scale);
    ctx.fill();
  }

  if (expr === "shy") {
    ctx.strokeStyle = "#ff4f8b";
    ctx.shadowColor = "#ff4f8b";
    ctx.shadowBlur = 14;
    ctx.lineWidth = Math.max(2.4, 3.6 * scale);
    ctx.lineCap = "round";
    const y = eyeY + eyeH * 0.64;
    for (const cx of [leftEyeX, rightEyeX]) {
      for (let i = -1.5; i <= 1.5; i += 1) {
        const bx = cx + i * 12 * scale;
        ctx.beginPath();
        ctx.moveTo(bx - 6 * scale, y + 7 * scale);
        ctx.lineTo(bx + 6 * scale, y - 7 * scale);
        ctx.stroke();
      }
    }
  }

  if (expr === "angry") {
    const ax = rightEyeX + eyeW * 0.8;
    const ay = eyeY - eyeH * 0.56;
    const pulse = 1 + Math.sin(now * 0.016) * 0.16;
    const s = 13 * scale * pulse;
    ctx.strokeStyle = "#ff3b52";
    ctx.shadowColor = "#ff3b52";
    ctx.shadowBlur = 18;
    ctx.lineWidth = Math.max(2.4, 3.8 * scale);
    ctx.lineCap = "round";
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      ctx.beginPath();
      ctx.moveTo(ax + sx * s * 0.35, ay + sy * s);
      ctx.quadraticCurveTo(ax + sx * s * 0.25, ay + sy * s * 0.25, ax + sx * s, ay + sy * s * 0.35);
      ctx.stroke();
    }
  }

  if (expr === "sad") {
    const flow = (now * 0.07) % (40 * scale);
    ctx.fillStyle = "rgba(0, 175, 255, 0.9)";
    ctx.shadowColor = "#00b8ff";
    ctx.shadowBlur = 16;
    for (const cx of [leftEyeX - eyeW * 0.08, rightEyeX + eyeW * 0.08]) {
      const topY = eyeY + eyeH * 0.3;
      const streamW = 20 * scale;
      const streamH = 82 * scale;
      ctx.beginPath();
      ctx.roundRect(cx - streamW / 2, topY, streamW, streamH, 10 * scale);
      ctx.fill();
      ctx.fillStyle = "rgba(215, 248, 255, 0.7)";
      ctx.beginPath();
      ctx.arc(cx, topY + 12 * scale + flow, 5 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0, 175, 255, 0.9)";
    }
  }

  if (expr === "love") {
    ctx.fillStyle = "#ff70b8";
    ctx.shadowColor = "#ff70b8";
    ctx.shadowBlur = 14;
    for (let i = 0; i < 3; i++) {
      const cyc = (now * 0.00055 + i * 0.33) % 1;
      const side = i === 1 ? 0 : i === 0 ? -1 : 1;
      const hx = (leftEyeX + rightEyeX) / 2 + side * eyeW * 1.1 + Math.sin(cyc * 6) * 8 * scale;
      const hy = eyeY - eyeH * 0.45 - cyc * 65 * scale;
      const s = (9 - i * 1.2) * scale;
      ctx.save();
      ctx.globalAlpha = Math.sin(cyc * Math.PI);
      ctx.translate(hx, hy);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.8);
      ctx.bezierCurveTo(-s * 1.1, s * 0.1, -s * 0.9, -s * 0.9, 0, -s * 0.3);
      ctx.bezierCurveTo(s * 0.9, -s * 0.9, s * 1.1, s * 0.1, 0, s * 0.8);
      ctx.fill();
      ctx.restore();
    }
  }

  if (expr === "starry") {
    ctx.strokeStyle = "#ffe66d";
    ctx.shadowColor = "#ffe66d";
    ctx.shadowBlur = 16;
    ctx.lineWidth = Math.max(2, 2.8 * scale);
    const pts = [
      [leftEyeX - eyeW * 0.78, eyeY - eyeH * 0.56],
      [rightEyeX + eyeW * 0.78, eyeY - eyeH * 0.56],
      [(leftEyeX + rightEyeX) / 2, eyeY - eyeH * 0.85],
    ];
    pts.forEach(([sx, sy], idx) => {
      const r = (10 + Math.sin(now * 0.012 + idx) * 4) * scale;
      ctx.beginPath();
      ctx.moveTo(sx - r, sy);
      ctx.lineTo(sx + r, sy);
      ctx.moveTo(sx, sy - r);
      ctx.lineTo(sx, sy + r);
      ctx.stroke();
    });
  }

  if (expr === "dizzy") {
    const midX = (leftEyeX + rightEyeX) / 2;
    const hy = eyeY - eyeH * 0.78;
    ctx.strokeStyle = "#7cf4ff";
    ctx.shadowColor = "#7cf4ff";
    ctx.shadowBlur = 12;
    ctx.lineWidth = Math.max(1.8, 2.4 * scale);
    for (let i = 0; i < 3; i++) {
      const ang = now * 0.005 + (i * Math.PI * 2) / 3;
      const px = midX + Math.cos(ang) * 58 * scale;
      const py = hy + Math.sin(ang) * 11 * scale;
      ctx.beginPath();
      ctx.arc(px, py, 4.5 * scale, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  if (expr === "skeptical") {
    ctx.fillStyle = "#ffe66d";
    ctx.shadowColor = "#ffe66d";
    ctx.shadowBlur = 14;
    ctx.font = `800 ${Math.round(30 * scale)}px system-ui, sans-serif`;
    ctx.fillText("?", rightEyeX + eyeW * 0.72, eyeY - eyeH * 0.35 + Math.sin(now * 0.007) * 4 * scale);
  }

  if (expr === "cool") {
    const lensW = eyeW * 1.18;
    const lensH = eyeH * 0.62;
    const lensY = eyeY - lensH * 0.56;
    const midX = (leftEyeX + rightEyeX) / 2;
    ctx.strokeStyle = palette.eye;
    ctx.shadowColor = palette.eye;
    ctx.shadowBlur = 18;
    ctx.lineWidth = Math.max(2.4, 3.6 * scale);
    ctx.fillStyle = "rgba(0, 14, 24, 0.76)";
    for (const lx of [leftEyeX, rightEyeX]) {
      ctx.beginPath();
      ctx.roundRect(lx - lensW / 2, lensY, lensW, lensH, 14 * scale);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = "rgba(215, 252, 255, 0.55)";
      ctx.lineWidth = Math.max(2, 3.4 * scale);
      ctx.beginPath();
      ctx.moveTo(lx - lensW * 0.25, lensY + lensH * 0.18);
      ctx.lineTo(lx - lensW * 0.02, lensY + lensH * 0.82);
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(leftEyeX + lensW / 2, lensY + lensH * 0.32);
    ctx.lineTo(rightEyeX - lensW / 2, lensY + lensH * 0.32);
    ctx.stroke();
    ctx.fillStyle = "#8cff66";
    ctx.beginPath();
    ctx.arc(midX + (rightEyeX - leftEyeX) * 0.82, lensY + 6 * scale, 4 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  if (expr === "thinking") {
    const accent = palette.eye;
    const bob = Math.sin(now * 0.004) * 3.5 * scale;
    const cloudX = compact ? rightEyeX + eyeW * 0.68 : ovalCx + 246 * scale;
    const cloudY = (compact ? eyeY - eyeH * 0.72 : ovalCy - 154 * scale) + bob;

    ctx.strokeStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 14;
    ctx.lineWidth = Math.max(1.8, 2.5 * scale);
    ctx.fillStyle = "rgba(4, 12, 18, 0.94)";

    const bubbles = compact
      ? [
          [rightEyeX + eyeW * 0.28, eyeY - eyeH * 0.43 + bob * 0.35, 3.8 * scale],
          [rightEyeX + eyeW * 0.43, eyeY - eyeH * 0.56 + bob * 0.65, 5.8 * scale],
        ]
      : [
          [ovalCx + 184 * scale, ovalCy - 102 * scale + bob * 0.35, 4.2 * scale],
          [ovalCx + 209 * scale, ovalCy - 124 * scale + bob * 0.65, 6.6 * scale],
        ];
    for (const [bx, by, br] of bubbles) {
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(cloudX, cloudY);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(-22, 12);
    ctx.bezierCurveTo(-36, 12, -37, -7, -21, -8);
    ctx.bezierCurveTo(-18, -23, 5, -24, 11, -10);
    ctx.bezierCurveTo(28, -13, 35, 1, 24, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    for (let i = -1; i <= 1; i++) {
      const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(now * 0.007 - i * 1.1));
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(i * 10, 0, 2.6 + pulse * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (expr === "listening") {
    const accent = palette.eye;
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
    ctx.lineCap = "round";

    for (const side of [-1, 1]) {
      const originX = side < 0 ? leftEyeX - eyeW * 0.56 : rightEyeX + eyeW * 0.56;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(originX, eyeY, 4.2 * scale, 0, Math.PI * 2);
      ctx.fill();

      for (let k = 0; k < 3; k++) {
        const wave = 0.32 + 0.68 * Math.max(0, Math.sin(now * 0.011 - k * 1.15));
        const rad = (13 + k * 10 + 2) * scale;
        ctx.globalAlpha = wave * (0.95 - k * 0.18);
        ctx.lineWidth = Math.max(2, (3.4 - k * 0.45) * scale);
        ctx.beginPath();
        if (side < 0) {
          ctx.arc(originX, eyeY, rad, Math.PI - 0.58, Math.PI + 0.58);
        } else {
          ctx.arc(originX, eyeY, rad, -0.58, 0.58);
        }
        ctx.stroke();
      }
    }
  }

  ctx.restore();
}

function drawMustache(ctx, mouthX, mouthY, scale, mustache, color, mouthOpen, now) {
  if (!mustache || mustache === "none") return;
  const bright = shiftBrightness(color, 42);
  const darkFill = "rgba(4, 12, 18, 0.94)";
  const liftY = mouthY - (22 + mouthOpen * 6) * scale;
  const wiggle = mouthOpen > 0.05 ? Math.sin(now * 0.025) * 0.04 : 0;

  ctx.save();
  ctx.translate(mouthX, liftY);
  ctx.scale(scale, scale);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.lineWidth = 2.8;

  const mirror = (fn) => {
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.scale(s, 1);
      ctx.rotate(wiggle);
      fn();
      ctx.restore();
    }
  };

  if (mustache === "handlebar") {
    ctx.fillStyle = darkFill;
    mirror(() => {
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.bezierCurveTo(18, -14, 38, -2, 52, -4);
      ctx.bezierCurveTo(64, -5, 68, -16, 58, -18);
      ctx.bezierCurveTo(51, -19, 50, -10, 56, -11);
      ctx.bezierCurveTo(60, 2, 46, 11, 24, 7);
      ctx.quadraticCurveTo(10, 4, 0, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (mustache === "classic") {
    ctx.fillStyle = darkFill;
    mirror(() => {
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.quadraticCurveTo(22, -11, 52, 8);
      ctx.quadraticCurveTo(28, 12, 0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (mustache === "walrus") {
    ctx.fillStyle = darkFill;
    mirror(() => {
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.bezierCurveTo(24, -14, 54, -2, 58, 18);
      ctx.quadraticCurveTo(40, 22, 24, 12);
      ctx.quadraticCurveTo(12, 7, 0, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (mustache === "pencil") {
    ctx.lineWidth = 3.2;
    mirror(() => {
      ctx.beginPath();
      ctx.moveTo(4, -2);
      ctx.quadraticCurveTo(22, -10, 46, 1);
      ctx.stroke();
    });
  } else if (mustache === "imperial") {
    ctx.fillStyle = darkFill;
    mirror(() => {
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.bezierCurveTo(18, -15, 36, 4, 54, -2);
      ctx.quadraticCurveTo(70, -8, 66, -22);
      ctx.quadraticCurveTo(54, -8, 36, 11);
      ctx.quadraticCurveTo(16, 10, 0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (mustache === "dali") {
    ctx.lineWidth = 3;
    mirror(() => {
      ctx.beginPath();
      ctx.moveTo(3, 0);
      ctx.bezierCurveTo(24, 2, 46, -8, 56, -32);
      ctx.stroke();
      ctx.fillStyle = bright;
      ctx.beginPath();
      ctx.arc(56, -33, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (mustache === "viking") {
    ctx.fillStyle = darkFill;
    mirror(() => {
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.quadraticCurveTo(30, -10, 46, 8);
      ctx.lineTo(44, 28);
      ctx.lineTo(31, 22);
      ctx.lineTo(29, 7);
      ctx.quadraticCurveTo(16, 4, 0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (mustache === "cat") {
    ctx.lineWidth = 2.6;
    mirror(() => {
      for (const [y0, y1] of [[-12, -18], [-4, -4], [4, 10]]) {
        ctx.beginPath();
        ctx.moveTo(42, y0);
        ctx.quadraticCurveTo(64, (y0 + y1) / 2 - 2, 86, y1);
        ctx.stroke();
      }
    });
  }
  ctx.restore();
}

function draw2DHat(ctx, cx, ovalTopY, scale, hat, color, now) {
  if (!hat || hat === "none") return;
  const bright = shiftBrightness(color, 48);
  const darkFill = "rgba(4, 12, 18, 0.96)";

  ctx.save();
  ctx.translate(cx, ovalTopY);
  ctx.scale(scale, scale);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  ctx.lineWidth = 3.2;

  if (hat === "cap") {
    ctx.rotate(-0.07);
    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.moveTo(-64, 0);
    ctx.bezierCurveTo(-64, -56, 56, -56, 58, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-4, -44);
    ctx.quadraticCurveTo(10, -24, 12, -2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = bright;
    ctx.beginPath();
    ctx.arc(-4, -48, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(22, -18, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.moveTo(-50, 2);
    ctx.quadraticCurveTo(28, -12, 102, 8);
    ctx.quadraticCurveTo(64, 16, -24, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hat === "tophat") {
    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.moveTo(-50, -4);
    ctx.lineTo(-58, -94);
    ctx.quadraticCurveTo(0, -104, 58, -94);
    ctx.lineTo(50, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = bright;
    ctx.globalAlpha = 0.36;
    ctx.fillRect(-50, -20, 100, 13);
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(-51, -20);
    ctx.lineTo(51, -20);
    ctx.stroke();

    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.moveTo(-88, -3);
    ctx.quadraticCurveTo(-48, 7, 0, 5);
    ctx.quadraticCurveTo(48, 7, 88, -3);
    ctx.quadraticCurveTo(62, -9, 0, -7);
    ctx.quadraticCurveTo(-62, -9, -88, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hat === "beanie") {
    ctx.fillStyle = bright;
    ctx.beginPath();
    ctx.arc(0, -74, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.moveTo(-64, -10);
    ctx.bezierCurveTo(-66, -78, 66, -78, 64, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.roundRect(-70, -18, 140, 24, 12);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2.2;
    for (let x = -48; x <= 48; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, -15);
      ctx.lineTo(x, 3);
      ctx.stroke();
    }
    ctx.restore();
  } else if (hat === "crown") {
    const pulse = 0.92 + Math.sin(now * 0.005) * 0.08;
    ctx.scale(pulse, pulse);
    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.moveTo(-62, 0);
    ctx.lineTo(-70, -58);
    ctx.lineTo(-32, -28);
    ctx.lineTo(0, -76);
    ctx.lineTo(32, -28);
    ctx.lineTo(70, -58);
    ctx.lineTo(62, 0);
    ctx.quadraticCurveTo(0, 7, -62, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffe066";
    ctx.shadowColor = "#ffe066";
    for (const [gx, gy, gr] of [[-70, -61, 5.5], [0, -80, 6.5], [70, -61, 5.5]]) {
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (hat === "wizard") {
    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.moveTo(-54, -4);
    ctx.quadraticCurveTo(-22, -74, 34, -108);
    ctx.quadraticCurveTo(18, -62, 54, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffe066";
    ctx.shadowColor = "#ffe066";
    const sx = -2;
    const sy = -42;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 + now * 0.0012;
      const r = i % 2 === 0 ? 9.5 : 4;
      const px = sx + Math.cos(ang) * r;
      const py = sy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = color;
    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.moveTo(-94, -2);
    ctx.quadraticCurveTo(-40, 10, 0, 7);
    ctx.quadraticCurveTo(46, 10, 94, -2);
    ctx.quadraticCurveTo(50, -10, 0, -8);
    ctx.quadraticCurveTo(-50, -10, -94, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hat === "cowboy") {
    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.moveTo(-48, -4);
    ctx.lineTo(-42, -56);
    ctx.quadraticCurveTo(-26, -74, 0, -54);
    ctx.quadraticCurveTo(26, -74, 42, -56);
    ctx.lineTo(48, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-47, -15);
    ctx.lineTo(47, -15);
    ctx.stroke();

    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.moveTo(-98, -22);
    ctx.quadraticCurveTo(-70, 12, 0, 6);
    ctx.quadraticCurveTo(70, 12, 98, -22);
    ctx.quadraticCurveTo(74, -4, 0, -6);
    ctx.quadraticCurveTo(-74, -4, -98, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hat === "beret") {
    ctx.rotate(-0.14);
    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.moveTo(-64, 0);
    ctx.bezierCurveTo(-84, -46, 26, -64, 78, -24);
    ctx.bezierCurveTo(86, -6, 62, 4, -64, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-4, -44);
    ctx.quadraticCurveTo(0, -58, 9, -60);
    ctx.stroke();
  } else if (hat === "party") {
    ctx.rotate(0.11);
    ctx.fillStyle = darkFill;
    ctx.beginPath();
    ctx.moveTo(-44, 0);
    ctx.lineTo(0, -88);
    ctx.lineTo(44, 0);
    ctx.quadraticCurveTo(0, 8, -44, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-28, -26);
    ctx.quadraticCurveTo(0, -18, 28, -26);
    ctx.moveTo(-16, -52);
    ctx.quadraticCurveTo(0, -46, 16, -52);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#ff70b8";
    ctx.shadowColor = "#ff70b8";
    ctx.beginPath();
    ctx.arc(0, -90, 9.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawChuzyFace(ctx, w, h, opts) {
  const {
    color = "#00e5ff",
    hat = "cap",
    mustache = "none",
    expr = "happy",
    gazeX = 0,
    gazeY = 0,
    speaking = false,
    pomodoroProgress = 0,
    show2DHat = true,
    compact = false,
    now = performance.now(),
  } = opts || {};

  const palette = resolvePalette(expr, color);
  const pose = computeExprPose(expr, gazeX, gazeY, speaking, now);
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, w, h);

  const hasHat2D = show2DHat && hat && hat !== "none";
  const frameH = compact ? 315 : hasHat2D ? 545 : 448;
  const frameW = compact ? 420 : 616;
  const scale = Math.min(w / frameW, h / frameH);
  const cx = w / 2;
  const cy = h / 2 + (hasHat2D && !compact ? 36 * scale : compact ? -6 * scale : -12 * scale);

  // Aura radial
  const auraR = 290 * scale;
  const aura = ctx.createRadialGradient(cx, cy, 10, cx, cy, auraR);
  aura.addColorStop(0, `rgba(${palette.aura}, 0.16)`);
  aura.addColorStop(0.55, `rgba(${palette.aura}, 0.06)`);
  aura.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Visor punteado + anillo Pomodoro
  if (!compact) {
    const visorRx = 275 * scale;
    const visorRy = 195 * scale;
    ctx.save();
    ctx.strokeStyle = `rgba(${palette.aura}, 0.18)`;
    ctx.lineWidth = Math.max(1.2, 1.8 * scale);
    ctx.setLineDash([14 * scale, 10 * scale]);
    ctx.lineDashOffset = -now * 0.015;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 12 * scale, visorRx, visorRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (pomodoroProgress > 0) {
      ctx.setLineDash([]);
      ctx.strokeStyle = palette.eye;
      ctx.shadowColor = palette.eye;
      ctx.shadowBlur = 16;
      ctx.lineCap = "round";
      ctx.lineWidth = Math.max(2.6, 3.6 * scale);
      ctx.beginPath();
      ctx.ellipse(
        cx,
        cy + 12 * scale,
        visorRx + 8 * scale,
        visorRy + 8 * scale,
        0,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * Math.min(1, pomodoroProgress)
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  // Parpadeo orgánico
  const blinkCycle = (now % 4300) / 4300;
  const blink = blinkCycle > 0.96 ? Math.sin(((blinkCycle - 0.96) / 0.04) * Math.PI) : 0;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(pose.tilt);
  ctx.translate(-cx, -cy);

  const eyeW = 108 * scale * pose.scaleX;
  const eyeH = 132 * scale * pose.scaleY;
  const eyeR = 44 * scale;
  const eyeOff = 92 * scale;
  const faceX = cx + pose.gazeX * scale;
  const faceY = cy - 6 * scale + pose.gazeY * scale;
  const leftEyeX = faceX - eyeOff;
  const rightEyeX = faceX + eyeOff;
  const lidTopL = Math.max(0, pose.lidTop + pose.lidAsym);
  const lidTopR = Math.max(0, pose.lidTop - pose.lidAsym);

  drawRoundedEye(
    ctx,
    leftEyeX,
    faceY,
    eyeW,
    eyeH * (1 - pose.eyeAsym * 0.45),
    eyeR,
    blink,
    pose,
    now,
    -1,
    pose.crescentL,
    palette.eye,
    lidTopL,
    expr
  );
  drawRoundedEye(
    ctx,
    rightEyeX,
    faceY,
    eyeW,
    eyeH * (1 + pose.eyeAsym * 0.5),
    eyeR,
    blink,
    pose,
    now,
    1,
    pose.crescentR,
    palette.eye,
    lidTopR,
    expr
  );

  // Mejillas iluminadas (//) igual que Chuzy real
  if (pose.cheekGlow >= 0.04 && !compact) {
    ctx.save();
    const y = faceY + 86 * scale;
    const off = 38 * scale;
    ctx.strokeStyle = palette.eye;
    ctx.shadowColor = palette.eye;
    ctx.shadowBlur = 12;
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(2, 3 * scale);
    ctx.globalAlpha = Math.max(0.32, pose.cheekGlow * 0.75);
    for (const ckx of [leftEyeX - off, rightEyeX + off]) {
      for (let i = -1; i <= 1; i += 2) {
        ctx.beginPath();
        ctx.moveTo(ckx + i * 7 * scale - 4 * scale, y + 4 * scale);
        ctx.lineTo(ckx + i * 7 * scale + 2 * scale, y - 4 * scale);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Acentos de expresión exactos
  drawExpressionAccents(ctx, leftEyeX, rightEyeX, eyeW, eyeH, faceY, scale, now, palette, expr, cx, cy, compact);

  // Sombrero 2D exactamente arriba del óvalo
  if (hasHat2D) {
    draw2DHat(
      ctx,
      cx + pose.gazeX * 0.35 * scale,
      cy - 178 * scale + pose.gazeY * 0.2 * scale,
      scale,
      hat,
      color,
      now
    );
  }

  // Boca animada
  const mouthX = cx + pose.gazeX * 0.45 * scale;
  const mouthY = cy + 120 * scale + pose.gazeY * 0.35 * scale;
  ctx.save();
  ctx.translate(mouthX, mouthY);
  ctx.strokeStyle = palette.eye;
  ctx.fillStyle = palette.eye;
  ctx.shadowColor = palette.eye;
  ctx.shadowBlur = 20 * pose.glow;
  ctx.lineCap = "round";
  const mouthW = (46 + pose.mouthOpen * 20) * scale;
  const openH = pose.mouthOpen * 30 * scale;
  if (openH < 4) {
    const curve = pose.mouthSmile * 14 * scale;
    ctx.lineWidth = Math.max(3, 5.2 * scale);
    ctx.beginPath();
    ctx.moveTo(-mouthW / 2, 0);
    ctx.quadraticCurveTo(0, curve, mouthW / 2, 0);
    ctx.stroke();
  } else {
    const pillH = Math.max(7 * scale, openH);
    const pr = Math.min(mouthW / 2, pillH / 2);
    ctx.beginPath();
    ctx.roundRect(-mouthW / 2, -pillH / 2 + 4 * scale, mouthW, pillH, pr);
    ctx.fill();
  }
  ctx.restore();

  // Bigote sobre el labio superior
  drawMustache(ctx, mouthX, mouthY, scale, mustache, palette.eye, pose.mouthOpen, now);

  ctx.restore();

  // Indicadores debajo de la boca (listening / thinking) y Zzz
  if (pose.listenPulse > 0.03) {
    ctx.save();
    const barCount = 7;
    const spacing = 11 * scale;
    const startX = cx - ((barCount - 1) * spacing) / 2;
    const ly = mouthY + (compact ? 26 : 42) * scale;
    ctx.fillStyle = palette.eye;
    ctx.shadowColor = palette.eye;
    ctx.shadowBlur = 14;
    for (let i = 0; i < barCount; i++) {
      const distCenter = 1 - Math.abs(i - (barCount - 1) / 2) / 3.5;
      const wave = 0.35 + 0.65 * Math.abs(Math.sin(now * 0.01 + i * 0.85));
      const amp = (4 + 18 * wave * distCenter) * scale;
      const bx = startX + i * spacing;
      ctx.beginPath();
      ctx.roundRect(bx - 2.1 * scale, ly - amp / 2, 4.2 * scale, amp, 3);
      ctx.fill();
    }
    ctx.restore();
  }

  if (pose.thinkPulse > 0.04) {
    ctx.save();
    ctx.fillStyle = palette.eye;
    ctx.shadowColor = palette.eye;
    ctx.shadowBlur = 14;
    const spacing = 18 * scale;
    const ty = mouthY + (compact ? 24 : 38) * scale;
    for (let i = -1; i <= 1; i++) {
      const bounce = Math.sin(now * 0.009 - i * 0.9);
      const r = (3.5 + Math.max(0, bounce) * 2.5) * scale;
      ctx.globalAlpha = 0.4 + Math.max(0, bounce) * 0.6;
      ctx.beginPath();
      ctx.arc(cx + i * spacing, ty - Math.max(0, bounce) * 5 * scale, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (pose.sleepy > 0.2) {
    ctx.save();
    ctx.fillStyle = shiftBrightness(palette.eye, 45);
    ctx.shadowColor = palette.eye;
    ctx.shadowBlur = 12;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < 3; i++) {
      const cycle = (now * 0.00045 + i * 0.33) % 1;
      const zx = cx + (135 + i * 15 + Math.sin(cycle * 6) * 7) * scale;
      const zy = cy - (30 + cycle * 85) * scale;
      const alpha = Math.sin(cycle * Math.PI) * 0.85;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = `700 ${Math.round((15 + i * 4) * scale)}px system-ui, sans-serif`;
      ctx.fillText("Z", zx, zy);
    }
    ctx.restore();
  }
}
