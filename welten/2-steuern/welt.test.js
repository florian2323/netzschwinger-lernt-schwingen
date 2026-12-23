// Tests prüfen Eigenschaften der Welt 2, keine aufgezeichneten Abläufe.
import { describe, it, expect } from 'vitest';
import * as W1 from '../1-seite/welt.js';
import * as W2 from './welt.js';

const energie = (k) => W1.SCHWERKRAFT * k.y + 0.5 * (k.vx ** 2 + k.vy ** 2); // je kg

function spiele(welt, entscheide, maxSekunden = 60) {
  let z = W2.startZustand();
  while (!z.ende && z.zeit < maxSekunden) z = W2.schritt(z, welt, ...entscheide(z));
  return z;
}

describe('Welt 2: Seil einziehen', () => {
  it('Einziehen von 20 auf 16 m macht aus 10 m/s quer 12,5 m/s (Drehschwung bleibt)', () => {
    const anker = { x: 0, y: 40 };
    const k = W2.aendereSeil({ x: 0, y: 20, vx: 10, vy: 0 }, anker, 20, 16);
    expect(k.y).toBeCloseTo(24, 9);
    expect(Math.hypot(k.vx, k.vy)).toBeCloseTo(12.5, 9);
  });

  it('Ohne Einziehen und ohne Hindernisse ist Welt 2 genau Welt 1', () => {
    const w1 = W1.baueWelt(3), w2 = W2.baueWelt(3, { hindernisse: false });
    let a = W1.startZustand(), b = W2.startZustand();
    for (let i = 0; i < 3000; i++) {
      const halten = Math.floor(i / 150) % 2 === 0;
      a = W1.schritt(a, w1, halten);
      b = W2.schritt(b, w2, halten, 0);
    }
    const { seil, seilWechselAm, ...ohneSeil } = b;
    expect(ohneSeil).toEqual(a);
  });

  it('Seil-Entscheidung wechselt höchstens alle 0,05 s (wie ein Mensch, 10 Tastendrücke pro Sekunde)', () => {
    const welt = W2.baueWelt(1);
    let z = W2.schritt(W2.startZustand(), welt, true);
    let wechsel = 0;
    for (let i = 0; i < 120; i++) { // 1 s, Bot will in jedem Schritt umschalten
      const vorher = z.seil;
      z = W2.schritt(z, welt, true, i % 2 ? -1 : 0);
      if (z.seil !== vorher) wechsel++;
    }
    expect(wechsel).toBeLessThanOrEqual(1 / W2.EINZIEH_WECHSEL + 1);
    expect(wechsel).toBeGreaterThan(10);
  });

  it('Seil bleibt zwischen SEIL_MIN und SEIL_MAX', () => {
    const welt = W2.baueWelt(1, { seilTempo: 50 });
    let z = W2.startZustand();
    for (let i = 0; i < 600; i++) {
      z = W2.schritt(z, welt, true, i < 300 ? -1 : 1);
      if (z.anker !== null) {
        expect(z.seilLaenge).toBeGreaterThanOrEqual(W2.SEIL_MIN);
        expect(z.seilLaenge).toBeLessThanOrEqual(W2.SEIL_MAX);
      }
    }
  });

  it('Schaukeltrick: unten einziehen, oben nachlassen bringt Energie an einem Anker', () => {
    // Am Anker hängen bleiben; einziehen, wenn tief, nachlassen, wenn hoch. Ohne Fortschritt endet das Leben
    // nach 5 s, darum nur 4 s schaukeln und Energie vorher und nachher vergleichen.
    const welt = W2.baueWelt(1);
    let z = W2.schritt(W2.startZustand(), welt, true);
    const vorher = energie(z);
    const a = welt.anker[z.anker];
    while (z.zeit < 4) {
      const tief = Math.abs(z.x - a.x) < 0.3 * Math.hypot(z.x - a.x, z.y - a.y); // nahe am tiefsten Punkt
      const langsam = Math.hypot(z.vx, z.vy) < 3; // nahe am Umkehrpunkt
      z = W2.schritt(z, welt, true, tief ? -1 : langsam ? 1 : 0);
    }
    expect(energie(z)).toBeGreaterThan(vorher * 1.05);
  });

  it('Einziehen nützt nur am Seil: ohne Seil fällt der Bot trotzdem in die Lava', () => {
    const z = spiele(W2.baueWelt(1), () => [false, -1]);
    expect(z.ende).toBe('lava');
  });
});

describe('Welt 2: Hindernisse', () => {
  it('Anker sind dieselben wie in Welt 1', () => {
    expect(W2.baueWelt(5).anker).toEqual(W1.baueWelt(5).anker);
  });

  it('Hindernisse wechseln oben/unten, Abstände und Längen in den Grenzen, immer mindestens 20 m frei', () => {
    const { hindernisse } = W2.baueWelt(1);
    expect(hindernisse.length).toBeGreaterThan(100);
    hindernisse.forEach((h, i) => {
      expect(h.art).toBe(i % 2 === 0 ? 'stacheln' : 'saeule');
      const laenge = h.art === 'stacheln' ? W1.DECKEN_HOEHE - h.bis : h.bis;
      expect(laenge).toBeGreaterThanOrEqual(W2.HINDERNIS_LAENGE_MIN);
      expect(laenge).toBeLessThanOrEqual(W2.HINDERNIS_LAENGE_MAX);
      if (i > 0) {
        const abstand = h.x - hindernisse[i - 1].x;
        expect(abstand).toBeGreaterThanOrEqual(W2.HINDERNIS_ABSTAND_MIN);
        expect(abstand).toBeLessThanOrEqual(W2.HINDERNIS_ABSTAND_MAX);
      }
    });
  });

  it('Wer ein Hindernis berührt, ist raus; knapp daneben nicht', () => {
    const welt = W2.baueWelt(1);
    const s = welt.hindernisse.find((h) => h.art === 'stacheln');
    const z = (x, y) => ({ ...W2.startZustand(), x, y, vx: 0, vy: 0, zeitFortschritt: 0 });
    expect(W2.schritt(z(s.x, s.bis + 1), welt, false).ende).toBe('hindernis');
    expect(W2.schritt(z(s.x, s.bis - 2), welt, false).ende).toBe(null);
    const saeule = welt.hindernisse.find((h) => h.art === 'saeule');
    expect(W2.schritt(z(saeule.x, saeule.bis - 0.3), welt, false).ende).toBe('hindernis');
    expect(W2.schritt(z(saeule.x + W2.HINDERNIS_BREITE, saeule.bis - 0.3), welt, false).ende).toBe(null);
  });

  it('Einziehen aus: Pfeil hoch ändert nichts', () => {
    const welt = W2.baueWelt(1, { einziehen: false });
    const ohneSeil = ({ seil, seilWechselAm, ...rest }) => rest; // nur der Wunsch steht im Zustand, die Bewegung ist gleich
    const a = spiele(welt, () => [true, 0], 3), b = spiele(welt, () => [true, -1], 3);
    expect(ohneSeil(b)).toEqual(ohneSeil(a));
  });
});
