// Tests prüfen Eigenschaften des Bots in Welt 2.
import { describe, it, expect } from 'vitest';
import * as W from './welt.js';
import { sieht, fliege, ZAHL_EINGABEN, ZAHL_AUSGABEN } from './bot.js';
import { neuesGehirn } from '../../gehirn/netz.js';
import { zufallsQuelle } from '../../gehirn/zufall.js';

describe('Bot in Welt 2', () => {
  it('sieht 12 Zahlen, alle grob zwischen −1,5 und +1,5', () => {
    const welt = W.baueWelt(1);
    const z = W.schritt(W.startZustand(), welt, true);
    const zahlen = sieht(z, welt);
    expect(zahlen).toHaveLength(ZAHL_EINGABEN);
    expect(ZAHL_EINGABEN).toBe(12);
    zahlen.forEach((x) => expect(Math.abs(x)).toBeLessThan(1.5));
  });

  it('sieht das nächste Hindernis richtig: Abstand und freier Raum', () => {
    const welt = W.baueWelt(1);
    const h = welt.hindernisse[0]; // Stacheln
    const z = { ...W.startZustand(), x: h.x - 15 };
    const [, , , , , , voraus, ab, bis] = sieht(z, welt);
    expect(voraus).toBeCloseTo(15 / 60, 9);
    expect(ab).toBe(0);
    expect(bis).toBeCloseTo(h.bis / 40, 9);
  });

  it('Zufallsgehirne kommen in Welt 2 nicht weit (unter 300 m)', () => {
    const zufall = zufallsQuelle(7);
    const welt = W.baueWelt(1);
    for (let i = 0; i < 10; i++) {
      const ende = fliege(neuesGehirn(zufall, ZAHL_EINGABEN, 6, ZAHL_AUSGABEN), welt);
      expect(ende.weite).toBeLessThan(300);
    }
  });
});
