/* ============================================================
   Code Like Her · interactions
   ============================================================ */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Scroll progress bar ---------- */
  const scrollBar = document.getElementById('scrollProgress');
  const updateScrollProgress = () => {
    const h = document.documentElement;
    const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    scrollBar.style.width = `${pct}%`;
  };
  document.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  /* ---------- Cursor glow ---------- */
  const glow = document.getElementById('cursorGlow');
  if (glow && !prefersReducedMotion) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let glowX = mouseX;
    let glowY = mouseY;

    window.addEventListener('pointermove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    }, { passive: true });

    const animateGlow = () => {
      glowX += (mouseX - glowX) * 0.10;
      glowY += (mouseY - glowY) * 0.10;
      glow.style.transform = `translate(${glowX}px, ${glowY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateGlow);
    };
    requestAnimationFrame(animateGlow);
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------- Number count-up ---------- */
  const counters = document.querySelectorAll('.counter');
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const duration = 1600;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        const display = target % 1 === 0 ? Math.round(val) : val.toFixed(1);
        el.textContent = `${display}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = `${target}${suffix}`;
      };
      requestAnimationFrame(step);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach((el) => countObserver.observe(el));

  /* ---------- Roadmap SVG path draw-on-scroll ---------- */
  const path = document.getElementById('roadmapPath');
  if (path) {
    const length = path.getTotalLength();
    path.style.strokeDasharray = length;
    path.style.strokeDashoffset = length;

    const roadmapSection = document.getElementById('roadmap');
    const onScroll = () => {
      const rect = roadmapSection.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = rect.height + vh;
      const seen = Math.min(Math.max(vh - rect.top, 0), total);
      const progress = Math.min(1, Math.max(0, seen / total));
      const eased = Math.min(1, Math.max(0, (progress - 0.05) / 0.75));
      path.style.strokeDashoffset = String(length * (1 - eased));
    };
    document.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  /* ---------- KPI Dashboard ---------- */
  const kpiData = {
    0: { label: 'Baseline', stages: [8000, 200, 80, 12, 6], quote: '15.0 %', delta: '0 pp', conv: '0.075 %' },
    1: { label: 'Year 1',   stages: [50000, 1500, 400, 25, 12], quote: '17.0 %', delta: '+2.0 pp', conv: '0.024 %' },
    2: { label: 'Year 2',   stages: [120000, 4000, 900, 40, 20], quote: '18.5 %', delta: '+3.5 pp', conv: '0.017 %' },
    3: { label: 'Year 3',   stages: [180000, 6000, 1400, 55, 28], quote: '19.5 %', delta: '+4.5 pp', conv: '0.016 %' },
  };

  const yearBtns = document.querySelectorAll('.year-pill');
  const kpiRows = document.querySelectorAll('.kpi-row');
  const metaQuote = document.getElementById('metaQuote');
  const metaDelta = document.getElementById('metaDelta');
  const metaConv = document.getElementById('metaConv');

  const formatNum = (n) => {
    if (n >= 1000) return new Intl.NumberFormat('en-US').format(n);
    return String(n);
  };

  const setYear = (year) => {
    const data = kpiData[year];
    if (!data) return;
    const maxStage = Math.max(...data.stages);
    kpiRows.forEach((row, i) => {
      const v = data.stages[i] ?? 0;
      const pct = (v / maxStage) * 100;
      const bar = row.querySelector('.kpi-row__bar');
      const val = row.querySelector('.kpi-row__val');
      bar.style.width = `${pct}%`;
      val.textContent = formatNum(v);
    });
    metaQuote.textContent = data.quote;
    metaDelta.textContent = data.delta;
    metaConv.textContent = data.conv;
    yearBtns.forEach((btn) => {
      const active = btn.dataset.year === String(year);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  };

  yearBtns.forEach((btn) => {
    btn.addEventListener('click', () => setYear(parseInt(btn.dataset.year, 10)));
  });

  // animate funnel on enter
  const kpiSection = document.querySelector('.section--kpi');
  if (kpiSection) {
    const kpiObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          setYear(3);
          kpiObs.disconnect();
        }
      });
    }, { threshold: 0.25 });
    kpiObs.observe(kpiSection);
  }

  /* ---------- Budget bars animate on enter ---------- */
  const budgetRows = document.querySelectorAll('.budget-row');
  const budgetObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const row = e.target;
      const pct = parseFloat(row.dataset.pct);
      const bar = row.querySelector('.budget-row__bar');
      // scale relative to largest bundle (39%)
      requestAnimationFrame(() => {
        bar.style.width = `${(pct / 39) * 100}%`;
      });
      budgetObs.unobserve(row);
    });
  }, { threshold: 0.3 });
  budgetRows.forEach((row) => budgetObs.observe(row));

})();
