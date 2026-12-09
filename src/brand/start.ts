/* Einstieg der Seite: zuerst das Intro (das lebende Zeichen von ONESTRAND, intro.ts), dann das Spiel (main.ts).

   Das Spiel rechnet beim Start eine Weile (Modelle bauen), und solange es rechnet, zeigt der Bildschirm nichts Neues.
   Darum kommt zuerst das erste Bild des Intros auf den Schirm, erst danach startet das Spiel; das Intro wartet in der
   Zeit (es zählt höchstens eine Zehntelsekunde je Bild). Beide Teile holt der Browser gleich mit der Seite
   (modulepreload, vite.config.ts), ausgeführt werden sie erst hier. Lässt sich das Intro nicht laden, stehen der
   Name, der Strich und STUDIO als Text (Steuerung in index.html). Die Gestaltung lädt hier, damit der Startschirm sie
   vom ersten Bild an hat. */
import '../style.css';

let started = false;
const s = document.getElementById('splash');
if (!s) game();
else
  void import('./intro')
    .then(
      (m) => m.intro(s),
      () => s.dispatchEvent(new Event('still')),
    )
    .finally(() => {
      // nach dem nächsten Bild, dann steht das erste Bild des Intros; ohne Bilder (Tab im Hintergrund) nach einer Weile
      requestAnimationFrame(() => setTimeout(game));
      setTimeout(game, 500);
    });

function game(): void {
  if (started) return;
  started = true;
  void import('../main');
}
