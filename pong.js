// Mini-jeu Pong contre l'ordinateur, lancé par la commande « pong » du terminal.
(function () {
  "use strict";
  const win = document.getElementById("fenetre-pong");
  const canvas = document.getElementById("pong-canvas");
  const ctx = canvas && canvas.getContext("2d");
  if (!win || !ctx) return;

  const W = canvas.width, H = canvas.height;
  const scoreJ = document.getElementById("pong-score-j");
  const scoreO = document.getElementById("pong-score-o");
  const bouton = document.getElementById("pong-action");
  const RAQ_L = 10, RAQ_H = 76, BALLE = 8;   // largeur et hauteur des raquettes, rayon de la balle
  const BUT = 7;                             // premier à 7 points
  const VITESSE_JOUEUR = 460, VITESSE_ORDI = 240;   // pixels par seconde

  let joueur, ordi, balle, points, attente, erreurOrdi, cibleSouris;
  let etat = "attente";                      // attente | jeu | pause | fini
  let raf = 0, dernier = 0;
  const touches = { haut: false, bas: false };

  // ---------- Partie ----------
  function nouvellePartie() {
    cancelAnimationFrame(raf);
    raf = 0;
    joueur = { x: 20, y: H / 2 };            // y = centre de la raquette
    ordi = { x: W - 20 - RAQ_L, y: H / 2 };
    points = { j: 0, o: 0 };
    cibleSouris = null;
    etat = "attente";
    servir(-1);
    majScore();
    dessiner();
  }
  // sens : -1 = la balle part vers le joueur, 1 = vers l'ordinateur
  function servir(sens) {
    const angle = Math.random() * 0.8 - 0.4;
    balle = { x: W / 2, y: H / 2, vx: sens * 300 * Math.cos(angle), vy: 300 * Math.sin(angle) };
    attente = 0.8;                           // courte pause avant le service
    erreurOrdi = (Math.random() - 0.5) * 110;
  }
  function demarrer() { etat = "jeu"; dernier = performance.now(); raf = requestAnimationFrame(boucle); majScore(); }
  function arreter() { cancelAnimationFrame(raf); raf = 0; }
  function pause() { if (etat === "jeu") { etat = "pause"; arreter(); majScore(); dessiner(); } }
  function reprendre() { if (etat === "pause") demarrer(); }

  function boucle(t) {
    const dt = Math.min(0.033, (t - dernier) / 1000);
    dernier = t;
    maj(dt);
    if (etat === "jeu") { dessiner(); raf = requestAnimationFrame(boucle); }
  }

  const borne = (y) => Math.max(RAQ_H / 2, Math.min(H - RAQ_H / 2, y));

  function maj(dt) {
    // Raquette du joueur : clavier, sinon suit la souris ou le doigt
    const mouvement = (touches.bas ? 1 : 0) - (touches.haut ? 1 : 0);
    if (mouvement) { cibleSouris = null; joueur.y += mouvement * VITESSE_JOUEUR * dt; }
    else if (cibleSouris !== null) {
      const pas = 900 * dt;
      joueur.y += Math.max(-pas, Math.min(pas, cibleSouris - joueur.y));
    }
    joueur.y = borne(joueur.y);

    // Ordinateur : suit la balle quand elle arrive, avec une marge d'erreur et une vitesse limitée
    const cible = balle.vx > 0 ? balle.y + erreurOrdi : H / 2;
    const ecart = cible - ordi.y;
    const pas = VITESSE_ORDI * dt * (balle.vx > 0 ? 1 : 0.5);
    if (Math.abs(ecart) > 4) ordi.y += Math.max(-pas, Math.min(pas, ecart));
    ordi.y = borne(ordi.y);

    if (attente > 0) { attente -= dt; return; }
    balle.x += balle.vx * dt;
    balle.y += balle.vy * dt;
    if (balle.y < BALLE) { balle.y = BALLE; balle.vy = Math.abs(balle.vy); }
    if (balle.y > H - BALLE) { balle.y = H - BALLE; balle.vy = -Math.abs(balle.vy); }
    rebond(joueur, true);
    rebond(ordi, false);
    if (balle.x < -BALLE) point("o");
    else if (balle.x > W + BALLE) point("j");
  }

  // La balle rebondit sur une raquette ; plus elle touche près du bord, plus l'angle est fort.
  function rebond(raquette, versDroite) {
    if (versDroite ? balle.vx >= 0 : balle.vx <= 0) return;
    const touche = balle.x + BALLE >= raquette.x && balle.x - BALLE <= raquette.x + RAQ_L
      && Math.abs(balle.y - raquette.y) <= RAQ_H / 2 + BALLE;
    if (!touche) return;
    const rel = Math.max(-1, Math.min(1, (balle.y - raquette.y) / (RAQ_H / 2)));
    const vitesse = Math.min(Math.hypot(balle.vx, balle.vy) * 1.07, 680);   // elle accélère à chaque échange
    const angle = rel * (Math.PI / 3.4);
    balle.vx = (versDroite ? 1 : -1) * vitesse * Math.cos(angle);
    balle.vy = vitesse * Math.sin(angle);
    balle.x = versDroite ? raquette.x + RAQ_L + BALLE : raquette.x - BALLE;
    if (versDroite) erreurOrdi = (Math.random() - 0.5) * 110;
  }

  function point(qui) {
    points[qui]++;
    majScore();
    if (points[qui] >= BUT) {
      etat = "fini";
      arreter();
      majScore();
      dessiner(qui === "j" ? "Gagné, bravo !" : "Perdu…");
      return;
    }
    servir(qui === "j" ? 1 : -1);            // la balle repart vers celui qui a perdu le point
  }

  // ---------- Commandes ----------
  function action() {
    if (etat === "attente") demarrer();
    else if (etat === "jeu") pause();
    else if (etat === "pause") reprendre();
    else { nouvellePartie(); demarrer(); }
  }
  win.addEventListener("keydown", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === "ArrowUp" || k === "z" || k === "w") { e.preventDefault(); touches.haut = true; if (etat === "attente") demarrer(); }
    else if (k === "ArrowDown" || k === "s") { e.preventDefault(); touches.bas = true; if (etat === "attente") demarrer(); }
    else if ((k === " " || k === "Enter" || k === "p") && !e.repeat) { e.preventDefault(); action(); }
  });
  win.addEventListener("keyup", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === "ArrowUp" || k === "z" || k === "w") touches.haut = false;
    else if (k === "ArrowDown" || k === "s") touches.bas = false;
  });
  bouton.addEventListener("click", () => { action(); win.focus(); });

  // Souris ou doigt : la raquette suit le pointeur
  function suivre(e) {
    const r = canvas.getBoundingClientRect();
    cibleSouris = ((e.clientY - r.top) / r.height) * H;
  }
  canvas.addEventListener("pointermove", suivre);
  canvas.addEventListener("pointerdown", (e) => {
    suivre(e);
    if (etat !== "jeu") action();
  });

  // Clic ailleurs : pause. Fenêtre fermée : partie abandonnée. Fenêtre réduite : pause.
  win.addEventListener("focusout", (e) => {
    touches.haut = touches.bas = false;
    if (!win.contains(e.relatedTarget)) pause();
  });
  new MutationObserver(() => {
    if (!win.classList.contains("open")) nouvellePartie();
    else if (win.classList.contains("reduite")) pause();
  }).observe(win, { attributes: true, attributeFilter: ["class"] });

  // ---------- Affichage ----------
  function majScore() {
    scoreJ.textContent = points.j;
    scoreO.textContent = points.o;
    bouton.textContent = etat === "jeu" ? "Pause" : etat === "pause" ? "Reprendre" : etat === "fini" ? "Rejouer" : "Démarrer";
  }
  function message(titre, sous) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "700 28px Ubuntu, sans-serif";
    ctx.fillText(titre, W / 2, H / 2 - 6);
    ctx.font = "16px Ubuntu, sans-serif";
    ctx.fillText(sous, W / 2, H / 2 + 24);
  }
  function dessiner(texte) {
    ctx.fillStyle = "#1d0b17";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
    for (let y = 8; y < H; y += 28) ctx.fillRect(W / 2 - 2, y, 4, 14);   // filet central
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(joueur.x, joueur.y - RAQ_H / 2, RAQ_L, RAQ_H);
    ctx.fillStyle = "#e95420";
    ctx.fillRect(ordi.x, ordi.y - RAQ_H / 2, RAQ_L, RAQ_H);
    ctx.fillStyle = "#8ae234";
    ctx.beginPath();
    ctx.arc(balle.x, balle.y, BALLE, 0, Math.PI * 2);
    ctx.fill();
    if (etat === "attente") message("Prêt ?", "Bouge la souris ou appuie sur ↑ ↓ pour commencer");
    else if (etat === "pause") message("Pause", "Espace pour reprendre");
    else if (etat === "fini") message(texte || "Fin", "Entrée ou Espace pour rejouer");
  }

  nouvellePartie();
  // Appelée par la commande « pong » du terminal
  window.demarrerPong = function () {
    nouvellePartie();
    win.focus();
  };
})();
