:root {
  --aubergine: #2c001e;
  --violet: #5e2750;
  --orange: #e95420;
  --barre: #1a1a1a;
  --dock: rgba(40, 20, 35, 0.72);
  --texte: #f2f2f2;
  --texte-barre: #f2f2f2;
}
* { box-sizing: border-box; }
html, body { height: 100%; margin: 0; }
body {
  font-family: var(--police, "Ubuntu"), system-ui, sans-serif;
  color: var(--texte);
  overflow: hidden;
  background:
    radial-gradient(ellipse at 20% 15%, rgba(233, 84, 32, 0.35), transparent 55%),
    radial-gradient(ellipse at 85% 90%, rgba(119, 33, 111, 0.55), transparent 55%),
    linear-gradient(160deg, var(--violet), var(--aubergine) 70%);
}
button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; }
button:focus-visible { outline: 2px solid var(--orange); outline-offset: 2px; }
.sr-only {
  position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip: rect(0 0 0 0); white-space: nowrap;
}

/* Barre du haut */
.topbar {
  position: fixed; inset: 0 0 auto 0; height: 30px; z-index: 10;
  display: grid; grid-template-columns: 1fr auto 1fr; align-items: center;
  background: var(--barre); color: var(--texte-barre); font-size: 14px; font-weight: 500;
}
.activities { justify-self: start; height: 100%; padding: 0 14px; border-radius: 0 0 8px 0; }
.activities:hover { background: rgba(255, 255, 255, 0.12); }
.clock { text-align: center; padding: 0 12px; }
.tray { justify-self: end; display: flex; gap: 10px; padding: 0 14px; }
.tray svg { width: 16px; height: 16px; fill: none; stroke: var(--texte-barre); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }

/* Dock */
.dock {
  position: fixed; top: 30px; bottom: 0; left: 0; width: 68px; z-index: 5;
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  padding: 12px 0; background: var(--dock); backdrop-filter: blur(8px);
}
.dock-item {
  width: 48px; height: 48px; border-radius: 10px;
  display: grid; place-items: center;
}
.dock-item:hover { background: rgba(255, 255, 255, 0.16); }
.dock-item svg { width: 28px; height: 28px; fill: none; stroke: var(--texte-barre); stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.dock-item.apps { margin-top: auto; }
.dock-item.apps svg { fill: var(--texte-barre); stroke: none; }

/* Bureau */
.desktop {
  position: fixed; inset: 30px 0 0 68px;
  padding: 16px;
  display: grid; grid-auto-flow: column; grid-template-rows: repeat(auto-fill, 96px);
  grid-auto-columns: 96px; gap: 8px; align-content: start;
}

@media (max-width: 600px) {
  .dock { width: 56px; }
  .dock-item { width: 42px; height: 42px; }
  .desktop { left: 56px; }
}

/* Icônes du bureau */
.desk-icon {
  width: 88px; padding: 6px 4px; border-radius: 6px;
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  font-size: 13px; text-align: center; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
}
.desk-icon svg { width: 48px; height: 56px; filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.4)); }
.desk-icon:hover { background: rgba(255, 255, 255, 0.1); }
.desk-icon.selected { background: rgba(233, 84, 32, 0.35); }

/* Fenêtre */
.window {
  position: fixed; z-index: 8; display: none; flex-direction: column;
  top: 70px; left: 100px;
  width: min(760px, calc(100vw - 110px)); height: min(520px, calc(100vh - 100px));
  min-width: 280px; min-height: 200px;
  background: #3a3a3a; border-radius: 10px 10px 0 0; overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.55);
}
.window.open { display: flex; }
.window.maximized {
  top: 30px !important; left: 68px !important;
  width: calc(100vw - 68px) !important; height: calc(100vh - 30px) !important;
  border-radius: 0;
}
.titlebar {
  flex: none; height: 38px; padding: 0 8px 0 14px;
  display: flex; align-items: center; justify-content: space-between;
  background: #2b2b2b; font-weight: 500; font-size: 14px;
  cursor: grab; user-select: none; touch-action: none;
}
.win-buttons { display: flex; gap: 8px; }
.win-buttons button {
  width: 24px; height: 24px; border-radius: 50%;
  background: rgba(255, 255, 255, 0.12); font-size: 12px; line-height: 1;
}
.win-buttons button:hover { background: rgba(255, 255, 255, 0.25); }
.win-buttons .close:hover { background: var(--orange); }
.win-body { flex: 1; min-height: 0; background: #525659; }
.win-body object { width: 100%; height: 100%; display: block; border: 0; }
.fallback { padding: 1.5rem; }
.fallback a { color: #fff; }
.window.dragging .win-body { pointer-events: none; }

/* Poignées de redimensionnement */
.rz { position: absolute; z-index: 3; touch-action: none; }
.rz-e  { top: 38px; right: 0; bottom: 14px; width: 6px; cursor: ew-resize; }
.rz-s  { left: 0; right: 14px; bottom: 0; height: 6px; cursor: ns-resize; }
.rz-se { right: 0; bottom: 0; width: 14px; height: 14px; cursor: nwse-resize; }
.window.maximized .rz { display: none; }

/* Menu "Afficher les applications" */
.appgrid {
  position: fixed; inset: 30px 0 0 68px; z-index: 9;
  display: flex; flex-direction: column; align-items: center;
  padding: 36px 24px 24px; overflow-y: auto;
  background: rgba(24, 6, 18, 0.84); backdrop-filter: blur(14px);
  animation: apparition 0.15s ease-out;
}
.appgrid[hidden] { display: none; }
@keyframes apparition { from { opacity: 0; } to { opacity: 1; } }

.search {
  width: min(420px, 100%); height: 40px; padding: 0 14px; margin-bottom: 44px;
  display: flex; align-items: center; gap: 10px;
  background: rgba(255, 255, 255, 0.12); border: 2px solid transparent; border-radius: 999px;
}
.search:focus-within { border-color: var(--orange); }
.search svg { flex: none; width: 18px; height: 18px; fill: none; stroke: var(--texte); stroke-width: 2; stroke-linecap: round; opacity: 0.8; }
.search input {
  flex: 1; min-width: 0; background: none; border: 0; outline: 0;
  color: var(--texte); font: inherit; font-size: 15px;
}
.search input::placeholder { color: rgba(255, 255, 255, 0.55); }

.apps {
  width: min(760px, 100%);
  display: grid; grid-template-columns: repeat(auto-fill, 128px);
  justify-content: center; gap: 20px 16px;
}
.app {
  display: flex; flex-direction: column; align-items: center; gap: 10px;
  padding: 14px 6px; border-radius: 12px; font-size: 14px; text-align: center;
}
.app:hover { background: rgba(255, 255, 255, 0.1); }
.app[hidden] { display: none; }
.app-icon { width: 64px; height: 64px; display: grid; place-items: center; }
.app-icon svg { width: 100%; height: 100%; filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.4)); }
.app-icon.tuile { border-radius: 14px; }
.app-icon.tuile svg {
  width: 34px; height: 34px; filter: none;
  fill: none; stroke: #fff; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round;
}
.aucun { margin-top: 3rem; color: rgba(255, 255, 255, 0.6); }
.dock-item.active { background: rgba(255, 255, 255, 0.2); }

@media (max-width: 600px) { .appgrid { left: 56px; padding-top: 24px; } .apps { grid-template-columns: repeat(auto-fill, 96px); gap: 12px 8px; } }
@media (prefers-reduced-motion: reduce) { .appgrid { animation: none; } }

/* ---------- Fenêtre réduite : cachée mais toujours active (la musique continue) ---------- */
[hidden] { display: none !important; }
.window.reduite { visibility: hidden; pointer-events: none; }

/* ---------- Mini lecteur dans la barre du haut ---------- */
.right { justify-self: end; height: 100%; display: flex; align-items: center; }
.mini {
  height: 22px; margin-right: 6px; padding: 0 4px;
  display: flex; align-items: center; gap: 2px;
  background: rgba(255, 255, 255, 0.1); border-radius: 999px;
}
.mini button { height: 22px; min-width: 22px; border-radius: 999px; display: grid; place-items: center; }
.mini button:hover { background: rgba(255, 255, 255, 0.2); }
.mini svg { width: 12px; height: 12px; fill: var(--texte-barre); }
.mini .mini-titre {
  max-width: 170px; padding: 0 8px; font-size: 12px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
@media (max-width: 600px) { .mini .mini-titre { display: none; } }

/* ---------- Lecteur de musique ---------- */
.fen-musique {
  top: 90px; left: 140px;
  width: min(820px, calc(100vw - 110px)); height: min(500px, calc(100vh - 100px));
  min-width: 300px;
}
.win-body.player { background: #1d0b17; container-type: inline-size; }
.lect-grille { height: 100%; display: flex; flex-direction: column; overflow-y: auto; }
.lect-principal { flex: none; padding: 16px; display: flex; flex-direction: column; gap: 12px; }

.pochette {
  position: relative; width: 100%; aspect-ratio: 16 / 9; min-height: 170px;
  border-radius: 10px; overflow: hidden;
  background: linear-gradient(135deg, var(--violet), var(--orange));
}
.pochette img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.pochette-demo { position: absolute; inset: 0; display: grid; place-items: center; }
.pochette-demo svg {
  width: 72px; height: 72px; fill: none; stroke: rgba(255, 255, 255, 0.9);
  stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round;
}

.infos .titre { font-size: 17px; font-weight: 700; overflow-wrap: anywhere; }
.infos .sous { min-height: 1.3em; font-size: 13px; color: rgba(255, 255, 255, 0.65); }

.progression { display: flex; align-items: center; gap: 10px; font-size: 12px; font-variant-numeric: tabular-nums; }
.progression input, .volume input { accent-color: var(--orange); }
.progression input { flex: 1; min-width: 0; }

.commandes { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 14px; }
.commandes > button {
  width: 40px; height: 40px; border-radius: 50%;
  display: grid; place-items: center; background: rgba(255, 255, 255, 0.1);
}
.commandes > button:hover { background: rgba(255, 255, 255, 0.2); }
.commandes > button.principal { width: 52px; height: 52px; background: var(--orange); }
.commandes > button svg { width: 20px; height: 20px; fill: #fff; }
.volume { display: flex; align-items: center; gap: 6px; }
.volume svg { width: 18px; height: 18px; fill: none; stroke: #fff; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.volume input { width: 90px; }
.mention { margin: 0; font-size: 12px; color: rgba(255, 255, 255, 0.55); }

.pistes { flex: 1 1 auto; min-height: 120px; margin: 0; padding: 0 8px 12px; list-style: none; }
.pistes button {
  width: 100%; padding: 9px 10px; border-radius: 6px;
  display: flex; gap: 12px; font-size: 14px; text-align: left;
}
.pistes button:hover { background: rgba(255, 255, 255, 0.08); }
.pistes button[aria-current="true"] { background: rgba(233, 84, 32, 0.3); font-weight: 500; }
.pistes .num { flex: none; width: 1.6em; text-align: right; color: rgba(255, 255, 255, 0.5); }
.pistes .nom { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* Fenêtre large : le lecteur à gauche, la liste des morceaux à droite */
@container (min-width: 640px) {
  .lect-grille { flex-direction: row; overflow: hidden; }
  .lect-principal { flex: 0 0 52%; overflow-y: auto; }
  .pistes { overflow-y: auto; padding-top: 16px; }
}

/* ---------- Message temporaire ---------- */
.toast {
  position: fixed; z-index: 20; bottom: 24px; left: calc(50% + 34px); transform: translateX(-50%);
  max-width: min(520px, 90vw); padding: 12px 18px; border-radius: 10px;
  background: #2b2b2b; border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.5); font-size: 14px; text-align: center;
}

/* ---------- Dock : lien LinkedIn ---------- */
a.dock-item { text-decoration: none; }
a:focus-visible { outline: 2px solid var(--orange); outline-offset: 2px; }

/* ---------- Lecteur : artiste et lien Deezer ---------- */
.infos .artiste { font-size: 14px; color: rgba(255, 255, 255, 0.85); }
.lien-deezer { font-size: 12px; color: #fff; }

/* ---------- Fenêtre Fichiers ---------- */
.fen-fichiers {
  top: 80px; left: 150px;
  width: min(640px, calc(100vw - 110px)); height: min(420px, calc(100vh - 100px));
}
.win-body.fichiers { background: #2b2b2b; display: flex; flex-direction: column; }
.fich-chemin {
  flex: none; padding: 8px 16px; font-size: 13px;
  background: #333; color: rgba(255, 255, 255, 0.8); border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.fich-grille {
  flex: 1; overflow: auto; padding: 16px;
  display: grid; grid-template-columns: repeat(auto-fill, 110px); grid-auto-rows: min-content;
  gap: 12px; align-content: start;
}
.fich { padding: 10px 4px; border-radius: 8px; display: flex; flex-direction: column; align-items: center; gap: 8px; font-size: 13px; }
.fich:hover { background: rgba(255, 255, 255, 0.08); }
.fich svg { width: 64px; height: 52px; }

/* ---------- Fenêtre Terminal ---------- */
.fen-terminal {
  top: 110px; left: 190px;
  width: min(700px, calc(100vw - 110px)); height: min(420px, calc(100vh - 100px));
}
.win-body.terminal-corps {
  background: #300a24; padding: 10px 12px; overflow-y: auto; cursor: text;
  font-family: "Ubuntu Mono", ui-monospace, monospace; font-size: 15px; line-height: 1.35; color: #eeeeec;
}
#terminal-sortie div { min-height: 1.35em; white-space: pre-wrap; overflow-wrap: anywhere; }
.invite { color: #8ae234; font-weight: 700; }
.chemin { color: #729fcf; font-weight: 700; }
.terminal-ligne { display: flex; align-items: baseline; }
.terminal-ligne > span { flex: none; }
.terminal-ligne input {
  flex: 1; min-width: 0; padding: 0 0 0 1ch; background: none; border: 0; outline: 0;
  color: inherit; font: inherit; caret-color: #eeeeec;
}

/* ---------- Icônes du bureau : dossiers ---------- */
.desk-icon .ic-dossier { width: 60px; height: 56px; }

/* ---------- Snake ---------- */
.fen-snake {
  top: 70px; left: 220px; min-width: 260px;
  width: min(460px, calc(100vw - 110px)); height: min(560px, calc(100vh - 100px));
}
.fen-snake:focus { outline: none; }
.win-body.snake { background: #1d0b17; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
.snake-barre { flex: none; display: flex; align-items: center; gap: 16px; font-size: 14px; }
.snake-barre b { color: var(--orange); }
.snake-barre button { margin-left: auto; padding: 4px 12px; border-radius: 6px; background: rgba(255, 255, 255, 0.12); }
.snake-barre button:hover { background: rgba(255, 255, 255, 0.22); }
.snake-zone { flex: 1; min-height: 0; display: grid; place-items: center; }
.snake-zone canvas {
  max-width: 100%; max-height: 100%; border-radius: 6px; touch-action: none;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
}
.snake-aide { flex: none; margin: 0; font-size: 12px; text-align: center; color: rgba(255, 255, 255, 0.6); }

/* ---------- Explorateur de fichiers : fil d'Ariane et dossier vide ---------- */
.fich-chemin { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; padding: 6px 10px; }
.fich-chemin button { padding: 3px 8px; border-radius: 6px; }
.fich-chemin button:hover { background: rgba(255, 255, 255, 0.12); }
.fich-chemin button:last-of-type { font-weight: 700; color: #fff; }
.fich-chemin span { opacity: 0.5; }
.fich-vide { grid-column: 1 / -1; margin: 24px 0; text-align: center; color: rgba(255, 255, 255, 0.6); }

/* ---------- Fenêtre Paramètres ---------- */
.fen-reglages {
  top: 80px; left: 160px; min-width: 300px;
  width: min(700px, calc(100vw - 110px)); height: min(470px, calc(100vh - 100px));
}
.win-body.reglages { background: #2b2b2b; container-type: inline-size; }
.reg-grille { height: 100%; display: flex; flex-direction: column; }
.reg-onglets { flex: none; display: flex; gap: 4px; padding: 8px; background: #333; overflow-x: auto; }
.reg-onglet { padding: 8px 14px; border-radius: 8px; font-size: 14px; text-align: left; white-space: nowrap; }
.reg-onglet:hover { background: rgba(255, 255, 255, 0.08); }
.reg-onglet[aria-selected="true"] { background: var(--orange); }
.reg-contenu { flex: 1; min-height: 0; overflow-y: auto; padding: 16px 20px 20px; }
.reg-contenu h2 { margin: 0 0 12px; font-size: 15px; }
.reg-contenu section > h2:not(:first-child) { margin-top: 26px; }

.fonds { display: grid; grid-template-columns: repeat(auto-fill, 130px); gap: 14px; }
.fond { padding: 6px; display: flex; flex-direction: column; gap: 6px; border: 2px solid transparent; border-radius: 10px; font-size: 13px; text-align: center; }
.fond:hover { background: rgba(255, 255, 255, 0.06); }
.fond[aria-pressed="true"] { border-color: var(--orange); }
.fond-vignette { height: 74px; border-radius: 6px; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18); }

.couleurs { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 14px; }
.pastille { width: 36px; height: 36px; border-radius: 50%; border: 2px solid rgba(255, 255, 255, 0.3); }
.pastille[aria-pressed="true"] { outline: 3px solid var(--orange); outline-offset: 2px; }
.champ { display: flex; align-items: center; gap: 10px; font-size: 14px; }
.champ input { width: 44px; height: 30px; padding: 0; border: 0; background: none; cursor: pointer; }

.reg-contenu select {
  width: min(340px, 100%); padding: 8px 10px; border-radius: 8px;
  background: #3a3a3a; color: #fff; border: 1px solid rgba(255, 255, 255, 0.2); font: inherit;
}
.apercu-police { margin: 14px 0 0; font-size: 18px; }
.apercu-heure { margin: 14px 0 0; font-size: 15px; color: rgba(255, 255, 255, 0.85); }
.reg-reset { margin-top: 28px; padding: 8px 14px; border-radius: 8px; background: rgba(255, 255, 255, 0.12); font-size: 13px; }
.reg-reset:hover { background: rgba(255, 255, 255, 0.22); }

@container (min-width: 560px) {
  .reg-grille { flex-direction: row; }
  .reg-onglets { flex-direction: column; width: 180px; padding: 12px 8px; overflow: visible; }
}

/* ---------- Fenêtre PDF ---------- */
.fen-pdf {
  top: 70px; left: 170px; min-width: 300px;
  width: min(760px, calc(100vw - 110px)); height: min(540px, calc(100vh - 100px));
}

/* ---------- Diaporama (images + miniatures) ---------- */
.fen-diapo {
  top: 55px; left: 150px; min-width: 300px;
  width: min(920px, calc(100vw - 110px)); height: min(580px, calc(100vh - 100px));
}
.fen-diapo:focus { outline: none; }
.win-body.diapo { background: #14060f; container-type: inline-size; }
.diapo-grille { height: 100%; display: flex; }
.diapo-miniatures {
  display: none; flex: none; width: 150px; margin: 0; padding: 10px 8px;
  list-style: none; overflow-y: auto; background: #1d0b17;
}
.diapo-miniatures li + li { margin-top: 8px; }
.diapo-miniatures button {
  position: relative; display: block; width: 100%; overflow: hidden;
  border: 2px solid transparent; border-radius: 6px; background: #000;
}
.diapo-miniatures button:hover { border-color: rgba(255, 255, 255, 0.4); }
.diapo-miniatures button[aria-current="true"] { border-color: var(--orange); }
.diapo-miniatures img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
.diapo-miniatures .num { position: absolute; left: 4px; bottom: 3px; padding: 0 5px; border-radius: 3px; background: rgba(0, 0, 0, 0.65); font-size: 11px; }
@container (min-width: 600px) { .diapo-miniatures { display: block; } }

.diapo-principal { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.diapo-principal:fullscreen { background: #000; }
.diapo-zone { flex: 1; min-height: 0; container-type: size; display: grid; place-items: center; padding: 10px; }
/* La diapositive garde toujours son format 16/9 et tient dans l'espace disponible */
.diapo-scene { width: min(100cqw, 177.78cqh); aspect-ratio: 16 / 9; overflow: hidden; border-radius: 6px; background: #000; }
.diapo-scene { touch-action: pan-y; user-select: none; }
.diapo-scene img { display: block; width: 100%; height: 100%; -webkit-user-drag: none; }
.diapo-progres { flex: none; height: 3px; background: rgba(255, 255, 255, 0.12); }
.diapo-progres span { display: block; width: 0; height: 100%; background: var(--orange); transition: width 0.2s; }
.diapo-commandes { flex: none; display: flex; align-items: center; gap: 12px; padding: 8px 12px; font-size: 13px; }
.diapo-commandes button, .diapo-lien {
  min-width: 32px; height: 32px; padding: 0 12px; border-radius: 16px;
  display: inline-grid; place-items: center; background: rgba(255, 255, 255, 0.12);
  color: #fff; font-size: 20px; text-decoration: none;
}
.diapo-commandes button:hover:not(:disabled), .diapo-lien:hover { background: rgba(255, 255, 255, 0.24); }
.diapo-commandes button:disabled { opacity: 0.35; cursor: default; }
.diapo-commandes .diapo-texte, .diapo-lien { font-size: 13px; }
.diapo-lien { margin-left: auto; }
.diapo-lien[hidden] + .diapo-texte { margin-left: auto; }

/* ---------- Petits écrans (téléphone) : les fenêtres occupent toute la place à droite du dock ---------- */
@media (max-width: 700px) {
  .window:not(.maximized) {
    top: 40px !important; left: 60px !important;
    width: calc(100vw - 64px) !important; height: calc(100vh - 80px) !important;
  }
  .rz { display: none; }
  .diapo-commandes { flex-wrap: wrap; gap: 8px; }
}
