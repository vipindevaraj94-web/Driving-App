/* Vorfahrt: German street kit.
   Procedural textures, buildings (Altbau, post-war, brick, Fachwerk, 1970s), roofs, shops,
   paving, kerbs and street furniture. All geometry is batched by material so a whole town
   draws in a few dozen calls. Loaded before the main script and uses its globals
   (T, LM, BM, GQ, lin, cvs, specks, nrm, leafGeo, R3) at call time only. */
(function () {
'use strict';
const VFC = window.VFC = {};
let T, LM, BM, GQ, lin, cvs, specks, nrm, leafGeo; /* injected by the main script */
VFC.use = o => { ({ T, LM, BM, GQ, lin, cvs, specks, nrm, leafGeo } = o); };
const rng = seed => { let s = (seed >>> 0) % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
VFC.rng = rng;
VFC.rec = null; /* when an array, buildings/trees/lawns/hedges are logged here for the 2D map */
const FONT = '"Barlow Semi Condensed","Inter",Arial,sans-serif';

/* ---------------- textures (made once, kept across scenes) ---------------- */
let TX = null;
function grain(g, w, h, n, a, sz) { specks(g, w, h, n, a, sz || 1); }
function shadeRect(g, x, y, w, h, base, hi, lo, b) {
  g.fillStyle = base; g.fillRect(x, y, w, h);
  g.fillStyle = hi; g.fillRect(x, y, w, b); g.fillRect(x, y, b, h);
  g.fillStyle = lo; g.fillRect(x, y + h - b, w, b); g.fillRect(x + w - b, y, b, h);
}
/* one window: glass with frame, mullion and transom; variant v adds curtains / shutters */
function windowAt(g, x, y, w, h, v, frame, opt) {
  opt = opt || {};
  const gr = g.createLinearGradient(x, y, x + w, y + h);
  gr.addColorStop(0, '#5d6d7a'); gr.addColorStop(.45, '#2a3540'); gr.addColorStop(1, '#1b232b');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(210,225,240,.16)'; g.beginPath(); g.moveTo(x, y + h * .55); g.lineTo(x + w * .55, y); g.lineTo(x + w * .8, y); g.lineTo(x, y + h * .85); g.fill();
  if (v % 5 === 1) { g.fillStyle = 'rgba(235,232,222,.9)'; g.fillRect(x + 2, y + 2, w * .22, h - 4); g.fillRect(x + w - 2 - w * .22, y + 2, w * .22, h - 4); }
  if (v % 5 === 2) { g.fillStyle = 'rgba(240,238,230,.75)'; g.fillRect(x + 2, y + h * .35, w - 4, h * .65 - 2); }
  if (v % 5 === 3 && !opt.noShutter) { const sh = h * (.3 + (v % 3) * .15); g.fillStyle = '#9a9a96'; g.fillRect(x, y, w, sh); g.fillStyle = 'rgba(0,0,0,.22)'; for (let yy = y + 3; yy < y + sh; yy += 4) g.fillRect(x, yy, w, 1); }
  g.fillStyle = frame; const f = Math.max(3, w * .07);
  g.fillRect(x, y, w, f); g.fillRect(x, y + h - f, w, f); g.fillRect(x, y, f, h); g.fillRect(x + w - f, y, f, h);
  if (!opt.single) g.fillRect(x + w / 2 - f / 2, y + (opt.transom ? h * .28 : 0), f, h - (opt.transom ? h * .28 : 0));
  if (opt.transom) g.fillRect(x, y + h * .28 - f / 2, w, f);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + f, y + f, w - 2 * f, 2);
}
function texAlt() { /* Gründerzeit Altbau: 2 bays x 2 floors */
  return cvs(512, 512, (g) => {
    g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, 512, 512); grain(g, 512, 512, 9000, .07, 2);
    for (let fy = 0; fy < 2; fy++) for (let bx = 0; bx < 2; bx++) {
      const x0 = bx * 256, y0 = fy * 256, ww = 92, wh = 150, wx = x0 + 128 - ww / 2, wy = y0 + 58;
      /* floor band (Gesims) */
      g.fillStyle = '#e9e9e9'; g.fillRect(x0, y0 + 228, 256, 14); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x0, y0 + 242, 256, 5);
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x0, y0 + 247, 256, 6);
      /* surround */
      shadeRect(g, wx - 14, wy - 12, ww + 28, wh + 22, '#ececec', '#fafafa', '#b9b9b9', 3);
      /* hood: pediment on lower floor, straight cornice on upper */
      if (fy === 1) { g.fillStyle = '#f2f2f2'; g.beginPath(); g.moveTo(wx - 22, wy - 16); g.lineTo(wx + ww / 2, wy - 46); g.lineTo(wx + ww + 22, wy - 16); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(wx - 22, wy - 16, ww + 44, 4); }
      else { g.fillStyle = '#f4f4f4'; g.fillRect(wx - 22, wy - 32, ww + 44, 16); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(wx - 20, wy - 16, ww + 40, 4); g.fillStyle = '#dcdcdc'; g.fillRect(wx + ww / 2 - 10, wy - 30, 20, 14); }
      /* sill */
      g.fillStyle = '#f4f4f4'; g.fillRect(wx - 18, wy + wh + 6, ww + 36, 9); g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(wx - 16, wy + wh + 15, ww + 32, 5);
      /* apron panel under the sill */
      g.fillStyle = '#d9d9d9'; g.fillRect(wx + 6, wy + wh + 22, ww - 12, 14); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(wx + 6, wy + wh + 34, ww - 12, 2);
      windowAt(g, wx, wy, ww, wh, fy * 2 + bx + 1 + (fy ? 2 : 0), '#f7f7f5', { transom: true });
    }
  });
}
function texPlain() { /* 1950s plaster block, simple windows, roller shutters */
  return cvs(512, 512, (g) => {
    g.fillStyle = '#d2d2d2'; g.fillRect(0, 0, 512, 512); grain(g, 512, 512, 12000, .08, 2);
    for (let fy = 0; fy < 2; fy++) for (let bx = 0; bx < 2; bx++) {
      const x0 = bx * 256, y0 = fy * 256, ww = 112, wh = 118, wx = x0 + 128 - ww / 2, wy = y0 + 70;
      g.fillStyle = '#b9b9b9'; g.fillRect(wx - 4, wy - 18, ww + 8, 16); /* shutter box */
      g.fillStyle = '#ededed'; g.fillRect(wx - 10, wy + wh, ww + 20, 8); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(wx - 8, wy + wh + 8, ww + 16, 4);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(wx - 4, wy - 4, ww + 8, 4);
      windowAt(g, wx, wy, ww, wh, [3, 0, 1, 2][fy * 2 + bx], '#f2f2f0', {});
    }
  });
}
function texBrick() { /* north German Klinker with white windows and brick arches */
  return cvs(512, 512, (g) => {
    g.fillStyle = '#7d6a60'; g.fillRect(0, 0, 512, 512);
    const R = rng(5);
    for (let y = 0, r = 0; y < 512; y += 8, r++) for (let x = (r % 2) * -11; x < 512; x += 22) {
      const k = R(); g.fillStyle = `rgb(${150 + k * 40 | 0},${62 + k * 22 | 0},${44 + k * 14 | 0})`; g.fillRect(x + 1, y + 1, 20, 6);
    }
    grain(g, 512, 512, 6000, .1, 1);
    for (let fy = 0; fy < 2; fy++) for (let bx = 0; bx < 2; bx++) {
      const x0 = bx * 256, y0 = fy * 256, ww = 100, wh = 136, wx = x0 + 128 - ww / 2, wy = y0 + 64;
      g.fillStyle = '#6f2c20'; g.beginPath(); g.ellipse(wx + ww / 2, wy + 6, ww / 2 + 12, 26, 0, Math.PI, 0); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let a = 0; a <= 12; a++) { const t = Math.PI + a / 12 * Math.PI; g.beginPath(); g.moveTo(wx + ww / 2 + Math.cos(t) * (ww / 2), wy + 6 + Math.sin(t) * 14); g.lineTo(wx + ww / 2 + Math.cos(t) * (ww / 2 + 12), wy + 6 + Math.sin(t) * 26); g.stroke(); }
      g.fillStyle = '#25303a'; g.beginPath(); g.ellipse(wx + ww / 2, wy + 6, ww / 2, 14, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#efefea'; g.fillRect(wx - 8, wy + wh, ww + 16, 9); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(wx - 6, wy + wh + 9, ww + 12, 4);
      windowAt(g, wx, wy + 4, ww, wh - 4, fy * 2 + bx, '#f7f7f5', { transom: true });
    }
    g.fillStyle = '#6a2a1e'; for (const y of [0, 256]) g.fillRect(0, y + 244, 512, 8);
  });
}
function texFach() { /* Fachwerk: dark timber frame, light infill, small windows */
  return cvs(512, 512, (g) => {
    g.fillStyle = '#e6e3dc'; g.fillRect(0, 0, 512, 512); grain(g, 512, 512, 9000, .07, 2);
    const beam = '#4a2f1f', bw = 20;
    const B = (x, y, w, h) => { g.fillStyle = beam; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x, y, w, 2); };
    const D = (x1, y1, x2, y2) => { g.strokeStyle = beam; g.lineWidth = bw - 4; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    for (let fy = 0; fy < 2; fy++) {
      const y0 = fy * 256;
      for (let bx = 0; bx < 2; bx++) {
        const x0 = bx * 256, wx = x0 + 80, wy = y0 + 70, ww = 96, wh = 110;
        if ((fy + bx) % 2 === 0) { D(x0 + 10, y0 + 246, x0 + 70, y0 + 10); D(x0 + 246, y0 + 246, x0 + 186, y0 + 10); }
        else { D(x0 + 10, y0 + 140, x0 + 74, y0 + 246); D(x0 + 246, y0 + 140, x0 + 182, y0 + 246); }
        B(x0 + 66, y0, 14, 256); B(x0 + 176, y0, 14, 256);
        B(x0 + 66, wy - 14, 124, 12); B(x0 + 66, wy + wh + 2, 124, 12);
        windowAt(g, wx, wy, ww, wh, fy * 2 + bx + 1, '#f4f2ea', { noShutter: true, transom: true });
        B(x0, y0, 10, 256); B(x0 + 246, y0, 10, 256);
      }
      B(0, y0 + 236, 512, bw); B(0, y0, 512, 12);
    }
  });
}
function texMod() { /* 1960s/70s block: ribbon windows and coloured spandrels */
  return cvs(512, 512, (g) => {
    g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, 512, 512); grain(g, 512, 512, 9000, .06, 2);
    for (let fy = 0; fy < 2; fy++) {
      const y0 = fy * 256;
      g.fillStyle = '#e8e8e8'; g.fillRect(0, y0 + 168, 512, 88); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y0 + 166, 512, 4);
      for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x, y0 + 170, 2, 86); }
      for (let bx = 0; bx < 2; bx++) windowAt(g, bx * 256 + 14, y0 + 30, 228, 132, fy * 2 + bx + 2, '#e1e1df', { single: false });
    }
  });
}
function texShop() { /* ground floor: 2 shop bays, sign zone on top */
  return cvs(512, 256, (g) => {
    g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 512, 256); grain(g, 512, 256, 4000, .07, 2);
    g.fillStyle = '#6c6c6c'; g.fillRect(0, 226, 512, 30);
    for (let b = 0; b < 2; b++) {
      const x0 = b * 256 + 18, w = 220, y0 = 66, h = 162;
      g.fillStyle = '#2f3336'; g.fillRect(x0 - 6, y0 - 6, w + 12, h + 8);
      const gr = g.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#2c3a45'); gr.addColorStop(1, '#4b4b46'); g.fillStyle = gr; g.fillRect(x0, y0, w, h);
      const R = rng(b + 3); for (let i = 0; i < 14; i++) { g.fillStyle = `hsl(${R() * 360},${30 + R() * 30}%,${35 + R() * 30}%)`; g.fillRect(x0 + 8 + R() * (w - 40), y0 + 70 + R() * 70, 10 + R() * 24, 8 + R() * 18); }
      g.fillStyle = 'rgba(220,235,245,.18)'; g.beginPath(); g.moveTo(x0, y0 + h * .7); g.lineTo(x0 + w * .5, y0); g.lineTo(x0 + w * .7, y0); g.lineTo(x0, y0 + h); g.fill();
      if (b === 0) { g.fillStyle = '#2f3336'; g.fillRect(x0 + 140, y0 - 6, 8, h + 6); g.fillStyle = '#b8bcc0'; g.fillRect(x0 + 152, y0 + 80, 4, 30); }
      g.fillStyle = '#2f3336'; g.fillRect(x0 - 6, y0 + 118, w + 12, 5);
    }
  });
}
function texRes() { /* ground floor of a residential Altbau: rusticated plinth, door, window */
  return cvs(512, 256, (g) => {
    g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, 512, 256); grain(g, 512, 256, 6000, .09, 2);
    g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 30; y < 230; y += 34) g.fillRect(0, y, 512, 3);
    g.fillStyle = '#8b8b86'; g.fillRect(0, 222, 512, 34);
    /* door */
    const dx = 76, dy = 40, dw = 104, dh = 188;
    g.fillStyle = '#e6e6e6'; g.fillRect(dx - 12, dy - 12, dw + 24, dh + 12);
    g.fillStyle = '#5a3a26'; g.fillRect(dx, dy + 40, dw, dh - 40); g.fillStyle = '#2b3640'; g.fillRect(dx, dy, dw, 36);
    g.fillStyle = '#472c1c'; g.fillRect(dx + dw / 2 - 2, dy + 40, 4, dh - 40); for (const yy of [dy + 60, dy + 120]) { g.strokeStyle = '#3a2416'; g.lineWidth = 3; g.strokeRect(dx + 10, yy, dw / 2 - 18, 44); g.strokeRect(dx + dw / 2 + 8, yy, dw / 2 - 18, 44); }
    g.fillStyle = '#c9a94a'; g.fillRect(dx + dw / 2 - 12, dy + 116, 5, 14);
    /* window */
    windowAt(g, 256 + 82, 60, 92, 128, 2, '#f4f4f2', { transom: true });
    g.fillStyle = '#ececec'; g.fillRect(256 + 70, 192, 116, 8);
  });
}
function texDorm() { return cvs(128, 128, (g) => { g.fillStyle = '#d6d6d6'; g.fillRect(0, 0, 128, 128); windowAt(g, 24, 22, 80, 92, 1, '#f6f6f4', {}); }); }
function texRoof() { /* clay tiles, light so vertex colour sets red / anthracite / brown */
  return cvs(512, 512, (g) => {
    g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, 512, 512);
    const R = rng(9);
    for (let r = 0; r < 8; r++) { const y = r * 64, off = (r % 2) * 32;
      for (let x = -off; x < 512; x += 64) { const k = .82 + R() * .3, c = v => Math.min(255, v * k | 0);
        const gr = g.createLinearGradient(0, y, 0, y + 64); gr.addColorStop(0, `rgb(${c(170)},${c(170)},${c(170)})`); gr.addColorStop(.75, `rgb(${c(215)},${c(215)},${c(215)})`); gr.addColorStop(1, `rgb(${c(130)},${c(130)},${c(130)})`);
        g.fillStyle = gr; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 62, y); g.lineTo(x + 62, y + 50); g.quadraticCurveTo(x + 32, y + 66, x + 2, y + 50); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 6, y + 4, 10, 40); }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y + 58, 512, 6); }
    grain(g, 512, 512, 7000, .12, 1);
  });
}
function texPlas() { return cvs(256, 256, (g) => { g.fillStyle = '#cdcdcd'; g.fillRect(0, 0, 256, 256); grain(g, 256, 256, 9000, .09, 2); }); }
function texSlab() { /* grey concrete pavement slabs 40 x 40 cm (2.4 m tile) */
  return cvs(512, 512, (g) => {
    g.fillStyle = '#7f7c76'; g.fillRect(0, 0, 512, 512); const R = rng(17), s = 512 / 6;
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const k = R(), v = 172 + k * 22 | 0; shadeRect(g, x * s + 1.5, y * s + 1.5, s - 3, s - 3, `rgb(${v},${v - 3},${v - 9})`, `rgb(${v + 10},${v + 8},${v + 2})`, `rgb(${v - 22},${v - 24},${v - 28})`, 2);
      if (R() < .12) { g.fillStyle = 'rgba(60,55,45,.12)'; g.beginPath(); g.ellipse(x * s + s * R(), y * s + s * R(), 8 + R() * 18, 6 + R() * 12, R() * 3, 0, 7); g.fill(); } }
    grain(g, 512, 512, 22000, .14, 1);
  });
}
function texSett() { /* small granite setts (Kleinpflaster), 1.6 m tile */
  return cvs(512, 512, (g) => {
    g.fillStyle = '#4b4b49'; g.fillRect(0, 0, 512, 512); const R = rng(23);
    for (let y = 0, r = 0; y < 512; y += 32, r++) for (let x = (r % 2) * -16; x < 512; x += 32) { const v = 118 + R() * 60 | 0, t = R() * 10 - 5 | 0;
      g.fillStyle = `rgb(${v + t},${v},${v - t})`; g.beginPath(); g.roundRect(x + 2 + R() * 2, y + 2 + R() * 2, 26 + R() * 2, 26 + R() * 2, 6); g.fill();
      g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x + 6, y + 5, 14, 3); }
    grain(g, 512, 512, 14000, .14, 1);
  });
}
function texRed() { /* red concrete pavers for cycle paths, 2 m tile */
  return cvs(512, 512, (g) => {
    g.fillStyle = '#5a2f29'; g.fillRect(0, 0, 512, 512); const R = rng(31);
    for (let y = 0, r = 0; y < 512; y += 26, r++) for (let x = (r % 2) * -26; x < 512; x += 52) { const k = R(); g.fillStyle = `rgb(${150 + k * 30 | 0},${66 + k * 16 | 0},${56 + k * 12 | 0})`; g.fillRect(x + 1.5, y + 1.5, 49, 23); }
    grain(g, 512, 512, 14000, .12, 1);
  });
}
function texCurb() { return cvs(256, 64, (g) => { g.fillStyle = '#b4b3ae'; g.fillRect(0, 0, 256, 64); grain(g, 256, 64, 5000, .3, 1); g.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < 256; x += 256) g.fillRect(x, 0, 2, 64); }); }
function texAsph() { /* fine asphalt with aggregate, 4 m tile */
  return cvs(512, 512, (g) => {
    g.fillStyle = '#4a4d51'; g.fillRect(0, 0, 512, 512); const R = rng(41);
    for (let i = 0; i < 40; i++) { const x = R() * 512, y = R() * 512, r = 30 + R() * 90, gr = g.createRadialGradient(x, y, 0, x, y, r); const d = R() < .5; gr.addColorStop(0, d ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    grain(g, 512, 512, 60000, .22, 1); grain(g, 512, 512, 5000, .2, 2);
    for (let i = 0; i < 900; i++) { const v = 130 + R() * 80 | 0; g.fillStyle = `rgba(${v},${v},${v},.45)`; g.fillRect(R() * 512, R() * 512, 1.5, 1.5); }
  });
}
function texLawn() {
  return cvs(512, 512, (g) => {
    g.fillStyle = '#56713e'; g.fillRect(0, 0, 512, 512); const R = rng(51);
    for (let i = 0; i < 30; i++) { const x = R() * 512, y = R() * 512, r = 40 + R() * 90, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, R() < .5 ? 'rgba(120,130,60,.25)' : 'rgba(30,60,20,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 14000; i++) { g.fillStyle = `hsla(${78 + R() * 30},${30 + R() * 25}%,${22 + R() * 22}%,.6)`; g.fillRect(R() * 512, R() * 512, 1.5, 3 + R() * 3); }
  });
}
function texHedge() {
  return cvs(256, 256, (g) => { g.fillStyle = '#2f4a22'; g.fillRect(0, 0, 256, 256); const R = rng(61);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `hsl(${90 + R() * 25},${35 + R() * 20}%,${16 + R() * 22}%)`; g.beginPath(); g.ellipse(R() * 256, R() * 256, 3 + R() * 4, 2 + R() * 3, R() * 3, 0, 7); g.fill(); } });
}
function texField(kind) {
  return cvs(256, 256, (g) => { const R = rng(70 + kind.length);
    const base = { raps: '#c9b92c', wheat: '#c2a35a', plow: '#6a5039', meadow: '#6f8f44', corn: '#5d7a35' }[kind]; g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    if (kind === 'plow') for (let x = 0; x < 256; x += 8) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, 0, 3, 256); g.fillStyle = 'rgba(255,230,200,.08)'; g.fillRect(x + 4, 0, 2, 256); }
    if (kind === 'wheat' || kind === 'corn') for (let x = 0; x < 256; x += 64) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x, 0, 4, 256); }
    for (let i = 0; i < 5000; i++) { const k = R();
      g.fillStyle = kind === 'raps' ? (k < .7 ? `hsla(${52 + R() * 8},85%,${48 + R() * 15}%,.7)` : 'rgba(80,110,40,.5)') : kind === 'plow' ? `rgba(${k < .5 ? 40 : 140},${k < .5 ? 30 : 110},${k < .5 ? 20 : 80},.35)` : kind === 'wheat' ? `hsla(${40 + R() * 10},${45 + R() * 20}%,${45 + R() * 18}%,.6)` : `hsla(${80 + R() * 30},${30 + R() * 25}%,${25 + R() * 20}%,.6)`;
      g.fillRect(R() * 256, R() * 256, 2, 2 + R() * 2); } });
}
function texWall() { /* Autobahn noise barrier panels */
  return cvs(256, 256, (g) => { g.fillStyle = '#8f968c'; g.fillRect(0, 0, 256, 256); grain(g, 256, 256, 6000, .12, 2);
    for (let y = 0; y < 256; y += 16) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, 256, 3); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(0, y + 3, 256, 2); }
    g.fillStyle = '#5c625a'; g.fillRect(0, 0, 10, 256); });
}
const SHOPS = [['Bäckerei Krause', '#f3ead6', '#6b3a1e'], ['Apotheke am Markt', '#ffffff', '#c3141c'], ['Café Lindenblüte', '#2f4f3a', '#f3ead6'], ['Friseur Haarmonie', '#1d1d1f', '#f5f5f5'],
  ['Blumen Becker', '#ffffff', '#2d7a3a'], ['Metzgerei Schulte', '#8b1d1d', '#ffffff'], ['Buchhandlung Seitenweise', '#203a5e', '#f5f1e6'], ['Eiscafé Dolomiti', '#ffffff', '#1d6fb8'],
  ['Optik Brandt', '#f5f5f5', '#222222'], ['Kiosk & Lotto', '#f2c200', '#1d1d1f'], ['Reisebüro Fernweh', '#0f6e8c', '#ffffff'], ['Getränke Hoffmann', '#ffffff', '#0d4f8b'],
  ['Schuhhaus Weber', '#3a2a22', '#f1e2c6'], ['Imbiss am Eck', '#c8461b', '#ffffff'], ['Drogerie Sommer', '#ffffff', '#7a2f8a'], ['Fahrschule Vorfahrt', '#1f5fa8', '#ffffff']];
function texSigns() {
  return cvs(1024, 1024, (g) => { SHOPS.forEach(([t, bg, fg], i) => { const y = i * 64; g.fillStyle = bg; g.fillRect(0, y, 1024, 64); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y + 60, 1024, 4);
    g.fillStyle = fg; g.font = `700 46px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 512, y + 33); }); });
}
function texAwn() { return cvs(256, 64, (g) => { for (let x = 0; x < 256; x += 32) { g.fillStyle = '#f4f4f4'; g.fillRect(x, 0, 16, 64); g.fillStyle = '#9a9a9a'; g.fillRect(x + 16, 0, 16, 64); } g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, 56, 256, 8); }); }
function texPost() { /* Litfaßsäule posters: own designs */
  const P = [['#e94e1b', '#fff', 'STADTFEST', '12. – 14. JUNI'], ['#1b2a4a', '#f2c200', 'JAZZ IM PARK', 'SA 20 UHR'], ['#f4efe3', '#1b1b1b', 'FLOHMARKT', 'JEDEN SONNTAG'], ['#2f7a4a', '#fff', 'THEATER', 'DIE RÄUBER'], ['#f2c200', '#1b1b1b', 'ZIRKUS', 'AB 3. MAI'], ['#7a2f8a', '#fff', 'KINO', 'OPEN AIR'], ['#d8e6ee', '#173a5e', 'VOLKSLAUF', '10 KM'], ['#b31b1b', '#fff', 'KONZERT', 'STADTHALLE']];
  return cvs(1024, 512, (g) => { for (let i = 0; i < 8; i++) { const x = (i % 4) * 256, y = (i / 4 | 0) * 256, [bg, fg, a, b] = P[i]; g.fillStyle = bg; g.fillRect(x, y, 256, 256);
    g.fillStyle = fg; g.globalAlpha = .25; g.beginPath(); g.arc(x + 60 + i * 17 % 120, y + 90, 50 + i * 7 % 30, 0, 7); g.fill(); g.globalAlpha = 1;
    g.font = `800 ${a.length > 8 ? 34 : 44}px ${FONT}`; g.textAlign = 'center'; g.fillText(a, x + 128, y + 150); g.font = `600 24px ${FONT}`; g.fillText(b, x + 128, y + 190);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 254, y, 2, 256); } });
}
function texH() { /* bus stop sign (Haltestelle, Zeichen 224) */
  return cvs(128, 128, (g) => { g.fillStyle = '#1e7a3c'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#f2c200'; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill();
    g.fillStyle = '#1e7a3c'; g.font = `700 82px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', 64, 69); });
}
VFC.tex = function () {
  if (TX) return TX;
  const t = {};
  const mk = (name, c, nk) => { t[name] = c; if (nk) t[name + 'N'] = c; };
  t.c = { alt: texAlt(), plain: texPlain(), brick: texBrick(), fach: texFach(), mod: texMod(), shop: texShop(), res: texRes(), dorm: texDorm(), roof: texRoof(), plas: texPlas(),
    slab: texSlab(), sett: texSett(), red: texRed(), curb: texCurb(), asph: texAsph(), lawn: texLawn(), hedge: texHedge(), sign: texSigns(), awn: texAwn(), post: texPost(), hsign: texH(), wall: texWall(),
    raps: texField('raps'), wheat: texField('wheat'), plow: texField('plow'), meadow: texField('meadow'), corn: texField('corn') };
  t.n = {}; for (const k of ['alt', 'plain', 'brick', 'fach', 'mod', 'shop', 'res', 'roof', 'slab', 'sett', 'red', 'asph']) t.n[k] = nrm(t.c[k], k === 'asph' ? 2.4 : k === 'roof' ? 3 : 1.6);
  TX = t; return t;
};

/* ---------------- materials ---------------- */
/* key: [texture, metres per texture repeat (0 = uv already in tile units), normal?, roughness map?, extra] */
const MAT = {
  alt: ['alt', 0, 1, 1], plain: ['plain', 0, 1, 1], brick: ['brick', 0, 1, 1], fach: ['fach', 0, 1, 1], mod: ['mod', 0, 1, 1], shop: ['shop', 0, 1, 1], res: ['res', 0, 1, 1], dorm: ['dorm', 0, 0, 1],
  roof: ['roof', 2.4, 1, 0, { roughness: .78, side: 'double' }], plas: ['plas', 4, 0, 0, { roughness: .95 }], stone: ['plas', 4, 0, 0, { roughness: .9 }],
  asphalt: ['asph', 4, 1, 0, { roughness: .93 }], slab: ['slab', 2.4, 1, 0, { roughness: .92 }], sett: ['sett', 1.6, 1, 0, { roughness: .9 }], red: ['red', 2, 1, 0, { roughness: .9 }], curb: ['curb', 1, 0, 0, { roughness: .8 }],
  lawn: ['lawn', 4, 0, 0, { roughness: 1 }], hedge: ['hedge', 1.6, 0, 0, { roughness: 1 }], sign: ['sign', 0, 0, 0, { roughness: .5 }], awn: ['awn', 0, 0, 0, { roughness: .9, side: 'double' }],
  post: ['post', 0, 0, 0, { roughness: .7 }], hsign: ['hsign', 0, 0, 0, { roughness: .4 }], wall: ['wall', 4, 0, 0, { roughness: .9 }],
  raps: ['raps', 6, 0, 0, { roughness: 1 }], wheat: ['wheat', 6, 0, 0, { roughness: 1 }], plow: ['plow', 6, 0, 0, { roughness: 1 }], meadow: ['meadow', 6, 0, 0, { roughness: 1 }], corn: ['corn', 6, 0, 0, { roughness: 1 }],
  metal: [null, 0, 0, 0, { roughness: .45, metalness: .6 }], dark: [null, 0, 0, 0, { roughness: .6, metalness: .3 }], paint: [null, 0, 0, 0, { roughness: .6 }],
  wood: [null, 0, 0, 0, { roughness: .8 }], bark: [null, 0, 0, 0, { roughness: 1 }], leaf: [null, 0, 0, 0, { roughness: .85 }],
  glass: [null, 0, 0, 0, { roughness: .05, metalness: .1, transparent: true, opacity: .35 }], lampL: [null, 0, 0, 0, { emissive: 1 }]
};
function makeMat(key) {
  const d = MAT[key], tx = VFC.tex(), ex = Object.assign({}, d[4] || {}), p = { vertexColors: true };
  if (d[0]) {
    const t = new T.CanvasTexture(tx.c[d[0]]); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (d[1]) t.repeat.set(1 / d[1], 1 / d[1]); p.map = t;
    if (d[2] && tx.n[d[0]]) { const n = tx.n[d[0]].clone(); n.needsUpdate = true; n.repeat.copy(t.repeat); p.normalMap = n; p.normalScale = new T.Vector2(.7, .7); }
    if (d[3]) { p.roughnessMap = t; p.roughness = 1; }
  }
  if (ex.side === 'double') { p.side = T.DoubleSide; } delete ex.side;
  if (ex.emissive) { delete ex.emissive; const m = BM({ color: '#fff7e0' }); m.vertexColors = true; return m; }
  Object.assign(p, ex);
  const m = LM(p);
  if (p.transparent) { m.depthWrite = false; }
  return m;
}

/* ---------------- batching ---------------- */
function col3(h) { const c = new T.Color(h); if (GQ.v !== 'low') c.convertSRGBToLinear(); return [c.r, c.g, c.b]; }
const WHITE = '#ffffff';
VFC.batch = function () {
  const B = {}, CC = {};
  const cc = h => CC[h] || (CC[h] = col3(h || WHITE));
  const buf = k => B[k] || (B[k] = { p: [], n: [], u: [], c: [] });
  const K = {
    cc,
    tri(k, a, b, c, ua, ub, uc, n, col) {
      const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      if (!n) { const l = Math.hypot(cr[0], cr[1], cr[2]) || 1; n = [cr[0] / l, cr[1] / l, cr[2] / l]; }
      const o = buf(k), C = cc(col);
      const flip = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] < 0;
      const V = flip ? [[a, ua], [c, uc], [b, ub]] : [[a, ua], [b, ub], [c, uc]];
      for (const [p, u] of V) { o.p.push(p[0], p[1], p[2]); o.n.push(n[0], n[1], n[2]); o.u.push(u[0], u[1]); o.c.push(C[0], C[1], C[2]); }
    },
    /* a,b,c,d = bottom-left, bottom-right, top-right, top-left; uv = [u0,v0,u1,v1]; n = outward normal */
    quad(k, a, b, c, d, uv, n, col) {
      if (n) { const l = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / l, n[1] / l, n[2] / l]; }
      K.tri(k, a, b, c, [uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], n, col);
      K.tri(k, a, c, d, [uv[0], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]], n, col);
    },
    /* merge a three.js geometry (keys: one key or an array by material group) */
    geo(k, geom, m4, col) {
      const g = geom.index ? geom.toNonIndexed() : geom, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
      const nm = new T.Matrix3().getNormalMatrix(m4), v = new T.Vector3();
      const groups = Array.isArray(k) && g.groups.length ? g.groups : [{ start: 0, count: P.count, materialIndex: 0 }];
      for (const gr of groups) {
        const key = Array.isArray(k) ? k[gr.materialIndex] || k[0] : k, o = buf(key), C = cc(Array.isArray(col) ? col[gr.materialIndex] : col);
        for (let i = gr.start; i < gr.start + gr.count; i++) {
          v.fromBufferAttribute(P, i).applyMatrix4(m4); o.p.push(v.x, v.y, v.z);
          if (N) { v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); o.n.push(v.x, v.y, v.z); } else o.n.push(0, 1, 0);
          if (U) o.u.push(U.getX(i), U.getY(i)); else o.u.push(0, 0);
          o.c.push(C[0], C[1], C[2]);
        }
      }
      if (g !== geom) g.dispose();
    },
    /* axis-aligned box in a local frame F (see frame()) */
    box(k, F, x0, x1, y0, y1, z0, z1, col, uvm, faces) {
      const L = F.p, N = F.n, s = uvm || 4, f = faces || 'fbudlr';
      if (f.includes('f')) K.quad(k, L(x0, y0, z0), L(x1, y0, z0), L(x1, y1, z0), L(x0, y1, z0), [x0 / s, y0 / s, x1 / s, y1 / s], N(0, 0, -1), col);
      if (f.includes('b')) K.quad(k, L(x1, y0, z1), L(x0, y0, z1), L(x0, y1, z1), L(x1, y1, z1), [x0 / s, y0 / s, x1 / s, y1 / s], N(0, 0, 1), col);
      if (f.includes('u')) K.quad(k, L(x0, y1, z0), L(x1, y1, z0), L(x1, y1, z1), L(x0, y1, z1), [x0 / s, z0 / s, x1 / s, z1 / s], N(0, 1, 0), col);
      if (f.includes('d')) K.quad(k, L(x0, y0, z1), L(x1, y0, z1), L(x1, y0, z0), L(x0, y0, z0), [x0 / s, z0 / s, x1 / s, z1 / s], N(0, -1, 0), col);
      if (f.includes('l')) K.quad(k, L(x0, y0, z1), L(x0, y0, z0), L(x0, y1, z0), L(x0, y1, z1), [z0 / s, y0 / s, z1 / s, y1 / s], N(-1, 0, 0), col);
      if (f.includes('r')) K.quad(k, L(x1, y0, z0), L(x1, y0, z1), L(x1, y1, z1), L(x1, y1, z0), [z0 / s, y0 / s, z1 / s, y1 / s], N(1, 0, 0), col);
    },
    build(add, opt) {
      opt = opt || {}; const out = [];
      for (const k in B) {
        const o = B[k]; if (!o.p.length) continue;
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(o.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3));
        g.computeBoundingSphere();
        const m = new T.Mesh(g, makeMat(k)); m.receiveShadow = true; m.castShadow = !(opt.noShadow || []).includes(k) && !MAT[k][4]?.transparent;
        if (MAT[k][4] && MAT[k][4].transparent) m.renderOrder = 2;
        add(m); out.push(m); delete B[k];
      }
      return out;
    }
  };
  return K;
};
/* local frame: origin (x,z), along-street unit (ux,uz), into-block unit (ix,iz) */
function frame(x, z, ux, uz, ix, iz, y0) {
  y0 = y0 || 0;
  return {
    p: (a, y, b) => [x + ux * a + ix * b, y0 + y, z + uz * a + iz * b],
    n: (a, y, b) => [ux * a + ix * b, y, uz * a + iz * b]
  };
}
VFC.frame = frame;

/* ---------------- buildings ---------------- */
const STY = {
  alt: { bay: 3.4, fh: 3.6, g: 4.4, fl: [3, 5], cols: ['#efe2c4', '#e8c98c', '#e9bfa6', '#f1e6b8', '#cfdbe0', '#d3dcc4', '#f2efe8', '#e6c9c2', '#dcb28f', '#e2d6c8'] },
  plain: { bay: 3.0, fh: 3.0, g: 3.4, fl: [2, 4], cols: ['#ece6d8', '#e6dcc6', '#d9dcd6', '#efe3c9', '#e3d2c3', '#d6dde2'] },
  brick: { bay: 3.0, fh: 3.1, g: 3.6, fl: [2, 4], cols: [WHITE] },
  fach: { bay: 2.6, fh: 2.8, g: 0, fl: [2, 3], cols: [WHITE, '#f4ecd8', '#f1e9e2'] },
  mod: { bay: 3.2, fh: 3.0, g: 3.4, fl: [4, 6], cols: ['#e4e4de', '#d9e1e6', '#e9dcc8', '#d8e0d0'] }
};
const ROOFC = ['#b4533c', '#a24a34', '#c0603f', '#4c4f55', '#5a4038', '#8f4433'];
VFC.building = function (K, F, w, d, o, R) {
  const s = STY[o.style], st = o.style, col = o.col, fh = s.fh, G = s.g, fl = o.floors, H = G + fl * fh, L = F.p, N = F.n;
  if (VFC.rec) { const q = (a, b) => { const v = L(a, 0, b); return [v[0], v[2]]; };
    VFC.rec.push(o.roof === 'flat' ? { k: 'b', c: o.roofCol, flat: 1, p: [q(0, 0), q(w, 0), q(w, d), q(0, d)] }
      : o.roof === 'gableF' ? { k: 'b', c: o.roofCol, p: [q(-.3, -.45), q(w / 2, -.45), q(w / 2, d + .45), q(-.3, d + .45)], p2: [q(w / 2, -.45), q(w + .3, -.45), q(w + .3, d + .45), q(w / 2, d + .45)] }
      : { k: 'b', c: o.roofCol, p: [q(-.25, -.5), q(w + .25, -.5), q(w + .25, d / 2), q(-.25, d / 2)], p2: [q(-.25, d / 2), q(w + .25, d / 2), q(w + .25, d + .5), q(-.25, d + .5)] }); }
  const bays = Math.max(1, Math.round(w / s.bay)), uB = bays / 2;
  /* front */
  if (st === 'fach') K.quad('fach', L(0, 0, 0), L(w, 0, 0), L(w, H, 0), L(0, H, 0), [0, 0, uB, fl / 2], N(0, 0, -1), col);
  else {
    K.quad(st, L(0, G, 0), L(w, G, 0), L(w, H, 0), L(0, H, 0), [0, 0, uB, fl / 2], N(0, 0, -1), col);
    K.quad(o.shop != null ? 'shop' : 'res', L(0, 0, 0), L(w, 0, 0), L(w, G, 0), L(0, G, 0), [0, 0, uB, 1], N(0, 0, -1), o.shop != null ? '#f0f0f0' : col);
    /* band over the ground floor */
    K.box('stone', F, -.02, w + .02, G - .08, G + .18, -.16, 0, col, 4, 'fudlr');
  }
  /* back and sides carry windows too (visible at row ends and over lower neighbours) */
  const bd = Math.max(1, Math.round(d / s.bay)) / 2;
  K.quad(st === 'fach' ? 'fach' : st, L(w, 0, d), L(0, 0, d), L(0, H, d), L(w, H, d), [0, 0, uB, H / fh / 2], N(0, 0, 1), col);
  K.quad(st === 'fach' ? 'fach' : st, L(0, 0, d), L(0, 0, 0), L(0, H, 0), L(0, H, d), [0, 0, bd, H / fh / 2], N(-1, 0, 0), col);
  K.quad(st === 'fach' ? 'fach' : st, L(w, 0, 0), L(w, 0, d), L(w, H, d), L(w, H, 0), [0, 0, bd, H / fh / 2], N(1, 0, 0), col);
  const rc = o.roofCol;
  if (o.roof === 'flat') {
    K.box('stone', F, -.06, w + .06, H, H + .55, -.08, d + .08, col, 4, 'fbudlr');
    K.quad('stone', L(.3, H + .3, .3), L(w - .3, H + .3, .3), L(w - .3, H + .3, d - .3), L(.3, H + .3, d - .3), [0, 0, w / 4, d / 4], N(0, 1, 0), '#6d6f72');
    if (R() < .6) K.box('stone', F, w * .3, w * .3 + 2.4, H + .3, H + 2.6, d * .4, d * .4 + 2.2, '#c9c9c4', 4, 'fbudlr');
    /* balconies */
    if (st === 'mod') for (let f = 1; f < fl; f++) for (let b = 0; b < bays; b++) if ((b + f) % 2 === 0) { const x0 = b * w / bays + .4, x1 = (b + 1) * w / bays - .4, y = G + (f - 1) * fh;
      K.box('stone', F, x0, x1, y + fh - .02, y + fh + .16, -1.3, 0, '#e8e8e4', 4, 'fbudlr'); K.box('paint', F, x0, x1, y + fh + .16, y + fh + 1.1, -1.32, -1.24, o.accent || col, 4, 'fbulr'); }
    return { H };
  }
  /* cornice */
  K.box('stone', F, -.12, w + .12, H - .3, H + .12, -.4, 0, col, 4, 'fudlr');
  K.box('stone', F, -.12, w + .12, H - .3, H + .12, d, d + .4, col, 4, 'budlr');
  if (o.roof === 'gableF') {
    const rh = (w / 2 + .3) * Math.tan(o.pitch || .9), ov = .45, e = .3 * Math.tan(o.pitch || .9);
    /* gable triangles */
    const v0 = (st === 'fach' ? fl : H / fh) / 2;
    K.tri(st === 'fach' ? 'fach' : st, L(0, H, 0), L(w, H, 0), L(w / 2, H + rh - e, 0), [0, v0], [uB, v0], [uB / 2, v0 + (rh - e) / fh / 2], N(0, 0, -1), col);
    K.tri(st === 'fach' ? 'fach' : st, L(w, H, d), L(0, H, d), L(w / 2, H + rh - e, d), [0, v0], [uB, v0], [uB / 2, v0 + (rh - e) / fh / 2], N(0, 0, 1), col);
    const sl = Math.hypot(w / 2 + .3, rh);
    K.quad('roof', L(-.3, H - e, -ov), L(-.3, H - e, d + ov), L(w / 2, H + rh - e, d + ov), L(w / 2, H + rh - e, -ov), [0, 0, d + 2 * ov, sl], N(-rh, w / 2 + .3, 0), rc);
    K.quad('roof', L(w + .3, H - e, d + ov), L(w + .3, H - e, -ov), L(w / 2, H + rh - e, -ov), L(w / 2, H + rh - e, d + ov), [0, 0, d + 2 * ov, sl], N(rh, w / 2 + .3, 0), rc);
    K.box('stone', F, w / 2 - .12, w / 2 + .12, H + rh - e - .05, H + rh - e + .12, -ov, d + ov, '#5a5a5a', 4, 'fbulr');
    if (R() < .7) K.box('stone', F, w * .62, w * .62 + .55, H + rh * .5, H + rh + .6, d * .55, d * .55 + .55, '#8d5a4a', 4, 'fbulr');
    return { H: H + rh };
  }
  /* eaves-facing gable roof (ridge along the street) */
  const p = o.pitch || .78, ov = .5, rh = (d / 2 + ov) * Math.tan(p), sl = Math.hypot(d / 2 + ov, rh), dy = -ov * Math.tan(p) * 0;
  K.quad('roof', L(-.25, H + dy, -ov), L(w + .25, H + dy, -ov), L(w + .25, H + rh, d / 2), L(-.25, H + rh, d / 2), [0, 0, w + .5, sl], N(0, d / 2 + ov, -rh), rc);
  K.quad('roof', L(w + .25, H + dy, d + ov), L(-.25, H + dy, d + ov), L(-.25, H + rh, d / 2), L(w + .25, H + rh, d / 2), [0, 0, w + .5, sl], N(0, d / 2 + ov, rh), rc);
  const gh = rh * (d / 2) / (d / 2 + ov);
  K.tri('plas', L(0, H, 0), L(0, H, d), L(0, H + gh + rh * ov / (d / 2 + ov), d / 2), [0, 0], [d / 4, 0], [d / 8, rh / 4], N(-1, 0, 0), col);
  K.tri('plas', L(w, H, d), L(w, H, 0), L(w, H + gh + rh * ov / (d / 2 + ov), d / 2), [0, 0], [d / 4, 0], [d / 8, rh / 4], N(1, 0, 0), col);
  K.box('stone', F, -.25, w + .25, H + rh - .05, H + rh + .14, d / 2 - .14, d / 2 + .14, '#5d5f62', 4, 'fbulr');
  /* dormers (Schleppgauben / small gable dormers) */
  if (o.dormers && rh > 3) {
    const k = (d / 2 + ov) / rh, nd = Math.max(1, Math.floor(bays / 2));
    for (let i = 0; i < nd; i++) {
      const xc = w * (i + .5) / nd, hw = .75, y0 = H + .9, zf = -ov + (y0 - H) * k, hh = 1.45, zb = -ov + (y0 + hh + .1 - H) * k;
      K.quad('dorm', L(xc - hw, y0, zf), L(xc + hw, y0, zf), L(xc + hw, y0 + hh, zf), L(xc - hw, y0 + hh, zf), [0, 0, 1, 1], N(0, 0, -1), col);
      K.tri('plas', L(xc - hw, y0, zf), L(xc - hw, y0 + hh, zf), L(xc - hw, y0 + hh, zb), [0, 0], [0, .3], [.3, .3], N(-1, 0, 0), col);
      K.tri('plas', L(xc + hw, y0, zf), L(xc + hw, y0 + hh, zb), L(xc + hw, y0 + hh, zf), [0, 0], [.3, .3], [0, .3], N(1, 0, 0), col);
      K.quad('roof', L(xc - hw - .15, y0 + hh, zf - .25), L(xc + hw + .15, y0 + hh, zf - .25), L(xc + hw + .15, y0 + hh + .25, zb + .2), L(xc - hw - .15, y0 + hh + .25, zb + .2), [0, 0, 2 * hw, zb - zf], N(0, 1, -.15), rc);
    }
  }
  if (R() < .75) { const cx = w * (.2 + R() * .6), cz = d / 2 + .8; K.box('stone', F, cx, cx + .6, H + rh * .5, H + rh + .9, cz, cz + .6, '#8d5a4a', 4, 'fbulr'); K.box('stone', F, cx - .06, cx + .66, H + rh + .9, H + rh + 1.02, cz - .06, cz + .66, '#6f6f6f', 4, 'fbudlr'); }
  /* small wrought-iron balcony on Altbau */
  if (st === 'alt' && fl >= 3 && R() < .55) { const b = Math.floor(bays / 2), x0 = b * w / bays + .25, x1 = (b + 1) * w / bays - .25, y = G + fh;
    K.box('stone', F, x0, x1, y - .05, y + .14, -.9, 0, col, 4, 'fbudlr');
    for (let x = x0 + .05; x < x1; x += .14) K.box('dark', F, x, x + .025, y + .14, y + 1.05, -.88, -.86, '#2a2c2e', 4, 'fblr');
    K.box('dark', F, x0, x1, y + 1.0, y + 1.06, -.92, -.84, '#2a2c2e', 4, 'fbu'); }
  return { H: H + rh };
};
/* shop sign + optional awning on a building's ground floor */
VFC.shopFront = function (K, F, w, idx, R, G) {
  const L = F.p, N = F.n, sw = Math.min(7.5, w - 1.2), sh = Math.min(.55, sw / 16 * 1.25), x0 = (w - sw) / 2, y0 = (G || 4.4) - .95;
  const r = idx % SHOPS.length, v0 = 1 - (r + 1) / 16, v1 = 1 - r / 16;
  K.box('stone', F, x0 - .04, x0 + sw + .04, y0 - .04, y0 + sh + .04, -.12, -.02, '#3a3d40', 4, 'fudlr');
  K.quad('sign', L(x0, y0, -.125), L(x0 + sw, y0, -.125), L(x0 + sw, y0 + sh, -.125), L(x0, y0 + sh, -.125), [0, v0 + .002, 1, v1 - .006], N(0, 0, -1));
  if (R() < .5) { const ac = ['#b23a2e', '#2f6b45', '#2d4f86', '#c77a1d', '#6b4a8a'][Math.floor(R() * 5)], a0 = w * .08, a1 = w * .92, ya = y0 - .25, dpt = 1.3;
    K.quad('awn', L(a0, ya - .75, -dpt), L(a1, ya - .75, -dpt), L(a1, ya, -.02), L(a0, ya, -.02), [0, 0, (a1 - a0) / 2, 1], N(0, dpt, -.75), ac);
    K.quad('awn', L(a0, ya - 1.0, -dpt), L(a1, ya - 1.0, -dpt), L(a1, ya - .75, -dpt), L(a0, ya - .75, -dpt), [0, .7, (a1 - a0) / 2, 1], N(0, 0, -1), ac); }
};
/* a row of attached houses along a street. F = frame at the row start (facade line), len in metres */
VFC.row = function (K, x, z, ux, uz, ix, iz, len, opt) {
  opt = opt || {}; const R = opt.R || rng(opt.seed || 1), mix = opt.mix || { alt: 5, plain: 3, brick: 1, mod: 1 }, out = [];
  const pick = () => { let t = R() * Object.values(mix).reduce((a, b) => a + b, 0); for (const k in mix) { t -= mix[k]; if (t <= 0) return k; } return 'alt'; };
  let a = 0;
  while (a < len - 5) {
    const style = pick(), s = STY[style];
    let w = (opt.minW || 9) + R() * ((opt.maxW || 15) - (opt.minW || 9)); if (len - a - w < 6) w = len - a;
    w = Math.max(s.bay, Math.round(w / s.bay) * s.bay); if (a + w > len + 2) break;
    const d = opt.depth || (11 + R() * 3), floors = s.fl[0] + Math.floor(R() * (s.fl[1] - s.fl[0] + 1)) + (opt.floorsAdd || 0);
    const roof = style === 'mod' ? 'flat' : style === 'fach' ? (R() < .75 ? 'gableF' : 'gable') : style === 'brick' && R() < .4 ? 'gableF' : R() < .12 ? 'flat' : 'gable';
    const F = frame(x + ux * a, z + uz * a, ux, uz, ix, iz, opt.y0 || 0);
    const shop = opt.shops !== false && style !== 'fach' && R() < (opt.shopP == null ? .5 : opt.shopP) ? Math.floor(R() * 1000) : null;
    const o = { style, col: s.cols[Math.floor(R() * s.cols.length)], floors, roof, roofCol: ROOFC[Math.floor(R() * ROOFC.length)], dormers: R() < .6, shop, accent: ['#c65b3c', '#3c6fa0', '#7a9a44', '#d4a73a'][Math.floor(R() * 4)], pitch: roof === 'gableF' ? .95 : .7 + R() * .15 };
    VFC.building(K, F, w, d, o, R);
    if (shop != null) VFC.shopFront(K, F, w, shop, R, s.g);
    else if (style !== 'fach' && R() < .5) { /* entrance steps */ K.box('stone', F, w * .2, w * .2 + 1.6, 0, .16, -.5, 0, '#b0aea8', 2, 'fudlr'); }
    out.push({ a, w, d, style }); a += w;
  }
  return out;
};
/* a single detached house (Einfamilienhaus) with hip-less gable roof */
VFC.house = function (K, x, z, ux, uz, ix, iz, R, o) {
  o = o || {}; const w = o.w || 9 + R() * 3, d = o.d || 8 + R() * 2;
  const F = frame(x, z, ux, uz, ix, iz, o.y0 || 0);
  VFC.building(K, F, w, d, { style: o.style || (R() < .2 ? 'fach' : 'plain'), col: STY.plain.cols[Math.floor(R() * 6)], floors: o.floors || 2, roof: R() < .5 ? 'gableF' : 'gable', roofCol: ROOFC[Math.floor(R() * ROOFC.length)], dormers: R() < .4, pitch: .8 }, R);
  return { w, d };
};

/* ---------------- street furniture ---------------- */
const M4 = () => new T.Matrix4();
const at = (x, y, z, ry, sx, sy, sz) => { const m = M4(); m.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry || 0, 0)), new T.Vector3(sx || 1, sy || 1, sz || 1)); return m; };
VFC.at = at;
const G = {}; /* cached primitive geometries */
const geo = (k, f) => G[k] || (G[k] = f());
VFC.tree = function (K, x, z, s, R, y0, kind, lo) {
  y0 = y0 || 0; s = s || 1;
  if (VFC.rec) VFC.rec.push({ k: 't', x, z, r: (kind === 'fir' ? 1.6 : 1.55) * s, fir: kind === 'fir' });
  if (kind === 'fir') {
    K.geo('bark', geo('fTr', () => new T.CylinderGeometry(.12, .2, 2, 6)), at(x, y0 + 1 * s, z, 0, s, s, s), '#4a3626');
    for (let i = 0; i < 3; i++) K.geo('leaf', geo('fCone', () => new T.ConeGeometry(1.7, 3.4, 8)), at(x, y0 + (2.6 + i * 1.7) * s, z, R() * 3, s * (1 - i * .22), s, s * (1 - i * .22)), ['#2f4a2c', '#2a4429', '#35512f'][i]);
    return;
  }
  K.geo('bark', geo('tr', () => new T.CylinderGeometry(.12, .2, 3.4, 7)), at(x, y0 + 1.7 * s, z, 0, s, s, s), '#5b4632');
  const c = ['#3f6b2c', '#4a7a33', '#567f3a', '#46702f', '#5d8340'][Math.floor(R() * 5)];
  K.geo('leaf', lo ? geo('crownL', () => leafGeo(1.25, true, 1)) : geo('crown', () => leafGeo(1.25, true)), at(x, y0 + 4.6 * s, z, R() * 6, s * (1.15 + R() * .25), s * (1.25 + R() * .3), s * (1.15 + R() * .25)), c);
};
VFC.treeGrate = function (K, x, z, y0) { K.box('dark', frame(x - .7, z - .7, 1, 0, 0, 1, y0 || 0), 0, 1.4, 0, .012, 0, 1.4, '#2b2b2a', 1, 'u'); };
VFC.lamp = function (K, x, z, ax, az, y0) { /* Peitschenleuchte */
  y0 = y0 || 0;
  K.geo('metal', geo('lp', () => new T.CylinderGeometry(.06, .11, 7.6, 8)), at(x, y0 + 3.8, z), '#8c9297');
  const tube = new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0, 7.5, 0), new T.Vector3(0, 8.5, 0), new T.Vector3(1.8, 8.25, 0)), 10, .05, 6);
  const ry = -Math.atan2(az, ax);
  K.geo('metal', tube, at(x, y0, z, ry), '#8c9297'); tube.dispose();
  K.geo('metal', geo('lh', () => new T.BoxGeometry(.8, .14, .34)), at(x + ax * 2.05, y0 + 8.2, z + az * 2.05, ry), '#9aa0a5');
  K.geo('lampL', geo('ll', () => new T.PlaneGeometry(.62, .24).rotateX(Math.PI / 2)), at(x + ax * 2.05, y0 + 8.12, z + az * 2.05, ry));
};
VFC.lantern = function (K, x, z, y0) { /* old-town lantern */
  y0 = y0 || 0;
  K.geo('dark', geo('lnp', () => new T.CylinderGeometry(.05, .09, 3.6, 8)), at(x, y0 + 1.8, z), '#27322b');
  K.geo('dark', geo('lnb', () => new T.CylinderGeometry(.14, .14, .3, 8)), at(x, y0 + .15, z), '#27322b');
  K.geo('lampL', geo('lng', () => new T.CylinderGeometry(.22, .15, .55, 6, 1, true)), at(x, y0 + 3.95, z));
  K.geo('dark', geo('lnc', () => new T.ConeGeometry(.3, .35, 6)), at(x, y0 + 4.38, z), '#27322b');
};
VFC.litfass = function (K, x, z, y0) {
  y0 = y0 || 0;
  K.geo('dark', geo('lfb', () => new T.CylinderGeometry(.66, .7, .35, 20)), at(x, y0 + .17, z), '#2c4636');
  K.geo('post', geo('lfc', () => new T.CylinderGeometry(.6, .6, 2.6, 24, 1, true)), at(x, y0 + 1.65, z, 0));
  K.geo('dark', geo('lft', () => new T.CylinderGeometry(.72, .64, .2, 20)), at(x, y0 + 3.05, z), '#2c4636');
  K.geo('dark', geo('lfd', () => new T.SphereGeometry(.62, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2)), at(x, y0 + 3.15, z, 0, 1, .55, 1), '#2c4636');
  K.geo('dark', geo('lff', () => new T.SphereGeometry(.09, 8, 6)), at(x, y0 + 3.55, z), '#b89b48');
};
VFC.bollard = function (K, x, z, y0) { K.geo('dark', geo('bo', () => new T.CylinderGeometry(.07, .08, .9, 8)), at(x, (y0 || 0) + .45, z), '#3b3f43'); K.geo('paint', geo('bob', () => new T.CylinderGeometry(.075, .075, .08, 8)), at(x, (y0 || 0) + .78, z), '#e8e8e8'); };
VFC.bin = function (K, x, z, y0) { y0 = y0 || 0; K.geo('metal', geo('bnp', () => new T.CylinderGeometry(.04, .04, 1, 6)), at(x, y0 + .5, z), '#6b7075'); K.geo('paint', geo('bn', () => new T.CylinderGeometry(.22, .2, .6, 12)), at(x + .26, y0 + .65, z), '#e07a1f'); };
VFC.bikeRack = function (K, x, z, ux, uz, n, y0) {
  y0 = y0 || 0; const ry = -Math.atan2(uz, ux);
  for (let i = 0; i < (n || 3); i++) K.geo('metal', geo('br', () => new T.TorusGeometry(.4, .03, 6, 12, Math.PI)), at(x + ux * i * .9, y0 + .45, z + uz * i * .9, ry + Math.PI / 2, 1, 1.1, 1), '#9aa0a5');
};
VFC.bench = function (K, x, z, ux, uz, y0) {
  y0 = y0 || 0; const F = frame(x, z, ux, uz, -uz, ux, y0);
  for (const a of [-.75, .75]) K.box('dark', F, a - .04, a + .04, 0, .45, -.25, .25, '#3a3d40', 1);
  K.box('wood', F, -1, 1, .42, .48, -.25, .2, '#8a5a36', 1); K.box('wood', F, -1, 1, .55, .9, .2, .26, '#8a5a36', 1);
};
VFC.glassBins = function (K, x, z, ux, uz, y0) {
  const F = frame(x, z, ux, uz, -uz, ux, y0 || 0); ['#2e6b3a', '#7a5233', '#e2e2dc'].forEach((c, i) => { K.box('paint', F, i * 1.7, i * 1.7 + 1.5, 0, 1.6, 0, 1.4, c, 2); K.box('dark', F, i * 1.7 + .55, i * 1.7 + .95, 1.6, 1.72, .5, .9, '#2a2a2a', 1); });
};
VFC.busStop = function (K, x, z, ux, uz, ix, iz, y0) { /* sign at the kerb, shelter behind */
  y0 = y0 || 0;
  K.geo('metal', geo('bsp', () => new T.CylinderGeometry(.045, .05, 3, 8)), at(x, y0 + 1.5, z), '#8c9297');
  const ry = -Math.atan2(uz, ux) + Math.PI / 2;
  const fy = Math.atan2(ux, uz);
  K.geo('hsign', geo('bsh', () => new T.CircleGeometry(.32, 24)), at(x + ux * .04, y0 + 2.75, z + uz * .04, fy));
  K.geo('hsign', geo('bsh', () => new T.CircleGeometry(.32, 24)), at(x - ux * .04, y0 + 2.75, z - uz * .04, fy + Math.PI));
  K.geo('paint', geo('bst', () => new T.BoxGeometry(.5, .7, .08)), at(x, y0 + 1.6, z, ry), '#f2f2ee');
  void ry;
  const F = frame(x + ux * 1.5 + ix * 1.4, z + uz * 1.5 + iz * 1.4, ux, uz, ix, iz, y0);
  for (const a of [0, 4]) for (const b of [0, 1.5]) K.box('metal', F, a - .05, a + .05, 0, 2.5, b - .05, b + .05, '#7f868c', 1);
  K.box('metal', F, -.2, 4.2, 2.5, 2.62, -.25, 1.7, '#7f868c', 2);
  K.box('glass', F, 0, 4, .1, 2.45, 1.48, 1.52, '#cfe3ea', 1, 'fb');
  K.box('glass', F, -.02, .02, .1, 2.45, 0, 1.5, '#cfe3ea', 1, 'lr');
  K.box('post', F, 3.95, 4.05, .2, 2.35, .05, 1.45, WHITE, 1, 'lr');
  K.box('wood', F, .8, 3.2, .45, .5, 1.0, 1.4, '#8a5a36', 1);
};
VFC.hedge = function (K, x0, z0, x1, z1, h, wdt, y0) {
  if (VFC.rec) VFC.rec.push({ k: 'h', a: [x0, z0], b: [x1, z1], w: wdt || .7 });
  const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l; const F = frame(x0, z0, ux, uz, -uz, ux, y0 || 0);
  K.box('hedge', F, 0, l, 0, h || 1, -(wdt || .7) / 2, (wdt || .7) / 2, '#ffffff', 1.6);
};
VFC.fence = function (K, x0, z0, x1, z1, y0) {
  const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l; const F = frame(x0, z0, ux, uz, -uz, ux, y0 || 0);
  K.box('stone', F, 0, l, 0, .4, -.12, .12, '#bdb8ae', 2);
  for (let a = 0; a < l; a += .12) K.box('dark', F, a, a + .025, .4, 1.1, -.012, .012, '#2c2f31', 1, 'fblr');
  K.box('dark', F, 0, l, 1.05, 1.1, -.03, .03, '#2c2f31', 1, 'fbu');
};
VFC.turbine = function (x, z, h, R) { /* wind turbine: returns {tower group, rotor} as real meshes (rotor spins) */
  const g = new T.Group(), wm = LM({ color: '#f2f3f2', roughness: .5 });
  const tw = new T.Mesh(new T.CylinderGeometry(1.1, 2.2, h, 14), wm); tw.position.y = h / 2; g.add(tw);
  const nac = new T.Mesh(new T.BoxGeometry(6, 3, 3), wm); nac.position.set(-1.5, h + 1, 0); g.add(nac);
  const rot = new T.Group(); rot.position.set(1.8, h + 1, 0); g.add(rot);
  const hub = new T.Mesh(new T.SphereGeometry(1.2, 12, 8), wm); hub.scale.set(1.4, 1, 1); rot.add(hub);
  const bg = new T.BoxGeometry(.4, h * .55, 2.2); bg.translate(0, h * .55 / 2 + .8, 0);
  { const a = bg.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), t = Math.max(0, (y - .8) / (h * .55)); a.setZ(i, a.getZ(i) * (1 - t * .8)); } bg.computeVertexNormals(); }
  for (let i = 0; i < 3; i++) { const b = new T.Mesh(bg, wm); b.rotation.x = i * Math.PI * 2 / 3; rot.add(b); }
  g.position.set(x, 0, z); g.rotation.y = R() * Math.PI * 2; rot.rotation.x = R() * 6;
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  return { g, rot };
};
VFC.church = function (K, x, z, ux, uz, ix, iz, R) {
  const F = frame(x, z, ux, uz, ix, iz, 0);
  VFC.building(K, F, 10, 22, { style: 'plain', col: '#efe7d6', floors: 3, roof: 'gableF', roofCol: '#4c4f55', pitch: 1.0 }, R);
  /* tower */
  const T2 = frame(x + ux * 2.5 - ix * 6, z + uz * 2.5 - iz * 6, ux, uz, ix, iz, 0);
  K.box('plain', T2, 0, 5, 0, 22, 0, 5, '#efe7d6', 3);
  if (VFC.rec) { const q = (a, b) => { const v = T2.p(a, 0, b); return [v[0], v[2]]; }; VFC.rec.push({ k: 'b', c: '#3f6f5e', flat: 1, p: [q(0, 0), q(5, 0), q(5, 5), q(0, 5)] }); }
  K.box('stone', T2, -.2, 5.2, 22, 22.4, -.2, 5.2, '#d8d0bf', 4);
  const L = T2.p, N = T2.n, top = 22.4, sp = 13, c = L(2.5, top + sp, 2.5);
  const P = [L(-.1, top, -.1), L(5.1, top, -.1), L(5.1, top, 5.1), L(-.1, top, 5.1)];
  for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; K.tri('roof', a, b, c, [0, 0], [2, 0], [1, 6], null, '#3f6f5e'); }
  K.box('dark', T2, 2.42, 2.58, top + sp, top + sp + 1.6, 2.42, 2.58, '#b89b48', 1);
  void N;
};

/* ---------------- ground ---------------- */
/* raised paved area from a polygon (world x,z points), kerb faces in granite */
VFC.slab = function (K, pts, h, top, holes) {
  if (VFC.rec && top === 'lawn') VFC.rec.push({ k: 'g', p: pts.map(p => [p[0], p[1]]) });
  const sh = new T.Shape(pts.map(p => new T.Vector2(p[0], -p[1])));
  for (const hp of holes || []) sh.holes.push(new T.Path(hp.map(p => new T.Vector2(p[0], -p[1]))));
  const g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 12 });
  const m = new T.Matrix4().makeRotationX(-Math.PI / 2);
  K.geo([top || 'slab', 'curb'], g, m); g.dispose();
};
VFC.arc = function (cx, cz, r, a0, a1, n) { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return o; };
VFC.SHOPS = SHOPS;
/* merge many static copies of one model (e.g. parked cars) into one mesh per material.
   tpl: {g, paint}; list: [{x, z, ry, col}] */
VFC.mergeCopies = function (tpl, list, add) {
  const g = tpl.g; g.updateMatrixWorld(true); const byMat = new Map(), m4 = new T.Matrix4(), nm = new T.Matrix3(), v = new T.Vector3();
  g.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; const geo0 = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    let e = byMat.get(o.material); if (!e) { e = { p: [], n: [], u: [], c: [] }; byMat.set(o.material, e); }
    const P = geo0.attributes.position, N = geo0.attributes.normal, U = geo0.attributes.uv;
    for (const it of list) {
      m4.makeRotationY(it.ry).setPosition(it.x, 0, it.z).multiply(o.matrixWorld); nm.getNormalMatrix(m4);
      const C = o.material === tpl.paint ? col3(it.col) : [1, 1, 1];
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m4); e.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); e.n.push(v.x, v.y, v.z); e.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); e.c.push(C[0], C[1], C[2]); }
    }
    if (geo0 !== o.geometry) geo0.dispose();
  });
  for (const [mat, e] of byMat) { const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(e.p, 3)); gg.setAttribute('normal', new T.Float32BufferAttribute(e.n, 3)); gg.setAttribute('uv', new T.Float32BufferAttribute(e.u, 2)); gg.setAttribute('color', new T.Float32BufferAttribute(e.c, 3));
    const m = mat.clone(); if (mat.map) m.map = mat.map; m.vertexColors = true; const me = new T.Mesh(gg, m); me.castShadow = me.receiveShadow = true; add(me); }
  g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); } });
};
VFC.geoBox = (w, h, d) => geo('box' + w + '|' + h + '|' + d, () => new T.BoxGeometry(w, h, d));
/* a material for meshes whose uv unit is `unit` metres (ribbons use 4) */
VFC.mat = function (key, unit) {
  const m = makeMat(key), sz = MAT[key][1] || 1;
  for (const t of [m.map, m.normalMap]) if (t) t.repeat.set(unit / sz, unit / sz);
  m.vertexColors = false; return m;
};
})();
