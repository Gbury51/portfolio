// Mini-jeu Snake, lancé par la commande « snake » du terminal.
(function () {
  "use strict";
  const win = document.getElementById("fenetre-snake");
  const canvas = document.getElementById("snake-canvas");
  const ctx = canvas && canvas.getContext("2d");
  if (!win || !ctx) return;

  const scoreEl = document.getElementById("snake-score");
  const recordEl = document.getElementById("snake-record");
  const boutonAction = document.getElementById("snake-action");
  const N = 20;                       // le plateau fait 20 x 20 cases
  const T = canvas.width / N;         // taille d'une case en pixels

  let serpent, dir, file, nourriture, score, minuteur;
  let etat = "attente";               // attente | jeu | pause | fini
  let record = 0;
  try { record = +localStorage.getItem("snake-record") || 0; } catch (e) { /* stockage indisponible */ }

  // ---------- Partie ----------
  function nouvellePartie() {
    clearTimeout(minuteur);
    serpent = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    dir = { x: 1, y: 0 };
    file = [];                        // directions demandées, pour ne pas se retourner sur soi-même
    score = 0;
    etat = "attente";
    placerNourriture();
    majScore();
    dessiner();
  }
  function placerNourriture() {
    const libres = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (!serpent.some((s) => s.x === x && s.y === y)) libres.push({ x, y });
      }
    }
    nourriture = libres.length ? libres[Math.floor(Math.random() * libres.length)] : null;
  }
  function demarrer() { etat = "jeu"; planifier(); majScore(); }
  function planifier() {
    clearTimeout(minuteur);
    // Le serpent accélère à chaque pomme mangée
    minuteur = setTimeout(() => { tick(); if (etat === "jeu") planifier(); }, Math.max(60, 130 - score * 3));
  }
  function pause() { if (etat === "jeu") { etat = "pause"; clearTimeout(minuteur); majScore(); dessiner(); } }
  function reprendre() { if (etat === "pause") demarrer(); }

  function tick() {
    if (file.length) dir = file.shift();
    const tete = { x: serpent[0].x + dir.x, y: serpent[0].y + dir.y };
    const mange = !!nourriture && tete.x === nourriture.x && tete.y === nourriture.y;
    // Si le serpent ne grandit pas, sa queue libère une case
    const corps = mange ? serpent : serpent.slice(0, -1);
    const dehors = tete.x < 0 || tete.y < 0 || tete.x >= N || tete.y >= N;
    if (dehors || corps.some((s) => s.x === tete.x && s.y === tete.y)) return finir(false);
    serpent.unshift(tete);
    if (mange) {
      score++;
      placerNourriture();
      if (!nourriture) return finir(true);
    } else serpent.pop();
    majScore();
    dessiner();
  }
  function finir(gagne) {
    etat = "fini";
    clearTimeout(minuteur);
    if (score > record) {
      record = score;
      try { localStorage.setItem("snake-record", String(record)); } catch (e) { /* stockage indisponible */ }
    }
    majScore();
    dessiner(gagne ? "Parfait, plateau rempli !" : "Perdu !");
  }

  // ---------- Commandes ----------
  function tourner(dx, dy) {
    if (etat === "attente") {
      if (dx === -dir.x && dy === -dir.y) return;   // pas de demi-tour sur son propre corps
      dir = { x: dx, y: dy };
      demarrer();
      return;
    }
    if (etat !== "jeu") return;
    const derniere = file.length ? file[file.length - 1] : dir;
    const memeSens = dx === derniere.x && dy === derniere.y;
    const sensOppose = dx === -derniere.x && dy === -derniere.y;
    if (memeSens || sensOppose || file.length >= 2) return;
    file.push({ x: dx, y: dy });
  }
  // Espace / Entrée / bouton / toucher : démarrer, mettre en pause, reprendre ou rejouer
  function action() {
    if (etat === "attente") demarrer();
    else if (etat === "jeu") pause();
    else if (etat === "pause") reprendre();
    else { nouvellePartie(); demarrer(); }
  }
  const TOUCHES = {
    ArrowUp: [0, -1], z: [0, -1], w: [0, -1],
    ArrowDown: [0, 1], s: [0, 1],
    ArrowLeft: [-1, 0], q: [-1, 0], a: [-1, 0],
    ArrowRight: [1, 0], d: [1, 0],
  };
  win.addEventListener("keydown", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (Object.prototype.hasOwnProperty.call(TOUCHES, k)) { e.preventDefault(); tourner(TOUCHES[k][0], TOUCHES[k][1]); }
    else if (k === " " || k === "Enter" || k === "p") { e.preventDefault(); action(); }
  });
  boutonAction.addEventListener("click", () => { action(); win.focus(); });

  // Sur mobile : on glisse le doigt pour diriger, un simple toucher démarre ou met en pause
  let depart = null;
  canvas.addEventListener("pointerdown", (e) => { depart = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener("pointerup", (e) => {
    if (!depart) return;
    const dx = e.clientX - depart.x, dy = e.clientY - depart.y;
    depart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return action();
    if (Math.abs(dx) > Math.abs(dy)) tourner(dx > 0 ? 1 : -1, 0);
    else tourner(0, dy > 0 ? 1 : -1);
  });

  // Si on clique ailleurs, le jeu se met en pause (on ne peut plus diriger le serpent)
  win.addEventListener("focusout", (e) => { if (!win.contains(e.relatedTarget)) pause(); });
  // Fenêtre fermée : partie abandonnée. Fenêtre réduite : pause.
  new MutationObserver(() => {
    if (!win.classList.contains("open")) nouvellePartie();
    else if (win.classList.contains("reduite")) pause();
  }).observe(win, { attributes: true, attributeFilter: ["class"] });

  // ---------- Affichage ----------
  function majScore() {
    scoreEl.textContent = score;
    recordEl.textContent = record;
    boutonAction.textContent = etat === "jeu" ? "Pause" : etat === "pause" ? "Reprendre" : etat === "fini" ? "Rejouer" : "Démarrer";
  }
  function message(titre, sous) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "700 26px Ubuntu, sans-serif";
    ctx.fillText(titre, canvas.width / 2, canvas.height / 2 - 6);
    ctx.font = "16px Ubuntu, sans-serif";
    ctx.fillText(sous, canvas.width / 2, canvas.height / 2 + 24);
  }
  function dessiner(texte) {
    ctx.fillStyle = "#1d0b17";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.beginPath();
    for (let i = 1; i < N; i++) {
      ctx.moveTo(i * T, 0); ctx.lineTo(i * T, canvas.height);
      ctx.moveTo(0, i * T); ctx.lineTo(canvas.width, i * T);
    }
    ctx.stroke();
    if (nourriture) {
      ctx.fillStyle = "#8ae234";
      ctx.beginPath();
      ctx.arc(nourriture.x * T + T / 2, nourriture.y * T + T / 2, T / 2 - 3, 0, Math.PI * 2);
      ctx.fill();
    }
    serpent.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? "#ff7a45" : "#e95420";
      ctx.fillRect(s.x * T + 1, s.y * T + 1, T - 2, T - 2);
    });
    if (etat === "attente") message("Prêt ?", "Appuie sur une flèche pour commencer");
    else if (etat === "pause") message("Pause", "Espace pour reprendre");
    else if (etat === "fini") message(texte || "Perdu !", "Entrée ou Espace pour rejouer");
  }

  nouvellePartie();
  // Appelée par la commande « snake » du terminal
  window.demarrerSnake = function () {
    nouvellePartie();
    win.focus();
  };
})();
