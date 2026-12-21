# Nachschlagewerk

Begriffe in Klartext, mit einem Beispiel aus diesem Projekt. Wächst mit Florians Fragen: Was unklar war, kommt hier hinein. Alphabetisch.

**Bewertung (Fitness):** Eine Zahl, die sagt, wie gut ein Bot war. Hier ist das die Weite nach rechts in Metern. Beim Züchten werden die Bots mit der höchsten Bewertung Eltern. *Beispiel:* Bot A kommt 40 m weit, Bot B 12 m, also wird A eher Elternteil. Wichtig: Der Bot lernt genau das, was die Bewertung belohnt, nicht das, was wir meinen.

**Generation:** Eine Runde beim Züchten. Alle Bots fliegen einmal, werden bewertet, und aus den besten entstehen die Bots der nächsten Runde. *Beispiel:* 50 Bots je Generation, 200 Generationen sind also 10 000 Flüge.

**Mutation:** Eine kleine zufällige Änderung im Gehirn eines Kindes, damit es etwas anders handelt als seine Eltern. Ohne Mutation käme nie etwas Neues hinzu. Ist die Mutation zu groß, geht Gutes verloren.

**Neuroevolution:** Lernen durch Züchten. Es gibt keinen Lehrer, der sagt „hier loslassen“. Viele Bots probieren, und die besseren vererben ihr Gehirn mit kleinen Änderungen weiter. Der Gegensatz dazu ist Reinforcement Learning (später in diesem Projekt): Dort übt ein einzelner Bot und bekommt nach jeder Handlung Rückmeldung.

**Policy (Strategie):** Die Regel, nach der ein Bot handelt: Was er sieht, geht hinein, und heraus kommt, was er tut. *Beispiel:* „Loslassen, wenn das Seil mehr als 20° nach vorn zeigt und es aufwärts geht“ ist eine von Hand geschriebene Policy. Sie kommt 220 bis 610 m weit (gemessen, Welten 1 bis 5). Später ist das Gehirn die Policy.

**Startwert (Seed):** Die Zahl, mit der der Zufall beginnt. Gleicher Startwert ergibt die gleiche Folge von „Zufallszahlen“, also die gleiche Welt und die gleiche Lernkurve. So sind Experimente vergleichbar. *Beispiel:* Welt 1 hat immer dieselben Anker.

**Zeitschritt:** Der Computer rechnet die Bewegung nicht fließend, sondern in kleinen Sprüngen, hier 1/120 Sekunde. Je kleiner der Sprung, desto genauer, aber desto mehr Rechenarbeit. *Beispiel:* Mit 1/120 s verliert ein Pendel in 20 s etwa 1,7 % seines Schwungs (gemessen), obwohl es in der echten Welt ohne Luft nichts verlieren würde.
