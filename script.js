(function () {
  const siteHeader = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const navLinks = document.querySelectorAll('.nav-link');

  function setDrawer(open) {
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
  }

  menuToggle.addEventListener('click', () => {
    setDrawer(!mobileDrawer.classList.contains('is-open'));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href');
      navLinks.forEach((item) => {
        item.classList.toggle('active', item.getAttribute('href') === href);
      });
      setDrawer(false);
    });
  });

  window.addEventListener(
    'scroll',
    () => {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    },
    { passive: true }
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setDrawer(false);
  });

  // Services Scrollable Auto Focus Carousel
  const carouselViewport = document.getElementById('serviceCarousel');
  const servicesTrack = document.getElementById('servicesTrack');
  const serviceCards = Array.from(servicesTrack.querySelectorAll('.service-card'));
  const dots = Array.from(document.querySelectorAll('.carousel-dot'));
  const prevBtn = document.getElementById('prevService');
  const nextBtn = document.getElementById('nextService');

  let activeIndex = 1;
  let autoPlayTimer = null;
  let scrollResumeTimer = null;
  let isPointerDown = false;
  let isHovered = false;
  let isProgrammaticScroll = false;
  let programmaticTimer = null;
  let hasDragged = false;
  let startX = 0;
  let startScrollLeft = 0;

  function setActiveUI(index) {
    activeIndex = index;
    serviceCards.forEach((card, i) => {
      card.classList.toggle('is-focused', i === activeIndex);
    });
    dots.forEach((dot, i) => {
      const isCurrent = i === activeIndex;
      dot.classList.toggle('is-active', isCurrent);
      dot.setAttribute('aria-selected', String(isCurrent));
    });
  }

  function scrollToCard(index, smooth = true) {
    const total = serviceCards.length;
    const targetIndex = ((index % total) + total) % total;
    const card = serviceCards[targetIndex];
    const targetLeft = card.offsetLeft + card.offsetWidth / 2 - carouselViewport.clientWidth / 2;

    isProgrammaticScroll = true;
    clearTimeout(programmaticTimer);
    programmaticTimer = window.setTimeout(() => {
      isProgrammaticScroll = false;
    }, smooth ? 650 : 60);

    carouselViewport.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: smooth ? 'smooth' : 'auto'
    });
    setActiveUI(targetIndex);
  }

  function syncFocusFromScroll() {
    const viewportCenter = carouselViewport.scrollLeft + carouselViewport.clientWidth / 2;
    let closestIndex = 0;
    let minDistance = Infinity;

    serviceCards.forEach((card, i) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(viewportCenter - cardCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closestIndex = i;
      }
    });

    if (closestIndex !== activeIndex) {
      setActiveUI(closestIndex);
    }
  }

  function startAutoPlay() {
    stopAutoPlay();
    if (isHovered || isPointerDown) return;
    autoPlayTimer = window.setInterval(() => {
      scrollToCard(activeIndex + 1, true);
    }, 3200);
  }

  function stopAutoPlay() {
    if (autoPlayTimer !== null) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  let scrollTicking = false;
  carouselViewport.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        requestAnimationFrame(() => {
          syncFocusFromScroll();
          scrollTicking = false;
        });
        scrollTicking = true;
      }

      if (!isProgrammaticScroll && !isPointerDown) {
        stopAutoPlay();
        clearTimeout(scrollResumeTimer);
        scrollResumeTimer = window.setTimeout(startAutoPlay, 2400);
      }
    },
    { passive: true }
  );

  prevBtn.addEventListener('click', () => {
    scrollToCard(activeIndex - 1, true);
    startAutoPlay();
  });

  nextBtn.addEventListener('click', () => {
    scrollToCard(activeIndex + 1, true);
    startAutoPlay();
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      scrollToCard(i, true);
      startAutoPlay();
    });
  });

  serviceCards.forEach((card, i) => {
    card.addEventListener('click', (e) => {
      if (hasDragged) {
        e.preventDefault();
        return;
      }
      if (i !== activeIndex) {
        e.preventDefault();
        scrollToCard(i, true);
        startAutoPlay();
      }
    });
  });

  // Desktop mouse drag-to-scroll
  carouselViewport.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    isPointerDown = true;
    hasDragged = false;
    startX = e.clientX;
    startScrollLeft = carouselViewport.scrollLeft;
    carouselViewport.classList.add('is-dragging');
    stopAutoPlay();
  });

  window.addEventListener('pointermove', (e) => {
    if (!isPointerDown) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) hasDragged = true;
    carouselViewport.scrollLeft = startScrollLeft - dx;
  });

  window.addEventListener('pointerup', () => {
    if (!isPointerDown) return;
    isPointerDown = false;
    carouselViewport.classList.remove('is-dragging');
    syncFocusFromScroll();
    scrollToCard(activeIndex, true);
    startAutoPlay();
    window.setTimeout(() => {
      hasDragged = false;
    }, 50);
  });

  carouselViewport.addEventListener('mouseenter', () => {
    isHovered = true;
    stopAutoPlay();
  });
  carouselViewport.addEventListener('mouseleave', () => {
    isHovered = false;
    if (!isPointerDown) startAutoPlay();
  });

  window.addEventListener('resize', () => {
    scrollToCard(activeIndex, false);
  });

  requestAnimationFrame(() => {
    scrollToCard(activeIndex, false);
    startAutoPlay();
  });

  // Portfolio Work Category Tabs + Auto Scrollable Focus Carousels
  const workTabs = document.querySelectorAll('[data-work-tab]');
  const workPanels = Array.from(document.querySelectorAll('.work-panel'));
  const workDotsContainer = document.getElementById('workDots');
  const prevWorkBtn = document.getElementById('prevWork');
  const nextWorkBtn = document.getElementById('nextWork');

  const workState = new Map();
  let activeTabId = 'tab-seo';
  let workAutoTimer = null;
  let workScrollResumeTimer = null;
  let workProgrammaticTimer = null;
  let isWorkProgrammatic = false;
  let isWorkHovered = false;
  let isWorkDragging = false;
  let workHasDragged = false;
  let workStartX = 0;
  let workStartScrollLeft = 0;
  let activeDragViewport = null;

  function getActivePanel() {
    return document.getElementById(activeTabId);
  }

  function getPanelMeta(panel) {
    const viewport = panel.querySelector('.work-carousel-viewport');
    const cards = Array.from(panel.querySelectorAll('.work-card'));
    return { viewport, cards };
  }

  workPanels.forEach((panel) => {
    const cards = panel.querySelectorAll('.work-card');
    workState.set(panel.id, cards.length > 1 ? 1 : 0);
  });

  function renderWorkDots(panel) {
    const { cards } = getPanelMeta(panel);
    const currentIndex = workState.get(panel.id) || 0;
    workDotsContainer.innerHTML = '';

    cards.forEach((card, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'work-carousel-dot' + (i === currentIndex ? ' is-active' : '');
      dot.setAttribute('aria-label', card.querySelector('.work-card-title')?.textContent || `Project ${i + 1}`);
      dot.setAttribute('aria-selected', String(i === currentIndex));
      dot.addEventListener('click', () => {
        scrollWorkTo(panel, i, true);
        startWorkAutoPlay();
      });
      workDotsContainer.appendChild(dot);
    });
  }

  function setWorkFocusUI(panel, index) {
    workState.set(panel.id, index);
    const { cards } = getPanelMeta(panel);
    cards.forEach((card, i) => {
      card.classList.toggle('is-focused', i === index);
    });

    if (panel.id === activeTabId) {
      const dots = workDotsContainer.querySelectorAll('.work-carousel-dot');
      dots.forEach((dot, i) => {
        const isCurrent = i === index;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-selected', String(isCurrent));
      });
    }
  }

  function scrollWorkTo(panel, index, smooth = true) {
    const { viewport, cards } = getPanelMeta(panel);
    if (!cards.length) return;
    const total = cards.length;
    const targetIndex = ((index % total) + total) % total;
    const card = cards[targetIndex];
    const targetLeft = card.offsetLeft + card.offsetWidth / 2 - viewport.clientWidth / 2;

    isWorkProgrammatic = true;
    clearTimeout(workProgrammaticTimer);
    workProgrammaticTimer = window.setTimeout(() => {
      isWorkProgrammatic = false;
    }, smooth ? 650 : 60);

    viewport.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: smooth ? 'smooth' : 'auto'
    });
    setWorkFocusUI(panel, targetIndex);
  }

  function syncWorkFocusFromScroll(panel) {
    const { viewport, cards } = getPanelMeta(panel);
    const viewportCenter = viewport.scrollLeft + viewport.clientWidth / 2;
    let closestIndex = 0;
    let minDistance = Infinity;

    cards.forEach((card, i) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(viewportCenter - cardCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closestIndex = i;
      }
    });

    if (closestIndex !== workState.get(panel.id)) {
      setWorkFocusUI(panel, closestIndex);
    }
  }

  function startWorkAutoPlay() {
    stopWorkAutoPlay();
    if (isWorkHovered || isWorkDragging) return;
    workAutoTimer = window.setInterval(() => {
      const panel = getActivePanel();
      const current = workState.get(panel.id) || 0;
      scrollWorkTo(panel, current + 1, true);
    }, 3400);
  }

  function stopWorkAutoPlay() {
    if (workAutoTimer !== null) {
      clearInterval(workAutoTimer);
      workAutoTimer = null;
    }
  }

  workPanels.forEach((panel) => {
    const { viewport, cards } = getPanelMeta(panel);
    let ticking = false;

    viewport.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            syncWorkFocusFromScroll(panel);
            ticking = false;
          });
          ticking = true;
        }

        if (!isWorkProgrammatic && !isWorkDragging && panel.id === activeTabId) {
          stopWorkAutoPlay();
          clearTimeout(workScrollResumeTimer);
          workScrollResumeTimer = window.setTimeout(startWorkAutoPlay, 2400);
        }
      },
      { passive: true }
    );

    cards.forEach((card, i) => {
      card.addEventListener('click', (e) => {
        if (workHasDragged) {
          e.preventDefault();
          return;
        }
        const current = workState.get(panel.id) || 0;
        if (i !== current) {
          e.preventDefault();
          scrollWorkTo(panel, i, true);
          startWorkAutoPlay();
        }
      });
    });

    viewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      isWorkDragging = true;
      workHasDragged = false;
      activeDragViewport = viewport;
      workStartX = e.clientX;
      workStartScrollLeft = viewport.scrollLeft;
      viewport.classList.add('is-dragging');
      stopWorkAutoPlay();
    });

    viewport.addEventListener('mouseenter', () => {
      isWorkHovered = true;
      stopWorkAutoPlay();
    });

    viewport.addEventListener('mouseleave', () => {
      isWorkHovered = false;
      if (!isWorkDragging) startWorkAutoPlay();
    });
  });

  window.addEventListener('pointermove', (e) => {
    if (!isWorkDragging || !activeDragViewport) return;
    const dx = e.clientX - workStartX;
    if (Math.abs(dx) > 5) workHasDragged = true;
    activeDragViewport.scrollLeft = workStartScrollLeft - dx;
  });

  window.addEventListener('pointerup', () => {
    if (!isWorkDragging || !activeDragViewport) return;
    const panel = activeDragViewport.closest('.work-panel');
    activeDragViewport.classList.remove('is-dragging');
    isWorkDragging = false;
    activeDragViewport = null;
    if (panel) {
      syncWorkFocusFromScroll(panel);
      scrollWorkTo(panel, workState.get(panel.id) || 0, true);
    }
    startWorkAutoPlay();
    window.setTimeout(() => {
      workHasDragged = false;
    }, 50);
  });

  prevWorkBtn.addEventListener('click', () => {
    const panel = getActivePanel();
    scrollWorkTo(panel, (workState.get(panel.id) || 0) - 1, true);
    startWorkAutoPlay();
  });

  nextWorkBtn.addEventListener('click', () => {
    const panel = getActivePanel();
    scrollWorkTo(panel, (workState.get(panel.id) || 0) + 1, true);
    startWorkAutoPlay();
  });

  workTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.workTab;
      activeTabId = `tab-${target}`;

      workTabs.forEach((btn) => {
        const isSelected = btn === tab;
        btn.classList.toggle('is-active', isSelected);
        btn.setAttribute('aria-selected', String(isSelected));
      });

      workPanels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.id === activeTabId);
      });

      const activePanel = getActivePanel();
      renderWorkDots(activePanel);
      requestAnimationFrame(() => {
        scrollWorkTo(activePanel, workState.get(activePanel.id) || 0, false);
        startWorkAutoPlay();
      });
    });
  });

  window.addEventListener('resize', () => {
    const panel = getActivePanel();
    scrollWorkTo(panel, workState.get(panel.id) || 0, false);
  });

  requestAnimationFrame(() => {
    const initialPanel = getActivePanel();
    renderWorkDots(initialPanel);
    scrollWorkTo(initialPanel, workState.get(initialPanel.id) || 0, false);
    startWorkAutoPlay();
  });

  // Tools Scroll-Driven Scatter -> Card Alignment
  const toolsBoard = document.getElementById('toolsBoard');
  let toolsTicking = false;

  function updateToolsAlignment() {
    if (!toolsBoard) return;
    const boardRect = toolsBoard.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;

    // Progress goes 0 -> 1 as board enters from bottom edge into view
    const progressByTop = (vh * 0.98 - boardRect.top) / (vh * 0.42);
    const progressByBottom = (vh * 1.12 - boardRect.bottom) / (vh * 0.24);
    const progress = Math.max(0, Math.min(1, Math.max(progressByTop, progressByBottom)));

    const scatter = Number((1 - progress).toFixed(3));
    toolsBoard.style.setProperty('--scatter', String(scatter));
    toolsBoard.classList.toggle('is-aligned', scatter <= 0.08);
    toolsTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!toolsTicking) {
        requestAnimationFrame(updateToolsAlignment);
        toolsTicking = true;
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', updateToolsAlignment);
  updateToolsAlignment();

  // Social Media Posters 3D Cylindrical Carousel
  const cylinderStage = document.getElementById('cylinderStage');
  const cylinderRing = document.getElementById('cylinderRing');
  const cylinderItems = Array.from(cylinderRing.querySelectorAll('.cylinder-item'));
  const posterDots = Array.from(document.querySelectorAll('[data-poster-dot]'));
  const posterCaption = document.getElementById('cylinderCaption');
  const prevPosterBtn = document.getElementById('prevPoster');
  const nextPosterBtn = document.getElementById('nextPoster');

  const totalPosters = cylinderItems.length;
  const stepDeg = 360 / totalPosters;
  let currentStep = 0;
  let cylinderRadius = 520;
  let cylinderAutoTimer = null;
  let cylinderHovered = false;
  let cylinderDragging = false;
  let cylinderDragMoved = false;
  let cylinderStartX = 0;
  let cylinderDragAngle = 0;

  function layoutCylinder() {
    const cardWidth = cylinderRing.offsetWidth || 420;
    const gap = window.innerWidth <= 580 ? 16 : window.innerWidth <= 960 ? 22 : 30;
    cylinderRadius = Math.round((cardWidth + gap) / (2 * Math.tan(Math.PI / totalPosters)));

    cylinderItems.forEach((item, i) => {
      item.style.transform = `rotateY(${i * stepDeg}deg) translateZ(${cylinderRadius}px)`;
    });

    applyCylinderTransform(currentStep * -stepDeg);
  }

  function getNormalizedIndex(step) {
    return ((step % totalPosters) + totalPosters) % totalPosters;
  }

  function applyCylinderTransform(angleDeg) {
    cylinderRing.style.transform = `translateZ(${-cylinderRadius}px) rotateY(${angleDeg}deg)`;

    const activePosterIdx = getNormalizedIndex(Math.round(-angleDeg / stepDeg));

    cylinderItems.forEach((item, i) => {
      const itemAngle = (i * stepDeg + angleDeg) * (Math.PI / 180);
      const cosVal = Math.cos(itemAngle);
      const depthOpacity = cosVal < -0.15 ? 0.12 : Number((0.28 + 0.72 * Math.max(0, cosVal)).toFixed(2));
      item.style.opacity = String(depthOpacity);
      item.classList.toggle('is-front', i === activePosterIdx);
    });

    posterDots.forEach((dot, i) => {
      const isCurrent = i === activePosterIdx;
      dot.classList.toggle('is-active', isCurrent);
      dot.setAttribute('aria-selected', String(isCurrent));
    });

    const activeItem = cylinderItems[activePosterIdx];
    if (activeItem && posterCaption) {
      const brandText = activeItem.dataset.brand || '';
      const parts = brandText.split(' — ');
      if (parts.length === 2) {
        posterCaption.innerHTML = `<strong>${parts[0]}</strong> — ${parts[1]}`;
      } else {
        posterCaption.textContent = brandText;
      }
    }
  }

  function rotateToStep(step) {
    currentStep = step;
    applyCylinderTransform(currentStep * -stepDeg);
  }

  function rotateToShortestIndex(targetIdx) {
    const currentIdx = getNormalizedIndex(currentStep);
    let diff = targetIdx - currentIdx;
    if (diff > totalPosters / 2) diff -= totalPosters;
    if (diff < -totalPosters / 2) diff += totalPosters;
    rotateToStep(currentStep + diff);
  }

  function startCylinderAuto() {
    stopCylinderAuto();
    if (cylinderHovered || cylinderDragging) return;
    cylinderAutoTimer = window.setInterval(() => {
      rotateToStep(currentStep + 1);
    }, 3200);
  }

  function stopCylinderAuto() {
    if (cylinderAutoTimer !== null) {
      clearInterval(cylinderAutoTimer);
      cylinderAutoTimer = null;
    }
  }

  prevPosterBtn.addEventListener('click', () => {
    rotateToStep(currentStep - 1);
    startCylinderAuto();
  });

  nextPosterBtn.addEventListener('click', () => {
    rotateToStep(currentStep + 1);
    startCylinderAuto();
  });

  posterDots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      rotateToShortestIndex(i);
      startCylinderAuto();
    });
  });

  cylinderItems.forEach((item, i) => {
    item.addEventListener('click', () => {
      if (cylinderDragMoved) return;
      if (i !== getNormalizedIndex(currentStep)) {
        rotateToShortestIndex(i);
        startCylinderAuto();
      }
    });
  });

  // Drag / Swipe to rotate 3D cylinder
  cylinderStage.addEventListener('pointerdown', (e) => {
    cylinderDragging = true;
    cylinderDragMoved = false;
    cylinderStartX = e.clientX;
    cylinderDragAngle = currentStep * -stepDeg;
    cylinderStage.classList.add('is-dragging');
    stopCylinderAuto();
  });

  window.addEventListener('pointermove', (e) => {
    if (!cylinderDragging) return;
    const dx = e.clientX - cylinderStartX;
    if (Math.abs(dx) > 6) cylinderDragMoved = true;
    const sensitivity = window.innerWidth <= 580 ? 0.28 : 0.18;
    applyCylinderTransform(cylinderDragAngle + dx * sensitivity);
  });

  function endCylinderDrag(e) {
    if (!cylinderDragging) return;
    const dx = (e && typeof e.clientX === 'number' ? e.clientX : cylinderStartX) - cylinderStartX;
    const sensitivity = window.innerWidth <= 580 ? 0.28 : 0.18;
    const finalAngle = cylinderDragAngle + dx * sensitivity;
    cylinderDragging = false;
    cylinderStage.classList.remove('is-dragging');

    const snappedStep = Math.round(-finalAngle / stepDeg);
    rotateToStep(snappedStep);
    startCylinderAuto();

    window.setTimeout(() => {
      cylinderDragMoved = false;
    }, 50);
  }

  window.addEventListener('pointerup', endCylinderDrag);
  window.addEventListener('pointercancel', endCylinderDrag);

  cylinderStage.addEventListener('mouseenter', () => {
    cylinderHovered = true;
    stopCylinderAuto();
  });

  cylinderStage.addEventListener('mouseleave', () => {
    cylinderHovered = false;
    if (!cylinderDragging) startCylinderAuto();
  });

  window.addEventListener('resize', layoutCylinder);
  layoutCylinder();
  startCylinderAuto();

  // Scroll-Spy Active Nav Sync
  const spySections = ['home', 'service', 'work', 'about']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && spySections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const targetHref = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === targetHref);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    spySections.forEach((sec) => spyObserver.observe(sec));
  }

  // Contact Form -> Send Lead Directly to WhatsApp (+918589869148)
  const contactForm = document.getElementById('contactForm');
  const contactSuccess = document.getElementById('contactSuccess');
  if (contactForm && contactSuccess) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('contactName')?.value || '').trim();
      const contact = (document.getElementById('contactEmail')?.value || '').trim();
      const service = document.getElementById('contactService')?.value || 'Digital Marketing';
      const details = (document.getElementById('contactMsg')?.value || '').trim();

      const text =
        `Hello Mohammed Afsal,%0A%0A` +
        `*New Portfolio Lead Inquiry*%0A` +
        `*Name:* ${encodeURIComponent(name)}%0A` +
        `*Email/Phone:* ${encodeURIComponent(contact)}%0A` +
        `*Service:* ${encodeURIComponent(service)}%0A` +
        `*Project Details:* ${encodeURIComponent(details || 'Not provided')}`;

      const waUrl = `https://wa.me/918589869148?text=${text}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      contactSuccess.innerHTML =
        `Opening WhatsApp (+91 85898 69148)... <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="color: var(--accent); text-decoration: underline;">Click here if not redirected</a>`;
      contactSuccess.classList.add('is-visible');
      contactForm.reset();
    });
  }

  // How Process Works Interactive Step Progress
  const processWrapper = document.getElementById('processWrapper');
  const processSteps = Array.from(document.querySelectorAll('.process-step'));
  const processFill = document.getElementById('processTrackFill');
  let activeProcessStep = 0;
  let processTimer = null;
  let processHovered = false;

  function setProcessStep(idx) {
    activeProcessStep = ((idx % processSteps.length) + processSteps.length) % processSteps.length;
    processSteps.forEach((step, i) => {
      step.classList.toggle('is-active', i === activeProcessStep);
    });
    if (processFill) {
      const pct = (activeProcessStep / Math.max(1, processSteps.length - 1)) * 100;
      processFill.style.width = `${pct}%`;
    }
  }

  function startProcessAuto() {
    stopProcessAuto();
    if (processHovered) return;
    processTimer = window.setInterval(() => {
      setProcessStep(activeProcessStep + 1);
    }, 2800);
  }

  function stopProcessAuto() {
    if (processTimer !== null) {
      clearInterval(processTimer);
      processTimer = null;
    }
  }

  processSteps.forEach((step, i) => {
    step.addEventListener('click', () => {
      setProcessStep(i);
      startProcessAuto();
    });
    step.addEventListener('mouseenter', () => {
      processHovered = true;
      stopProcessAuto();
      setProcessStep(i);
    });
  });

  if (processWrapper) {
    processWrapper.addEventListener('mouseleave', () => {
      processHovered = false;
      startProcessAuto();
    });
  }

  setProcessStep(0);
  startProcessAuto();

  // Achievements & Moments Gallery Filter Tabs
  const momentFilters = document.querySelectorAll('[data-moment-filter]');
  const momentCards = document.querySelectorAll('.moment-card');

  momentFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.momentFilter;
      momentFilters.forEach((el) => {
        const active = el === btn;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-selected', String(active));
      });

      momentCards.forEach((card) => {
        const match = category === 'all' || card.dataset.momentCat === category;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  // FAQ Smooth Accordion
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isAlreadyOpen = item.classList.contains('is-open');

      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.faq-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (!isAlreadyOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();
