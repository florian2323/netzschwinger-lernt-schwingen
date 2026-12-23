// Zeichnet die Hindernisse der Welt 2. Nur Anzeige, keine Spielregeln. Der Rest kommt aus Welt 1.
import * as W from './welt.js';
import { DECKEN_HOEHE } from '../1-seite/welt.js';
import { ansicht } from '../1-seite/zeichnen.js';

// Stacheln (von der Decke, grau mit weißen Spitzen) und Säulen (aus der Lava, grau). Kein Orange (Florian, 21.12.).
export function zeichneHindernisse(g, welt, kameraX) {
  const { sx, sy } = ansicht(kameraX);
  const halb = W.HINDERNIS_BREITE / 2;
  for (const h of welt.hindernisse) {
    if (sx(h.x + halb) < 0) continue;
    if (sx(h.x - halb) > g.canvas.width) break;
    const links = sx(h.x - halb), rechts = sx(h.x + halb);
    if (h.art === 'saeule') {
      g.fillStyle = '#475569';
      g.fillRect(links, sy(h.bis), rechts - links, sy(0) - sy(h.bis));
      g.fillStyle = '#cbd5e1';
      g.fillRect(links, sy(h.bis), rechts - links, 3);
    } else {
      // Block von der Decke, unten drei kurze Zacken (1 m), Spitzen bei h.bis: Bild = was beim Anstoßen zählt
      const zacken = 3, b = (rechts - links) / zacken;
      g.fillStyle = '#94a3b8';
      g.fillRect(links, sy(DECKEN_HOEHE), rechts - links, sy(h.bis + 1) - sy(DECKEN_HOEHE));
      g.beginPath();
      for (let i = 0; i < zacken; i++) {
        g.moveTo(links + i * b, sy(h.bis + 1));
        g.lineTo(links + (i + 0.5) * b, sy(h.bis));
        g.lineTo(links + (i + 1) * b, sy(h.bis + 1));
      }
      g.fill();
      g.fillStyle = '#ffffff';
      for (let i = 0; i < zacken; i++) { g.beginPath(); g.arc(links + (i + 0.5) * b, sy(h.bis), 1.5, 0, 2 * Math.PI); g.fill(); }
    }
  }
}
