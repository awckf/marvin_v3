// ==========================================================================
//  Modes « fête » : bandeau + décoration des packs, sans toucher au reste du site.
//
//  ▶ Pour changer de mode : modifier la ligne FETE ci-dessous
//    (ou lancer  .scripts/fete.sh <theme> [AAAA-MM-JJ]  qui le fait pour vous).
//    theme   : 'aucun' | 'noel' | 'black-friday'
//              | 'fete-des-meres' | 'fete-des-peres' | 'saint-valentin'
//    jusquau : dernier jour d'affichage (inclus) ; ensuite le mode s'éteint
//              tout seul. null = pas de date de fin.
//
//  ▶ Aperçu sans rien activer : ajouter ?fete=<theme> à l'adresse du site
//    (?fete=aucun pour voir le site sans décoration).
// ==========================================================================
var FETE = { theme: 'noel', jusquau: '2026-12-24' };

// Charge le décor (css/fetes-v2b.css + js/fetes-v2b.js) seulement si une fête est active :
// hors période de fête, le visiteur ne télécharge que ce petit fichier.
(function () {
  var actif = /[?&]fete=/.test(location.search) || FETE.theme !== 'aucun';
  if (actif && FETE.jusquau && !/[?&]fete=/.test(location.search)) {
    var p = FETE.jusquau.split('-');
    actif = new Date() < new Date(+p[0], +p[1] - 1, +p[2] + 1);
  }
  if (!actif) return;
  var v = (/\?v=\d+/.exec(document.currentScript.src) || [''])[0];
  document.write('<link rel="stylesheet" href="css/fetes-v2b.css' + v + '"><script src="js/fetes-v2b.js' + v + '"><\/script>');
})();
