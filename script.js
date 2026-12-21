// Horloge de la barre du haut, au format d'Ubuntu (ex. : lun. 21 déc.  14:32)
const horloge = document.getElementById("horloge");

function majHorloge() {
  const now = new Date();
  const date = now.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
  const heure = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  horloge.textContent = date + "  " + heure;
}
majHorloge();
setInterval(majHorloge, 15000);

// Plus tard : ouvrir le menu démarrer et les PDF depuis ici.
// document.getElementById("btn-apps").addEventListener("click", ...);

// ---------- Fenêtre du CV ----------
const icone = document.getElementById("icone-cv");
const fenetre = document.getElementById("fenetre-cv");
const barre = document.getElementById("barre-cv");
const MIN_L = 280, MIN_H = 200, HAUT = 30, DOCK = 68;

// Un clic ou un double-clic sur l'icône ouvre la fenêtre
icone.addEventListener("click", () => {
  icone.classList.add("selected");
  fenetre.classList.add("open");
});
document.getElementById("bureau").addEventListener("click", (e) => {
  if (!icone.contains(e.target)) icone.classList.remove("selected");
});

document.getElementById("cv-fermer").addEventListener("click", () => fenetre.classList.remove("open"));
document.getElementById("cv-reduire").addEventListener("click", () => fenetre.classList.remove("open"));
const basculerAgrandir = () => fenetre.classList.toggle("maximized");
document.getElementById("cv-agrandir").addEventListener("click", basculerAgrandir);
barre.addEventListener("dblclick", (e) => { if (!e.target.closest("button")) basculerAgrandir(); });

// Fixe la taille et la position en pixels pour pouvoir les modifier ensuite
function figer() {
  const r = fenetre.getBoundingClientRect();
  Object.assign(fenetre.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
}

// Déplacer la fenêtre en tirant la barre de titre
barre.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button") || fenetre.classList.contains("maximized")) return;
  figer();
  const dx = e.clientX - fenetre.offsetLeft, dy = e.clientY - fenetre.offsetTop;
  barre.setPointerCapture(e.pointerId);
  fenetre.classList.add("dragging");
  const bouger = (ev) => {
    const x = Math.min(Math.max(ev.clientX - dx, DOCK), window.innerWidth - 80);
    const y = Math.min(Math.max(ev.clientY - dy, HAUT), window.innerHeight - 40);
    fenetre.style.left = x + "px";
    fenetre.style.top = y + "px";
  };
  const fin = () => {
    fenetre.classList.remove("dragging");
    barre.removeEventListener("pointermove", bouger);
    barre.removeEventListener("pointerup", fin);
  };
  barre.addEventListener("pointermove", bouger);
  barre.addEventListener("pointerup", fin);
});

// Redimensionner à la souris : bord droit, bord bas, coin bas-droit
fenetre.querySelectorAll(".rz").forEach((poignee) => {
  poignee.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    figer();
    const dir = poignee.dataset.dir;
    const x0 = e.clientX, y0 = e.clientY;
    const l0 = fenetre.offsetWidth, h0 = fenetre.offsetHeight;
    poignee.setPointerCapture(e.pointerId);
    fenetre.classList.add("dragging");
    const bouger = (ev) => {
      if (dir.includes("e")) {
        fenetre.style.width = Math.min(Math.max(l0 + ev.clientX - x0, MIN_L), window.innerWidth - fenetre.offsetLeft) + "px";
      }
      if (dir.includes("s")) {
        fenetre.style.height = Math.min(Math.max(h0 + ev.clientY - y0, MIN_H), window.innerHeight - fenetre.offsetTop) + "px";
      }
    };
    const fin = () => {
      fenetre.classList.remove("dragging");
      poignee.removeEventListener("pointermove", bouger);
      poignee.removeEventListener("pointerup", fin);
    };
    poignee.addEventListener("pointermove", bouger);
    poignee.addEventListener("pointerup", fin);
  });
});
