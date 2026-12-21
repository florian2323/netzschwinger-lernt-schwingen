// Zeichnet die Welt von der Seite. Nur Anzeige, keine Spielregeln.
import * as W from './welt.js';

export const PIXEL_JE_METER = 12;
const RAND_OBEN = 30;    // px über der Decke
export const BOT_LINKS = 300; // px: an dieser Stelle steht der verfolgte Bot, die Welt läuft unter ihm durch

export const zahl = (n, stellen = 1) => n.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

// Umrechnung Meter → Pixel für eine Kamera, die bei kameraX (m) am linken Rand beginnt.
export function ansicht(kameraX) {
  return {
    sx: (x) => (x - kameraX) * PIXEL_JE_METER,
    sy: (y) => RAND_OBEN + (W.DECKEN_HOEHE - y) * PIXEL_JE_METER,
  };
}
export const kameraFuer = (x) => x - BOT_LINKS / PIXEL_JE_METER;

// Decke, Lava mit Meter-Marken, Startplattform, Anker. hervorheben: Nummer eines Ankers mit Ring, oder -1.
export function zeichneWelt(g, welt, kameraX, hervorheben = -1) {
  const B = g.canvas.width, H = g.canvas.height;
  const { sx, sy } = ansicht(kameraX);
  g.clearRect(0, 0, B, H);

  g.fillStyle = '#2c3646';
  g.fillRect(0, 0, B, sy(W.DECKEN_HOEHE));

  g.fillStyle = '#7f1d3a'; // Lava: dunkelrot, oben leuchtend rot (kein Orange, Florian 21.12.)
  g.fillRect(0, sy(0), B, H - sy(0));
  g.fillStyle = '#e11d48';
  g.fillRect(0, sy(0), B, 3);
  g.fillStyle = '#fecdd3';
  g.font = '11px system-ui';
  g.textAlign = 'center';
  const abstand = 10;
  for (let m = Math.ceil(kameraX / abstand) * abstand; sx(m) < B; m += abstand) {
    g.fillRect(sx(m), sy(0), 1, 5);
    g.fillText(`${m} m`, sx(m), sy(0) + 17);
  }

  g.fillStyle = '#64748b';
  g.fillRect(sx(-6), sy(W.START_HOEHE), 6 * PIXEL_JE_METER, 6);

  for (let i = 0; i < welt.anker.length; i++) {
    const a = welt.anker[i];
    if (sx(a.x) < -10) continue;
    if (sx(a.x) > B + 10) break;
    g.fillStyle = '#94a3b8';
    g.beginPath(); g.arc(sx(a.x), sy(a.y), 4, 0, 2 * Math.PI); g.fill();
    if (i === hervorheben) {
      g.strokeStyle = '#f472b6aa'; g.lineWidth = 2;
      g.beginPath(); g.arc(sx(a.x), sy(a.y), 9, 0, 2 * Math.PI); g.stroke();
    }
  }
}

// Ein Bot: eigene Spinnen-Figur („Achtauge“): schwarzer Körper, acht lila Beine,
// vorn zwei große und zwei kleine Augen. Die Augenfarbe zeigt die Rolle (rot = Bester, blau = übrige Bots, rosa = Florian).
// Farben: rot, blau, lila, rosa, schwarz, weiß; kein Orange (Florian, 21.12.).
export const FIGUR = { koerper: '#0b0b12', beine: '#7c3aed', rot: '#ef4444', blau: '#38bdf8', rosa: '#f472b6', glanz: '#ffffff' };
const R = 8; // px, Körperradius

function zeichneBeine(g, x, y) {
  g.strokeStyle = FIGUR.beine; g.lineWidth = 1.4; g.lineCap = 'round';
  for (const seite of [-1, 1]) for (let i = 0; i < 4; i++) {
    const w = ((-50 + i * 33) * Math.PI) / 180;
    const c = Math.cos(w) * seite, s = Math.sin(w);
    g.beginPath();
    g.moveTo(x + c * R * 0.9, y + s * R * 0.9);
    g.lineTo(x + c * R * 1.6, y + s * R * 1.6 - R * 0.35);
    g.lineTo(x + c * R * 2.0, y + s * R * 2.0 + R * 0.35);
    g.stroke();
  }
}

export function zeichneBot(g, welt, kameraX, z, { augen = FIGUR.blau, deckkraft = 1 } = {}) {
  const { sx, sy } = ansicht(kameraX);
  g.globalAlpha = deckkraft;
  if (z.anker !== null) {
    const a = welt.anker[z.anker];
    g.strokeStyle = '#e2e8f0'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(sx(a.x), sy(a.y)); g.lineTo(sx(z.x), sy(z.y)); g.stroke();
  }
  const bx = sx(z.x), by = sy(z.y);
  zeichneBeine(g, bx, by);
  g.fillStyle = FIGUR.koerper;
  g.beginPath(); g.arc(bx, by, R, 0, 2 * Math.PI); g.fill();
  g.fillStyle = augen;
  for (const [x, y, r] of [[-0.3, -0.2, 0.3], [0.3, -0.2, 0.3], [-0.62, -0.42, 0.15], [0.62, -0.42, 0.15]]) {
    g.beginPath(); g.arc(bx + x * R, by + y * R, r * R, 0, 2 * Math.PI); g.fill();
  }
  g.fillStyle = FIGUR.glanz;
  for (const x of [-0.22, 0.38]) { g.beginPath(); g.arc(bx + x * R, by - 0.3 * R, 0.09 * R + 0.3, 0, 2 * Math.PI); g.fill(); }
  g.globalAlpha = 1;
}

// Spielseite: ein Bot (Florian), mit Anzeige in Klartext.
export function zeichne(leinwand, welt, z, { phase, bestweite, gedrueckt }) {
  const g = leinwand.getContext('2d');
  const B = leinwand.width, H = leinwand.height;
  const kameraX = kameraFuer(z.x);
  const { sy } = ansicht(kameraX);
  zeichneWelt(g, welt, kameraX, z.anker === null ? W.naechsterAnker(welt, z.x) : -1);
  zeichneBot(g, welt, kameraX, z, { augen: FIGUR.rosa });

  g.textAlign = 'left';
  g.font = '14px system-ui';
  g.fillStyle = '#dfe6ee';
  const ohneFortschritt = Math.max(0, z.zeit - z.zeitFortschritt);
  const zeilen = [
    `Weite: ${zahl(z.weite)} m    Bestweite: ${zahl(bestweite)} m`,
    `Zeit: ${zahl(z.zeit)} s    Am Seil: ${z.anker === null ? 'nein' : 'ja'}${gedrueckt ? ' (Taste gedrückt)' : ''}`,
    `Ohne Fortschritt: ${zahl(ohneFortschritt)} von ${W.GEDULD} s`,
  ];
  zeilen.forEach((t, i) => g.fillText(t, 12, sy(W.DECKEN_HOEHE) + 22 + i * 19));

  g.textAlign = 'center';
  g.font = '18px system-ui';
  if (phase === 'warten') g.fillText('Leertaste drücken: Absprung (halten = Seil)', B / 2, H / 2);
  if (phase === 'vorbei') {
    const grund = z.ende === 'lava' ? 'In die Lava gefallen' : `${W.GEDULD} s ohne Fortschritt`;
    g.fillText(`${grund}. Weite ${zahl(z.weite)} m. Leertaste: nochmal`, B / 2, H / 2);
  }
}
