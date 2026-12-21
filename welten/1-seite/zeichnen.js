// Zeichnet die Welt von der Seite. Nur Anzeige, keine Spielregeln.
import * as W from './welt.js';

const PIXEL_JE_METER = 12;
const RAND_OBEN = 30;    // px über der Decke
const BOT_LINKS = 300;   // px: an dieser Stelle steht der Bot, die Welt läuft unter ihm durch

const zahl = (n, stellen = 1) => n.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

export function zeichne(leinwand, welt, z, { phase, bestweite, gedrueckt }) {
  const g = leinwand.getContext('2d');
  const B = leinwand.width, H = leinwand.height;
  const kameraX = z.x - BOT_LINKS / PIXEL_JE_METER;
  const sx = (x) => (x - kameraX) * PIXEL_JE_METER;
  const sy = (y) => RAND_OBEN + (W.DECKEN_HOEHE - y) * PIXEL_JE_METER;

  g.clearRect(0, 0, B, H);

  // Decke
  g.fillStyle = '#2c3646';
  g.fillRect(0, 0, B, sy(W.DECKEN_HOEHE));

  // Lava mit Meter-Marken
  g.fillStyle = '#c2410c';
  g.fillRect(0, sy(0), B, H - sy(0));
  g.fillStyle = '#fed7aa';
  g.font = '11px system-ui';
  g.textAlign = 'center';
  for (let m = Math.ceil(kameraX / 10) * 10; sx(m) < B; m += 10) {
    g.fillRect(sx(m), sy(0), 1, 5);
    g.fillText(`${m} m`, sx(m), sy(0) + 17);
  }

  // Startplattform
  g.fillStyle = '#64748b';
  g.fillRect(sx(-6), sy(W.START_HOEHE), 6 * PIXEL_JE_METER, 6);

  // Anker; der nächste rechts vom Bot ist hervorgehoben: dorthin ginge das Seil jetzt
  const naechster = z.anker === null ? W.naechsterAnker(welt, z.x) : -1;
  for (let i = 0; i < welt.anker.length; i++) {
    const a = welt.anker[i];
    if (sx(a.x) < -10) continue;
    if (sx(a.x) > B + 10) break;
    g.fillStyle = i === z.anker ? '#fde68a' : '#94a3b8';
    g.beginPath(); g.arc(sx(a.x), sy(a.y), 4, 0, 2 * Math.PI); g.fill();
    if (i === naechster) {
      g.strokeStyle = '#fde68a88'; g.lineWidth = 2;
      g.beginPath(); g.arc(sx(a.x), sy(a.y), 9, 0, 2 * Math.PI); g.stroke();
    }
  }

  // Seil
  if (z.anker !== null) {
    const a = welt.anker[z.anker];
    g.strokeStyle = '#e2e8f0'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(sx(a.x), sy(a.y)); g.lineTo(sx(z.x), sy(z.y)); g.stroke();
  }

  // Bot: eigene Figur, runder Körper, das Auge schaut in Flugrichtung
  const bx = sx(z.x), by = sy(z.y);
  g.fillStyle = '#38bdf8';
  g.beginPath(); g.arc(bx, by, 8, 0, 2 * Math.PI); g.fill();
  const tempo = Math.hypot(z.vx, z.vy) || 1;
  g.fillStyle = '#0f172a';
  g.beginPath(); g.arc(bx + (z.vx / tempo) * 4, by - (z.vy / tempo) * 4, 2.5, 0, 2 * Math.PI); g.fill();

  // Anzeige in Klartext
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

  // Hinweise
  g.textAlign = 'center';
  g.font = '18px system-ui';
  if (phase === 'warten') g.fillText('Leertaste drücken: Absprung (halten = Seil)', B / 2, H / 2);
  if (phase === 'vorbei') {
    const grund = z.ende === 'lava' ? 'In die Lava gefallen' : `${W.GEDULD} s ohne Fortschritt`;
    g.fillText(`${grund}. Weite ${zahl(z.weite)} m. Leertaste: nochmal`, B / 2, H / 2);
  }
}
