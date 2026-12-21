// Eigenschaften von Netz und Züchten.
import { describe, it, expect } from 'vitest';
import { neuesGehirn, denke, mutiere, zahlDerGewichte } from './netz.js';
import { naechsteGeneration } from './zuechten.js';
import { zufallsQuelle } from './zufall.js';

describe('Netz', () => {
  it('hat (Eingaben + 1) × Versteckte + (Versteckte + 1) × Ausgaben Gewichte', () => {
    expect(zahlDerGewichte(neuesGehirn(zufallsQuelle(1), 5, 6, 1))).toBe(6 * 6 + 7 * 1);
  });

  it('gibt Werte zwischen −1 und +1 aus, auch bei riesigen Eingaben', () => {
    const g = neuesGehirn(zufallsQuelle(2), 5, 6, 1);
    for (const e of [[0, 0, 0, 0, 0], [1e6, -1e6, 1e6, 1, -1e6]]) {
      const [a] = denke(g, e);
      expect(Math.abs(a)).toBeLessThanOrEqual(1);
    }
  });

  it('Mutation ändert jedes Gewicht höchstens um die Stärke und lässt das Original unberührt', () => {
    const g = neuesGehirn(zufallsQuelle(3), 5, 6, 1);
    const vorher = JSON.stringify(g);
    const kind = mutiere(g, zufallsQuelle(4), 0.2);
    expect(JSON.stringify(g)).toBe(vorher);
    kind.schicht1.forEach((w, i) => expect(Math.abs(w - g.schicht1[i])).toBeLessThanOrEqual(0.2));
    expect(kind.schicht1).not.toEqual(g.schicht1);
  });
});

describe('Züchten', () => {
  it('behält die Zahl der Bots, und die Besten kommen unverändert weiter', () => {
    const zufall = zufallsQuelle(5);
    const bewertet = Array.from({ length: 20 }, (_, i) => ({ gehirn: neuesGehirn(zufall, 5, 6, 1), bewertung: i }));
    const neu = naechsteGeneration(bewertet, zufall, { eltern: 4, mutationsStaerke: 0.2 });
    expect(neu).toHaveLength(20);
    for (const i of [19, 18, 17, 16]) expect(neu).toContain(bewertet[i].gehirn);
    expect(neu).not.toContain(bewertet[0].gehirn);
  });
});
