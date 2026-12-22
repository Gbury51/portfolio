// ---------- Horloge de la barre du haut (ex. : lun. 21 déc.  14:32) ----------
const horloge = document.getElementById("horloge");

function majHorloge() {
  const now = new Date();
  const date = now.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
  const heure = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  horloge.textContent = date + "  " + heure;
}
majHorloge();
setInterval(majHorloge, 15000);

// ---------- Fenêtres : déplacer, redimensionner, agrandir, réduire, fermer ----------
const MIN_L = 280, MIN_H = 200, HAUT = 30, DOCK = 68;
const fenetres = [...document.querySelectorAll(".window")];

function mettreAuPremierPlan(win) {
  fenetres.forEach((w) => (w.style.zIndex = 8));
  win.style.zIndex = 9;
}

// Ouvre une fenêtre (ou la ramène si elle était réduite)
function ouvrirFenetre(win) {
  win.classList.add("open");
  win.classList.remove("reduite");
  mettreAuPremierPlan(win);
}

function initFenetre(win, options = {}) {
  const barre = win.querySelector(".titlebar");
  const basculerAgrandir = () => win.classList.toggle("maximized");

  // Fixe la taille et la position en pixels pour pouvoir les modifier ensuite
  function figer() {
    const r = win.getBoundingClientRect();
    Object.assign(win.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
  }

  win.addEventListener("pointerdown", () => mettreAuPremierPlan(win));

  win.querySelector(".b-reduire").addEventListener("click", () => {
    // reduireSansFermer : la fenêtre reste active en arrière-plan (ex. : la musique continue)
    if (options.reduireSansFermer) win.classList.add("reduite");
    else win.classList.remove("open");
  });
  win.querySelector(".b-agrandir").addEventListener("click", basculerAgrandir);
  win.querySelector(".b-fermer").addEventListener("click", () => win.classList.remove("open"));
  barre.addEventListener("dblclick", (e) => { if (!e.target.closest("button")) basculerAgrandir(); });

  // Déplacer la fenêtre en tirant la barre de titre
  barre.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || win.classList.contains("maximized")) return;
    figer();
    const dx = e.clientX - win.offsetLeft, dy = e.clientY - win.offsetTop;
    barre.setPointerCapture(e.pointerId);
    win.classList.add("dragging");
    const bouger = (ev) => {
      win.style.left = Math.min(Math.max(ev.clientX - dx, DOCK), window.innerWidth - 80) + "px";
      win.style.top = Math.min(Math.max(ev.clientY - dy, HAUT), window.innerHeight - 40) + "px";
    };
    const fin = () => {
      win.classList.remove("dragging");
      barre.removeEventListener("pointermove", bouger);
      barre.removeEventListener("pointerup", fin);
    };
    barre.addEventListener("pointermove", bouger);
    barre.addEventListener("pointerup", fin);
  });

  // Redimensionner à la souris : bord droit, bord bas, coin bas-droit
  win.querySelectorAll(".rz").forEach((poignee) => {
    poignee.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      figer();
      const dir = poignee.dataset.dir;
      const x0 = e.clientX, y0 = e.clientY;
      const l0 = win.offsetWidth, h0 = win.offsetHeight;
      poignee.setPointerCapture(e.pointerId);
      win.classList.add("dragging");
      const bouger = (ev) => {
        if (dir.includes("e")) {
          win.style.width = Math.min(Math.max(l0 + ev.clientX - x0, MIN_L), window.innerWidth - win.offsetLeft) + "px";
        }
        if (dir.includes("s")) {
          win.style.height = Math.min(Math.max(h0 + ev.clientY - y0, MIN_H), window.innerHeight - win.offsetTop) + "px";
        }
      };
      const fin = () => {
        win.classList.remove("dragging");
        poignee.removeEventListener("pointermove", bouger);
        poignee.removeEventListener("pointerup", fin);
      };
      poignee.addEventListener("pointermove", bouger);
      poignee.addEventListener("pointerup", fin);
    });
  });
}

// ---------- Fenêtre du CV ----------
const icone = document.getElementById("icone-cv");
const fenetreCV = document.getElementById("fenetre-cv");
initFenetre(fenetreCV);

// Icônes du bureau : un clic ou un double-clic ouvre l'application
const iconesBureau = [...document.querySelectorAll(".desk-icon")];
function selectionner(ic) { iconesBureau.forEach((i) => i.classList.toggle("selected", i === ic)); }
function ouvrirCV() {
  selectionner(icone);
  ouvrirFenetre(fenetreCV);
}
iconesBureau.forEach((ic) => ic.addEventListener("click", () => {
  selectionner(ic);
  lancer(ic.dataset.lancer);
}));
document.getElementById("bureau").addEventListener("click", (e) => {
  if (!e.target.closest(".desk-icon")) selectionner(null);
});

// ---------- Fenêtre Musique (la logique du lecteur est dans musique/lecteur.js) ----------
initFenetre(document.getElementById("fenetre-musique"), { reduireSansFermer: true });

// ---------- Menu "Afficher les applications" ----------
const menu = document.getElementById("menu-apps");
const boutonApps = document.getElementById("btn-apps");
const champ = document.getElementById("recherche-apps");
const apps = [...document.querySelectorAll("#liste-apps .app")];
const aucun = document.getElementById("aucun-resultat");

function ouvrirMenu() {
  menu.hidden = false;
  boutonApps.classList.add("active");
  boutonApps.setAttribute("aria-expanded", "true");
  champ.value = "";
  filtrer();
  champ.focus();
}
function fermerMenu() {
  menu.hidden = true;
  boutonApps.classList.remove("active");
  boutonApps.setAttribute("aria-expanded", "false");
}
function basculerMenu() { menu.hidden ? ouvrirMenu() : fermerMenu(); }

// Recherche : ignore les accents et les majuscules
const simplifier = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function filtrer() {
  const terme = simplifier(champ.value.trim());
  let visibles = 0;
  apps.forEach((a) => {
    const ok = simplifier(a.textContent).includes(terme);
    a.hidden = !ok;
    if (ok) visibles++;
  });
  aucun.hidden = visibles > 0;
}
champ.addEventListener("input", filtrer);

boutonApps.addEventListener("click", basculerMenu);
document.getElementById("btn-activites").addEventListener("click", basculerMenu);

// Fermer : touche Échap, ou clic sur le fond du menu
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) fermerMenu(); });
menu.addEventListener("click", (e) => {
  if (!e.target.closest(".app, .search")) fermerMenu();
});

// Lancer une application depuis la grille
apps.forEach((a) => a.addEventListener("click", () => lancer(a.dataset.action)));

// ---------- Petit message temporaire en bas du bureau ----------
function afficherMessage(texte) {
  const ancien = document.querySelector(".toast");
  if (ancien) ancien.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.textContent = texte;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 6000);
}


// ---------- Lancer une application (menu, dock, fenêtre Fichiers, terminal) ----------
const fenetreFichiers = document.getElementById("fenetre-fichiers");
const fenetreTerminal = document.getElementById("fenetre-terminal");
initFenetre(fenetreFichiers);
initFenetre(fenetreTerminal);
const fenetreSnake = document.getElementById("fenetre-snake");
initFenetre(fenetreSnake);

function lancer(nom) {
  fermerMenu();
  switch (nom) {
    case "cv":
      ouvrirCV();
      break;
    case "musique":
      if (typeof window.ouvrirMusique === "function") window.ouvrirMusique();
      else afficherMessage("Le lecteur n'a pas pu se charger. Vérifie que le dossier « musique » (avec playlist.js et lecteur.js) est bien dans ton dépôt GitHub.");
      break;
    case "fichiers":
      ouvrirFenetre(fenetreFichiers);
      break;
    case "terminal":
      ouvrirFenetre(fenetreTerminal);
      termSaisie.focus();
      break;
    case "snake":
      if (typeof window.demarrerSnake === "function") {
        ouvrirFenetre(fenetreSnake);
        window.demarrerSnake();
      } else afficherMessage("Le jeu n'a pas pu se charger. Vérifie que le fichier snake.js est bien à la racine de ton dépôt GitHub.");
      break;
    default:
      afficherMessage("Cette application arrive bientôt.");
  }
}

// Dock à gauche
document.getElementById("dock-fichiers").addEventListener("click", () => lancer("fichiers"));
document.getElementById("dock-terminal").addEventListener("click", () => lancer("terminal"));

// Lien LinkedIn : on prévient si l'adresse d'exemple n'a pas encore été remplacée
document.getElementById("dock-linkedin").addEventListener("click", (e) => {
  if (e.currentTarget.getAttribute("href").toLowerCase().includes("ton-profil")) {
    e.preventDefault();
    afficherMessage("Remplace l'adresse LinkedIn d'exemple dans index.html (cherche « ton-profil »).");
  }
});

// Dossiers de la fenêtre Fichiers
fenetreFichiers.querySelectorAll(".fich").forEach((d) => {
  d.addEventListener("click", () => lancer(d.dataset.lancer));
});

// ---------- Terminal ----------
const termCorps = document.getElementById("terminal-corps");
const termSortie = document.getElementById("terminal-sortie");
const termSaisie = document.getElementById("terminal-saisie");
const historique = [];
let posHistorique = 0;

function termEcrire(texte) {
  const ligne = document.createElement("div");
  ligne.textContent = texte;
  termSortie.appendChild(ligne);
}
// Affiche la ligne tapée, précédée de l'invite de commande
function termInvite(commande) {
  const ligne = document.createElement("div");
  const utilisateur = document.createElement("span");
  utilisateur.className = "invite";
  utilisateur.textContent = "guillaume@portfolio";
  const chemin = document.createElement("span");
  chemin.className = "chemin";
  chemin.textContent = "~";
  ligne.append(utilisateur, ":", chemin, "$ " + commande);
  termSortie.appendChild(ligne);
}

const COMMANDES = {
  help() {
    [
      "Commandes disponibles :",
      "  help          afficher cette aide",
      "  whoami        qui suis-je ?",
      "  ls            lister les dossiers",
      "  pwd           afficher le dossier courant",
      "  date          afficher la date et l'heure",
      "  echo <texte>  répéter un texte",
      "  open <nom>    ouvrir cv, musique, fichiers ou projets",
      "  snake         lancer le jeu Snake",
      "  clear         effacer l'écran",
      "  exit          fermer le terminal",
    ].forEach(termEcrire);
  },
  whoami() { termEcrire("Guillaume Bury – Administrateur systèmes et réseaux, Reims."); },
  ls() { termEcrire("cv  musique  projets"); },
  pwd() { termEcrire("/home/guillaume"); },
  date() { termEcrire(new Date().toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "medium" })); },
  echo(args) { termEcrire(args.join(" ")); },
  open(args) {
    const cible = (args[0] || "").toLowerCase();
    if (["cv", "musique", "fichiers", "projets"].includes(cible)) { termEcrire("Ouverture de " + cible + "…"); lancer(cible); }
    else termEcrire(args.length ? "open : « " + args[0] + " » introuvable" : "open : indique quoi ouvrir (cv, musique, fichiers, projets)");
  },
  snake() { termEcrire("Lancement de Snake…"); lancer("snake"); },
  clear() { termSortie.textContent = ""; },
  exit() { fenetreTerminal.classList.remove("open"); },
};

function executer(ligne) {
  termInvite(ligne);
  const [cmd, ...args] = ligne.trim().split(/\s+/);
  if (!cmd) return;
  if (Object.prototype.hasOwnProperty.call(COMMANDES, cmd)) COMMANDES[cmd](args);
  else termEcrire("bash : " + cmd + " : commande introuvable");
}

termSaisie.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const ligne = termSaisie.value;
    if (ligne.trim()) historique.push(ligne);
    posHistorique = historique.length;
    termSaisie.value = "";
    executer(ligne);
    termCorps.scrollTop = termCorps.scrollHeight;
  } else if (e.key === "ArrowUp" && posHistorique > 0) {
    e.preventDefault();
    termSaisie.value = historique[--posHistorique];
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    posHistorique = Math.min(posHistorique + 1, historique.length);
    termSaisie.value = historique[posHistorique] || "";
  }
});
// Un clic dans le terminal place le curseur sur la ligne de commande (sauf pour sélectionner du texte)
termCorps.addEventListener("click", () => {
  if (!window.getSelection().toString()) termSaisie.focus();
});

termEcrire("Bienvenue sur le portfolio de Guillaume Bury.");
termEcrire("Tape « help » pour voir les commandes disponibles.");
termEcrire("");
