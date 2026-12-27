/* ==========================================================================
   OPHTALMIC · Portail Opticiens B2B — Interactions & Accessibilité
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
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     Barre de Session / Login (Sélecteur custom + Déconnexion en 2 temps)
     ------------------------------------------------------------------------ */
  const accountWrap = document.getElementById('accountWrap');
  const accountTrigger = document.getElementById('accountTrigger');
  const accountMenu = document.getElementById('accountMenu');
  const accountCode = document.getElementById('accountCode');
  const accountName = document.getElementById('accountName');
  const logoutBtn = document.getElementById('logoutBtn');

  if (accountTrigger && accountMenu) {
    function toggleAccountMenu(forceOpen) {
      const open = typeof forceOpen === 'boolean' ? forceOpen : accountMenu.hidden;
      accountMenu.hidden = !open;
      accountTrigger.setAttribute('aria-expanded', String(open));
    }

    accountTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleAccountMenu();
    });

    accountMenu.querySelectorAll('.account-option').forEach((opt) => {
      opt.addEventListener('click', () => {
        accountMenu.querySelectorAll('.account-option').forEach((o) => {
          const selected = o === opt;
          o.classList.toggle('is-selected', selected);
          o.setAttribute('aria-selected', String(selected));
        });
        accountCode.textContent = `N° ${opt.dataset.code}`;
        accountName.textContent = opt.dataset.name;
        toggleAccountMenu(false);
        showToast(`Magasin actif : ${opt.dataset.name}`);
      });
    });

    document.addEventListener('click', (e) => {
      if (!accountMenu.hidden && !accountWrap.contains(e.target)) {
        toggleAccountMenu(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !accountMenu.hidden) {
        toggleAccountMenu(false);
        accountTrigger.focus();
      }
    });
  }

  if (logoutBtn) {
    let confirmResetTimer = null;

    function resetLogoutConfirm() {
      logoutBtn.classList.remove('is-confirming');
      logoutBtn.setAttribute('aria-label', 'Se déconnecter');
      if (confirmResetTimer) {
        clearTimeout(confirmResetTimer);
        confirmResetTimer = null;
      }
    }

    logoutBtn.addEventListener('click', () => {
      if (!logoutBtn.classList.contains('is-confirming')) {
        logoutBtn.classList.add('is-confirming');
        logoutBtn.setAttribute('aria-label', 'Confirmer la déconnexion');
        confirmResetTimer = setTimeout(resetLogoutConfirm, 3500);
        return;
      }
      resetLogoutConfirm();
      showToast('Session déconnectée — redirection vers la connexion…');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 650);
    });

    document.addEventListener('click', (e) => {
      if (logoutBtn.classList.contains('is-confirming') && !logoutBtn.contains(e.target)) {
        resetLogoutConfirm();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Notification unique déroulable (Popover flottant)
     ------------------------------------------------------------------------ */
  const dispatchWrap = document.getElementById('dispatchWrap');
  const dispatchTrigger = document.getElementById('dispatchTrigger');
  const dispatchPopover = document.getElementById('dispatchPopover');

  if (dispatchTrigger && dispatchPopover) {
    function togglePopover(forceOpen) {
      const open = typeof forceOpen === 'boolean' ? forceOpen : dispatchPopover.hidden;
      dispatchPopover.hidden = !open;
      dispatchTrigger.setAttribute('aria-expanded', String(open));
    }

    dispatchTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePopover();
    });

    document.addEventListener('click', (e) => {
      if (!dispatchPopover.hidden && !dispatchWrap.contains(e.target)) {
        togglePopover(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !dispatchPopover.hidden) {
        togglePopover(false);
        dispatchTrigger.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Carrousel 2 Slides (Colonne Gauche — respecte prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  const heroSlider = document.getElementById('heroSlider');
  const slides = document.querySelectorAll('.hero-slide');
  const prevSlideBtn = document.getElementById('prevSlideBtn');
  const nextSlideBtn = document.getElementById('nextSlideBtn');

  if (heroSlider && slides.length > 0) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let currentSlide = 0;
    let slideTimer = null;
    const INTERVAL_MS = 3500;

    function goToSlide(index) {
      currentSlide = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === currentSlide;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });
    }

    function startAutoPlay() {
      if (prefersReducedMotion) return;
      stopAutoPlay();
      slideTimer = setInterval(() => goToSlide(currentSlide + 1), INTERVAL_MS);
    }

    function stopAutoPlay() {
      if (slideTimer) {
        clearInterval(slideTimer);
        slideTimer = null;
      }
    }

    if (prevSlideBtn) {
      prevSlideBtn.addEventListener('click', () => {
        goToSlide(currentSlide - 1);
        startAutoPlay();
      });
    }

    if (nextSlideBtn) {
      nextSlideBtn.addEventListener('click', () => {
        goToSlide(currentSlide + 1);
        startAutoPlay();
      });
    }

    heroSlider.addEventListener('mouseenter', stopAutoPlay);
    heroSlider.addEventListener('mouseleave', startAutoPlay);
    heroSlider.addEventListener('focusin', stopAutoPlay);
    heroSlider.addEventListener('focusout', startAutoPlay);

    // Swipe tactile sur mobile
    let touchStartX = 0;
    heroSlider.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    heroSlider.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(dx) > 40) {
        goToSlide(dx < 0 ? currentSlide + 1 : currentSlide - 1);
        startAutoPlay();
      }
    }, { passive: true });

    startAutoPlay();
  }

  /* ------------------------------------------------------------------------
     Visite guidée / Onboarding première visite (Spotlight + Flèche courbe)
     ------------------------------------------------------------------------ */
  const STORAGE_KEY = 'espace_onboarding_seen_v1';
  const obRoot = document.getElementById('onboardingRoot');
  const obBackdrop = document.getElementById('obBackdrop');
  const obSpotlight = document.getElementById('obSpotlight');
  const obArrowGlow = document.getElementById('obArrowGlow');
  const obArrowPath = document.getElementById('obArrowPath');
  const obCard = document.getElementById('obCard');
  const obProgressFill = document.getElementById('obProgressFill');
  const obBody = document.getElementById('obBody');
  const obStepCount = document.getElementById('obStepCount');
  const obTitle = document.getElementById('obTitle');
  const obDesc = document.getElementById('obDesc');
  const obDots = document.getElementById('obDots');
  const obPrevBtn = document.getElementById('obPrevBtn');
  const obNextBtn = document.getElementById('obNextBtn');
  const obNextLabel = document.getElementById('obNextLabel');
  const obCloseBtn = document.getElementById('obCloseBtn');
  const replayTourBtn = document.getElementById('replayTourBtn');

  if (obRoot && obSpotlight && obCard) {
    const steps = [
      {
        selector: '#heroSlider',
        placement: 'right',
        pad: 0,
        radius: 0,
        title: 'Nos offres marketing',
        desc: 'Retrouvez ici, en plein écran, toutes nos offres marketing, nouveautés produits et opérations spéciales Ophtalmic.'
      },
      {
        selector: '.slider-arrows',
        placement: 'right',
        pad: 10,
        radius: 999,
        title: 'Maîtrisez vos slides',
        desc: 'Nouveau : naviguez librement d’une campagne à l’autre avec ces flèches, ou survolez l’affiche pour mettre le défilement en pause.'
      },
      {
        selector: '#dispatchWrap',
        placement: 'bottom',
        pad: 10,
        radius: 16,
        title: 'Fil d’information clients',
        desc: 'Un seul message essentiel, sans distraction. Cliquez dessus à tout moment pour dérouler l’annonce complète.'
      },
      {
        selector: '.cards-grid',
        placement: 'left',
        pad: 12,
        radius: 26,
        title: 'Une nouvelle disposition plus claire',
        desc: 'Lentilles et Verres sont désormais mis au premier plan de chaque côté, avec Montures et Instruments réunis au centre pour commander plus vite.'
      },
      {
        selector: '.floating-dock',
        placement: 'top',
        pad: 8,
        radius: 999,
        title: 'Nouvelle barre d’accès rapide',
        desc: 'Accédez instantanément à votre Espace Pro, au suivi de commandes, aux supports PLV & Comm et à votre profil. Vous pourrez relancer cette visite à tout moment depuis « Visite guidée » en bas de page.'
      }
    ];

    let stepIndex = 0;
    let isOpen = false;

    function buildDots() {
      obDots.innerHTML = steps
        .map((_, i) => `<button type="button" class="ob-dot${i === stepIndex ? ' is-active' : ''}" data-step="${i}" aria-label="Aller à l'étape ${i + 1}"></button>`)
        .join('');
      obDots.querySelectorAll('.ob-dot').forEach((dot) => {
        dot.addEventListener('click', () => {
          stepIndex = Number(dot.dataset.step);
          renderStep();
        });
      });
    }

    function burstSparkles(originEl) {
      if (!originEl) return;
      const rect = originEl.getBoundingClientRect();
      const ox = rect.left + rect.width / 2;
      const oy = rect.top + rect.height / 2;
      const colors = ['#24A9E1', '#165DFC', '#6D4AF6', '#38BDF8', '#FFFFFF'];
      for (let i = 0; i < 18; i++) {
        const dot = document.createElement('span');
        dot.className = 'ob-sparkle';
        const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.3;
        const dist = 46 + Math.random() * 68;
        dot.style.left = `${ox}px`;
        dot.style.top = `${oy}px`;
        dot.style.background = colors[i % colors.length];
        dot.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
        dot.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
        document.body.appendChild(dot);
        setTimeout(() => dot.remove(), 900);
      }
    }

    function positionStep() {
      const step = steps[stepIndex];
      const target = document.querySelector(step.selector);
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const pad = step.pad ?? 8;

      const sLeft = Math.max(4, rect.left - pad);
      const sTop = Math.max(4, rect.top - pad);
      const sWidth = Math.min(window.innerWidth - 8, rect.width + pad * 2);
      const sHeight = Math.min(window.innerHeight - 8, rect.height + pad * 2);

      obSpotlight.style.left = `${sLeft}px`;
      obSpotlight.style.top = `${sTop}px`;
      obSpotlight.style.width = `${sWidth}px`;
      obSpotlight.style.height = `${sHeight}px`;
      obSpotlight.style.borderRadius = `${step.radius ?? 18}px`;

      // Mesure de la carte tooltip
      const cardRect = obCard.getBoundingClientRect();
      const cw = cardRect.width || 352;
      const ch = cardRect.height || 190;
      const gap = 82;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 18;

      let placement = step.placement;
      if (vw < 900) {
        placement = rect.top > vh / 2 ? 'top' : 'bottom';
      }

      let left = 0;
      let top = 0;

      if (placement === 'right') {
        left = sLeft + sWidth + gap;
        top = sTop + sHeight * 0.42 - ch / 2;
      } else if (placement === 'left') {
        left = sLeft - cw - gap;
        top = sTop + sHeight * 0.45 - ch / 2;
      } else if (placement === 'top') {
        left = sLeft + sWidth / 2 - cw / 2;
        top = sTop - ch - gap;
      } else {
        left = sLeft + sWidth / 2 - cw / 2;
        top = sTop + sHeight + gap;
      }

      left = Math.max(margin, Math.min(vw - cw - margin, left));
      top = Math.max(margin, Math.min(vh - ch - margin, top));

      obCard.style.left = `${left}px`;
      obCard.style.top = `${top}px`;

      // Dessin de la flèche courbe SVG entre la carte et le bloc mis en avant
      let x1, y1, x2, y2, cx, cy;
      const insetY = Math.min(40, sHeight / 2);
      const insetX = Math.min(40, sWidth / 2);
      if (placement === 'right') {
        x1 = left - 6;
        y1 = top + ch * 0.5;
        x2 = sLeft + sWidth + 10;
        y2 = Math.max(sTop + insetY, Math.min(sTop + sHeight - insetY, y1 - 14));
        cx = (x1 + x2) / 2;
        cy = Math.min(y1, y2) - 18;
      } else if (placement === 'left') {
        x1 = left + cw + 6;
        y1 = top + ch * 0.5;
        x2 = sLeft - 10;
        y2 = Math.max(sTop + insetY, Math.min(sTop + sHeight - insetY, y1 - 14));
        cx = (x1 + x2) / 2;
        cy = Math.min(y1, y2) - 18;
      } else if (placement === 'top') {
        x1 = left + cw * 0.5;
        y1 = top + ch + 6;
        x2 = Math.max(sLeft + insetX, Math.min(sLeft + sWidth - insetX, x1));
        y2 = sTop - 10;
        cx = x1 + 22;
        cy = (y1 + y2) / 2;
      } else {
        x1 = left + cw * 0.5;
        y1 = top - 6;
        x2 = Math.max(sLeft + insetX, Math.min(sLeft + sWidth - insetX, x1));
        y2 = sTop + sHeight + 10;
        cx = x1 - 22;
        cy = (y1 + y2) / 2;
      }

      const pathD = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
      obArrowPath.setAttribute('d', pathD);
      if (obArrowGlow) obArrowGlow.setAttribute('d', pathD);
    }

    function renderStep() {
      const step = steps[stepIndex];
      obStepCount.textContent = `NOUVEAUTÉ · ${stepIndex + 1} / ${steps.length}`;
      obTitle.textContent = step.title;
      obDesc.textContent = step.desc;
      obPrevBtn.hidden = stepIndex === 0;
      obNextLabel.textContent = stepIndex === steps.length - 1 ? 'C’est parti' : 'Suivant';
      if (obProgressFill) {
        obProgressFill.style.width = `${((stepIndex + 1) / steps.length) * 100}%`;
      }
      if (obBody) {
        obBody.classList.remove('is-entering');
        void obBody.offsetWidth;
        obBody.classList.add('is-entering');
      }
      buildDots();
      requestAnimationFrame(positionStep);
    }

    const isMobileViewport = () => window.matchMedia('(max-width: 900px)').matches;

    function openTour(startAt = 0) {
      if (isMobileViewport()) return;
      stepIndex = startAt;
      isOpen = true;
      obRoot.hidden = false;
      renderStep();
      requestAnimationFrame(() => {
        obRoot.classList.add('is-visible');
        obNextBtn.focus();
      });
    }

    function closeTour(markSeen = true) {
      if (!isOpen) return;
      isOpen = false;
      obRoot.classList.remove('is-visible');
      if (markSeen) {
        try {
          localStorage.setItem(STORAGE_KEY, '1');
        } catch (_) {}
      }
      setTimeout(() => {
        if (!isOpen) obRoot.hidden = true;
      }, 280);
    }

    obNextBtn.addEventListener('click', () => {
      if (stepIndex < steps.length - 1) {
        stepIndex += 1;
        renderStep();
      } else {
        burstSparkles(obNextBtn);
        closeTour(true);
      }
    });

    obPrevBtn.addEventListener('click', () => {
      if (stepIndex > 0) {
        stepIndex -= 1;
        renderStep();
      }
    });

    obCloseBtn.addEventListener('click', () => closeTour(true));
    obBackdrop.addEventListener('click', () => closeTour(true));

    if (replayTourBtn) {
      replayTourBtn.addEventListener('click', () => openTour(0));
    }

    window.addEventListener('resize', () => {
      if (!isOpen) return;
      if (isMobileViewport()) {
        closeTour(false);
      } else {
        positionStep();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        closeTour(true);
      } else if (e.key === 'ArrowRight') {
        obNextBtn.click();
      } else if (e.key === 'ArrowLeft' && stepIndex > 0) {
        obPrevBtn.click();
      }
    });

    // Lancement automatique de la visite guidée uniquement sur desktop
    if (!isMobileViewport()) {
      setTimeout(() => openTour(0), 1100);
    }
  }

  /* ------------------------------------------------------------------------
     Modale Vidéo de Présentation du Nouveau Portail
     ------------------------------------------------------------------------ */
  const videoModal = document.getElementById('videoModal');
  const videoModalBackdrop = document.getElementById('videoModalBackdrop');
  const videoModalClose = document.getElementById('videoModalClose');
  const openVideoBtn = document.getElementById('openVideoBtn');
  const presentationVideo = document.getElementById('presentationVideo');

  if (videoModal && openVideoBtn && presentationVideo) {
    function openVideoModal() {
      videoModal.hidden = false;
      requestAnimationFrame(() => videoModal.classList.add('is-visible'));
      presentationVideo.currentTime = 0;
      presentationVideo.play().catch(() => {});
    }

    function closeVideoModal() {
      if (videoModal.hidden) return;
      videoModal.classList.remove('is-visible');
      presentationVideo.pause();
      setTimeout(() => {
        if (!videoModal.classList.contains('is-visible')) {
          videoModal.hidden = true;
        }
      }, 280);
    }

    openVideoBtn.addEventListener('click', openVideoModal);
    if (videoModalClose) videoModalClose.addEventListener('click', closeVideoModal);
    if (videoModalBackdrop) videoModalBackdrop.addEventListener('click', closeVideoModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !videoModal.hidden) {
        closeVideoModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Menu Burger Mobile (Infos client + Espace Pro, Commandes, PLV, Profil)
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileDrawerBackdrop = document.getElementById('mobileDrawerBackdrop');
  const mobileDrawerClose = document.getElementById('mobileDrawerClose');
  const mobileAccountCode = document.getElementById('mobileAccountCode');
  const mobileAccountName = document.getElementById('mobileAccountName');
  const mobileStoreToggle = document.getElementById('mobileStoreToggle');
  const mobileStorePicker = document.getElementById('mobileStorePicker');
  const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');

  if (mobileMenuBtn && mobileDrawer) {
    function setMobileStorePicker(open) {
      if (!mobileStorePicker || !mobileStoreToggle) return;
      mobileStorePicker.hidden = !open;
      mobileStoreToggle.setAttribute('aria-expanded', String(open));
    }

    function openMobileDrawer() {
      mobileDrawer.hidden = false;
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => mobileDrawer.classList.add('is-open'));
    }

    function closeMobileDrawer() {
      if (mobileDrawer.hidden) return;
      mobileDrawer.classList.remove('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      setMobileStorePicker(false);
      setTimeout(() => {
        if (!mobileDrawer.classList.contains('is-open')) {
          mobileDrawer.hidden = true;
        }
      }, 320);
    }

    mobileMenuBtn.addEventListener('click', openMobileDrawer);
    if (mobileDrawerClose) mobileDrawerClose.addEventListener('click', closeMobileDrawer);
    if (mobileDrawerBackdrop) mobileDrawerBackdrop.addEventListener('click', closeMobileDrawer);

    if (mobileStoreToggle && mobileStorePicker) {
      mobileStoreToggle.addEventListener('click', () => {
        setMobileStorePicker(mobileStorePicker.hidden);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) {
        closeMobileDrawer();
      }
    });

    // Changement de magasin synchronisé avec la barre desktop
    mobileDrawer.querySelectorAll('.mobile-store-opt').forEach((opt) => {
      opt.addEventListener('click', () => {
        const code = opt.dataset.code;
        const name = opt.dataset.name;
        mobileDrawer.querySelectorAll('.mobile-store-opt').forEach((o) => {
          const sel = o === opt;
          o.classList.toggle('is-selected', sel);
          o.setAttribute('aria-selected', String(sel));
        });
        if (mobileAccountCode) mobileAccountCode.textContent = `N° ${code}`;
        if (mobileAccountName) mobileAccountName.textContent = name;
        if (accountCode) accountCode.textContent = `N° ${code}`;
        if (accountName) accountName.textContent = name;
        if (accountMenu) {
          accountMenu.querySelectorAll('.account-option').forEach((o) => {
            const sel = o.dataset.code === code;
            o.classList.toggle('is-selected', sel);
            o.setAttribute('aria-selected', String(sel));
          });
        }
        setMobileStorePicker(false);
        showToast(`Magasin actif : ${name}`);
      });
    });

    mobileDrawer.querySelectorAll('.mobile-nav-item').forEach((item) => {
      item.addEventListener('click', () => {
        const label = item.querySelector('.mobile-nav-label')?.textContent?.trim();
        closeMobileDrawer();
        if (label === 'ESPACE PRO') {
          window.location.href = 'espace-pro.html';
          return;
        }
        if (label) showToast(`Ouverture de ${label}…`);
      });
    });

    if (mobileLogoutBtn) {
      const mobileLogoutLabel = document.getElementById('mobileLogoutLabel');
      let mobileLogoutTimer = null;

      function resetMobileLogout() {
        mobileLogoutBtn.classList.remove('is-confirming');
        mobileLogoutBtn.setAttribute('aria-label', 'Se déconnecter');
        if (mobileLogoutLabel) mobileLogoutLabel.textContent = 'Se déconnecter';
        if (mobileLogoutTimer) {
          clearTimeout(mobileLogoutTimer);
          mobileLogoutTimer = null;
        }
      }

      mobileLogoutBtn.addEventListener('click', () => {
        if (!mobileLogoutBtn.classList.contains('is-confirming')) {
          mobileLogoutBtn.classList.add('is-confirming');
          mobileLogoutBtn.setAttribute('aria-label', 'Confirmer la déconnexion');
          if (mobileLogoutLabel) mobileLogoutLabel.textContent = 'Confirmer la déconnexion ?';
          mobileLogoutTimer = setTimeout(resetMobileLogout, 3500);
          return;
        }
        resetMobileLogout();
        closeMobileDrawer();
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 320);
      });

      if (mobileDrawerClose) mobileDrawerClose.addEventListener('click', resetMobileLogout);
      if (mobileDrawerBackdrop) mobileDrawerBackdrop.addEventListener('click', resetMobileLogout);
    }
  }

  /* ------------------------------------------------------------------------
     Bouton flottant mobile (Speed Dial : Espace Pro, Commandes, PLV, Profil)
     ------------------------------------------------------------------------ */
  const mobileFabWrap = document.getElementById('mobileFabWrap');
  const mobileFabTrigger = document.getElementById('mobileFabTrigger');
  const mobileFabBackdrop = document.getElementById('mobileFabBackdrop');

  if (mobileFabWrap && mobileFabTrigger) {
    function toggleMobileFab(forceOpen) {
      const open = typeof forceOpen === 'boolean'
        ? forceOpen
        : !mobileFabWrap.classList.contains('is-open');
      mobileFabWrap.classList.toggle('is-open', open);
      mobileFabTrigger.setAttribute('aria-expanded', String(open));
      mobileFabTrigger.setAttribute(
        'aria-label',
        open ? 'Fermer les raccourcis Espace Pro' : 'Ouvrir les raccourcis Espace Pro'
      );
    }

    mobileFabTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMobileFab();
    });

    if (mobileFabBackdrop) {
      mobileFabBackdrop.addEventListener('click', () => toggleMobileFab(false));
    }

    mobileFabWrap.querySelectorAll('.mobile-fab-item').forEach((item) => {
      item.addEventListener('click', () => {
        const label = item.querySelector('.mobile-fab-label')?.textContent?.trim();
        toggleMobileFab(false);
        if (label === 'ESPACE PRO') {
          window.location.href = 'espace-pro.html';
          return;
        }
        if (label) showToast(`Ouverture de ${label}…`);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileFabWrap.classList.contains('is-open')) {
        toggleMobileFab(false);
      }
    });
  }
})();
