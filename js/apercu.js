document.addEventListener('submit', function (e) {
  e.preventDefault(); e.stopImmediatePropagation();
  var s = e.target.querySelector('[role="status"]');
  if (s) { s.className = 'form-status wide is-success'; s.textContent = 'Aperçu du site : le formulaire est valide, mais rien n\'a été envoyé.'; }
}, true);
// bandeau : rester sur la même section en changeant de version
document.addEventListener('DOMContentLoaded', function () {
  var barre = document.querySelector('.barre-test'); if (!barre) return;
  var sections = [].slice.call(document.querySelectorAll('main section'));
  var garde; try { garde = JSON.parse(sessionStorage.getItem('apercu-place')); sessionStorage.removeItem('apercu-place'); } catch (e) {}
  if (garde && sections[garde.i]) addEventListener('load', function () {
    scrollBy({ top: sections[garde.i].getBoundingClientRect().top - garde.haut, behavior: 'instant' });
  });
  barre.addEventListener('click', function (e) {
    if (!e.target.closest('a')) return;
    var i = sections.findIndex(function (s) { return s.getBoundingClientRect().bottom > 160; });
    if (i >= 0) try { sessionStorage.setItem('apercu-place', JSON.stringify({ i: i, haut: sections[i].getBoundingClientRect().top })); } catch (e) {}
  });
});
