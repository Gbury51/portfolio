// ---------- Horloge de la barre du haut (ex. : lun. 21 déc.  14:32) ----------
const horloge = document.getElementById("horloge");

function majHorloge() {
  const now = new Date();
  const zone = window.fuseauHoraire; // choisi dans les paramètres (vide = heure de l'appareil)
  const date = now.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: zone });
  const heure = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: zone });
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

// Boutons et poignées standard : ajoutés automatiquement à une fenêtre qui n'en a pas
const BOUTONS_FENETRE = '<div class="win-buttons">' +
  '<button type="button" class="b-reduire" aria-label="Réduire">&#8211;</button>' +
  '<button type="button" class="b-agrandir" aria-label="Agrandir ou restaurer">&#9633;</button>' +
  '<button type="button" class="close b-fermer" aria-label="Fermer">&#10005;</button></div>';
const POIGNEES_FENETRE = '<div class="rz rz-e" data-dir="e"></div><div class="rz rz-s" data-dir="s"></div><div class="rz rz-se" data-dir="se"></div>';

function initFenetre(win, options = {}) {
  const barre = win.querySelector(".titlebar");
  if (!barre) { console.warn("Fenêtre sans barre de titre (.titlebar) :", win.id); return; }
  if (!barre.querySelector(".win-buttons")) barre.insertAdjacentHTML("beforeend", BOUTONS_FENETRE);
  if (!win.querySelector(".rz")) win.insertAdjacentHTML("beforeend", POIGNEES_FENETRE);
  if (!fenetres.includes(win)) fenetres.push(win);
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

// Toutes les fenêtres (<section class="window">) reçoivent automatiquement leurs commandes :
// déplacer, redimensionner, agrandir, réduire et fermer. Une nouvelle fenêtre n'a rien d'autre à faire.
// data-reduire="garder" : la fenêtre reste active quand on la réduit (c'est le cas de la musique).
[...fenetres].forEach((w) => initFenetre(w, { reduireSansFermer: w.dataset.reduire === "garder" }));

// ---------- Fenêtre du CV ----------
const icone = document.getElementById("icone-cv");
const fenetreCV = document.getElementById("fenetre-cv");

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
document.getElementById("btn-activites").addEventListener("click", () => lancer("parametres"));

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
const fenetreSnake = document.getElementById("fenetre-snake");

function lancer(nom) {
  fermerMenu();
  // « commande:argument » : la commande est avant les deux-points, l'argument après
  const sep = nom.indexOf(":");
  const arg = sep < 0 ? "" : nom.slice(sep + 1);
  if (sep >= 0) nom = nom.slice(0, sep);
  switch (nom) {
    case "cv":
      ouvrirCV();
      break;
    case "musique":
      if (typeof window.ouvrirMusique === "function") window.ouvrirMusique();
      else afficherMessage("Le lecteur n'a pas pu se charger. Vérifie que le dossier « musique » (avec playlist.js et lecteur.js) est bien dans ton dépôt GitHub.");
      break;
    case "fichiers":
      ouvrirDossier([]);
      break;
    case "projets":
      ouvrirDossier(["Projets"]);
      break;
    case "parametres":
      if (typeof window.ouvrirParametres === "function") window.ouvrirParametres();
      else afficherMessage("Les paramètres n'ont pas pu se charger. Vérifie que le fichier parametres.js est bien à la racine de ton dépôt GitHub.");
      break;
    case "terminal":
      ouvrirFenetre(fenetreTerminal);
      termSaisie.focus();
      break;
    case "diaporama":
      if (typeof window.ouvrirDiaporama === "function" && window.ouvrirDiaporama(arg)) break;
      afficherMessage("Le diaporama n'a pas pu se charger. Vérifie que diaporama.js et le dossier « projets » sont bien dans ton dépôt GitHub.");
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

// ---------- Fenêtre PDF : affiche n'importe quel PDF du site ----------
const fenetrePdf = document.getElementById("fenetre-pdf");
function ouvrirPdf(titre, url) {
  document.getElementById("pdf-titre").textContent = titre;
  document.getElementById("pdf-objet").setAttribute("data", url);
  document.getElementById("pdf-lien").href = url;
  ouvrirFenetre(fenetrePdf);
}

// ---------- Explorateur de fichiers (fenêtre Fichiers) ----------
// Pour ajouter un dossier : copie une ligne { nom: "...", enfants: [] } dans la liste voulue.
const ARBORESCENCE = {
  nom: "Dossier personnel",
  enfants: [
    { nom: "CV", action: "cv" },
    { nom: "Musique", action: "musique" },
    {
      nom: "Projets",
      enfants: [
        {
          nom: "Migration SharePoint",
          enfants: [
            { nom: "Présentation", icone: "diapo", diaporama: "sharepoint" },
            { nom: "Présentation.pdf", icone: "pdf", fichier: "projets/migration-sharepoint.pdf" },
          ],
        },
        { nom: "Script de création de comptes", enfants: [] },
        { nom: "Petits scripts", enfants: [] },
      ],
    },
  ],
};
const ICONE_DOSSIER = '<svg viewBox="0 0 64 52" aria-hidden="true"><path d="M4 8a4 4 0 0 1 4-4h14l6 6h28a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#8f3f7d"/><path d="M4 18a4 4 0 0 1 4-4h48a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#c27bb0"/></svg>';
const ICONE_PDF = '<svg viewBox="0 0 64 52" aria-hidden="true"><path d="M17 2h22l11 11v37H17z" fill="#f2f2f2"/><path d="M39 2v11h11z" fill="#c9c9c9"/><rect x="17" y="27" width="33" height="13" fill="#e95420"/><text x="33.5" y="37" text-anchor="middle" font-family="Ubuntu, sans-serif" font-size="10" font-weight="700" fill="#fff">PDF</text></svg>';
const ICONE_DIAPO = '<svg viewBox="0 0 64 52" aria-hidden="true"><rect x="6" y="3" width="52" height="34" rx="4" fill="#e95420"/><path d="M27 12v16l14-8z" fill="#fff"/><path d="M32 37v8M22 47h20" stroke="#c27bb0" stroke-width="3" stroke-linecap="round" fill="none"/></svg>';
const ICONES = { dossier: ICONE_DOSSIER, pdf: ICONE_PDF, diapo: ICONE_DIAPO };
const fichChemin = document.getElementById("fich-chemin");
const fichGrille = document.getElementById("fich-grille");
const fichTitre = fenetreFichiers.querySelector(".win-title");
let cheminCourant = [];

function trouverDossier(chemin) {
  let noeud = ARBORESCENCE;
  for (const nom of chemin) {
    noeud = (noeud.enfants || []).find((e) => e.nom === nom);
    if (!noeud) return null;
  }
  return noeud;
}

function afficherDossier(chemin) {
  const dossier = trouverDossier(chemin);
  cheminCourant = dossier ? chemin : [];
  const courant = dossier || ARBORESCENCE;

  // Fil d'Ariane cliquable : Dossier personnel › Projets › ...
  fichChemin.textContent = "";
  [ARBORESCENCE.nom, ...cheminCourant].forEach((nom, i, tous) => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.textContent = nom;
    bouton.addEventListener("click", () => afficherDossier(cheminCourant.slice(0, i)));
    fichChemin.appendChild(bouton);
    if (i < tous.length - 1) {
      const sep = document.createElement("span");
      sep.textContent = "›";
      fichChemin.appendChild(sep);
    }
  });
  fichTitre.textContent = cheminCourant.length ? cheminCourant[cheminCourant.length - 1] : "Fichiers";

  // Contenu du dossier
  fichGrille.textContent = "";
  const enfants = courant.enfants || [];
  if (!enfants.length) {
    const vide = document.createElement("p");
    vide.className = "fich-vide";
    vide.textContent = "Ce dossier est vide pour le moment. La présentation arrivera bientôt.";
    fichGrille.appendChild(vide);
    return;
  }
  enfants.forEach((e) => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "fich";
    bouton.innerHTML = ICONES[e.icone || "dossier"];
    const nom = document.createElement("span");
    nom.textContent = e.nom;
    bouton.appendChild(nom);
    // Un dossier s'ouvre dans la même fenêtre ; un PDF, un diaporama ou une application s'ouvrent dans leur fenêtre
    bouton.addEventListener("click", () => {
      if (e.action) lancer(e.action);
      else if (e.fichier) ouvrirPdf(e.nom, e.fichier);
      else if (e.diaporama) lancer("diaporama:" + e.diaporama);
      else afficherDossier([...cheminCourant, e.nom]);
    });
    fichGrille.appendChild(bouton);
  });
}
function ouvrirDossier(chemin) {
  afficherDossier(chemin);
  ouvrirFenetre(fenetreFichiers);
}
afficherDossier([]);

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
  date() { termEcrire(new Date().toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "medium", timeZone: window.fuseauHoraire })); },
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
