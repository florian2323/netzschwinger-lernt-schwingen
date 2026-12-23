// Welt 2: Florian spielt selbst. Wie Welt 1, dazu Seil einziehen (Pfeil hoch) und zum Ausprobieren nachlassen (Pfeil runter).
import * as W from './welt.js';
import * as W1 from '../1-seite/welt.js';
import { zeichneWelt, zeichneBot, kameraFuer, ansicht, zahl, FIGUR } from '../1-seite/zeichnen.js';

// ── Stellschrauben der Spielseite ──
const WELT_NUMMER = 1; // gleiche Anker wie in Welt 1, so ist die Bestweite mit Welt 1 vergleichbar.

const welt = W.baueWelt(WELT_NUMMER);
const leinwand = document.getElementById('bild');
const regler = document.getElementById('tempo');
const reglerText = document.getElementById('tempo-wert');
const schalter = document.getElementById('einziehen');
schalter.addEventListener('change', () => { welt.einziehen = schalter.checked; schalter.blur(); }); // blur: sonst schaltet die Leertaste danach die Checkbox um
welt.einziehen = schalter.checked;
let z = W.startZustand();
let phase = 'warten'; // 'warten', 'fliegen', 'vorbei'
let gedrueckt = false;
const pfeil = { hoch: false, runter: false };
let bestweite = 0;
let vorrat = 0;
let letzteZeit = null;

function zeigeTempo() {
  welt.seilTempo = Number(regler.value);
  reglerText.textContent = `${zahl(welt.seilTempo, 0)} m/s`;
}
regler.addEventListener('input', zeigeTempo);
regler.addEventListener('change', () => regler.blur()); // sonst verstellen die Pfeiltasten den Regler
regler.value = W.SEIL_TEMPO;
zeigeTempo();

function druecken() {
  if (gedrueckt) return;
  gedrueckt = true;
  if (phase === 'vorbei') { z = W.startZustand(); phase = 'warten'; gedrueckt = false; return; }
  if (phase === 'warten') phase = 'fliegen';
}

addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); druecken(); }
  if (e.code === 'ArrowUp') { e.preventDefault(); pfeil.hoch = true; }
  if (e.code === 'ArrowDown') { e.preventDefault(); pfeil.runter = true; }
});
addEventListener('keyup', (e) => {
  if (e.code === 'Space') gedrueckt = false;
  if (e.code === 'ArrowUp') pfeil.hoch = false;
  if (e.code === 'ArrowDown') pfeil.runter = false;
});
leinwand.addEventListener('pointerdown', druecken);
addEventListener('pointerup', () => { gedrueckt = false; });

function bild(jetzt) {
  const dt = letzteZeit === null ? 0 : Math.min((jetzt - letzteZeit) / 1000, 0.1);
  letzteZeit = jetzt;
  if (phase === 'fliegen') {
    vorrat += dt;
    const seil = pfeil.hoch ? -1 : pfeil.runter ? 1 : 0;
    while (vorrat >= W1.ZEITSCHRITT && !z.ende) {
      z = W.schritt(z, welt, gedrueckt, seil);
      vorrat -= W1.ZEITSCHRITT;
    }
    if (z.ende) { phase = 'vorbei'; vorrat = 0; bestweite = Math.max(bestweite, z.weite); }
  }
  zeichne();
  requestAnimationFrame(bild);
}

function zeichne() {
  const g = leinwand.getContext('2d');
  const B = leinwand.width, H = leinwand.height;
  const kameraX = kameraFuer(z.x);
  const { sy } = ansicht(kameraX);
  zeichneWelt(g, welt, kameraX, z.anker === null ? W1.naechsterAnker(welt, z.x) : -1);
  zeichneHindernisse(g, kameraX);
  zeichneBot(g, welt, kameraX, z, { augen: FIGUR.rosa });

  g.textAlign = 'left';
  g.font = '14px system-ui';
  g.fillStyle = '#dfe6ee';
  const seilText = !welt.einziehen && z.anker !== null ? `${zahl(z.seilLaenge)} m (Einziehen aus)` : z.anker === null ? 'kein Seil' : `${zahl(z.seilLaenge)} m${pfeil.hoch ? ' (einziehen)' : pfeil.runter ? ' (nachlassen)' : ''}`;
  const zeilen = [
    `Weite: ${zahl(z.weite)} m    Bestweite: ${zahl(bestweite)} m`,
    `Tempo: ${zahl(Math.hypot(z.vx, z.vy))} m/s    Seil: ${seilText}`,
    `Ohne Fortschritt: ${zahl(Math.max(0, z.zeit - z.zeitFortschritt))} von ${W1.GEDULD} s`,
  ];
  zeilen.forEach((t, i) => g.fillText(t, 12, sy(W1.DECKEN_HOEHE) + 22 + i * 19));

  g.textAlign = 'center';
  g.font = '18px system-ui';
  if (phase === 'warten') g.fillText('Leertaste drücken: Absprung (halten = Seil)', B / 2, H / 2);
  if (phase === 'vorbei') {
    const grund = z.ende === 'lava' ? 'In die Lava gefallen' : z.ende === 'hindernis' ? 'An ein Hindernis gestoßen' : `${W1.GEDULD} s ohne Fortschritt`;
    g.fillText(`${grund}. Weite ${zahl(z.weite)} m. Leertaste: nochmal`, B / 2, H / 2);
  }
}
requestAnimationFrame(bild);

// Stacheln (von der Decke, grau mit weißen Spitzen) und Säulen (aus der Lava, grau). Kein Orange (Florian, 21.12.).
function zeichneHindernisse(g, kameraX) {
  const { sx, sy } = ansicht(kameraX);
  const halb = W.HINDERNIS_BREITE / 2;
  for (const h of welt.hindernisse) {
    if (sx(h.x + halb) < 0) continue;
    if (sx(h.x - halb) > leinwand.width) break;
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
      g.fillRect(links, sy(W1.DECKEN_HOEHE), rechts - links, sy(h.bis + 1) - sy(W1.DECKEN_HOEHE));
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
