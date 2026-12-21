/* ==========================================================================
   PLAYLIST DE LA FENÊTRE « MUSIQUE »
   C'est le seul fichier à modifier pour changer la musique du site.
   ========================================================================== */

/* 1) >>> COLLE ICI LE LIEN DE TA PLAYLIST YOUTUBE, entre les guillemets <<<
      Exemple : "https://www.youtube.com/playlist?list=PLxxxxxxxxxxxxxxxxxxxxxxxx"
      - La playlist doit être « Publique » ou « Non répertoriée ».
      - Tant que cette ligne est vide (""), le lecteur reste en mode démonstration. */
const PLAYLIST_YOUTUBE = "https://www.youtube.com/watch?v=mMfxI3r_LyA&list=RDmMfxI3r_LyA&start_radio=1";

/* 2) (Optionnel) Un titre et une phrase pour chaque morceau, DANS L'ORDRE de ta playlist.
      C'est l'occasion d'expliquer pourquoi tu l'as choisi : ça aide à mieux te connaître.
      Si tu ne remplis rien, le lecteur affiche les titres YouTube au fur et à mesure.
      Exemple :
        { titre: "Nom du morceau – Artiste", note: "Mon morceau pour me concentrer sur un script." }, */
const PISTES_YOUTUBE = [
  // { titre: "", note: "" },
];

/* 3) Morceaux factices du mode démonstration (utilisés seulement si le lien ci-dessus est vide).
      Tu peux les ignorer : ils disparaissent dès que tu colles ton lien. */
const PLAYLIST_DEMO = [
  { titre: "Morceau d'exemple 1", duree: 187, note: "Ici, une phrase pour dire pourquoi ce morceau te représente." },
  { titre: "Morceau d'exemple 2", duree: 233, note: "" },
  { titre: "Morceau d'exemple 3", duree: 205, note: "" },
  { titre: "Morceau d'exemple 4", duree: 248, note: "" },
  { titre: "Morceau d'exemple 5", duree: 196, note: "" },
];
