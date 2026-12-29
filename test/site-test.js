/* SITE TEST uniquement (dossier test/, jamais déployé) : barre de choix du design.
   Ajouter un design = une feuille test/design-N-nom.css et une ligne dans DESIGNS.
   Les formulaires sont bloqués : aucun message ne part.
   .scripts/choisir-design.sh fige un design et retire tout ceci. */
(function () {
  var DESIGNS = [['1', 'Proche V2', 'design-1-proche-v2.css'], ['2', 'Cardio', 'design-2-cardio.css'],
    ['3', 'Combat', 'design-3-combat.css'], ['4', 'Fusion', 'design-4-fusion.css']];
  var connus = DESIGNS.map(function (d) { return d[0]; });
  var design = new URLSearchParams(location.search).get('design');
  try { if (connus.indexOf(design) < 0) design = localStorage.getItem('test-design-choisi'); } catch (e) {}
  if (connus.indexOf(design) < 0) design = '1';

  // même ?v= que style.css, pour ne jamais garder une ancienne feuille en cache
  var v = (document.querySelector('link[href*="style.css"]').getAttribute('href').match(/\?.*/) || [''])[0];
  document.write(DESIGNS.map(function (d) { return '<link rel="stylesheet" data-design="' + d[0] + '" href="test/' + d[2] + v + '">'; }).join('') +
    '<link rel="stylesheet" href="test/barre.css">');
  function maj() {
    document.querySelectorAll('link[data-design]').forEach(function (l) { l.media = l.dataset.design === design ? 'all' : 'not all'; });
    document.querySelectorAll('.barre-test button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.design === design); });
    try { localStorage.setItem('test-design-choisi', design); } catch (e) {}
  }
  maj();

  // Aucun envoi depuis le site test
  document.addEventListener('submit', function (e) {
    e.preventDefault(); e.stopImmediatePropagation();
    var s = e.target.querySelector('[role="status"]');
    if (s) { s.className = 'form-status wide is-success'; s.textContent = 'Site test : le formulaire est valide, mais rien n\'a été envoyé.'; }
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    document.documentElement.classList.add('avec-barre-test');
    document.body.insertAdjacentHTML('afterbegin', '<div class="barre-test" role="group" aria-label="Site test : choix du design"><span>Site test</span>' +
      DESIGNS.map(function (d) { return '<button type="button" data-design="' + d[0] + '">' + d[0] + ' - ' + d[1] + '</button>'; }).join('') + '</div>');
    document.querySelector('.barre-test').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      // garder sous les yeux la section en cours malgré le changement de mise en page
      var ref = [].find.call(document.querySelectorAll('main section'), function (s) { return s.getBoundingClientRect().bottom > 160; });
      var avant = ref && ref.getBoundingClientRect().top;
      design = b.dataset.design; maj();
      if (ref) window.scrollBy({ top: ref.getBoundingClientRect().top - avant, behavior: 'instant' });
    });
    maj();
  });
})();
