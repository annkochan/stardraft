"use strict";
/* STARDRAFT — Chart the Veil. Vanilla Canvas 2D, no assets, offline. */
const W = 1280, H = 720, VIEW_W = 936, TOP = 54;
const WORLD = { w: 4200, h: 3200 };
const cv = document.getElementById("game");
const ctx = cv.getContext("2d");

// deterministic rng
function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rand = mulberry(20261204);

const PAL = { ink: "#0b1020", panel: "#101830", gold: "#e8b34b", coral: "#ff6a4d", ivory: "#f4e3bb", teal: "#4dd7ff", magenta: "#ff4d7e", dim: "#8d97b5", green: "#7ee2a0" };

const POIS = [
  { id: "aurelia-prime", name: "Aurelia Prime", kind: "planet", x: 3350, y: 780, r: 120, pattern: "rings", pal: ["#e8b34b", "#c96f2e", "#f4e3bb"], landable: true, core: false, yields: { samples: 3, data: 2 }, disc: "A ringed giant with a warm halo. Survey beacons sing in thirds." },
  { id: "velis-mora", name: "Velis Mora", kind: "planet", x: 2350, y: 1250, r: 86, pattern: "spores", pal: ["#3f9e6e", "#1f5c40", "#bfe8c9"], landable: true, core: false, yields: { samples: 5, data: 1 }, disc: "A forest world. Spore drifts glow where the lights pass." },
  { id: "cinder-vex", name: "Cinder Vex", kind: "planet", x: 1450, y: 620, r: 78, pattern: "lava", pal: ["#3a2320", "#ff5a2e", "#ffb03a"], landable: true, core: true, yields: { samples: 2, credits: 30 }, disc: "A cracked lava world. Something bright sleeps under the crust." },
  { id: "halcyon-reach", name: "Halcyon Reach", kind: "planet", x: 3050, y: 2050, r: 92, pattern: "stripes", pal: ["#7fb2d9", "#3d6f9e", "#eaf6ff"], landable: true, core: false, yields: { data: 4, samples: 2 }, disc: "Banded oceans under slow weather. The clouds spell nothing. Probably." },
  { id: "nuit-glacier", name: "Nuit Glacier", kind: "planet", x: 900, y: 1550, r: 82, pattern: "ice", pal: ["#cfe9f2", "#7fb0c4", "#ffffff"], landable: true, core: false, yields: { fuel: 20, samples: 2 }, disc: "An ice world rich in volatiles. Fuel ice, free for the careful." },
  { id: "kestrel-belt", name: "Kestrel Belt", kind: "asteroid", x: 1950, y: 2150, r: 110, pattern: "rock", pal: ["#8a7a66", "#5c4f40", "#d8c9a8"], landable: false, core: false, yields: { credits: 45, fuel: 10 }, disc: "A dense asteroid belt. Old mining drones still blink here." },
  { id: "derelict-ino", name: "Derelict Ino", kind: "derelict", x: 3650, y: 1650, r: 60, pattern: "hulk", pal: ["#9aa3ad", "#4c565f", "#ffd98a"], landable: false, core: true, yields: { data: 5, credits: 20 }, disc: "A survey hulk, cold for a century. Its vault holds a star core." },
  { id: "veil-rift", name: "The Veil Rift", kind: "anomaly", x: 2600, y: 420, r: 95, pattern: "rift", pal: ["#ff4d7e", "#7a2ea0", "#ffd1e3"], landable: false, core: true, yields: { data: 6 }, disc: "A tear in local space. A star core turns slowly inside it." },
  { id: "comet-sable", name: "Comet Sable", kind: "comet", x: 650, y: 420, r: 46, pattern: "comet", pal: ["#dfe9ee", "#8fb6c9", "#ffffff"], landable: false, core: false, yields: { fuel: 15, data: 2 }, disc: "A black-tailed comet on a long, patient orbit." },
  { id: "threnody-deep", name: "Threnody Deep", kind: "anomaly", x: 1250, y: 2650, r: 80, pattern: "rift", pal: ["#4dd7ff", "#2456a0", "#d6f4ff"], landable: false, core: false, yields: { data: 5, credits: 15 }, disc: "A listening post of pure signal. It answers scans one second early." },
  { id: "orison-fields", name: "Orison Fields", kind: "asteroid", x: 3850, y: 2650, r: 100, pattern: "rock", pal: ["#a08a5f", "#66562f", "#ffe9a8"], landable: false, core: false, yields: { credits: 60 }, disc: "Gold-bearing rubble in a slow spiral. The chart earns its ink." },
  { id: "little-verdict", name: "Little Verdict", kind: "planet", x: 2050, y: 2900, r: 58, pattern: "stripes", pal: ["#d97f6a", "#8f4234", "#ffe3d1"], landable: true, core: false, yields: { samples: 3, credits: 10 }, disc: "A small red world with one enormous canyon, like a sentence underlined." }
];
const STATION = { id: "port-meridian", name: "Port Meridian", x: 420, y: 2600, r: 54 };

// resource crystals in deep space
const NODES = [];
for (let i = 0; i < 42; i++) NODES.push({ x: 200 + rand() * 3800, y: 200 + rand() * 2800, kind: ["fuel", "data", "credits"][i % 3], taken: false, ph: rand() * 6.28 });
// background stars (world space, 3 parallax layers)
const STARS = [];
for (let i = 0; i < 1500; i++) STARS.push({ x: rand() * WORLD.w, y: rand() * WORLD.h, z: [0.25, 0.55, 1][i % 3], s: rand() * 1.7 + 0.5, tw: rand() * 6.28 });
// nebula washes
const NEB = [];
for (let i = 0; i < 16; i++) NEB.push({ x: rand() * WORLD.w, y: rand() * WORLD.h, r: 260 + rand() * 420, c: ["#23356e", "#4a2358", "#173f4d", "#5c2e1e"][i % 4] });
// asteroid rocks inside belts
const ROCKS = [];
POIS.filter(p => p.kind === "asteroid").forEach((p, bi) => { const rr = mulberry(99 + bi * 7); for (let i = 0; i < 26; i++) { const a = rr() * 6.28, d = rr() * p.r * 0.95; ROCKS.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: 8 + rr() * 20, rot: rr() * 6.28, belt: p.id }); } });

const keys = {};
let mouse = { x: 0, y: 0, down: false };
addEventListener("keydown", e => { keys[e.key.toLowerCase()] = true; if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(e.key.toLowerCase())) e.preventDefault(); onKey(e.key); });
addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });
cv.addEventListener("mousemove", e => { const b = cv.getBoundingClientRect(); mouse.x = (e.clientX - b.left) * W / b.width; mouse.y = (e.clientY - b.top) * H / b.height; });
cv.addEventListener("mousedown", () => { mouse.down = true; onClick(); });
addEventListener("mouseup", () => { mouse.down = false; });

let G = null;
function newGame() {
  G = {
    mode: "title", // title | space | surface | end
    t: 0, time: 0,
    ship: { x: STATION.x + 130, y: STATION.y - 40, vx: 0, vy: 0, ang: -0.6 },
    cam: { x: 0, y: 0 },
    res: { fuel: 100, energy: 100, hull: 100, samples: 0, data: 0, credits: 0 },
    cores: 0, coresTaken: {},
    discovered: {}, discoveryOrder: [], harvested: {},
    log: [], particles: [], pulses: [],
    surf: null, endKind: null, endScore: 0, shake: 0, msg: "", msgT: 0,
    chartOpen: false
  };
  addLog("Expedition commissioned. Chart the Veil, cartographer.", "sys");
  addLog("Departed Port Meridian. The chart is mostly blank ink.", "sys");
}
function addLog(text, kind) { G.log.unshift({ t: G ? G.time : 0, text, kind: kind || "find" }); if (G.log.length > 40) G.log.pop(); }
function stamp() { const s = Math.floor(G.time); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }

function discover(p) {
  if (G.discovered[p.id]) return;
  G.discovered[p.id] = true; G.discoveryOrder.push(p.id);
  addLog("CATALOGUED — " + p.name + ". " + p.disc, "find");
  burst(p.x, p.y, PAL.gold, 22);
}
function applyYields(p) {
  const y = p.yields || {}; let parts = [];
  if (y.fuel) { G.res.fuel = Math.min(120, G.res.fuel + y.fuel); parts.push("+" + y.fuel + " Fuel"); }
  if (y.samples) { G.res.samples += y.samples; parts.push("+" + y.samples + " Samples"); }
  if (y.data) { G.res.data += y.data; parts.push("+" + y.data + " Data"); }
  if (y.credits) { G.res.credits += y.credits; parts.push("+" + y.credits + " Credits"); }
  return parts.join("  ");
}
function burst(x, y, color, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, sp = 30 + Math.random() * 130; G.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.7 + Math.random() * 0.5, color, r: 1.5 + Math.random() * 2 }); } }
function nearestPOI(maxD) { let best = null, bd = maxD; for (const p of POIS) { const d = Math.hypot(p.x - G.ship.x, p.y - G.ship.y) - p.r; if (d < bd) { bd = d; best = p; } } return best; }
function distStation() { return Math.hypot(STATION.x - G.ship.x, STATION.y - G.ship.y) - STATION.r; }

function onKey(k) {
  if (!G) return;
  const lk = k.toLowerCase();
  if (G.mode === "title" && (k === "Enter" || k === " ")) startPlay();
  else if (G.mode === "end" && lk === "r") { newGame(); startPlay(); }
  else if (G.mode === "space" || G.mode === "surface") {
    if (lk === " ") doScan();
    if (lk === "e") doInteract();
    if (lk === "m") G.chartOpen = !G.chartOpen;
  }
}
function onClick() {
  if (!G) return;
  if (G.mode === "title") startPlay();
  else if (G.mode === "space") doScan();
}
function startPlay() { if (G.mode === "title") { G.mode = "space"; addLog("Survey sail set. Follow the gold signals.", "sys"); } }

function doScan() {
  if (G.mode !== "space") return;
  if (G.res.energy < 12) { flash("Not enough Energy to scan."); return; }
  G.res.energy -= 12;
  G.pulses.push({ x: G.ship.x, y: G.ship.y, r: 10, max: 680 });
  let found = 0;
  for (const p of POIS) { const d = Math.hypot(p.x - G.ship.x, p.y - G.ship.y); if (d < 700 && !G.discovered[p.id]) { p._pinged = G.time; found++; } }
  if (found) addLog("Scan pulse: " + found + " uncharted signal" + (found > 1 ? "s" : "") + " in range.", "scan");
}
function flash(m) { G.msg = m; G.msgT = 2.6; }

function doInteract() {
  if (G.mode === "surface") { surfaceInteract(); return; }
  if (G.mode !== "space") return;
  // station: win check / services
  if (distStation() < 90) {
    if (G.cores >= 3 && G.discoveryOrder.length >= 8) { endGame(true); return; }
    G.res.fuel = 100; G.res.energy = 100; G.res.hull = Math.min(100, G.res.hull + 30);
    addLog("Docked at Port Meridian. Tanks full, hull patched.", "sys"); flash("Refuelled & repaired at Port Meridian."); return;
  }
  const p = nearestPOI(110);
  if (!p) { flash("Nothing in reach. Fly closer to a world or signal."); return; }
  discover(p);
  if (p.landable) { landOn(p); return; }
  if (!G.harvested[p.id]) {
    G.harvested[p.id] = true;
    const got = applyYields(p);
    if (p.core && !G.coresTaken[p.id]) { G.coresTaken[p.id] = true; G.cores++; addLog("STAR CORE recovered at " + p.name + " (" + G.cores + "/3).", "core"); burst(p.x, p.y, PAL.magenta, 30); }
    addLog("Surveyed " + p.name + ". " + (got || "Data filed."), "find");
  } else flash(p.name + " already surveyed. Its ink has dried.");
}

function landOn(p) {
  const rr = mulberry([...p.id].reduce((a, c) => a + c.charCodeAt(0), 7));
  const nodes = [];
  for (let i = 0; i < 5; i++) nodes.push({ x: 180 + rr() * 1240, y: 160 + rr() * 880, taken: false, kind: "sample" });
  if (p.core && !G.coresTaken[p.id]) nodes.push({ x: 1250 + rr() * 220, y: 220 + rr() * 500, taken: false, kind: "core" });
  const features = [];
  for (let i = 0; i < 90; i++) features.push({ x: rr() * 1600, y: rr() * 1200, r: 8 + rr() * 42, a: rr() * 6.28 });
  G.surf = { poi: p, rover: { x: 160, y: 1000, vx: 0, vy: 0, ang: 0 }, nodes, features, w: 1600, h: 1200 };
  G.mode = "surface";
  addLog("Landed on " + p.name + ". " + (p.id === "aurelia-prime" ? "Amber dunes, glass rivers." : p.id === "cinder-vex" ? "Basalt plains split by light." : p.id === "nuit-glacier" ? "Cracked ice over dark water." : p.id === "velis-mora" ? "Glowing spore fields." : "Survey ground."), "sys");
}
function surfaceInteract() {
  const s = G.surf; if (!s) return;
  // near pad -> lift off
  if (Math.hypot(s.rover.x - 160, s.rover.y - 1000) < 80) {
    let got = 0; s.nodes.forEach(n => { if (n.taken && n.kind === "sample") got++; });
    G.res.samples += 0; // samples already counted on pickup
    addLog("Lifted off from " + s.poi.name + ". The ink holds.", "sys");
    G.mode = "space"; G.surf = null; return;
  }
  for (const n of s.nodes) {
    if (!n.taken && Math.hypot(n.x - s.rover.x, n.y - s.rover.y) < 52) {
      n.taken = true;
      if (n.kind === "core") { G.coresTaken[s.poi.id] = true; G.cores++; addLog("STAR CORE dug from " + s.poi.name + " (" + G.cores + "/3).", "core"); burst(s.rover.x, s.rover.y, PAL.magenta, 26); }
      else { G.res.samples++; addLog("Sample sealed on " + s.poi.name + ". Total samples: " + G.res.samples + ".", "find"); burst(s.rover.x, s.rover.y, PAL.green, 14); }
      return;
    }
  }
  flash("Drive onto a glowing sample, or return to the landing pad.");
}

// ---------------------------------------------------------------- update
let last = 0;
function loop(ts) { requestAnimationFrame(loop); const dt = Math.min(0.033, (ts - last) / 1000 || 0.016); last = ts; if (!G) newGame(); G.t += dt; if (G.mode === "space" || G.mode === "surface") { G.time += dt; update(dt); } render(); }
requestAnimationFrame(loop);

function update(dt) {
  if (G.msgT > 0) G.msgT -= dt;
  G.res.energy = Math.min(100, G.res.energy + dt * 1.1);
  // particles & pulses
  for (const pt of G.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; }
  G.particles = G.particles.filter(p => p.life > 0);
  for (const pu of G.pulses) pu.r += 560 * dt;
  G.pulses = G.pulses.filter(p => p.r < p.max);

  if (G.mode === "surface") { updateSurface(dt); return; }
  const s = G.ship;
  const up = keys["w"] || keys["arrowup"], dn = keys["s"] || keys["arrowdown"], lf = keys["a"] || keys["arrowleft"], rt = keys["d"] || keys["arrowright"];
  const boost = keys["shift"] ? 2.2 : 1;
  let ax = 0, ay = 0;
  if (up) ay -= 1; if (dn) ay += 1; if (lf) ax -= 1; if (rt) ax += 1;
  const mag = Math.hypot(ax, ay);
  if (mag > 0 && G.res.fuel > 0) {
    ax /= mag; ay /= mag;
    s.vx += ax * 260 * boost * dt; s.vy += ay * 260 * boost * dt;
    s.ang = Math.atan2(ay, ax);
    G.res.fuel = Math.max(0, G.res.fuel - dt * (keys["shift"] ? 2.6 : 1.15));
    if (Math.random() < 0.7) G.particles.push({ x: s.x - Math.cos(s.ang) * 16, y: s.y - Math.sin(s.ang) * 16, vx: -Math.cos(s.ang) * 90 + (Math.random() - 0.5) * 30, vy: -Math.sin(s.ang) * 90 + (Math.random() - 0.5) * 30, life: 0.4, color: PAL.coral, r: 2 });
  }
  s.vx *= (1 - 0.35 * dt); s.vy *= (1 - 0.35 * dt);
  s.x += s.vx * dt; s.y += s.vy * dt;
  s.x = Math.max(30, Math.min(WORLD.w - 30, s.x)); s.y = Math.max(30, Math.min(WORLD.h - 30, s.y));
  // mouse aim scan on hold
  // discoveries by proximity
  for (const p of POIS) { if (Math.hypot(p.x - s.x, p.y - s.y) < p.r + 130) discover(p); }
  // nodes pickup
  for (const n of NODES) { if (!n.taken && Math.hypot(n.x - s.x, n.y - s.y) < 34) { n.taken = true; if (n.kind === "fuel") G.res.fuel = Math.min(120, G.res.fuel + 9); if (n.kind === "data") G.res.data += 1; if (n.kind === "credits") G.res.credits += 8; burst(n.x, n.y, PAL.teal, 8); } }
  // asteroid damage
  for (const r of ROCKS) { if (Math.hypot(r.x - s.x, r.y - s.y) < r.r + 12) { if (!s._hitT || G.time - s._hitT > 0.8) { s._hitT = G.time; G.res.hull -= 6; G.shake = 6; addLog("Hull scrape in the rocks. Hull at " + Math.max(0, Math.round(G.res.hull)) + ".", "warn"); s.vx = -s.vx * 0.6; s.vy = -s.vy * 0.6; } } }
  // planet bump
  for (const p of POIS) { if (p.kind === "planet") { const d = Math.hypot(p.x - s.x, p.y - s.y); if (d < p.r + 10 && d > 0) { s.x = p.x + (s.x - p.x) / d * (p.r + 12); s.y = p.y + (s.y - p.y) / d * (p.r + 12); s.vx *= -0.3; s.vy *= -0.3; } } }
  // camera
  G.cam.x = Math.max(0, Math.min(WORLD.w - VIEW_W, s.x - VIEW_W / 2));
  G.cam.y = Math.max(0, Math.min(WORLD.h - (H - TOP), s.y - (H - TOP) / 2));
  // endings
  if (G.res.hull <= 0) endGame(false, "The survey ship broke apart among the uncharted.");
  else if (G.res.fuel <= 0 && Math.hypot(s.vx, s.vy) < 12) endGame(false, "Out of fuel, drifting on a half-drawn chart.");
}
function updateSurface(dt) {
  const s = G.surf, r = s.rover;
  let ax = 0, ay = 0;
  if (keys["w"] || keys["arrowup"]) ay -= 1; if (keys["s"] || keys["arrowdown"]) ay += 1; if (keys["a"] || keys["arrowleft"]) ax -= 1; if (keys["d"] || keys["arrowright"]) ax += 1;
  const m = Math.hypot(ax, ay); if (m > 0) { ax /= m; ay /= m; r.vx += ax * 340 * dt; r.vy += ay * 340 * dt; r.ang = Math.atan2(ay, ax); }
  r.vx *= (1 - 3.2 * dt); r.vy *= (1 - 3.2 * dt);
  r.x = Math.max(24, Math.min(s.w - 24, r.x + r.vx * dt)); r.y = Math.max(24, Math.min(s.h - 24, r.y + r.vy * dt));
  G.res.fuel = Math.max(0, G.res.fuel - dt * 0.12);
  for (const pt of G.particles) { /* already stepped in update() */ }
  // auto hint
  for (const n of s.nodes) if (!n.taken && Math.hypot(n.x - r.x, n.y - r.y) < 52) { /* interact prompt drawn in render */ }
}
function endGame(won, why) {
  if (G.mode === "end") return;
  G.endScore = G.discoveryOrder.length * 100 + G.res.samples * 25 + G.res.data * 20 + G.cores * 300 + G.res.credits + (won ? Math.round(G.res.hull) * 2 : 0);
  G.mode = "end"; G.endKind = won ? "win" : "lose"; G.endWhy = why || "";
  addLog(won ? "Returned to Port Meridian. The Veil is charted." : "Expedition ended. " + (why || ""), won ? "core" : "warn");
}

// ---------------------------------------------------------------- render
function render() {
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
  if (G.mode === "title") { drawSpace(true); drawTitle(); drawTopBar(); return; }
  if (G.mode === "surface") { drawSurface(); drawTopBar(); drawSide(); return; }
  drawSpace(false);
  drawTopBar(); drawSide();
  if (G.chartOpen) drawChart();
  if (G.mode === "end") drawEnd();
}
function drawTopBar() {
  ctx.fillStyle = "#0d1428"; ctx.fillRect(0, 0, W, TOP);
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, TOP - 0.5); ctx.lineTo(W, TOP - 0.5); ctx.stroke();
  ctx.fillStyle = PAL.gold; ctx.font = "700 19px Georgia, serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText("STARDRAFT", 16, TOP / 2);
  ctx.fillStyle = PAL.dim; ctx.font = "11px Georgia, serif"; ctx.fillText("CHART THE VEIL", 138, TOP / 2 + 1);
  const items = [["FUEL", Math.round(G.res.fuel), PAL.coral], ["ENERGY", Math.round(G.res.energy), PAL.teal], ["HULL", Math.round(G.res.hull), PAL.green], ["SAMPLES", G.res.samples, "#bfe8c9"], ["DATA", G.res.data, "#a8c8ff"], ["CREDITS", G.res.credits, PAL.gold], ["STAR CORES", G.cores + " / 3", PAL.magenta], ["FOUND", G.discoveryOrder.length + " / " + POIS.length, PAL.ivory]];
  let x = 300;
  ctx.textAlign = "left";
  for (const [label, val, color] of items) {
    ctx.fillStyle = PAL.dim; ctx.font = "9px ui-monospace, monospace"; ctx.fillText(label, x, 15);
    ctx.fillStyle = color; ctx.font = "700 19px ui-monospace, monospace"; ctx.fillText(String(val), x, 36);
    x += (label === "STAR CORES" || label === "FOUND") ? 108 : 92;
  }
  ctx.fillStyle = PAL.dim; ctx.font = "12px ui-monospace, monospace"; ctx.textAlign = "right"; ctx.fillText(stamp(), W - 14, TOP / 2); ctx.textAlign = "left";
}
function drawSide() {
  const x0 = VIEW_W;
  ctx.fillStyle = PAL.panel; ctx.fillRect(x0, TOP, W - x0, H - TOP);
  ctx.strokeStyle = "rgba(232,179,75,.55)"; ctx.beginPath(); ctx.moveTo(x0 + 0.5, TOP); ctx.lineTo(x0 + 0.5, H); ctx.stroke();
  let y = TOP + 26;
  ctx.fillStyle = PAL.gold; ctx.font = "700 13px Georgia, serif"; ctx.fillText("OBJECTIVE", x0 + 18, y); y += 20;
  ctx.fillStyle = PAL.ivory; ctx.font = "13px Georgia, serif";
  wrap("Recover 3 Star Cores, catalogue 8+ discoveries, then return to Port Meridian.", x0 + 18, y, 308, 17); y += 58;
  // nearest hint
  const p = nearestPOI(1e9);
  ctx.fillStyle = PAL.dim; ctx.font = "11px ui-monospace, monospace";
  if (G.mode === "space" && p) ctx.fillText("NEAREST CHARTED TARGET", x0 + 18, y);
  y += 16;
  if (G.mode === "space" && p) { ctx.fillStyle = PAL.teal; ctx.font = "700 13px ui-monospace, monospace"; ctx.fillText(p.name + "  " + Math.max(0, Math.round(Math.hypot(p.x - G.ship.x, p.y - G.ship.y) - p.r)) + "u", x0 + 18, y); }
  y += 14;
  line(x0 + 18, y, x0 + 326, y); y += 24;
  ctx.fillStyle = PAL.gold; ctx.font = "700 13px Georgia, serif"; ctx.fillText("DISCOVERY JOURNAL", x0 + 18, y); y += 8;
  // journal entries with seals
  for (const e of G.log.slice(0, 9)) {
    y += 15;
    const seal = e.kind === "core" ? "★" : e.kind === "scan" ? "◎" : e.kind === "warn" ? "!" : e.kind === "sys" ? "§" : "◆";
    ctx.fillStyle = e.kind === "core" ? PAL.magenta : e.kind === "warn" ? PAL.coral : PAL.gold;
    ctx.font = "12px Georgia, serif"; ctx.fillText(seal, x0 + 18, y);
    ctx.fillStyle = "#cdd6ee"; ctx.font = "11.5px Georgia, serif";
    y = wrap(e.text, x0 + 36, y, 292, 14) - 14; y += 15;
    if (y > 520) break;
  }
  y = Math.max(y, 528);
  line(x0 + 18, y, x0 + 326, y); y += 8;
  drawMinimap(x0 + 18, y + 6);
  ctx.fillStyle = PAL.dim; ctx.font = "10.5px ui-monospace, monospace";
  ctx.fillText("WASD move · SPACE scan · E interact", x0 + 18, H - 26);
  ctx.fillText("SHIFT boost · M chart · Mouse aims scan", x0 + 18, H - 11);
  if (G.msgT > 0) { ctx.fillStyle = "rgba(11,16,32,.88)"; ctx.fillRect(150, H - 64, 640, 34); ctx.strokeStyle = PAL.gold; ctx.strokeRect(150, H - 64, 640, 34); ctx.fillStyle = PAL.ivory; ctx.font = "14px Georgia, serif"; ctx.textAlign = "center"; ctx.fillText(G.msg, 470, H - 46); ctx.textAlign = "left"; }
}
function line(x1, y1, x2, y2) { ctx.strokeStyle = "rgba(232,179,75,.35)"; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function wrap(text, x, y, maxW, lh) { const words = text.split(" "); let cur = ""; for (const w of words) { const test = cur ? cur + " " + w : w; if (ctx.measureText(test).width > maxW && cur) { ctx.fillText(cur, x, y); y += lh; cur = w; } else cur = test; } if (cur) ctx.fillText(cur, x, y); return y + lh; }
function drawMinimap(x, y) {
  const mw = 308, mh = 108;
  ctx.fillStyle = "#0a0f22"; ctx.fillRect(x, y, mw, mh); ctx.strokeStyle = "rgba(232,179,75,.4)"; ctx.strokeRect(x, y, mw, mh);
  ctx.fillStyle = PAL.dim; ctx.font = "9px ui-monospace, monospace"; ctx.fillText("SECTOR CHART — MINI", x + 6, y + 11);
  const sx = v => x + 6 + (v / WORLD.w) * (mw - 12), sy = v => y + 16 + (v / WORLD.h) * (mh - 22);
  ctx.fillStyle = PAL.teal; ctx.fillRect(sx(STATION.x) - 2, sy(STATION.y) - 2, 4, 4);
  for (const p of POIS) { const known = G.discovered[p.id]; ctx.fillStyle = known ? PAL.gold : "rgba(200,210,240,.35)"; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), known ? 3 : 2, 0, 6.29); ctx.fill(); }
  if (G.mode === "space") { ctx.fillStyle = PAL.coral; ctx.beginPath(); ctx.arc(sx(G.ship.x), sy(G.ship.y), 3.4, 0, 6.29); ctx.fill(); }
  // constellation lines
  ctx.strokeStyle = "rgba(232,179,75,.5)"; ctx.beginPath();
  G.discoveryOrder.forEach((id, i) => { const p = POIS.find(q => q.id === id); if (i === 0) ctx.moveTo(sx(p.x), sy(p.y)); else ctx.lineTo(sx(p.x), sy(p.y)); }); ctx.stroke();
}

function drawSpace(dim) {
  const cam = G.cam, shx = (Math.random() - 0.5) * (G.shake || 0), shy = (Math.random() - 0.5) * (G.shake || 0); if (G.shake > 0) G.shake *= 0.85;
  ctx.save(); ctx.beginPath(); ctx.rect(0, TOP, VIEW_W, H - TOP); ctx.clip();
  ctx.translate(-cam.x + shx, -cam.y + shy + TOP);
  // nebula washes — layered, with a brighter heart so the field reads as painted sky
  for (const n of NEB) { const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r); g.addColorStop(0, n.c + "8a"); g.addColorStop(1, n.c + "00"); ctx.fillStyle = g; ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2); const g2 = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 0.38); g2.addColorStop(0, n.c + "66"); g2.addColorStop(1, n.c + "00"); ctx.fillStyle = g2; ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2); }
  // chart grid
  ctx.strokeStyle = "rgba(140,160,220,.07)"; ctx.lineWidth = 1;
  for (let gx = 0; gx <= WORLD.w; gx += 300) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, WORLD.h); ctx.stroke(); }
  for (let gy = 0; gy <= WORLD.h; gy += 300) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(WORLD.w, gy); ctx.stroke(); }
  // stars
  for (const st of STARS) { ctx.globalAlpha = 0.35 + 0.3 * Math.sin(G.t * 1.4 + st.tw) + 0.35; ctx.fillStyle = st.tw > 5.2 ? "#ffd98a" : st.tw > 4.4 ? "#9fe8ff" : "#dfe8ff"; const sz = st.s * (st.tw > 5.6 ? 1.9 : 1); ctx.fillRect(st.x, st.y, sz, sz); if (st.tw > 5.6) { ctx.globalAlpha *= 0.5; ctx.fillRect(st.x - sz, st.y + sz / 2 - 0.5, sz * 3, 1); ctx.fillRect(st.x + sz / 2 - 0.5, st.y - sz, 1, sz * 3); } }
  ctx.globalAlpha = 1;
  // constellation lines between discoveries (in discovery order)
  if (G.discoveryOrder.length > 1) { ctx.strokeStyle = "rgba(232,179,75,.28)"; ctx.setLineDash([7, 7]); ctx.lineWidth = 5; ctx.beginPath(); G.discoveryOrder.forEach((id, i) => { const p = POIS.find(q => q.id === id); if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }); ctx.stroke(); ctx.strokeStyle = "rgba(255,217,138,.9)"; ctx.lineWidth = 1.8; ctx.stroke(); ctx.setLineDash([]); for (const id of G.discoveryOrder) { const p = POIS.find(q => q.id === id); ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, 6.29); ctx.fill(); } }
  // pulses
  for (const pu of G.pulses) { ctx.strokeStyle = "rgba(77,215,255," + (1 - pu.r / pu.max) + ")"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(pu.x, pu.y, pu.r, 0, 6.29); ctx.stroke(); }
  // nodes
  for (const n of NODES) { if (dim || n.taken) continue; const bob = Math.sin(G.t * 2 + n.ph) * 3; ctx.fillStyle = n.kind === "fuel" ? PAL.coral : n.kind === "data" ? PAL.teal : PAL.gold; ctx.save(); ctx.translate(n.x, n.y + bob); ctx.rotate(G.t + n.ph); ctx.fillRect(-5, -5, 10, 10); ctx.restore(); }
  if (!dim) {
  drawStation(STATION.x, STATION.y);
  for (const p of POIS) drawPOI(p);
  for (const r of ROCKS) { ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.rot); ctx.fillStyle = "#6d5f4c"; ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, d = r.r * (0.75 + ((i * 37) % 10) / 30); ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * d, Math.sin(a) * d); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  }
  for (const pt of G.particles) { ctx.globalAlpha = Math.max(0, pt.life); ctx.fillStyle = pt.color; ctx.fillRect(pt.x - pt.r / 2, pt.y - pt.r / 2, pt.r, pt.r); } ctx.globalAlpha = 1;
  if (!dim) drawShip();
  ctx.restore();
  if (!dim && G.mode === "space") drawEdgeGuides();
  // interact prompt
  if (!dim && G.mode === "space") {
    let label = null;
    if (distStation() < 90) label = G.cores >= 3 && G.discoveryOrder.length >= 8 ? "[E] Dock — COMPLETE THE CHART" : "[E] Dock at Port Meridian — refuel & repair";
    else { const p = nearestPOI(110); if (p) label = p.landable ? "[E] Land on " + p.name : "[E] Survey " + p.name; }
    if (label) { ctx.fillStyle = "rgba(11,16,32,.9)"; const wpx = ctx.measureText(label).width + 30; ctx.font = "700 14px ui-monospace, monospace"; const w2 = ctx.measureText(label).width + 30; ctx.fillRect(VIEW_W / 2 - w2 / 2, H - 108, w2, 32); ctx.strokeStyle = PAL.gold; ctx.strokeRect(VIEW_W / 2 - w2 / 2, H - 108, w2, 32); ctx.fillStyle = PAL.ivory; ctx.textAlign = "center"; ctx.fillText(label, VIEW_W / 2, H - 87); ctx.textAlign = "left"; }
  }
}
function drawEdgeGuides() {
  // decorative chart frame
  ctx.strokeStyle = "rgba(232,179,75,.8)"; ctx.lineWidth = 2;
  const L = 22, m = 8;
  for (const [cx, cy, dx, dy] of [[m, TOP + m, 1, 1], [VIEW_W - m, TOP + m, -1, 1], [m, H - m, 1, -1], [VIEW_W - m, H - m, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(cx + dx * L, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + dy * L); ctx.stroke();
  }
  // off-screen target arrows: nearest world, nearest star core, home
  const s = G.ship;
  const targets = [];
  const np = nearestPOI(1e9); if (np) targets.push({ x: np.x, y: np.y, name: np.name, color: PAL.gold });
  const core = POIS.filter(p => p.core && !G.coresTaken[p.id]).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
  if (core && core !== np) targets.push({ x: core.x, y: core.y, name: "★ " + core.name, color: PAL.magenta });
  targets.push({ x: STATION.x, y: STATION.y, name: "Port Meridian", color: PAL.teal });
  for (const t of targets) {
    const sx = t.x - G.cam.x, sy = t.y - G.cam.y + TOP;
    if (sx > -40 && sx < VIEW_W + 40 && sy > TOP - 40 && sy < H + 40) continue;
    const cx = VIEW_W / 2, cy = TOP + (H - TOP) / 2;
    const ang = Math.atan2(sy - cy, sx - cx);
    const ex = Math.max(34, Math.min(VIEW_W - 34, sx)), ey = Math.max(TOP + 30, Math.min(H - 26, sy));
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang);
    ctx.fillStyle = t.color; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-9, -8); ctx.lineTo(-9, 8); ctx.closePath(); ctx.fill(); ctx.restore();
    const d = Math.max(0, Math.round(Math.hypot(t.x - s.x, t.y - s.y)));
    ctx.fillStyle = t.color; ctx.font = "700 10px ui-monospace, monospace"; ctx.textAlign = "center";
    const lx = Math.max(86, Math.min(VIEW_W - 86, ex));
    const ly = ey > H - 60 ? ey - 18 : ey + 22;
    ctx.fillText(t.name + " " + d + "u", lx, ly); ctx.textAlign = "left";
  }
}
function drawStation(x, y) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(G.t * 0.12);
  ctx.strokeStyle = PAL.teal; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 20, 0, 6.29); ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillStyle = PAL.teal; ctx.fillRect(34, -4, 20, 8); }
  ctx.restore();
  label(x, y - 66, "PORT MERIDIAN — HOME", PAL.teal);
}
function label(x, y, text, color) { ctx.font = "700 13px Georgia, serif"; const w = ctx.measureText(text).width; ctx.fillStyle = "rgba(11,16,32,.72)"; ctx.fillRect(x - w / 2 - 7, y - 10, w + 14, 20); ctx.fillStyle = color; ctx.textAlign = "center"; ctx.fillText(text, x, y + 4); ctx.textAlign = "left"; }
function drawPOI(p) {
  const known = G.discovered[p.id];
  // atmosphere halo + beacon so every destination reads at a glance
  const halo = ctx.createRadialGradient(p.x, p.y, p.r * 0.6, p.x, p.y, p.r * 1.75);
  halo.addColorStop(0, p.pal[0] + "3d"); halo.addColorStop(1, p.pal[0] + "00");
  ctx.fillStyle = halo; ctx.fillRect(p.x - p.r * 1.8, p.y - p.r * 1.8, p.r * 3.6, p.r * 3.6);
  const pulse = 1 + Math.sin(G.t * 2.4 + p.x) * 0.12;
  ctx.strokeStyle = known ? "rgba(232,179,75,.5)" : "rgba(77,215,255,.65)";
  ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, (p.r + 26) * pulse, 0, 6.29); ctx.stroke();
  if (p.core && !G.coresTaken[p.id]) { ctx.strokeStyle = "rgba(255,77,126,.8)"; ctx.beginPath(); ctx.arc(p.x, p.y, (p.r + 44) * (1 + Math.sin(G.t * 3.2) * 0.08), 0, 6.29); ctx.stroke(); }
  ctx.save(); ctx.translate(p.x, p.y);
  if (p.pattern === "rings" || p.pattern === "stripes" || p.pattern === "lava" || p.pattern === "ice" || p.pattern === "spores") {
    // planet body with pattern, clipped
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 6.29); ctx.clip();
    const g = ctx.createLinearGradient(-p.r, -p.r, p.r, p.r); g.addColorStop(0, p.pal[2]); g.addColorStop(0.45, p.pal[0]); g.addColorStop(1, p.pal[1]); ctx.fillStyle = g; ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
    ctx.globalAlpha = 0.35; ctx.fillStyle = p.pal[1];
    if (p.pattern === "stripes") { for (let i = -3; i < 4; i++) ctx.fillRect(-p.r, i * p.r / 3.4 - 7, p.r * 2, 13); }
    if (p.pattern === "spores") { const rr = mulberry(p.x); for (let i = 0; i < 46; i++) { ctx.beginPath(); ctx.arc(-p.r + rr() * p.r * 2, -p.r + rr() * p.r * 2, 3 + rr() * 9, 0, 6.29); ctx.fill(); } }
    if (p.pattern === "ice") { ctx.strokeStyle = p.pal[1]; ctx.lineWidth = 2; const rr = mulberry(p.y); for (let i = 0; i < 9; i++) { ctx.beginPath(); let x0 = -p.r + rr() * p.r * 2, y0 = -p.r + rr() * p.r; ctx.moveTo(x0, y0); ctx.lineTo(x0 + 26 - rr() * 52, y0 + 30 + rr() * 40); ctx.stroke(); } }
    if (p.pattern === "lava") { ctx.strokeStyle = p.pal[1]; ctx.lineWidth = 3; ctx.globalAlpha = 0.9; const rr = mulberry(p.x + p.y); for (let i = 0; i < 8; i++) { ctx.beginPath(); let x0 = -p.r + rr() * p.r * 1.6, y0 = -p.r + rr() * p.r * 1.6; ctx.moveTo(x0, y0); for (let j = 0; j < 3; j++) { x0 += 20 - rr() * 40; y0 += 18 - rr() * 30; ctx.lineTo(x0, y0); } ctx.stroke(); } ctx.globalAlpha = 0.35; }
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 6.29); ctx.stroke();
    // shadow crescent
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 6.29); ctx.clip(); ctx.fillStyle = "rgba(5,8,18,.34)"; ctx.beginPath(); ctx.arc(p.r * 0.55, p.r * 0.3, p.r * 1.02, 0, 6.29); ctx.fill(); ctx.restore();
    if (p.pattern === "rings") { ctx.strokeStyle = "rgba(244,227,187,.85)"; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, 6, p.r * 1.55, p.r * 0.36, -0.22, 0, 6.29); ctx.stroke(); ctx.strokeStyle = "rgba(232,179,75,.5)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 6, p.r * 1.8, p.r * 0.44, -0.22, 0, 6.29); ctx.stroke(); }
  } else if (p.pattern === "rift") {
    const pulse = 1 + Math.sin(G.t * 2.2) * 0.07; ctx.scale(pulse, pulse);
    for (let i = 3; i > 0; i--) { ctx.strokeStyle = p.pal[0]; ctx.globalAlpha = 0.22 * i; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, p.r * i / 3, p.r * 0.42 * i / 3, G.t * 0.25 * (i % 2 ? 1 : -1), 0, 6.29); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = p.pal[2]; ctx.beginPath(); ctx.arc(0, 0, 7, 0, 6.29); ctx.fill();
  } else if (p.pattern === "hulk") {
    ctx.rotate(0.5); ctx.fillStyle = p.pal[1]; ctx.fillRect(-52, -14, 104, 28); ctx.fillStyle = p.pal[0]; ctx.fillRect(-20, -24, 44, 48); ctx.fillStyle = p.pal[2]; for (let i = 0; i < 4; i++) ctx.fillRect(-44 + i * 22, -4, 7, 7); ctx.rotate(-0.5);
  } else if (p.pattern === "comet") {
    const grd = ctx.createLinearGradient(0, 0, -190, -60); grd.addColorStop(0, "rgba(223,233,238,.75)"); grd.addColorStop(1, "rgba(223,233,238,0)"); ctx.fillStyle = grd; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(-200, -66); ctx.lineTo(-200, 26); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.pal[0]; ctx.beginPath(); ctx.arc(0, 0, p.r * 0.55, 0, 6.29); ctx.fill();
  }
  ctx.restore();
  // name / signal
  if (known) label(p.x, p.y - p.r - 22, p.name.toUpperCase() + (p.core && !G.coresTaken[p.id] ? "  ★ CORE" : ""), p.core && !G.coresTaken[p.id] ? PAL.magenta : PAL.ivory);
  else if (p._pinged && G.time - p._pinged < 14) label(p.x, p.y - p.r - 22, "? UNCHARTED SIGNAL", PAL.teal);
}
function drawShip() {
  const s = G.ship;
  // survey halo so the ship pops against any sky
  const halo = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, 52);
  halo.addColorStop(0, "rgba(255,150,90,.38)"); halo.addColorStop(1, "rgba(255,150,90,0)");
  ctx.fillStyle = halo; ctx.fillRect(s.x - 54, s.y - 54, 108, 108);
  ctx.strokeStyle = "rgba(244,227,187,.55)"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(s.x, s.y, 30 + Math.sin(G.t * 3) * 2.5, 0, 6.29); ctx.stroke();
  // engine ribbon
  const spd = Math.hypot(s.vx, s.vy);
  if (spd > 24) { ctx.strokeStyle = "rgba(255,106,77,.75)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.34, s.y - s.vy * 0.34); ctx.stroke(); ctx.strokeStyle = "rgba(255,217,138,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.22, s.y - s.vy * 0.22); ctx.stroke(); }
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.ang); ctx.scale(1.3, 1.3);
  ctx.fillStyle = "#f2f4f8"; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-12, -11); ctx.lineTo(-6, 0); ctx.lineTo(-12, 11); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.coral; ctx.beginPath(); ctx.moveTo(-12, -11); ctx.lineTo(-18, -16); ctx.lineTo(-8, -3); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-12, 11); ctx.lineTo(-18, 16); ctx.lineTo(-8, 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.teal; ctx.beginPath(); ctx.arc(6, 0, 4, 0, 6.29); ctx.fill();
  ctx.restore();
  label(s.x, s.y - 44, "SURVEY SHIP", PAL.coral);
}

function drawSurface() {
  const s = G.surf, p = s.poi;
  const camX = Math.max(0, Math.min(s.w - VIEW_W, s.rover.x - VIEW_W / 2));
  const camY = Math.max(0, Math.min(s.h - (H - TOP), s.rover.y - (H - TOP) / 2));
  ctx.save(); ctx.beginPath(); ctx.rect(0, TOP, VIEW_W, H - TOP); ctx.clip(); ctx.translate(-camX, -camY + TOP);
  ctx.fillStyle = p.pal[1]; ctx.fillRect(0, 0, s.w, s.h);
  ctx.fillStyle = "rgba(24,14,8,.38)"; ctx.fillRect(0, 0, s.w, s.h);
  ctx.fillStyle = p.pal[0];
  for (const f of s.features) { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r, f.r * 0.6, f.a, 0, 6.29); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (p.pattern === "lava") { ctx.strokeStyle = "#ff5a2e"; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 180 * i + 90); ctx.bezierCurveTo(500, 180 * i + 40, 1000, 180 * i + 150, 1600, 180 * i + 80); ctx.stroke(); } }
  if (p.pattern === "spores") { ctx.fillStyle = "#bfe8c9"; for (const f of s.features) { ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(f.x, f.y, 3, 0, 6.29); ctx.fill(); } ctx.globalAlpha = 1; }
  // landing pad
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3; ctx.strokeRect(110, 950, 100, 100); ctx.fillStyle = PAL.gold; ctx.font = "700 12px ui-monospace, monospace"; ctx.textAlign = "center"; ctx.fillText("LANDING PAD", 160, 940); ctx.fillText("[E] LIFT OFF", 160, 1070); ctx.textAlign = "left";
  ctx.fillStyle = "#f2f4f8"; ctx.save(); ctx.translate(160, 900); ctx.rotate(-0.4); ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-12, -10); ctx.lineTo(-12, 10); ctx.closePath(); ctx.fill(); ctx.restore();
  // nodes
  for (const n of s.nodes) { if (n.taken) continue; const bob = Math.sin(G.t * 3 + n.x) * 3; ctx.fillStyle = n.kind === "core" ? PAL.magenta : PAL.green; ctx.save(); ctx.translate(n.x, n.y + bob); ctx.rotate(Math.PI / 4); const sz = n.kind === "core" ? 15 : 10; ctx.fillRect(-sz / 2, -sz / 2, sz, sz); ctx.restore(); label(n.x, n.y - 24, n.kind === "core" ? "★ STAR CORE — [E]" : "SAMPLE — [E]", n.kind === "core" ? PAL.magenta : PAL.green); }
  // rover
  const r = s.rover; ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.ang);
  ctx.fillStyle = "#f4e3bb"; ctx.fillRect(-16, -11, 32, 22); ctx.fillStyle = PAL.coral; ctx.fillRect(2, -7, 12, 14);
  ctx.fillStyle = "#20263a"; [-14, 0, 14].forEach(dx => { ctx.beginPath(); ctx.arc(dx, -13, 5, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.arc(dx, 13, 5, 0, 6.29); ctx.fill(); });
  ctx.restore();
  label(r.x, r.y - 30, "ROVER — " + p.name.toUpperCase(), PAL.ivory);
  for (const pt of G.particles) { ctx.fillStyle = pt.color; ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4); }
  ctx.restore();
  ctx.fillStyle = "rgba(11,16,32,.85)"; ctx.fillRect(14, TOP + 12, 430, 30); ctx.strokeStyle = PAL.gold; ctx.strokeRect(14, TOP + 12, 430, 30);
  ctx.fillStyle = PAL.ivory; ctx.font = "13px Georgia, serif"; ctx.fillText("SURFACE SURVEY — " + p.name + " · collect samples, return to pad", 26, TOP + 31);
}
function drawChart() {
  ctx.fillStyle = "rgba(8,12,26,.94)"; ctx.fillRect(24, TOP + 20, VIEW_W - 48, H - TOP - 44);
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1.5; ctx.strokeRect(24, TOP + 20, VIEW_W - 48, H - TOP - 44);
  ctx.fillStyle = PAL.gold; ctx.font = "700 17px Georgia, serif"; ctx.fillText("SECTOR CHART — THE VEIL", 46, TOP + 52);
  const ox = 46, oy = TOP + 70, mw = VIEW_W - 92, mh = H - TOP - 120;
  const sx = v => ox + v / WORLD.w * mw, sy = v => oy + v / WORLD.h * mh;
  ctx.strokeStyle = "rgba(232,179,75,.6)"; ctx.setLineDash([7, 7]); ctx.beginPath();
  G.discoveryOrder.forEach((id, i) => { const p = POIS.find(q => q.id === id); if (i === 0) ctx.moveTo(sx(p.x), sy(p.y)); else ctx.lineTo(sx(p.x), sy(p.y)); }); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = PAL.teal; ctx.fillRect(sx(STATION.x) - 4, sy(STATION.y) - 4, 8, 8);
  ctx.font = "10px ui-monospace, monospace"; ctx.fillText("PORT MERIDIAN", sx(STATION.x) + 8, sy(STATION.y) + 3);
  for (const p of POIS) { const known = G.discovered[p.id]; ctx.fillStyle = known ? PAL.gold : "rgba(190,200,230,.4)"; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), known ? 5 : 3, 0, 6.29); ctx.fill(); if (known) { ctx.fillStyle = PAL.ivory; ctx.fillText(p.name, sx(p.x) + 9, sy(p.y) + 3); } }
  ctx.fillStyle = PAL.coral; ctx.beginPath(); ctx.arc(sx(G.ship.x), sy(G.ship.y), 4, 0, 6.29); ctx.fill();
  ctx.fillStyle = PAL.dim; ctx.font = "12px Georgia, serif"; ctx.fillText("Press M to close the chart.", 46, TOP + 52 + mh + 34);
}
function drawTitle() {
  ctx.fillStyle = "rgba(7,10,22,.55)"; ctx.fillRect(0, TOP, VIEW_W, H - TOP);
  // big ringed planet motif, right side of title area drawn in world already; add emblem
  ctx.save(); ctx.translate(468, 250);
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 74, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 8, 118, 26, -0.22, 0, 6.29); ctx.stroke();
  ctx.fillStyle = PAL.coral; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "rgba(232,179,75,.6)"; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(0, 0, 52, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  ctx.textAlign = "center";
  ctx.fillStyle = PAL.gold; ctx.font = "13px ui-monospace, monospace"; ctx.fillText("A  S U R V E Y  O F  T H E  U N C H A R T E D", 468, 392);
  ctx.fillStyle = PAL.ivory; ctx.font = "700 64px Georgia, serif"; ctx.fillText("STARDRAFT", 468, 452);
  ctx.fillStyle = PAL.coral; ctx.fillRect(268, 472, 400, 3);
  ctx.fillStyle = "#cdd6ee"; ctx.font = "17px Georgia, serif";
  ctx.fillText("Chart the Veil. Recover 3 Star Cores. Come home with the ink dry.", 468, 510);
  ctx.font = "14px Georgia, serif"; ctx.fillStyle = PAL.dim;
  ctx.fillText("WASD / Arrows — fly    ·    Space or Click — scan    ·    E — land, survey, dock    ·    M — sector chart", 468, 544);
  ctx.fillStyle = PAL.gold; ctx.font = "700 19px Georgia, serif";
  ctx.fillText("CLICK OR PRESS ENTER TO BEGIN THE SURVEY", 468, 606 + Math.sin(G.t * 3) * 2);
  ctx.textAlign = "left";
}
function drawEnd() {
  ctx.fillStyle = "rgba(7,10,22,.78)"; ctx.fillRect(0, TOP, W, H - TOP);
  ctx.textAlign = "center";
  ctx.fillStyle = G.endKind === "win" ? PAL.gold : PAL.coral; ctx.font = "700 46px Georgia, serif";
  ctx.fillText(G.endKind === "win" ? "THE VEIL IS CHARTED" : "EXPEDITION LOST", W / 2, 250);
  ctx.fillStyle = PAL.ivory; ctx.font = "18px Georgia, serif";
  if (G.endWhy) ctx.fillText(G.endWhy, W / 2, 292);
  ctx.font = "16px ui-monospace, monospace"; ctx.fillStyle = "#cdd6ee";
  ctx.fillText("DISCOVERIES  " + G.discoveryOrder.length + " / " + POIS.length, W / 2, 348);
  ctx.fillText("STAR CORES  " + G.cores + " / 3      SAMPLES  " + G.res.samples + "      DATA  " + G.res.data + "      CREDITS  " + G.res.credits, W / 2, 380);
  ctx.fillStyle = PAL.gold; ctx.font = "700 26px ui-monospace, monospace"; ctx.fillText("FINAL SCORE  " + G.endScore, W / 2, 432);
  ctx.fillStyle = PAL.dim; ctx.font = "15px Georgia, serif"; ctx.fillText("Press R to chart it again.", W / 2, 486);
  ctx.textAlign = "left";
}

// Screenshot composition: ?shot=1 seeds a mid-expedition moment —
// ship beside Aurelia Prime, chart lines drawn, journal filled,
// resources numeric on the HUD. Used only to capture screenshots.
(function () {
  if (!/[?&]shot=1/.test(location.search)) return;
  newGame(); G.mode = "space"; G.time = 754;
  const order = ["comet-sable", "cinder-vex", "velis-mora", "veil-rift"];
  for (const id of order) { const p = POIS.find(q => q.id === id); G.discovered[id] = true; G.discoveryOrder.push(id); }
  G.cores = 1; G.coresTaken["cinder-vex"] = true;
  G.res = { fuel: 68, energy: 74, hull: 92, samples: 7, data: 11, credits: 85 };
  G.ship.x = 3065; G.ship.y = 955; G.ship.ang = -0.55; G.ship.vx = 120; G.ship.vy = -62;
  const ap = POIS[0]; G.discovered[ap.id] = true; G.discoveryOrder.push(ap.id);
  G.log = [
    { t: 754, text: "CATALOGUED — Aurelia Prime. A ringed giant with a warm halo. Survey beacons sing in thirds.", kind: "find" },
    { t: 701, text: "STAR CORE recovered at Cinder Vex (1/3).", kind: "core" },
    { t: 655, text: "CATALOGUED — The Veil Rift. A tear in local space. A star core turns inside it.", kind: "find" },
    { t: 590, text: "Sample sealed on Velis Mora. Total samples: 7.", kind: "find" },
    { t: 512, text: "Scan pulse: 2 uncharted signals in range.", kind: "scan" },
    { t: 430, text: "CATALOGUED — Velis Mora. A forest world of glowing spore drifts.", kind: "find" }
  ];
  G.pulses.push({ x: G.ship.x, y: G.ship.y, r: 210, max: 680 });
})();

// Surface composition: ?shot=2 lands the rover on Aurelia Prime.
(function () {
  if (!/[?&]shot=2/.test(location.search)) return;
  newGame(); G.mode = "space"; G.time = 402;
  const ap = POIS[0];
  G.discovered[ap.id] = true; G.discoveryOrder.push(ap.id);
  G.res = { fuel: 81, energy: 66, hull: 100, samples: 4, data: 3, credits: 20 };
  landOn(ap);
  const s = G.surf, n0 = s.nodes[0];
  s.rover.x = n0.x - 120; s.rover.y = n0.y + 70; s.rover.ang = -0.6;
  G.log = [
    { t: 402, text: "Landed on Aurelia Prime. Amber dunes, glass rivers.", kind: "sys" },
    { t: 388, text: "CATALOGUED — Aurelia Prime. A ringed giant with a warm halo.", kind: "find" },
    { t: 300, text: "Scan pulse: 1 uncharted signal in range.", kind: "scan" }
  ];
})();
