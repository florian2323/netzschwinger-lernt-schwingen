# Nachschlagewerk

Begriffe in Klartext, mit einem Beispiel aus diesem Projekt. Wächst mit Florians Fragen: Was unklar war, kommt hier hinein. Alphabetisch.

**Bewertung (Fitness):** Eine Zahl, die sagt, wie gut ein Bot war. Hier ist das die Weite nach rechts in Metern. Beim Züchten werden die Bots mit der höchsten Bewertung Eltern. *Beispiel:* Bot A kommt 40 m weit, Bot B 12 m, also wird A eher Elternteil. Wichtig: Der Bot lernt genau das, was die Bewertung belohnt, nicht das, was wir meinen.

**Generation:** Eine Runde beim Züchten. Alle Bots fliegen einmal, werden bewertet, und aus den besten entstehen die Bots der nächsten Runde. *Beispiel:* 50 Bots je Generation, 200 Generationen sind also 10 000 Flüge.

**Mutation:** Eine kleine zufällige Änderung im Gehirn eines Kindes, damit es etwas anders handelt als seine Eltern. Ohne Mutation käme nie etwas Neues hinzu. Ist die Mutation zu groß, geht Gutes verloren.

**Neuroevolution:** Lernen durch Züchten. Es gibt keinen Lehrer, der sagt „hier loslassen“. Viele Bots probieren, und die besseren vererben ihr Gehirn mit kleinen Änderungen weiter. Der Gegensatz dazu ist Reinforcement Learning (später in diesem Projekt): Dort übt ein einzelner Bot und bekommt nach jeder Handlung Rückmeldung.

**Policy (Strategie):** Die Regel, nach der ein Bot handelt: Was er sieht, geht hinein, und heraus kommt, was er tut. *Beispiel:* „Loslassen, wenn das Seil mehr als 20° nach vorn zeigt und es aufwärts geht“ ist eine von Hand geschriebene Policy. Sie kommt 220 bis 610 m weit (gemessen, Welten 1 bis 5). Später ist das Gehirn die Policy.

**Startwert (Seed):** Die Zahl, mit der der Zufall beginnt. Gleicher Startwert ergibt die gleiche Folge von „Zufallszahlen“, also die gleiche Welt und die gleiche Lernkurve. So sind Experimente vergleichbar. *Beispiel:* Welt 1 hat immer dieselben Anker.

**Zeitschritt:** Der Computer rechnet die Bewegung nicht fließend, sondern in kleinen Sprüngen, hier 1/120 Sekunde. Je kleiner der Sprung, desto genauer, aber desto mehr Rechenarbeit. *Beispiel:* Mit 1/120 s verliert ein Pendel in 20 s etwa 1,7 % seines Schwungs (gemessen), obwohl es in der echten Welt ohne Luft nichts verlieren würde.

**Auswendiglernen (Überanpassung, englisch „overfitting“):** Der Bot wird in der Welt gut, in der er übt, und versagt in einer neuen. Er hat dann nicht „schwingen“ gelernt, sondern „bei 312 m loslassen“. *Beispiel:* Der beste Bot aus Welt 1 kam dort 1365 m weit, in Welt 6 nur 15 m (gemessen 21.12.). Man merkt es nur, wenn man in Welten prüft, die der Bot nie gesehen hat.

**Schlupfloch (englisch „specification gaming“):** Der Bot findet einen Weg zu hoher Bewertung, an den beim Bau der Regeln niemand gedacht hat. Er macht genau, was belohnt wird, nicht, was gemeint war. *Beispiel:* Unsere Bots lassen das Seil fast in jedem Rechenschritt los und hängen es neu ein („flattern“) und gleiten so durch die Welt. Ein Mensch schafft das mit der Leertaste nicht.

**Übungswelt und Prüfwelt:** Ob ein Bot etwas gelernt oder nur auswendig gelernt hat, zeigt sich nur in einer Welt, in der er nie geübt hat (Prüfwelt). *Beispiel:* Der Sieger aus Welt 1 kam dort 2802 m weit und in den Prüfwelten 2–6 zwischen 2461 und 2871 m, er hat also wirklich schwingen gelernt (gemessen 21.12.). Wichtig: Eine Prüfwelt darf nie zum Üben benutzt werden, sonst prüft sie nichts mehr.
