// Tests prüfen Eigenschaften der Welt, keine aufgezeichneten Abläufe.
import { describe, it, expect } from 'vitest';
import * as W from './welt.js';

const energie = (k) => W.SCHWERKRAFT * k.y + 0.5 * (k.vx ** 2 + k.vy ** 2); // je kg

function spiele(welt, entscheide, maxSekunden = 300) {
  let z = W.startZustand();
  while (!z.ende && z.zeit < maxSekunden) z = W.schritt(z, welt, entscheide(z, welt));
  return z;
}

describe('Welt, Stufe 1', () => {
  it('Pendel verliert höchstens 3 % Energie in 20 s', () => {
    const anker = { x: 10, y: W.DECKEN_HOEHE };
    const laenge = Math.hypot(10, 10);
    let k = { x: 0, y: 30, vx: 0, vy: 0 };
    const vorher = energie(k);
    for (let i = 0; i < 20 / W.ZEITSCHRITT; i++) k = W.bewege(k, anker, laenge, W.ZEITSCHRITT);
    expect(Math.abs(vorher - energie(k)) / vorher).toBeLessThan(0.03);
  });

  it('Seil wird nie länger, als es ist', () => {
    const welt = W.baueWelt(1);
    let z = W.startZustand();
    for (let i = 0; i < 600; i++) {
      z = W.schritt(z, welt, true);
      const a = welt.anker[z.anker];
      expect(Math.hypot(z.x - a.x, z.y - a.y)).toBeLessThanOrEqual(z.seilLaenge + 1e-9);
    }
  });

  it('Seil hängt sich an den nächsten Anker rechts vom Bot', () => {
    const welt = W.baueWelt(1);
    const z = W.schritt(W.startZustand(), welt, true);
    expect(welt.anker[z.anker].x).toBeGreaterThan(0);
    expect(welt.anker.every((a, i) => i >= z.anker || a.x <= 0)).toBe(true);
  });

  it('Bot ohne Seil fällt in die Lava', () => {
    const z = spiele(W.baueWelt(1), () => false);
    expect(z.ende).toBe('lava');
    expect(z.weite).toBeLessThan(W.ERSTER_ANKER + W.ANKER_ABSTAND_MAX);
  });

  it('Bot, der nie loslässt, pendelt auf der Stelle und scheidet nach der Geduld aus', () => {
    const z = spiele(W.baueWelt(1), () => true);
    expect(z.ende).toBe('geduld');
    expect(z.zeit).toBeLessThan(W.GEDULD + 10);
  });

  it('Welt ist lösbar: eine einfache feste Regel kommt über 100 m', () => {
    // Loslassen, wenn das Seil mehr als 20° nach vorn zeigt und es aufwärts geht; einhängen, sobald es abwärts geht.
    const regel = (z, welt) => {
      if (z.anker === null) return z.vy < 0;
      const a = welt.anker[z.anker];
      const winkel = (Math.atan2(z.x - a.x, a.y - z.y) * 180) / Math.PI;
      return !(winkel > 20 && z.vy > 0);
    };
    for (const startwert of [1, 2, 3]) expect(spiele(W.baueWelt(startwert), regel).weite).toBeGreaterThan(100);
  });

  it('Nachladezeit: Nach dem Loslassen hängt sich das Seil erst nach Ablauf wieder ein', () => {
    const welt = W.baueWelt(1, { nachladezeit: 0.3 });
    let z = W.schritt(W.startZustand(), welt, true);
    z = W.schritt(z, welt, false);
    const losgelassen = z.zeit;
    while (z.zeit - losgelassen < 0.29) {
      z = W.schritt(z, welt, true);
      expect(z.anker).toBe(null);
    }
    for (let i = 0; i < 5; i++) z = W.schritt(z, welt, true);
    expect(z.anker).not.toBe(null);
  });

  it('Gleicher Startwert ergibt die gleiche Welt, anderer eine andere', () => {
    expect(W.baueWelt(7)).toEqual(W.baueWelt(7));
    expect(W.baueWelt(7)).not.toEqual(W.baueWelt(8));
  });

  it('Anker-Abstände liegen in den eingestellten Grenzen', () => {
    const { anker } = W.baueWelt(3);
    for (let i = 1; i < anker.length; i++) {
      const d = anker[i].x - anker[i - 1].x;
      expect(d).toBeGreaterThanOrEqual(W.ANKER_ABSTAND_MIN);
      expect(d).toBeLessThanOrEqual(W.ANKER_ABSTAND_MAX);
    }
  });
});
