// Fenêtre Paramètres : arrière-plan, couleur des barres, police et fuseau horaire.
// Les choix sont gardés dans le navigateur du visiteur (localStorage).
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const win = $("fenetre-reglages");
  if (!win) return;
  const racine = document.documentElement;

  // ---------- Les choix proposés ----------
  // Fonds d'écran : dégradés aux couleurs d'Ubuntu (css: null = le fond d'origine de style.css)
  const FONDS = [
    { nom: "Aubergine", css: null },
    { nom: "Orange chaud", css: "radial-gradient(ellipse at 75% 15%, rgba(255, 190, 120, 0.55), transparent 55%), radial-gradient(ellipse at 15% 95%, rgba(119, 33, 111, 0.6), transparent 60%), linear-gradient(160deg, #e95420, #5b1d33 85%)" },
    { nom: "Violet et rose", css: "radial-gradient(ellipse at 20% 20%, rgba(255, 120, 150, 0.5), transparent 55%), radial-gradient(ellipse at 85% 85%, rgba(233, 84, 32, 0.4), transparent 55%), linear-gradient(145deg, #77216f, #2c001e)" },
    { nom: "Noir profond", css: "radial-gradient(ellipse at 50% 0%, rgba(119, 33, 111, 0.35), transparent 60%), linear-gradient(180deg, #1b1b1b, #050505)" },
    { nom: "Bleu nuit", css: "radial-gradient(ellipse at 80% 10%, rgba(80, 160, 230, 0.45), transparent 55%), linear-gradient(160deg, #1b3a63, #0a1626)" },
    { nom: "Gris Yaru", css: "radial-gradient(ellipse at 30% 20%, rgba(255, 255, 255, 0.14), transparent 55%), linear-gradient(160deg, #4a4a4a, #1f1f1f)" },
  ];
  const COULEURS = [
    { nom: "Noir (d'origine)", hex: null },
    { nom: "Aubergine", hex: "#2c001e" },
    { nom: "Orange Ubuntu", hex: "#e95420" },
    { nom: "Bleu", hex: "#1c4e80" },
    { nom: "Vert", hex: "#26602e" },
    { nom: "Gris", hex: "#3d3d3d" },
  ];
  // google: la police est chargée seulement quand on la choisit
  const POLICES = [
    { nom: "Ubuntu (d'origine)", css: null, google: null },
    { nom: "Roboto", css: '"Roboto"', google: "Roboto:wght@400;500;700" },
    { nom: "Open Sans", css: '"Open Sans"', google: "Open+Sans:wght@400;600;700" },
    { nom: "Fira Sans", css: '"Fira Sans"', google: "Fira+Sans:wght@400;500;700" },
    { nom: "Ubuntu Mono (style terminal)", css: '"Ubuntu Mono", monospace', google: null },
    { nom: "Police du système", css: "system-ui", google: null },
  ];
  const FUSEAUX = [
    { id: "auto", nom: "Automatique (heure de l'appareil)" },
    { id: "Europe/Paris", nom: "Paris (France)" },
    { id: "Europe/London", nom: "Londres" },
    { id: "Europe/Berlin", nom: "Berlin" },
    { id: "UTC", nom: "UTC" },
    { id: "America/New_York", nom: "New York" },
    { id: "America/Toronto", nom: "Montréal" },
    { id: "America/Los_Angeles", nom: "Los Angeles" },
    { id: "America/Guadeloupe", nom: "Guadeloupe" },
    { id: "Indian/Reunion", nom: "La Réunion" },
    { id: "Asia/Dubai", nom: "Dubaï" },
    { id: "Asia/Tokyo", nom: "Tokyo" },
    { id: "Australia/Sydney", nom: "Sydney" },
    { id: "Pacific/Tahiti", nom: "Tahiti" },
  ];

  // ---------- Réglages enregistrés ----------
  const CLE = "portfolio-reglages";
  const DEFAUTS = { fond: 0, couleur: null, police: 0, fuseau: "auto" };
  let r = Object.assign({}, DEFAUTS);
  try {
    const brut = JSON.parse(localStorage.getItem(CLE));
    if (brut && typeof brut === "object") r = Object.assign({}, DEFAUTS, brut);
  } catch (e) { /* stockage indisponible : réglages d'origine */ }
  // On vérifie les valeurs lues, au cas où elles auraient été modifiées
  // r.fond : numéro d'un dégradé, ou "img:nom-du-fichier.jpg" pour une image du dossier fonds/
  const fondValide = Number.isInteger(r.fond)
    ? r.fond >= 0 && r.fond < FONDS.length
    : typeof r.fond === "string" && /^img:[^\/\\"']{1,120}$/.test(r.fond);
  if (!fondValide) r.fond = 0;
  if (!Number.isInteger(r.police) || r.police < 0 || r.police >= POLICES.length) r.police = 0;
  if (r.couleur !== null && !/^#[0-9a-f]{6}$/i.test(String(r.couleur))) r.couleur = null;
  if (r.fuseau !== "auto" && !FUSEAUX.some((f) => f.id === r.fuseau)) r.fuseau = "auto";

  function sauver() {
    try { localStorage.setItem(CLE, JSON.stringify(r)); } catch (e) { /* stockage indisponible */ }
  }

  // ---------- Application des réglages ----------
  function cheminImage(fichier) { return "fonds/" + encodeURI(fichier); }
  function appliquerFond() {
    if (typeof r.fond === "string") {
      document.body.style.background = 'url("' + cheminImage(r.fond.slice(4)) + '") center / cover no-repeat, #1d0b17';
      // Si l'image a disparu du dépôt, on revient au fond d'origine
      const test = new Image();
      test.onerror = () => { r.fond = 0; document.body.style.background = ""; majSelection(); };
      test.src = cheminImage(r.fond.slice(4));
    } else {
      document.body.style.background = FONDS[r.fond].css || "";
    }
  }
  function appliquerCouleur() {
    if (!r.couleur) {
      ["--barre", "--dock", "--texte-barre"].forEach((v) => racine.style.removeProperty(v));
      return;
    }
    const n = parseInt(r.couleur.slice(1), 16);
    const rouge = (n >> 16) & 255, vert = (n >> 8) & 255, bleu = n & 255;
    const clair = (0.299 * rouge + 0.587 * vert + 0.114 * bleu) / 255 > 0.6;
    racine.style.setProperty("--barre", r.couleur);
    racine.style.setProperty("--dock", "rgba(" + rouge + ", " + vert + ", " + bleu + ", 0.8)");
    racine.style.setProperty("--texte-barre", clair ? "#1a1a1a" : "#f2f2f2");   // texte lisible sur fond clair
  }
  const policesChargees = new Set();
  function chargerPolice(p) {
    if (!p.google || policesChargees.has(p.google)) return;
    policesChargees.add(p.google);
    const lien = document.createElement("link");
    lien.rel = "stylesheet";
    lien.href = "https://fonts.googleapis.com/css2?family=" + p.google + "&display=swap";
    document.head.appendChild(lien);
  }
  function appliquerPolice() {
    const p = POLICES[r.police];
    chargerPolice(p);
    if (p.css) racine.style.setProperty("--police", p.css);
    else racine.style.removeProperty("--police");
  }
  function appliquerFuseau() {
    let zone;
    if (r.fuseau !== "auto") {
      try { new Intl.DateTimeFormat("fr-FR", { timeZone: r.fuseau }); zone = r.fuseau; }
      catch (e) { zone = undefined; }   // fuseau inconnu de ce navigateur
    }
    window.fuseauHoraire = zone;
    if (typeof majHorloge === "function") majHorloge();
    majApercuHeure();
  }

  // ---------- Fenêtre : construction ----------
  const listeFonds = $("liste-fonds");
  const listeCouleurs = $("liste-couleurs");
  const choixPolice = $("choix-police");
  const choixFuseau = $("choix-fuseau");
  const couleurPerso = $("couleur-perso");

  FONDS.forEach((f, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "fond";
    b.innerHTML = '<span class="fond-vignette"></span><span></span>';
    b.children[0].style.background = f.css || "radial-gradient(ellipse at 20% 15%, rgba(233, 84, 32, 0.35), transparent 55%), radial-gradient(ellipse at 85% 90%, rgba(119, 33, 111, 0.55), transparent 55%), linear-gradient(160deg, #5e2750, #2c001e 70%)";
    b.children[1].textContent = f.nom;
    b.cle = i;
    b.addEventListener("click", () => { r.fond = i; appliquerFond(); sauver(); majSelection(); });
    listeFonds.appendChild(b);
  });

  // Fonds d'écran personnels (dossier fonds/) : ajoutés à la première ouverture des Paramètres.
  // On n'affiche que les images qui existent vraiment.
  let imagesAjoutees = false;
  function ajouterFondsImages() {
    if (imagesAjoutees) return;
    imagesAjoutees = true;
    const liste = typeof FONDS_IMAGES !== "undefined" ? FONDS_IMAGES : [];
    Promise.all(liste.filter((f) => f && f.fichier).map((f) => new Promise((resolve) => {
      const test = new Image();
      test.onload = () => resolve(f);
      test.onerror = () => { console.warn("Fond d'écran introuvable :", f.fichier); resolve(null); };
      test.src = cheminImage(f.fichier);
    }))).then((trouvees) => {
      trouvees.filter(Boolean).forEach((f) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "fond";
        b.innerHTML = '<span class="fond-vignette"></span><span></span>';
        b.children[0].style.background = 'url("' + cheminImage(f.fichier) + '") center / cover no-repeat';
        b.children[1].textContent = f.nom || f.fichier;
        b.cle = "img:" + f.fichier;
        b.addEventListener("click", () => { r.fond = b.cle; appliquerFond(); sauver(); majSelection(); });
        listeFonds.appendChild(b);
      });
      majSelection();
    });
  }
  COULEURS.forEach((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pastille";
    b.title = c.nom;
    b.setAttribute("aria-label", c.nom);
    b.style.background = c.hex || "#1a1a1a";
    b.addEventListener("click", () => { r.couleur = c.hex; appliquerCouleur(); sauver(); majSelection(); });
    listeCouleurs.appendChild(b);
  });
  couleurPerso.addEventListener("input", () => { r.couleur = couleurPerso.value; appliquerCouleur(); sauver(); majSelection(); });
  POLICES.forEach((p, i) => choixPolice.add(new Option(p.nom, i)));
  choixPolice.addEventListener("change", () => { r.police = +choixPolice.value; appliquerPolice(); sauver(); majSelection(); });
  FUSEAUX.forEach((f) => choixFuseau.add(new Option(f.nom, f.id)));
  choixFuseau.addEventListener("change", () => { r.fuseau = choixFuseau.value; appliquerFuseau(); sauver(); });

  // Marque les choix actuels dans la fenêtre
  function majSelection() {
    [...listeFonds.children].forEach((b) => b.setAttribute("aria-pressed", String(b.cle === r.fond)));
    [...listeCouleurs.children].forEach((b, i) => b.setAttribute("aria-pressed", String(COULEURS[i].hex === r.couleur)));
    if (r.couleur) couleurPerso.value = r.couleur;
    choixPolice.value = r.police;
    choixFuseau.value = r.fuseau;
    const p = POLICES[r.police];
    $("apercu-police").style.fontFamily = p.css || "";
  }
  function majApercuHeure() {
    try {
      $("apercu-heure").textContent = new Date().toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "medium", timeZone: window.fuseauHoraire });
    } catch (e) { $("apercu-heure").textContent = ""; }
  }
  setInterval(() => { if (win.classList.contains("open")) majApercuHeure(); }, 1000);

  // Onglets de gauche
  const onglets = [...win.querySelectorAll(".reg-onglet")];
  onglets.forEach((o) => o.addEventListener("click", () => {
    onglets.forEach((x) => {
      const actif = x === o;
      x.setAttribute("aria-selected", String(actif));
      $("reg-" + x.dataset.panneau).hidden = !actif;
    });
  }));

  $("reg-ranger").addEventListener("click", () => { if (window.reinitialiserBureau) window.reinitialiserBureau(); });
  $("reg-reinitialiser").addEventListener("click", () => {
    if (window.reinitialiserBureau) window.reinitialiserBureau();
    r = Object.assign({}, DEFAUTS);
    appliquerTout();
    sauver();
    majSelection();
  });

  function appliquerTout() { appliquerFond(); appliquerCouleur(); appliquerPolice(); appliquerFuseau(); }
  appliquerTout();
  majSelection();

  window.ouvrirParametres = function () { ajouterFondsImages(); ouvrirFenetre(win); };
})();
