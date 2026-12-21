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
