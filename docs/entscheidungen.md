# Entscheidungen

Was entschieden ist, mit Datum. Was auf Florian wartet, steht als GitHub-Issue mit Markierung `florian`.
Zu jeder Frage: Hintergrund, Optionen mit Vor- und Nachteilen, Vorschlag, wie leicht rückgängig.

## Offen

Offene Fragen stehen als GitHub-Issues mit Markierung `florian`. Zurzeit keine.

## Stufen verstanden

- [x] Stufe 1: Seitenansicht (2D), verstanden 2026-12-23 (Quiz, `lektionen/1-seite.md`; wacklig: Messdeckel, „auswählen statt belohnen“, kommen im RL-Quiz wieder)
- [ ] Stufe 2: Welt, an der das Züchten scheitert, und RL
- [ ] Stufe 3: Kleine 3D-Welt
- [ ] Stufe 4: Manhattan

## Erledigt

- 2026-12-23: Welt 2 (Florian): neue Entscheidungen statt Retro-Optik. Erst **Seil einziehen / nachlassen** (Schaukeltrick), dann **Ankerwahl** (nächster, übernächster oder dritter Anker). Nachtrag: Einziehen allein war für Florian „super easy“ (über 2000 m im ersten Versuch), darum **Hindernisse** (Stacheln oben, Säulen unten, alle 30–60 m, Seil geht hindurch) statt begrenzter Kraft; Schalter „Einziehen an/aus“ ersetzt eine eigene Zwischenwelt. Einziehen darf höchstens alle 0,05 s wechseln (10 Tastendrücke pro Sekunde wie ein Mensch); Rückgängig: `EINZIEH_WECHSEL` in `welten/2-steuern/welt.js`. Jede Neuerung einzeln testen, zuerst mit Züchten. Spätere Idee: Welt ohne Ankerpunkte, mit Hindernissen. Welt 1 bleibt unverändert. Rückgängig: noch nichts gebaut.
- 2026-12-23: Neue Richtung nach Stufe 1 (Florian): (1) Vortest: Züchten mit 100 statt 6 versteckten Neuronen, wo ist die Grenze? (2) RL in Welt 1 bauen und prüfen. (3) Welt 2 gezielt so bauen, dass sie eine echte Schwäche des Züchtens trifft (nur eine Zahl pro Flug, oder großes Gehirn), dort Züchten gegen RL. Retro-Optik als Welt 2 gestrichen. Lektionen per Quiz statt selbst geschrieben. Rückgängig: Text in CLAUDE.md.
- 2026-12-21: Nachladezeit des Seils 0,3 s als Standard, für Bots und Florians Spielseite gleich: Nach dem Loslassen geht erst nach 0,3 s ein neues Seil. Grund: Bots flatterten sonst (Schlupfloch), Mensch schafft höchstens etwa 5–7 Tastendrücke pro Sekunde. Vergleich 0,15 / 0,2 / 0,3 s in `lernkurve.md`. Rückgängig: eine Zahl in `welten/1-seite/welt.js`. (Florian)
- 2026-12-21: Figur der Bots: eigene Spinne „Achtauge“ (Entwurf A): schwarzer Körper, acht lila Beine, vier Augen. Augenfarbe = Rolle: rot = Bester der vorigen Generation, blau = übrige Bots, rosa = Florians Figur. Farben rot, blau, lila, rosa, schwarz, weiß; **kein Orange**, auch nicht in der Lava (dunkelrot mit leuchtend roter Oberkante). Keine Nachbildung bekannter Superhelden-Augen oder -Muster (Grundsatz 3). (Florian)
- 2026-12-21: Spielidee Stufe 1 bestätigt: Seitenansicht, Anker an der Decke (Abstand 10–30 m), Lava 40 m tiefer, Bewertung = Weite, Leben endet in der Lava oder nach 5 s ohne Fortschritt. **Seil hängt sich automatisch** an den nächsten Anker rechts; die einzige Entscheidung ist „am Seil bleiben oder nicht“. Selbst zielen ist das erste Experiment danach. Nachschlagewerk: ja (`docs/nachschlagewerk.md`). (Florian, Issue #1)
- 2026-12-06: Eigenes Repo, öffentlich, Name „netzschwinger-lernt-schwingen“; vier Stufen; zuerst Neuroevolution, später Reinforcement Learning zum Vergleich; Lernen wichtiger als Ergebnis (Florian).
