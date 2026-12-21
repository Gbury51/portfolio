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

// Un clic ou un double-clic sur l'icône ouvre la fenêtre
function ouvrirCV() {
  icone.classList.add("selected");
  ouvrirFenetre(fenetreCV);
}
icone.addEventListener("click", ouvrirCV);
document.getElementById("bureau").addEventListener("click", (e) => {
  if (!icone.contains(e.target)) icone.classList.remove("selected");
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
apps.forEach((a) => {
  a.addEventListener("click", () => {
    const action = a.dataset.action;
    if (action === "cv") { fermerMenu(); ouvrirCV(); }
    else if (action === "musique") { fermerMenu(); window.ouvrirMusique(); }
    // Les autres applications seront reliées plus tard (data-action="bientot")
  });
});
