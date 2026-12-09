/* Lädt das Intro (das lebende Zeichen von ONESTRAND, intro.ts) als eigenen Teil nach, damit das Spiel nicht grösser
   wird. Das Spiel startet darunter und wartet nicht darauf. Lässt sich das Modul nicht laden, stehen der Name, der
   Strich und STUDIO als Text (Steuerung in index.html). */
const s = document.getElementById('splash');
if (s) import('./intro').then((m) => m.intro(s), () => s.dispatchEvent(new Event('still')));
