// Menu : bouton mobile + sous-menu « Spécialités » (clic, clavier, Échap)
const navToggle = document.getElementById('navToggle');
const primaryNav = document.getElementById('primaryNav');
const subToggle = document.querySelector('.sub-toggle');

if (navToggle && primaryNav && subToggle) {
  const setNav = (open) => {
    primaryNav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  const setSub = (open) => subToggle.setAttribute('aria-expanded', String(open));

  navToggle.addEventListener('click', () => setNav(!primaryNav.classList.contains('is-open')));
  subToggle.addEventListener('click', () => setSub(subToggle.getAttribute('aria-expanded') !== 'true'));
  primaryNav.addEventListener('click', (e) => { if (e.target.closest('a')) { setNav(false); setSub(false); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav-item')) setSub(false); });
  subToggle.parentElement.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !subToggle.parentElement.contains(e.relatedTarget)) setSub(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (subToggle.getAttribute('aria-expanded') === 'true') { setSub(false); subToggle.focus(); }
    else if (primaryNav.classList.contains('is-open')) { setNav(false); navToggle.focus(); }
  });
}

// Scroll reveal animations
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && revealEls.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

// Carrousel d'avis : flèches + points, le défilement lui-même est natif (scroll-snap)
const track = document.getElementById('testimonialsTrack');
const tNav = document.getElementById('testimonialsNav');
const tDots = document.getElementById('testimonialsDots');

if (track && tNav && tDots) {
  const arrows = tNav.querySelectorAll('.testimonials-arrow');
  let stops = [];

  // Positions d'arrêt : le début de chaque carte, plafonné à la fin du défilement
  const computeStops = () => {
    const cards = [...track.children];
    const origin = cards[0].offsetLeft;
    const max = track.scrollWidth - track.clientWidth;
    const raw = cards.map((c) => Math.min(c.offsetLeft - origin, max));
    stops = raw.filter((v, i) => i === 0 || v - raw[i - 1] > 4);

    tDots.innerHTML = '';
    stops.forEach((pos, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'testimonials-dot';
      dot.setAttribute('aria-label', `Aller à l'avis ${i + 1}`);
      dot.addEventListener('click', () => track.scrollTo({ left: pos }));
      tDots.appendChild(dot);
    });
    tNav.hidden = stops.length < 2;
    update();
  };

  const current = () => {
    let best = 0;
    stops.forEach((pos, i) => {
      if (Math.abs(pos - track.scrollLeft) < Math.abs(stops[best] - track.scrollLeft)) best = i;
    });
    return best;
  };

  const update = () => {
    const i = current();
    tDots.querySelectorAll('.testimonials-dot').forEach((d, k) => {
      d.classList.toggle('is-active', k === i);
      d.setAttribute('aria-current', k === i ? 'true' : 'false');
    });
    arrows[0].disabled = i === 0;
    arrows[1].disabled = i === stops.length - 1;
  };

  // Pendant l'animation, les clics suivants partent de la carte visée (pas de la
  // position intermédiaire), sinon des clics rapides s'arrêtent entre deux cartes
  let pending = null;
  let pendingTimer = 0;
  const clearPending = () => { pending = null; };

  arrows.forEach((btn) => {
    btn.addEventListener('click', () => {
      const base = pending ?? current();
      const next = Math.max(0, Math.min(stops.length - 1, base + Number(btn.dataset.dir)));
      if (next === pending) return; // déjà en route vers cette carte
      pending = next;
      track.scrollTo({ left: stops[pending] });
      clearTimeout(pendingTimer);
      pendingTimer = setTimeout(clearPending, 700); // filet si « scrollend » n'existe pas (Safari)
    });
  });
  // Filet de sécurité : si un défilement s'arrête entre deux cartes, recaler sur la plus proche
  track.addEventListener('scrollend', () => {
    clearPending();
    const target = stops[current()];
    if (Math.abs(track.scrollLeft - target) > 2) track.scrollTo({ left: target });
  });

  let raf = 0;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(update);
  }, { passive: true });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(computeStops, 150);
  });

  computeStops();
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Boutons des tarifs : la liste « Vous souhaitez » se règle sur l'offre choisie
document.querySelectorAll('[data-demande]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const liste = document.getElementById('demande');
    if (!liste) return;
    liste.value = btn.dataset.demande;
    liste.dispatchEvent(new Event('change', { bubbles: true }));
  });
});

// Devis de groupe : nombre de personnes et date, seulement si « Demander un devis » est choisi
const demande = document.getElementById('demande');
const champsDevis = document.getElementById('champsDevis');
if (demande && champsDevis) {
  const majDevis = () => {
    const devis = demande.value === 'Devis';
    champsDevis.hidden = !devis;
    champsDevis.querySelectorAll('input').forEach((i) => { i.disabled = !devis; });
  };
  demande.addEventListener('change', majDevis);
  demande.form.addEventListener('reset', () => setTimeout(majDevis));
  majDevis();
}

// Formulaires Web3Forms (un par page) : envoi sans quitter la page
document.querySelectorAll('form[action*="web3forms.com"]').forEach((form) => {
  const status = form.querySelector('[role="status"]');
  const submitBtn = form.querySelector('button[type="submit"]');
  const show = (state, text) => { status.textContent = text; status.className = `form-status is-${state}`; };

  // Captcha : chargé à l'approche du formulaire, pas à l'ouverture de la page
  let captchaDemande = false;
  const loadCaptcha = () => {
    if (captchaDemande) return;
    captchaDemande = true;
    const s = document.createElement('script');
    s.src = 'https://web3forms.com/client/script.js';
    document.body.appendChild(s);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); loadCaptcha(); }
    }, { rootMargin: '800px 0px' });
    io.observe(form);
  } else loadCaptcha();
  form.addEventListener('focusin', loadCaptcha);

  const fail = () => show('error', "Une erreur est survenue lors de l'envoi. Réessayez, ou contactez-moi directement par WhatsApp ou email.");

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const captcha = form.querySelector('[name="h-captcha-response"]');
    if (captcha && !captcha.value) {
      show('error', 'Merci de cocher la case « Je suis un humain » avant l\'envoi.');
      return;
    }
    show('pending', 'Envoi en cours...');
    submitBtn.disabled = true;

    fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
      .then((response) => response.json())
      .then((data) => {
        if (!data.success) { fail(); return; }
        form.reset();
        show('success', 'Merci ! Votre demande a bien été envoyée, je vous réponds rapidement.');
      })
      .catch(fail)
      .finally(() => {
        if (window.hcaptcha) window.hcaptcha.reset();
        submitBtn.disabled = false;
      });
  });
});
