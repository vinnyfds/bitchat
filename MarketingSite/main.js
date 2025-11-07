(function () {
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.getElementById('nav-links');
  const nav = document.querySelector('.main-nav');
  const bottle = document.querySelector('.floating-bottle');
  const sections = document.querySelectorAll('[data-bottle-stage]');
  const navLinksList = navLinks ? Array.from(navLinks.querySelectorAll('a[href^="#"]')) : [];
  const dockTarget = document.querySelector('[data-bottle-dock]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroVideo = document.querySelector('video[data-autoplay-once]');

  document.getElementById('year').textContent = new Date().getFullYear();

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.getAttribute('data-open') === 'true';
      navLinks.setAttribute('data-open', String(!isOpen));
      navToggle.setAttribute('aria-expanded', String(!isOpen));
    });

    nav.addEventListener('click', (event) => {
      if (event.target instanceof HTMLAnchorElement && navLinks.getAttribute('data-open') === 'true') {
        navLinks.setAttribute('data-open', 'false');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (heroVideo) {
    heroVideo.addEventListener('ended', () => {
      heroVideo.pause();
      heroVideo.currentTime = heroVideo.duration || 0;
    });
  }

  if (heroVideo && prefersReducedMotion) {
    heroVideo.removeAttribute('autoplay');
    heroVideo.pause();
    heroVideo.setAttribute('controls', '');
  }

  let currentStage = 'hero';
  updateNav(currentStage);

  if (!bottle || !sections.length || prefersReducedMotion) {
    return;
  }

  bottle.classList.add('stage-hero');
  document.body.dataset.bottleDocked = 'false';

  if (!('IntersectionObserver' in window)) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        .forEach((entry) => {
          const stage = entry.target.getAttribute('data-bottle-stage');
          if (!stage || stage === currentStage) return;
          currentStage = stage;
          updateBottle(stage);
          updateNav(stage);
        });
    },
    {
      rootMargin: '-30% 0px -30% 0px',
      threshold: [0, 0.15, 0.4, 0.75]
    }
  );

  sections.forEach((section) => observer.observe(section));

  function updateBottle(stage) {
    bottle.classList.remove(
      'stage-hero',
      'stage-premium',
      'stage-recipes',
      'stage-history',
      'stage-dock',
      'stage-footer'
    );
    bottle.classList.add(`stage-${stage}`);

    if (stage === 'dock' && dockTarget) {
      requestAnimationFrame(() => alignWithDock(dockTarget));
      document.body.dataset.bottleDocked = 'true';
    } else {
      document.body.dataset.bottleDocked = 'false';
      bottle.style.transform = '';
      alignQueued = false;
    }
  }

  function alignWithDock(target) {
    const bottleRect = bottle.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const offsetX = targetRect.left - bottleRect.left + targetRect.width * 0.55;
    const offsetY = targetRect.top - bottleRect.top + targetRect.height * -0.1;
    bottle.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(0.85)`;
  }

  let alignQueued = false;

  window.addEventListener('resize', () => queueDockAlignment());
  window.addEventListener('scroll', () => queueDockAlignment(), { passive: true });

  function queueDockAlignment() {
    if (alignQueued || currentStage !== 'dock' || !dockTarget) return;
    alignQueued = true;
    requestAnimationFrame(() => {
      alignWithDock(dockTarget);
      alignQueued = false;
    });
  }

  function updateNav(stage) {
    if (!navLinksList || !navLinksList.length) return;
    navLinksList.forEach((link) => {
      const targetId = link.getAttribute('href').replace('#', '');
      link.removeAttribute('aria-current');
      if (targetId && document.getElementById(targetId)?.getAttribute('data-bottle-stage') === stage) {
        link.setAttribute('aria-current', 'page');
      }
    });
  }
})();
