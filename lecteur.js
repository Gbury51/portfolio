// Lecteur de musique : playlist YouTube intégrée, ou mode démonstration simulé.
// La playlist se configure dans musique/playlist.js.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const win = $("fenetre-musique");
  const el = {
    titre: $("lect-titre"), note: $("lect-note"), pos: $("lect-pos"), dur: $("lect-dur"),
    barre: $("lect-barre"), vol: $("lect-vol"), play: $("lect-play"), prec: $("lect-prec"),
    suiv: $("lect-suiv"), pistes: $("lect-pistes"), mode: $("lect-mode"), demo: $("pochette-demo"),
    mini: $("mini-lecteur"), miniTitre: $("mini-titre"), miniPlay: $("mini-lecture"),
    miniPrec: $("mini-prec"), miniSuiv: $("mini-suiv"),
  };
  const ICONES = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    prec: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2.5v14H6zM20 5v14L9.5 12z"/></svg>',
    suiv: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 5H18v14h-2.5zM4 5v14l10.5-7z"/></svg>',
  };

  const PISTES = typeof PISTES_YOUTUBE !== "undefined" ? PISTES_YOUTUBE : [];
  const etat = { liste: [], index: 0, lecture: false, pos: 0, dur: 0, titreLive: "" };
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
      b.children[1].textContent = p.titre;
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
    const p = etat.liste[etat.index];
    const titre = (p && p.titre) || etat.titreLive || "Musique";
    el.titre.textContent = titre;
    el.note.textContent = (p && p.note) || "";
    const icone = etat.lecture ? ICONES.pause : ICONES.play;
    const libelle = etat.lecture ? "Pause" : "Lecture";
    el.play.innerHTML = icone;
    el.miniPlay.innerHTML = icone;
    el.play.setAttribute("aria-label", libelle);
    el.miniPlay.setAttribute("aria-label", libelle);
    el.miniTitre.textContent = titre;
    marquerCourante();
    majProgression();
  }
  // Le mini lecteur de la barre du haut apparaît quand la fenêtre est réduite
  function majMini() {
    const reduite = win.classList.contains("open") && win.classList.contains("reduite");
    el.mini.hidden = !reduite;
    // Fenêtre fermée : on coupe la musique
    if (!win.classList.contains("open") && etat.lecture && moteur) moteur.pause();
  }

  // ---------- Moteur « démonstration » (lecture simulée) ----------
  function moteurDemo(message) {
    const pistes = typeof PLAYLIST_DEMO !== "undefined" ? PLAYLIST_DEMO : [];
    const n = pistes.length;
    etat.liste = pistes.map((p) => ({ titre: p.titre, note: p.note || "" }));
    el.demo.hidden = false;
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

  // ---------- Moteur YouTube (vraie lecture) ----------
  function moteurYoutube(idListe) {
    let joueur = null, pret = false, erreurs = 0;
    el.demo.hidden = true;
    el.mode.textContent = "";
    el.titre.textContent = "Chargement de la playlist…";

    function creer() {
      joueur = new YT.Player("yt-conteneur", {
        width: "100%", height: "100%",
        playerVars: { listType: "playlist", list: idListe, playsinline: 1, rel: 0 },
        events: {
          onReady() { pret = true; joueur.setVolume(+el.vol.value); synchroniser(); setInterval(synchroniser, 300); },
          onStateChange(e) {
            etat.lecture = e.data === YT.PlayerState.PLAYING;
            if (etat.lecture) { erreurs = 0; el.mode.textContent = ""; }
            synchroniser();
            majAffichage();
          },
          onError() {
            erreurs++;
            if (erreurs >= 3) {
              el.mode.textContent = "Lecture impossible. Vérifie que la playlist est publique et ouvre le site depuis GitHub Pages (pas depuis un fichier local).";
            } else {
              el.mode.textContent = "Cette vidéo ne peut pas être lue ici, passage au morceau suivant.";
              setTimeout(() => joueur.nextVideo(), 1500);
            }
          },
        },
      });
    }
    function synchroniser() {
      if (!pret) return;
      const ids = joueur.getPlaylist() || [];
      if (ids.length && ids.length !== etat.liste.length) {
        etat.liste = ids.map((_, i) => ({
          titre: (PISTES[i] && PISTES[i].titre) || "Piste " + (i + 1),
          note: (PISTES[i] && PISTES[i].note) || "",
        }));
        majListe();
      }
      let change = false;
      const i = joueur.getPlaylistIndex();
      if (typeof i === "number" && i >= 0 && i !== etat.index) { etat.index = i; change = true; }
      const donnees = joueur.getVideoData && joueur.getVideoData();
      const live = donnees && donnees.title;
      if (live && live !== etat.titreLive) {
        etat.titreLive = live;
        change = true;
        const p = etat.liste[etat.index];
        // Si tu n'as pas écrit de titre toi-même, on affiche celui de YouTube
        if (p && !(PISTES[etat.index] && PISTES[etat.index].titre) && p.titre !== live) { p.titre = live; majListe(); }
      }
      etat.pos = joueur.getCurrentTime() || 0;
      etat.dur = joueur.getDuration() || 0;
      if (change) majAffichage(); else majProgression();
    }

    if (window.YT && window.YT.Player) creer();
    else {
      const avant = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (avant) avant(); creer(); };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    }
    return {
      jouer() { if (pret) joueur.playVideo(); },
      pause() { if (pret) joueur.pauseVideo(); },
      suivant() { if (pret) joueur.nextVideo(); },
      precedent() { if (pret) joueur.previousVideo(); },
      aller(i) { if (pret) joueur.playVideoAt(i); },
      chercher(s) { if (pret) joueur.seekTo(s, true); },
      volume(v) { if (pret) joueur.setVolume(v); },
    };
  }

  // Accepte un lien complet ou directement l'identifiant de la playlist
  function extraireIdPlaylist(lien) {
    lien = (lien || "").trim();
    if (!lien) return null;
    try {
      const id = new URL(lien).searchParams.get("list");
      if (id) return id;
    } catch (e) { /* pas un lien : on teste l'identifiant brut */ }
    return /^[\w-]{10,}$/.test(lien) ? lien : null;
  }

  // ---------- Démarrage (au premier clic sur « Musique ») ----------
  function initialiser() {
    if (initialise) return;
    initialise = true;
    el.prec.innerHTML = el.miniPrec.innerHTML = ICONES.prec;
    el.suiv.innerHTML = el.miniSuiv.innerHTML = ICONES.suiv;

    const lien = typeof PLAYLIST_YOUTUBE !== "undefined" ? PLAYLIST_YOUTUBE : "";
    const id = extraireIdPlaylist(lien);
    if (id) moteur = moteurYoutube(id);
    else {
      const msg = lien.trim()
        ? "Lien de playlist non reconnu : vérifie la ligne PLAYLIST_YOUTUBE dans musique/playlist.js."
        : "Mode démonstration : colle le lien de ta playlist YouTube dans musique/playlist.js.";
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
