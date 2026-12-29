document.addEventListener('submit', function (e) {
  e.preventDefault(); e.stopImmediatePropagation();
  var s = e.target.querySelector('[role="status"]');
  if (s) { s.className = 'form-status wide is-success'; s.textContent = 'Aperçu du site : le formulaire est valide, mais rien n\'a été envoyé.'; }
}, true);
