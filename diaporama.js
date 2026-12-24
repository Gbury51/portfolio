// Visionneuse de diaporama : diapositives une par une, miniatures, clavier, glisser du doigt, plein écran.
// Le contenu d'un diaporama est décrit dans projets/*.js (voir projets/migration-sharepoint.js).
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const win = $("fenetre-diapo");
  if (!win) return;
  const image = $("diapo-image");
  const scene = $("diapo-scene");
  const compteur = $("diapo-compteur");
  const progres = $("diapo-progres");
  const lienPdf = $("diapo-pdf");
  const principal = $("diapo-principal");
  const miniatures = $("diapo-miniatures");
  const btnPrec = $("diapo-prec");
  const btnSuiv = $("diapo-suiv");
  const btnPlein = $("diapo-plein");
  let config = null;
  let n = 0;
  let erreurSignalee = false;

  const src = (i) => config.dossier + "/slide-" + String(i + 1).padStart(2, "0") + ".webp";

  function afficher(i) {
    const total = config.diapos.length;
    n = Math.max(0, Math.min(i, total - 1));
    image.src = src(n);
    image.alt = "Diapositive " + (n + 1) + " sur " + total + " : " + config.diapos[n];
    compteur.textContent = (n + 1) + " / " + total;
    progres.style.width = ((n + 1) / total * 100) + "%";
    btnPrec.disabled = n === 0;
    btnSuiv.disabled = n === total - 1;
    // Miniature courante, gardée visible dans la colonne de gauche
    [...miniatures.children].forEach((li, k) => {
      if (k === n) li.firstChild.setAttribute("aria-current", "true");
      else li.firstChild.removeAttribute("aria-current");
    });
    const courante = miniatures.children[n];
    if (courante) {
      const c = courante.getBoundingClientRect(), m = miniatures.getBoundingClientRect();
      if (c.top < m.top) miniatures.scrollTop -= m.top - c.top + 8;
      else if (c.bottom > m.bottom) miniatures.scrollTop += c.bottom - m.bottom + 8;
    }
    // On précharge les diapositives voisines pour que le changement soit instantané
    [n - 1, n + 1].forEach((k) => { if (k >= 0 && k < total) new Image().src = src(k); });
  }
  const suivante = () => afficher(n + 1);
  const precedente = () => afficher(n - 1);
  const basculerPleinEcran = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (principal.requestFullscreen) principal.requestFullscreen();
  };

  btnPrec.addEventListener("click", precedente);
  btnSuiv.addEventListener("click", suivante);
  if (!document.fullscreenEnabled) btnPlein.hidden = true;
  btnPlein.addEventListener("click", basculerPleinEcran);

  image.addEventListener("error", () => {
    if (erreurSignalee) return;
    erreurSignalee = true;
    afficherMessage("Les images du diaporama sont introuvables. Vérifie que le dossier « projets/migration-sharepoint » est bien dans ton dépôt GitHub.");
  });

  // Clavier (quand la fenêtre du diaporama est active)
  win.addEventListener("keydown", (e) => {
    const touches = {
      ArrowRight: suivante, ArrowDown: suivante, PageDown: suivante, " ": suivante,
      ArrowLeft: precedente, ArrowUp: precedente, PageUp: precedente,
      Home: () => afficher(0), End: () => afficher(config.diapos.length - 1), f: basculerPleinEcran,
    };
    if (config && Object.prototype.hasOwnProperty.call(touches, e.key)) { e.preventDefault(); touches[e.key](); }
  });

  // Mobile : glisser le doigt pour changer de diapositive
  let depart = null;
  scene.addEventListener("pointerdown", (e) => { depart = e.clientX; });
  scene.addEventListener("pointerup", (e) => {
    if (depart === null) return;
    const dx = e.clientX - depart;
    depart = null;
    if (Math.abs(dx) > 40) (dx < 0 ? suivante : precedente)();
  });

  // Appelée depuis le dossier du projet : ouvre le diaporama dont on donne la clé (ex. « sharepoint »)
  window.ouvrirDiaporama = function (cle) {
    const d = window.DIAPORAMAS && window.DIAPORAMAS[cle];
    if (!d) return false;
    config = d;
    erreurSignalee = false;
    $("diapo-titre-fenetre").textContent = d.titre;
    lienPdf.hidden = !d.pdf;
    if (d.pdf) lienPdf.href = d.pdf;
    miniatures.textContent = "";
    d.diapos.forEach((titre, k) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.title = titre;
      b.setAttribute("aria-label", "Aller à la diapositive " + (k + 1) + " : " + titre);
      const im = document.createElement("img");
      im.alt = "";
      im.loading = "lazy";
      im.src = src(k);
      const num = document.createElement("span");
      num.className = "num";
      num.textContent = String(k + 1);
      b.append(im, num);
      b.addEventListener("click", () => afficher(k));
      li.appendChild(b);
      miniatures.appendChild(li);
    });
    afficher(0);
    ouvrirFenetre(win);
    win.focus();
    return true;
  };
})();
