(function () {
  const PHONE = '01719565306';
  const WA_NUMBER = '8801719565306';
  const EMAIL = 'islammadical.306@gmail.com';

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  // Theme Toggle with safe localStorage
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const themeColorMeta = document.getElementById('themeColorMeta');
  try {
    const saved = localStorage.getItem('imec_theme');
    if (saved === 'light' || saved === 'dark') htmlEl.setAttribute('data-theme', saved);
  } catch (e) {}

  function updateThemeIcon() {
    const isLight = htmlEl.getAttribute('data-theme') === 'light';
    themeIcon.innerHTML = isLight
      ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>'
      : '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>';
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isLight ? '#F1E3DC' : '#1E0A10');
    }
  }
  updateThemeIcon();

  function applyThemeChange(next) {
    htmlEl.setAttribute('data-theme', next);
    try { localStorage.setItem('imec_theme', next); } catch (e) {}
    updateThemeIcon();
  }

  let isThemeBusy = false;
  themeBtn.addEventListener('click', () => {
    if (isThemeBusy) return;
    isThemeBusy = true;

    const next = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    const rect = themeBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = Math.hypot(
      Math.max(cx, window.innerWidth - cx),
      Math.max(cy, window.innerHeight - cy)
    );

    // Animate button icon spin/morph
    themeBtn.classList.add('is-switching');
    setTimeout(() => themeBtn.classList.remove('is-switching'), 300);

    // Preferred: View Transitions API expanding circular clip-path from toggle button
    if (typeof document.startViewTransition === 'function' &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      try {
        const transition = document.startViewTransition(() => {
          applyThemeChange(next);
        });
        transition.ready.then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${cx}px ${cy}px)`,
                `circle(${maxR}px at ${cx}px ${cy}px)`
              ]
            },
            {
              duration: 620,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)'
            }
          );
        }).catch(() => {});
        transition.finished.finally(() => { isThemeBusy = false; });
        return;
      } catch (err) {
        // Fall through to overlay ripple
      }
    }

    // Smooth circular overlay fallback
    const overlay = document.createElement('div');
    overlay.className = 'theme-ripple-overlay';
    overlay.style.background = next === 'light' ? 'rgba(241, 227, 220, 0.92)' : 'rgba(30, 10, 16, 0.92)';
    overlay.style.setProperty('--tx', `${cx}px`);
    overlay.style.setProperty('--ty', `${cy}px`);
    overlay.style.setProperty('--tr', `${maxR}px`);
    document.body.appendChild(overlay);

    requestAnimationFrame(() => {
      overlay.classList.add('expand');
      setTimeout(() => {
        applyThemeChange(next);
        overlay.classList.add('fade-out');
        setTimeout(() => {
          overlay.remove();
          isThemeBusy = false;
        }, 340);
      }, 300);
    });
  });

  // Mobile Drawer
  const menuBtn = document.getElementById('menuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');
  const openDrawer = () => {
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    menuBtn.setAttribute('aria-expanded', 'true');
  };
  const closeDrawer = () => {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    menuBtn.setAttribute('aria-expanded', 'false');
  };
  menuBtn.addEventListener('click', openDrawer);
  drawerClose.addEventListener('click', closeDrawer);
  drawer.querySelectorAll('.drawer-link').forEach(a => a.addEventListener('click', closeDrawer));

  // Hero Wordmark Scroll Parallax (same setup on wrapper)
  const wordmarkWrap = document.getElementById('heroWordmarkWrap');
  const wordmark = document.getElementById('heroWordmark');
  const wmLine1 = document.getElementById('wmLine1');
  const wmLine2 = document.getElementById('wmLine2');
  const heroSection = document.getElementById('top');
  const heroPortrait = document.getElementById('heroPortrait');

  const scrollHint = document.getElementById('scrollHint');

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function smoothstep(a, b, x) {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  }

  function updateHeroChoreography() {
    if (!heroSection || !wordmarkWrap || !heroPortrait) return;
    const maxScroll = Math.max(1, heroSection.offsetHeight - window.innerHeight + 76);
    const p = clamp01(window.scrollY / maxScroll);

    // Hide scroll hint as soon as user starts scrolling
    if (scrollHint) scrollHint.style.opacity = (1 - smoothstep(0.0, 0.14, p)).toFixed(3);

    // Giant Bengali Name: full brightness first, then smoothly scales & softens as portrait arrives
    const nameScale = 1 + p * 0.16;
    const nameFade = 1 - smoothstep(0.28, 0.72, p) * 0.76 - smoothstep(0.72, 1.0, p) * 0.24;
    const nameY = -p * 42;
    wordmarkWrap.style.transform = `translateY(${nameY.toFixed(1)}px) scale(${nameScale.toFixed(3)})`;
    wordmarkWrap.style.opacity = Math.max(0, nameFade).toFixed(3);

    // Frameless Waist-Up Portrait:
    // 0.00 - 0.16: hidden (only giant name + rain visible)
    // 0.16 - 0.44: smoothly fades IN and glides up
    // 0.44 - 0.66: fully visible, floating gently
    // 0.66 - 0.96: smoothly fades OUT and drifts softly up
    const fadeIn = smoothstep(0.14, 0.44, p);
    const fadeOut = 1 - smoothstep(0.66, 0.96, p);
    const portraitOpacity = fadeIn * fadeOut;
    const portraitY = (1 - fadeIn) * 85 - smoothstep(0.66, 1.0, p) * 58;
    const portraitScale = 0.93 + fadeIn * 0.07 - smoothstep(0.66, 1.0, p) * 0.04;

    heroPortrait.style.opacity = portraitOpacity.toFixed(3);
    heroPortrait.style.transform = `translateY(${portraitY.toFixed(1)}px) scale(${portraitScale.toFixed(3)})`;
  }

  updateHeroChoreography();

  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(() => {
        updateHeroChoreography();
        scrollTicking = false;
      });
    }
  }, { passive: true });
  window.addEventListener('resize', updateHeroChoreography);

  // Hero Rain Drops + Water Ripple Wave on Bengali Name
  const rainCanvas = document.getElementById('heroRainCanvas');
  const waveTurb = document.getElementById('waveTurb');
  const waveDisp = document.getElementById('waveDisp');
  if (rainCanvas && heroSection && wordmark) {
    const ctx = rainCanvas.getContext('2d');
    let rW = 0, rH = 0, dpr = 1;
    let drops = [];
    let ripples = [];
    let splashes = [];
    let waveEnergy = 0;
    let wavePhase = 0;
    let swayAmp = 0;
    let rafId = null;

    function resizeRain() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = heroSection.getBoundingClientRect();
      rW = Math.max(1, rect.width);
      rH = Math.max(1, rect.height);
      rainCanvas.width = Math.round(rW * dpr);
      rainCanvas.height = Math.round(rH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnDrop(randomY) {
      return {
        x: Math.random() * (rW + 120) - 60,
        y: randomY ? Math.random() * rH : -20 - Math.random() * 140,
        len: 14 + Math.random() * 20,
        speed: 5.5 + Math.random() * 5.2,
        drift: -0.9 - Math.random() * 0.7,
        alpha: 0.22 + Math.random() * 0.36,
        hitWord: false
      };
    }

    function initDrops() {
      drops = [];
      const count = Math.min(95, Math.max(42, Math.floor(rW / 14)));
      for (let i = 0; i < count; i++) drops.push(spawnDrop(true));
    }

    function triggerSplash(x, y, isNameHit) {
      ripples.push({
        x, y,
        rx: 3,
        ry: 1.5,
        maxR: isNameHit ? 48 + Math.random() * 26 : 26 + Math.random() * 16,
        alpha: isNameHit ? 0.68 : 0.36,
        speed: isNameHit ? 1.55 : 1.1
      });
      const pCount = isNameHit ? 4 : 2;
      for (let i = 0; i < pCount; i++) {
        const ang = -Math.PI * (0.2 + Math.random() * 0.6);
        const spd = (isNameHit ? 1.8 : 1.1) + Math.random() * 2.1;
        splashes.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          size: isNameHit ? 1.8 + Math.random() * 1.4 : 1.2
        });
      }
      if (isNameHit) {
        waveEnergy = Math.min(18, waveEnergy + 3.2);
        swayAmp = Math.min(7.5, swayAmp + 1.4);
      }
    }

    function drawRain() {
      ctx.clearRect(0, 0, rW, rH);
      const isLight = htmlEl.getAttribute('data-theme') === 'light';
      const dropRgb = isLight ? '184, 90, 74' : '234, 211, 200';
      const rippleRgb = isLight ? '184, 90, 74' : '225, 139, 124';

      // Wordmark hit box relative to hero section
      const hRect = heroSection.getBoundingClientRect();
      const wRect = wordmark.getBoundingClientRect();
      const wx1 = wRect.left - hRect.left;
      const wx2 = wRect.right - hRect.left;
      const wy1 = wRect.top - hRect.top + wRect.height * 0.08;
      const wy2 = wRect.bottom - hRect.top - wRect.height * 0.08;

      // Update & draw falling raindrops
      ctx.lineWidth = 1.15;
      ctx.lineCap = 'round';
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.x += d.drift;
        d.y += d.speed;

        ctx.strokeStyle = `rgba(${dropRgb}, ${d.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.drift * 2.1, d.y - d.len);
        ctx.stroke();

        // Check hit on Bengali wordmark -> water ripple + sway
        if (!d.hitWord && d.x >= wx1 && d.x <= wx2 && d.y >= wy1 && d.y <= wy2 && Math.random() < 0.065) {
          d.hitWord = true;
          triggerSplash(d.x, d.y, true);
        }

        if (d.y > rH - 8) {
          if (Math.random() < 0.25) triggerSplash(d.x, rH - 6, false);
          drops[i] = spawnDrop(false);
        }
      }

      // Expanding water ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.rx += rp.speed;
        rp.ry += rp.speed * 0.42;
        rp.alpha -= 0.017;
        if (rp.alpha <= 0 || rp.rx > rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${rippleRgb}, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.rx, rp.ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Splash droplets
      for (let i = splashes.length - 1; i >= 0; i--) {
        const sp = splashes[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.14;
        sp.life -= 0.04;
        if (sp.life <= 0) {
          splashes.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(${rippleRgb}, ${(sp.life * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gentle water-wave distortion & sway on Bengali wordmark
      wavePhase += 0.048;
      waveEnergy *= 0.962;
      swayAmp *= 0.965;
      const totalScale = 2.2 + waveEnergy;
      if (waveTurb && waveDisp) {
        const fx = (0.011 + Math.sin(wavePhase) * 0.002).toFixed(4);
        const fy = (0.032 + Math.cos(wavePhase * 1.15) * 0.006).toFixed(4);
        waveTurb.setAttribute('baseFrequency', `${fx} ${fy}`);
        waveDisp.setAttribute('scale', totalScale.toFixed(2));
      }
      const sway1Y = Math.sin(wavePhase * 1.2) * (1.8 + swayAmp * 0.65);
      const sway1X = Math.cos(wavePhase * 0.85) * (1.2 + swayAmp * 0.4);
      const sway2Y = Math.sin(wavePhase * 1.2 + 1.3) * (1.8 + swayAmp * 0.65);
      const sway2X = Math.cos(wavePhase * 0.85 + 1.3) * (1.2 + swayAmp * 0.4);
      if (wmLine1) wmLine1.style.transform = `translate(${sway1X.toFixed(2)}px, ${sway1Y.toFixed(2)}px)`;
      if (wmLine2) wmLine2.style.transform = `translate(${sway2X.toFixed(2)}px, ${sway2Y.toFixed(2)}px)`;

      rafId = requestAnimationFrame(drawRain);
    }

    resizeRain();
    initDrops();
    window.addEventListener('resize', () => { resizeRain(); initDrops(); });
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(drawRain);
  }

  // Post-Hero Transparent Water-Liquid Rising Words & Bubbles
  const liquidBackdrop = document.getElementById('liquidBackdrop');
  const liquidTurb = document.getElementById('liquidTurb');
  if (liquidBackdrop) {
    const fragments = [
      { text: 'ইসলাম', left: '4%', size: 'clamp(28px, 4.2vw, 56px)', dur: 9.5, delay: 0 },
      { text: 'মেডিকেল', left: '22%', size: 'clamp(26px, 3.8vw, 50px)', dur: 11.2, delay: -3.2 },
      { text: 'এন্ড', left: '46%', size: 'clamp(30px, 4.4vw, 58px)', dur: 8.8, delay: -1.4 },
      { text: 'ই-সেন্টার', left: '66%', size: 'clamp(28px, 4.0vw, 54px)', dur: 10.6, delay: -5.1 },
      { text: 'ইসলাম মেডিকেল', left: '12%', size: 'clamp(22px, 3.0vw, 40px)', dur: 12.8, delay: -6.8 },
      { text: 'এন্ড ই-সেন্টার', left: '54%', size: 'clamp(22px, 3.2vw, 42px)', dur: 12.0, delay: -8.4 },
      { text: 'ইসলাম', left: '79%', size: 'clamp(26px, 3.6vw, 48px)', dur: 9.8, delay: -4.2 },
      { text: 'মেডিকেল', left: '36%', size: 'clamp(20px, 2.8vw, 36px)', dur: 13.4, delay: -9.5 }
    ];
    fragments.forEach(item => {
      const el = document.createElement('span');
      el.className = 'liquid-float-word';
      el.textContent = item.text;
      el.style.left = item.left;
      el.style.fontSize = item.size;
      el.style.animationDuration = item.dur + 's';
      el.style.animationDelay = item.delay + 's';
      liquidBackdrop.appendChild(el);
    });

    for (let i = 0; i < 16; i++) {
      const b = document.createElement('span');
      b.className = 'liquid-bubble';
      const sz = 10 + Math.random() * 28;
      b.style.width = sz + 'px';
      b.style.height = sz + 'px';
      b.style.left = (Math.random() * 94 + 2) + '%';
      b.style.animationDuration = (7 + Math.random() * 7) + 's';
      b.style.animationDelay = (-Math.random() * 10) + 's';
      liquidBackdrop.appendChild(b);
    }

    if (liquidTurb) {
      let lPhase = 0;
      function animateLiquid() {
        lPhase += 0.025;
        const fx = (0.013 + Math.sin(lPhase) * 0.003).toFixed(4);
        const fy = (0.038 + Math.cos(lPhase * 1.3) * 0.007).toFixed(4);
        liquidTurb.setAttribute('baseFrequency', `${fx} ${fy}`);
        requestAnimationFrame(animateLiquid);
      }
      requestAnimationFrame(animateLiquid);
    }
  }

  // Copy Phone Number
  const copyBtn = document.getElementById('copyPhoneBtn');
  copyBtn.addEventListener('click', () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(PHONE).then(() => showToast('নম্বর কপি হয়েছে: ' + PHONE)).catch(() => fallbackCopy());
    } else {
      fallbackCopy();
    }
  });
  function fallbackCopy() {
    const ta = document.createElement('textarea');
    ta.value = PHONE;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('নম্বর কপি হয়েছে: ' + PHONE); }
    catch (e) { showToast('নম্বর: ' + PHONE); }
    document.body.removeChild(ta);
  }

  // Scroll Reveal & Animated Counters
  const reveals = document.querySelectorAll('.reveal');
  const counters = document.querySelectorAll('.stat-num');
  let countersDone = false;

  function animateCounters() {
    if (countersDone) return;
    countersDone = true;
    counters.forEach(el => {
      const target = parseInt(el.dataset.target || '0', 10);
      const suffix = el.dataset.suffix || '';
      let current = 0;
      const step = Math.max(1, Math.ceil(target / 32));
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          el.textContent = target + suffix;
          clearInterval(timer);
        } else {
          el.textContent = current + suffix;
        }
      }, 30);
    });
  }

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          if (entry.target.querySelector && entry.target.querySelector('.stat-num')) {
            animateCounters();
          }
        }
      });
    }, { threshold: 0.14 });
    reveals.forEach(el => obs.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('visible'));
    animateCounters();
  }

  // Before / After Draggable Slider
  const baContainer = document.getElementById('baContainer');
  const baClip = document.getElementById('baClip');
  const baAfterImg = document.getElementById('baAfterImg');
  const baDivider = document.getElementById('baDivider');
  const baHandle = document.getElementById('baHandle');
  let isDragging = false;
  let sliderPct = 50;

  function syncBaWidth() {
    const w = baContainer.getBoundingClientRect().width;
    baAfterImg.style.width = w + 'px';
  }
  function setSlider(pct) {
    sliderPct = Math.max(5, Math.min(95, pct));
    baClip.style.width = sliderPct + '%';
    baDivider.style.left = sliderPct + '%';
    baHandle.style.left = sliderPct + '%';
  }
  function moveFromClientX(clientX) {
    const rect = baContainer.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSlider(pct);
  }
  syncBaWidth();
  if (baAfterImg) baAfterImg.addEventListener('load', syncBaWidth);
  window.addEventListener('load', syncBaWidth);
  window.addEventListener('resize', syncBaWidth);
  baContainer.addEventListener('pointerdown', (e) => {
    isDragging = true;
    moveFromClientX(e.clientX);
    if (baContainer.setPointerCapture) baContainer.setPointerCapture(e.pointerId);
  });
  baContainer.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    moveFromClientX(e.clientX);
  });
  baContainer.addEventListener('pointerup', () => { isDragging = false; });
  baContainer.addEventListener('pointercancel', () => { isDragging = false; });
  baHandle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') setSlider(sliderPct - 5);
    if (e.key === 'ArrowRight') setSlider(sliderPct + 5);
  });

  // Tabbed Promises
  const promiseData = [
    {
      q: '“অনলাইন আবেদন, ফটোকপি কিংবা ছবি প্রিন্ট—প্রতিটি কাজ ভালোভাবে যাচাই করে দ্রুত ও নির্ভুলভাবে সম্পন্ন করা হয়।”',
      s: '— ইসলাম মেডিকেল এন্ড ই-সেন্টার, রুহুল আমিন'
    },
    {
      q: '“সকল মেডিকেল, প্রিন্টিং ও কম্পিউটার সেবায় আমরা সবসময় স্বচ্ছ, ন্যায্য এবং সাশ্রয়ী মূল্য বজায় রাখি।”',
      s: '— গাজি মাহমুদ চৌরাস্তা, বরগুনা সদর'
    },
    {
      q: '“আপনার এনআইডি, ছবি বা ব্যক্তিগত যেকোনো ডকুমেন্ট সম্পূর্ণ নিরাপত্তা ও গোপনীয়তার সাথে সংরক্ষণ ও প্রিন্ট করা হয়।”',
      s: '— নির্ভরযোগ্য ই-সেন্টার সেবা'
    }
  ];
  const pTabs = document.querySelectorAll('.promise-tab');
  const pQuote = document.getElementById('promiseQuote');
  const pSub = document.getElementById('promiseSub');
  pTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      pTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const d = promiseData[Number(tab.dataset.tab)] || promiseData[0];
      pQuote.style.opacity = '0';
      setTimeout(() => {
        pQuote.textContent = d.q;
        pSub.textContent = d.s;
        pQuote.style.opacity = '1';
      }, 160);
    });
  });

  // FAQ Accordion
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-q');
    btn.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });

  // Service Request Modal
  const serviceModal = document.getElementById('serviceModal');
  const modalClose = document.getElementById('modalClose');
  const reqService = document.getElementById('reqService');
  const reqName = document.getElementById('reqName');
  const reqNote = document.getElementById('reqNote');
  const serviceForm = document.getElementById('serviceForm');
  const sendEmailBtn = document.getElementById('sendEmailBtn');

  function openServiceModal(serviceName) {
    if (serviceName) {
      for (let opt of reqService.options) {
        if (opt.value.includes(serviceName) || serviceName.includes(opt.value)) {
          reqService.value = opt.value;
          break;
        }
      }
    }
    serviceModal.classList.add('open');
    serviceModal.setAttribute('aria-hidden', 'false');
  }
  function closeServiceModal() {
    serviceModal.classList.remove('open');
    serviceModal.setAttribute('aria-hidden', 'true');
  }
  document.querySelectorAll('[data-open-modal]').forEach(el => {
    el.addEventListener('click', () => openServiceModal(el.dataset.openModal));
  });
  modalClose.addEventListener('click', closeServiceModal);
  serviceModal.addEventListener('click', (e) => { if (e.target === serviceModal) closeServiceModal(); });

  serviceForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = reqName.value.trim() || 'গ্রাহক';
    const svc = reqService.value;
    const note = reqNote.value.trim() || 'সেবা সম্পর্কে জানতে চাই।';
    const text = `আসসালামুয়ালাইকুম রুহুল আমিন ভাই,%0Aনাম: ${encodeURIComponent(name)}%0Aসেবা: ${encodeURIComponent(svc)}%0Aবিবরণ: ${encodeURIComponent(note)}`;
    window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, '_blank', 'noopener,noreferrer');
    showToast('WhatsApp খুলেছে...');
    closeServiceModal();
  });

  sendEmailBtn.addEventListener('click', () => {
    const name = reqName.value.trim() || 'গ্রাহক';
    const svc = reqService.value;
    const note = reqNote.value.trim() || 'সেবা সম্পর্কে জানতে চাই।';
    const subject = encodeURIComponent(`সেবার অনুরোধ: ${svc}`);
    const body = encodeURIComponent(`আসসালামুয়ালাইকুম,\n\nনাম: ${name}\nসেবা: ${svc}\nবিবরণ: ${note}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  });

  // Article Reader Modal
  const articles = [
    {
      meta: 'ছবি ও প্রিন্ট • ইসলাম মেডিকেল এন্ড ই-সেন্টার',
      title: 'অনলাইন আবেদন ও পাসপোর্ট ছবির সঠিক মাপ কী হওয়া উচিত?',
      body: 'সাধারণত সরকারি ও চাকরির অনলাইন আবেদনের জন্য ৩০০×৩০০ পিক্সেল (সর্বোচ্চ ১০০ KB) এবং স্বাক্ষরের জন্য ৩০০×৮০ পিক্সেল (সর্বোচ্চ ৬০ KB) ছবি প্রয়োজন হয়। প্রিন্টের ক্ষেত্রে পাসপোর্ট সাইজ ছবি ৪৫×৩৫ মিমি এবং স্ট্যাম্প সাইজ ২৫×২০ মিমি। আমাদের এখানে ছবি তোলার সাথে সাথেই সঠিক মাপ, পরিষ্কার ব্যাকগ্রাউন্ড এবং নির্ধারিত ফাইল সাইজে রেডি করে দেওয়া হয়।',
      svc: 'ছবি প্রিন্ট'
    },
    {
      meta: 'কম্পিউটার কাস্টমাইজ • ইসলাম মেডিকেল এন্ড ই-সেন্টার',
      title: 'বাজেটের মধ্যে ভালো কাস্টম পিসি বিল্ড করার আগে যা দেখবেন',
      body: 'নতুন কম্পিউটার নেওয়ার আগে প্রথমে ঠিক করুন আপনার প্রধান কাজ কী—অফিস ও পড়াশোনা, গ্রাফিক্স ডিজাইন, ভিডিও এডিটিং নাকি গেমিং। কাজ অনুযায়ী সঠিক প্রসেসর, এসএসডি (SSD) এবং কমপক্ষে ৮-১৬ জিবি র‍্যাম বেছে নিলে কম খরচেও দারুণ স্পিড পাওয়া যায়। যেকোনো বাজেটে পরামর্শ ও কাস্টম বিল্ডের জন্য সরাসরি আমাদের সাথে কথা বলুন।',
      svc: 'যেকোনো কম্পিউটার কাস্টমাইজ'
    },
    {
      meta: 'অনলাইন সেবা • ইসলাম মেডিকেল এন্ড ই-সেন্টার',
      title: 'চাকরি বা সরকারি অনলাইন আবেদনের আগে যে কাগজপত্র সাথে রাখবেন',
      body: 'যেকোনো অনলাইন আবেদনে সময় বাঁচাতে সাথে রাখুন: জাতীয় পরিচয়পত্র বা জন্মনিবন্ধনের কপি, সদ্য তোলা পাসপোর্ট সাইজ ছবি, সাদা কাগজে স্বাক্ষরের কপি, সকল শিক্ষাগত সনদের তথ্য এবং একটি সচল মোবাইল নম্বর। আমাদের কেন্দ্রে এলে বা WhatsApp-এ তথ্য পাঠালে নির্ভুলভাবে আবেদন সম্পন্ন করে দেওয়া হবে।',
      svc: 'অনলাইন সেবা'
    }
  ];
  const articleModal = document.getElementById('articleModal');
  const articleClose = document.getElementById('articleClose');
  const articleMeta = document.getElementById('articleMeta');
  const articleTitle = document.getElementById('articleTitle');
  const articleBody = document.getElementById('articleBody');
  const articleOrderBtn = document.getElementById('articleOrderBtn');
  let currentArticleSvc = 'সাধারণ সেবা';

  document.querySelectorAll('[data-article]').forEach(card => {
    card.addEventListener('click', () => {
      const a = articles[Number(card.dataset.article)] || articles[0];
      articleMeta.textContent = a.meta;
      articleTitle.textContent = a.title;
      articleBody.textContent = a.body;
      currentArticleSvc = a.svc;
      articleModal.classList.add('open');
      articleModal.setAttribute('aria-hidden', 'false');
    });
  });
  function closeArticle() {
    articleModal.classList.remove('open');
    articleModal.setAttribute('aria-hidden', 'true');
  }
  articleClose.addEventListener('click', closeArticle);
  articleModal.addEventListener('click', (e) => { if (e.target === articleModal) closeArticle(); });
  articleOrderBtn.addEventListener('click', () => {
    closeArticle();
    openServiceModal(currentArticleSvc);
  });

  // Expose helper for AI assistant widget & dynamic footer year
  window.imecOpenServiceModal = openServiceModal;
  const footerYearEl = document.getElementById('footerYear');
  if (footerYearEl) footerYearEl.textContent = String(new Date().getFullYear());

  // Escape key closes open overlays
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (serviceModal.classList.contains('open')) closeServiceModal();
    if (articleModal.classList.contains('open')) closeArticle();
    if (drawer.classList.contains('open')) closeDrawer();
  });
})();
