# Entscheidungen

Die eine Stelle, an der steht, was auf Florian wartet. Erledigtes wandert nach unten unter „Erledigt“ (mit Datum und Antwort).
Zu jeder Frage: Hintergrund, Optionen mit Vor- und Nachteilen, Vorschlag, wie leicht rückgängig.

## Offen

- [ ] **Stufe 1, Spielidee bestätigen** (Vorschlag von Claude, 2026-12-06; Florian hat noch nicht geantwortet, Pause bis nach dieser Woche):
  - Seitenansicht, die Welt läuft nach rechts. Decke mit Ankerpunkten, Abstand zufällig 10–30 m; Lava 40 m unter der Decke; Start auf einer Plattform links.
  - Der Bot springt ab und fällt. **Schießen:** Das Seil hängt sich an den nächsten Ankerpunkt vor ihm. Er pendelt, **lässt los**, wann er will, fliegt mit Schwung weiter und schießt neu.
  - Ein Leben endet bei Lava oder nach 5 s ohne Fortschritt. **Bewertung:** Weite nach rechts in Metern.
  - **Was er sieht:** Höhe, Tempo vor/zurück und hoch/runter, hängt er am Seil, wo liegt der nächste Ankerpunkt. **Was er tut:** in jedem Moment eine Entscheidung: am Seil bleiben oder nicht.
  - Erst spielt Florian selbst (Leertaste/Maus), dann 50 Bots gleichzeitig mit Anzeige von Generation und Weite.
  - **Offene Frage:** Zielt der Bot in Stufe 1 selbst (Winkel des Schusses), oder hängt sich das Seil automatisch an den nächsten Anker? Vorschlag: automatisch (ein Knopf, eine klare Lektion); selbst zielen als erstes Experiment danach. Leicht änderbar.
- [ ] **Optional:** „LLM-Wiki“ als Nachschlagewerk für Begriffe (Mutation, Fitness, Policy), das mit Florians Fragen wächst? Nur auf Wunsch.

## Stufen verstanden

- [ ] Stufe 1: Seitenansicht (2D)
- [ ] Stufe 2: Retro
- [ ] Stufe 3: Kleine 3D-Welt
- [ ] Stufe 4: Manhattan

## Erledigt

- 2026-12-06: Eigenes Repo, öffentlich, Name „netzschwinger-lernt-schwingen“; vier Stufen; zuerst Neuroevolution, später Reinforcement Learning zum Vergleich; Lernen wichtiger als Ergebnis (Florian).
