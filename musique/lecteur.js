// Lecteur de musique : extraits d'une playlist Deezer, ou mode démonstration simulé.
// La playlist se configure dans musique/playlist.js.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const win = $("fenetre-musique");
  const el = {
    titre: $("lect-titre"), artiste: $("lect-artiste"), note: $("lect-note"),
    pos: $("lect-pos"), dur: $("lect-dur"), barre: $("lect-barre"), vol: $("lect-vol"),
    play: $("lect-play"), prec: $("lect-prec"), suiv: $("lect-suiv"), pistes: $("lect-pistes"),
    mode: $("lect-mode"), demo: $("pochette-demo"), cover: $("lect-cover"), lien: $("lect-lien"),
    mini: $("mini-lecteur"), miniTitre: $("mini-titre"), miniPlay: $("mini-lecture"),
    miniPrec: $("mini-prec"), miniSuiv: $("mini-suiv"),
  };
  const ICONES = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    prec: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2.5v14H6zM20 5v14L9.5 12z"/></svg>',
    suiv: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 5H18v14h-2.5zM4 5v14l10.5-7z"/></svg>',
  };

  const NOTES = typeof NOTES_PISTES !== "undefined" ? NOTES_PISTES : [];
  // liste : { titre, artiste, note, cover, lien }
  const etat = { liste: [], index: 0, lecture: false, pos: 0, dur: 0 };
  let moteur = null;
  let initialise = false;
  let glisse = false;

  const fmt = (s) => {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };

  // ---------- Affichage ----------
  function majListe() {
    el.pistes.innerHTML = "";
    etat.liste.forEach((p, i) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.innerHTML = '<span class="num"></span><span class="nom"></span>';
      b.children[0].textContent = i + 1;
      b.children[1].textContent = p.titre + (p.artiste ? " – " + p.artiste : "");
      b.addEventListener("click", () => moteur && moteur.aller(i));
      li.appendChild(b);
      el.pistes.appendChild(li);
    });
    marquerCourante();
  }
  function marquerCourante() {
    [...el.pistes.children].forEach((li, i) => {
      if (i === etat.index) li.firstChild.setAttribute("aria-current", "true");
      else li.firstChild.removeAttribute("aria-current");
    });
  }
  function majProgression() {
    el.pos.textContent = fmt(etat.pos);
    el.dur.textContent = fmt(etat.dur);
    if (!glisse) {
      el.barre.max = Math.max(1, Math.floor(etat.dur));
      el.barre.value = Math.floor(etat.pos);
    }
  }
  function majAffichage() {
    const p = etat.liste[etat.index] || {};
    el.titre.textContent = p.titre || "Musique";
    el.artiste.textContent = p.artiste || "";
    el.note.textContent = p.note || "";
    // Pochette de l'album si on l'a, sinon l'image par défaut
    if (p.cover) {
      if (el.cover.getAttribute("src") !== p.cover) el.cover.src = p.cover;
      el.cover.hidden = false;
      el.demo.hidden = true;
    } else {
      el.cover.hidden = true;
      el.cover.removeAttribute("src");
      el.demo.hidden = false;
    }
    if (p.lien) { el.lien.href = p.lien; el.lien.hidden = false; } else el.lien.hidden = true;

    const icone = etat.lecture ? ICONES.pause : ICONES.play;
    const libelle = etat.lecture ? "Pause" : "Lecture";
    el.play.innerHTML = icone;
    el.miniPlay.innerHTML = icone;
    el.play.setAttribute("aria-label", libelle);
    el.miniPlay.setAttribute("aria-label", libelle);
    el.miniTitre.textContent = (p.titre || "Musique") + (p.artiste ? " – " + p.artiste : "");
    marquerCourante();
    majProgression();
  }
  // Le mini lecteur de la barre du haut apparaît quand la fenêtre est réduite
  function majMini() {
    el.mini.hidden = !(win.classList.contains("open") && win.classList.contains("reduite"));
    // Fenêtre fermée : on coupe la musique
    if (!win.classList.contains("open") && etat.lecture && moteur) moteur.pause();
  }

  // ---------- Moteur « démonstration » (lecture simulée) ----------
  function moteurDemo(message) {
    const pistes = typeof PLAYLIST_DEMO !== "undefined" ? PLAYLIST_DEMO : [];
    const n = pistes.length;
    etat.liste = pistes.map((p) => ({ titre: p.titre, note: p.note || "" }));
    el.mode.textContent = message;
    let minuteur = null;

    function charger(i) {
      etat.index = ((i % n) + n) % n;
      etat.pos = 0;
      etat.dur = pistes[etat.index].duree;
    }
    function jouer() {
      clearInterval(minuteur);
      etat.lecture = true;
      minuteur = setInterval(() => {
        etat.pos += 0.25;
        if (etat.pos >= etat.dur) { charger(etat.index + 1); majAffichage(); }
        else majProgression();
      }, 250);
      majAffichage();
    }
    function pause() { clearInterval(minuteur); etat.lecture = false; majAffichage(); }

    charger(0);
    majListe();
    majAffichage();
    return {
      jouer, pause,
      suivant() { charger(etat.index + 1); majAffichage(); },
      precedent() { if (etat.pos > 3) etat.pos = 0; else charger(etat.index - 1); majAffichage(); },
      aller(i) { charger(i); jouer(); },
      chercher(s) { etat.pos = s; majProgression(); },
      volume() {},
    };
  }

  // ---------- Moteur Deezer (vrais extraits de 30 secondes, sans publicité) ----------
  // L'API publique de Deezer répond en JSONP (script chargé dynamiquement).
  function jsonp(url) {
    return new Promise((resolve, reject) => {
      const nom = "dz_" + Math.random().toString(36).slice(2);
      const script = document.createElement("script");
      const fin = () => { clearTimeout(delai); delete window[nom]; script.remove(); };
      const delai = setTimeout(() => { fin(); reject(new Error("délai dépassé")); }, 10000);
      window[nom] = (donnees) => { fin(); resolve(donnees); };
      script.onerror = () => { fin(); reject(new Error("réseau")); };
      script.src = url + (url.includes("?") ? "&" : "?") + "output=jsonp&callback=" + nom;
      document.head.appendChild(script);
    });
  }

  function moteurDeezer(idListe) {
    const audio = new Audio();
    audio.preload = "auto";
    audio.volume = +el.vol.value / 100;
    let extraits = [];
    let erreurs = 0;
    el.mode.textContent = "Chargement de la playlist Deezer…";
    el.titre.textContent = "Chargement…";

    function charger(i, lire) {
      const n = etat.liste.length;
      if (!n) return;
      etat.index = ((i % n) + n) % n;
      etat.pos = 0;
      etat.dur = 0;
      audio.src = extraits[etat.index];
      if (lire) audio.play().catch(() => {});
      else etat.lecture = false;
      majAffichage();
    }

    audio.addEventListener("play", () => { etat.lecture = true; erreurs = 0; majAffichage(); });
    audio.addEventListener("pause", () => { etat.lecture = false; majAffichage(); });
    audio.addEventListener("loadedmetadata", () => { etat.dur = audio.duration || 0; majProgression(); });
    audio.addEventListener("timeupdate", () => {
      etat.pos = audio.currentTime;
      etat.dur = audio.duration || etat.dur;
      majProgression();
    });
    audio.addEventListener("ended", () => charger(etat.index + 1, true));
    audio.addEventListener("error", () => {
      erreurs++;
      if (erreurs >= 3) {
        etat.lecture = false;
        el.mode.textContent = "Impossible de lire les extraits Deezer pour le moment.";
        majAffichage();
      } else {
        el.mode.textContent = "Extrait indisponible, passage au morceau suivant.";
        charger(etat.index + 1, true);
      }
    });

    jsonp("https://api.deezer.com/playlist/" + idListe + "/tracks?limit=100")
      .then((rep) => {
        if (!rep || rep.error || !Array.isArray(rep.data)) throw new Error("introuvable");
        // On garde les morceaux qui ont un extrait ; la phrase de NOTES_PISTES suit l'ordre d'origine
        const jouables = rep.data.map((t, i) => ({ t, i })).filter((x) => x.t.preview);
        if (!jouables.length) throw new Error("vide");
        extraits = jouables.map((x) => x.t.preview);
        etat.liste = jouables.map((x) => ({
          titre: x.t.title,
          artiste: x.t.artist && x.t.artist.name,
          note: NOTES[x.i] || "",
          cover: x.t.album && (x.t.album.cover_big || x.t.album.cover_medium),
          lien: x.t.link,
        }));
        el.mode.textContent = "Extraits de 30 secondes fournis par Deezer.";
        majListe();
        charger(0, false);
      })
      .catch(() => {
        el.titre.textContent = "Musique";
        el.mode.textContent = "Impossible de charger la playlist Deezer : vérifie qu'elle est publique et que le lien est correct.";
      });

    return {
      jouer() { if (extraits.length) audio.play().catch(() => {}); },
      pause() { audio.pause(); },
      suivant() { if (extraits.length) charger(etat.index + 1, etat.lecture); },
      precedent() {
        if (!extraits.length) return;
        if (audio.currentTime > 3) audio.currentTime = 0;
        else charger(etat.index - 1, etat.lecture);
      },
      aller(i) { if (extraits.length) charger(i, true); },
      chercher(s) { if (extraits.length) audio.currentTime = s; },
      volume(v) { audio.volume = v / 100; },
    };
  }

  // Extrait le numéro de la playlist d'un lien Deezer (ou accepte directement le numéro)
  function extraireIdPlaylist(lien) {
    lien = (lien || "").trim();
    if (!lien) return null;
    const m = lien.match(/playlist\/(\d+)/);
    if (m) return m[1];
    return /^\d{5,}$/.test(lien) ? lien : null;
  }

  // ---------- Démarrage (au premier clic sur « Musique ») ----------
  function initialiser() {
    if (initialise) return;
    initialise = true;
    el.prec.innerHTML = el.miniPrec.innerHTML = ICONES.prec;
    el.suiv.innerHTML = el.miniSuiv.innerHTML = ICONES.suiv;

    const lien = typeof PLAYLIST_DEEZER !== "undefined" ? PLAYLIST_DEEZER : "";
    const id = extraireIdPlaylist(lien);
    if (id) moteur = moteurDeezer(id);
    else {
      const msg = lien.trim()
        ? "Lien non reconnu : utilise l'adresse complète de la playlist (deezer.com/…/playlist/…) dans musique/playlist.js."
        : "Mode démonstration : colle le lien de ta playlist Deezer dans musique/playlist.js.";
      moteur = moteurDemo(msg);
    }
    majAffichage();

    const basculer = () => (etat.lecture ? moteur.pause() : moteur.jouer());
    el.play.addEventListener("click", basculer);
    el.miniPlay.addEventListener("click", basculer);
    el.prec.addEventListener("click", () => moteur.precedent());
    el.miniPrec.addEventListener("click", () => moteur.precedent());
    el.suiv.addEventListener("click", () => moteur.suivant());
    el.miniSuiv.addEventListener("click", () => moteur.suivant());
    el.miniTitre.addEventListener("click", () => ouvrirFenetre(win));
    el.vol.addEventListener("input", () => moteur.volume(+el.vol.value));

    // Barre de progression : on n'écrase pas la valeur pendant que l'on la déplace
    el.barre.addEventListener("pointerdown", () => { glisse = true; });
    el.barre.addEventListener("input", () => { el.pos.textContent = fmt(+el.barre.value); });
    el.barre.addEventListener("change", () => { moteur.chercher(+el.barre.value); glisse = false; });
    el.barre.addEventListener("blur", () => { glisse = false; });
  }

  new MutationObserver(majMini).observe(win, { attributes: true, attributeFilter: ["class"] });

  window.ouvrirMusique = function () {
    initialiser();
    ouvrirFenetre(win);
  };
})();
