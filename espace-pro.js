/* ==========================================================================
   e-SPACE by Ophtalmic · Interactions Cockpit Espace Pro
   ========================================================================== */

(function () {
  'use strict';

  const toastContainer = document.getElementById('toastContainer');
  function showToast(message) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span>${message}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'opacity 0.2s, transform 0.2s';
      setTimeout(() => toast.remove(), 220);
    }, 2400);
  }

  // Salutation dynamique selon l'heure
  const greetingEl = document.getElementById('proGreeting');
  if (greetingEl) {
    const h = new Date().getHours();
    greetingEl.textContent = h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
  }

  // Toggle Prix visibles (mode discrétion devant un patient)
  const priceToggleBtn = document.getElementById('priceToggleBtn');
  if (priceToggleBtn) {
    const eyeOn = priceToggleBtn.querySelector('.price-eye-on');
    const eyeOff = priceToggleBtn.querySelector('.price-eye-off');

    priceToggleBtn.addEventListener('click', () => {
      const visible = !priceToggleBtn.classList.contains('is-visible');
      priceToggleBtn.classList.toggle('is-visible', visible);
      priceToggleBtn.setAttribute('aria-checked', String(visible));
      document.body.classList.toggle('prices-hidden', !visible);
      if (eyeOn) eyeOn.hidden = !visible;
      if (eyeOff) eyeOff.hidden = visible;
      showToast(visible ? 'Prix HT affichés' : 'Mode discrétion : prix HT masqués');
    });
  }

  // Dropdown Commande rapide
  const quickOrderWrap = document.getElementById('quickOrderWrap');
  const quickOrderBtn = document.getElementById('quickOrderBtn');
  const quickOrderMenu = document.getElementById('quickOrderMenu');

  if (quickOrderBtn && quickOrderMenu) {
    function setQuickMenu(open) {
      quickOrderMenu.hidden = !open;
      quickOrderBtn.setAttribute('aria-expanded', String(open));
    }

    quickOrderBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setQuickMenu(quickOrderMenu.hidden);
    });

    document.addEventListener('click', (e) => {
      if (!quickOrderMenu.hidden && !quickOrderWrap.contains(e.target)) {
        setQuickMenu(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !quickOrderMenu.hidden) {
        setQuickMenu(false);
        quickOrderBtn.focus();
      }
    });
  }

  // Carrousel Vente Flash (3 offres)
  const flashBadges = [
    'VENTE FLASH · -22 %',
    'OFFRE LANCEMENT · CLEARPLUS',
    'COLLECTION 2026 · -30 %'
  ];
  const flashSlides = document.querySelectorAll('.flash-slide');
  const flashDots = document.querySelectorAll('.flash-dot-btn');
  const flashBadgeText = document.getElementById('flashBadgeText');
  let flashIndex = 0;

  function goFlash(idx) {
    flashIndex = (idx + flashSlides.length) % flashSlides.length;
    flashSlides.forEach((s, i) => {
      const active = i === flashIndex;
      s.hidden = !active;
      s.classList.toggle('is-active', active);
    });
    flashDots.forEach((d, i) => d.classList.toggle('is-active', i === flashIndex));
    if (flashBadgeText) flashBadgeText.textContent = flashBadges[flashIndex] || '';
  }

  flashDots.forEach((dot) => {
    dot.addEventListener('click', () => goFlash(Number(dot.dataset.flash)));
  });

  if (flashSlides.length > 1) {
    setInterval(() => goFlash(flashIndex + 1), 5000);
  }

  // Feedback sur les tuiles & KPI
  document.querySelectorAll('[data-toast]').forEach((el) => {
    el.addEventListener('click', () => {
      const msg = el.dataset.toast;
      if (msg) showToast(msg);
    });
  });
})();
