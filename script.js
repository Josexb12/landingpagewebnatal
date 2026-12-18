(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Christmas countdown ---------- */
  const clock = document.querySelector('[data-countdown]');
  const title = document.querySelector('[data-countdown-title]');
  const shortLabel = document.querySelector('[data-countdown-short]');
  const units = clock ? {
    days: clock.querySelector('[data-unit="days"]'),
    hours: clock.querySelector('[data-unit="hours"]'),
    minutes: clock.querySelector('[data-unit="minutes"]'),
    seconds: clock.querySelector('[data-unit="seconds"]'),
  } : null;
  const pad = (n) => String(n).padStart(2, '0');

  const tick = () => {
    const now = new Date();
    const year = now.getFullYear();
    const isChristmas = now.getMonth() === 11 && now.getDate() === 25;
    let target = new Date(year, 11, 25);
    if (now >= target && !isChristmas) target = new Date(year + 1, 11, 25);

    if (isChristmas) {
      if (title) title.textContent = 'Feliz Natal! 🎄';
      if (shortLabel) shortLabel.textContent = '★ Feliz Natal de toda a equipa GOOD SHI ★';
      if (units) Object.values(units).forEach((el) => { el.textContent = '00'; });
      return;
    }

    const diff = Math.max(0, target - now);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff / 3600000) % 24;
    const minutes = Math.floor(diff / 60000) % 60;
    const seconds = Math.floor(diff / 1000) % 60;

    if (units) {
      units.days.textContent = pad(days);
      units.hours.textContent = pad(hours);
      units.minutes.textContent = pad(minutes);
      units.seconds.textContent = pad(seconds);
    }
    if (shortLabel) {
      shortLabel.textContent = days === 0
        ? 'É amanhã! Feliz véspera de Natal'
        : `Faltam ${days} ${days === 1 ? 'dia' : 'dias'} para o Natal`;
    }
  };
  tick();
  setInterval(tick, 1000);

  /* ---------- gentle snowfall in the hero ---------- */
  const canvas = document.querySelector('.snow');
  const hero = document.querySelector('.hero');
  if (canvas && hero && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let flakes = [];
    let width = 0;
    let height = 0;
    let running = false;
    let frame = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = hero.clientWidth;
      height = hero.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, width / 13));
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    const makeFlake = (anywhere) => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -6,
      r: Math.random() * 2.1 + 0.6,
      speed: Math.random() * 0.45 + 0.25,
      drift: Math.random() * 0.6 - 0.3,
      phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.5 + 0.35,
    });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.phase += 0.012;
        f.y += f.speed;
        f.x += f.drift + Math.sin(f.phase) * 0.25;
        if (f.y > height + 6) Object.assign(f, makeFlake(false));
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    const start = () => { if (!running) { running = true; frame = requestAnimationFrame(draw); } };
    const stop = () => { running = false; cancelAnimationFrame(frame); };

    resize();
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    });

    // Only animate while the hero is on screen and the tab is visible.
    let heroVisible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
        heroVisible && !document.hidden ? start() : stop();
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', () => {
      document.hidden || !heroVisible ? stop() : start();
    });
    start();
  }

  /* ---------- reveal on scroll ---------- */
  const revealTargets = document.querySelectorAll(
    '.category-rail, .section-heading, .product-card, .guide-card, .feature-copy, .closing > *'
  );
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  revealTargets.forEach((target) => target.classList.add('reveal-on-scroll'));
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -24px 0px' });
  revealTargets.forEach((target) => observer.observe(target));
})();
