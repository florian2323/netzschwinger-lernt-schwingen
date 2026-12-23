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

  it('Ohne Einziehen ist Welt 2 genau Welt 1', () => {
    const w1 = W1.baueWelt(3), w2 = W2.baueWelt(3);
    let a = W1.startZustand(), b = W2.startZustand();
    for (let i = 0; i < 3000; i++) {
      const halten = Math.floor(i / 150) % 2 === 0;
      a = W1.schritt(a, w1, halten);
      b = W2.schritt(b, w2, halten, 0);
    }
    expect(b).toEqual(a);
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
