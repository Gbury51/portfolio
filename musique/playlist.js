/* ==========================================================================
   PLAYLIST DE LA FENÊTRE « MUSIQUE » (Deezer)
   C'est le seul fichier à modifier pour changer la musique du site.
   ========================================================================== */

/* 1) >>> COLLE ICI LE LIEN DE TA PLAYLIST DEEZER, entre les guillemets <<<
      Comment l'obtenir : ouvre ta playlist sur deezer.com dans ton navigateur, puis copie
      l'adresse de la barre du navigateur. Elle ressemble à :
        "https://www.deezer.com/fr/playlist/1234567890"
      - La playlist doit être PUBLIQUE (réglage de la playlist sur Deezer).
      - N'utilise pas le lien court « link.deezer.com/... » du bouton Partager : il n'est pas reconnu.
      - Tant que cette ligne est vide (""), le lecteur reste en mode démonstration.
      - Deezer ne donne accès qu'à des EXTRAITS DE 30 SECONDES. Un lien « Écouter en entier
        sur Deezer » est affiché sous le lecteur pour chaque titre. */
const PLAYLIST_DEEZER = "https://www.deezer.com/fr/playlist/16134839923";

/* 2) (Optionnel) Une phrase par morceau, DANS L'ORDRE de ta playlist, pour expliquer
      pourquoi tu l'as choisi : c'est ce qui aide à mieux te connaître.
      Les titres, les artistes et les pochettes viennent directement de Deezer.
      Exemple :
        "Mon morceau pour me concentrer quand j'écris un script.",
        "Celui que j'écoutais pendant mes études au CESI.", */
const NOTES_PISTES = [
  // "",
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
