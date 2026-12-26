/**
 * Md Sami Islam — Portfolio Motion & Interaction Engine
 * Zero dependencies required · Graceful Lenis integration · Full a11y
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ------------------------------------------------------------------------
  // 1. Safe Email Decode (Anti-Scraper) + One-Click Copy
  // ------------------------------------------------------------------------
  const EMAIL = atob('bWRzYW1paXNsYW0yMDA2QGdtYWlsLmNvbQ==');

  document.querySelectorAll('.sec-email').forEach((el) => {
    el.textContent = EMAIL;
    if (el.tagName === 'A') el.setAttribute('href', 'mailto:' + EMAIL);
  });

  document.querySelectorAll('.sec-email-link').forEach((el) => {
    el.setAttribute('href', 'mailto:' + EMAIL);
  });

  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(EMAIL);
        copyBtn.textContent = 'Copied';
        showToast('Email address copied to clipboard.');
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1800);
      } catch {
        showToast('Could not copy automatically. Email: ' + EMAIL, 'error');
      }
    });
  }

  // ------------------------------------------------------------------------
  // 2. Toast Helper (100% XSS-Safe via textContent)
  // ------------------------------------------------------------------------
  const toastStack = document.getElementById('toast-stack');
  function showToast(message, type = 'success') {
    if (!toastStack) return;
    const toast = document.createElement('div');
    toast.className = 'toast' + (type === 'error' ? ' is-error' : '');

    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    dot.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.textContent = message;

    toast.appendChild(dot);
    toast.appendChild(text);
    toastStack.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('is-shown'));

    setTimeout(() => {
      toast.classList.remove('is-shown');
      setTimeout(() => toast.remove(), 400);
    }, 3800);
  }

  // ------------------------------------------------------------------------
  // 3. Theme Controller (Dark Obsidian Default + Light Mode)
  // ------------------------------------------------------------------------
  const themeToggle = document.getElementById('theme-toggle');
  const root = document.documentElement;

  const syncThemeMeta = () => {
    const theme = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#f6f6f3' : '#09090c');
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    }
  };
  syncThemeMeta();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('sami-theme', next); } catch {}
      syncThemeMeta();
    });
  }

  // ------------------------------------------------------------------------
  // 4. Cinematic Preloader (000 -> 100, Click-to-Skip, Runs Once/Session)
  // ------------------------------------------------------------------------
  const preloader = document.getElementById('preloader');
  const counterEl = document.getElementById('preloader-counter');
  const wordEl = document.getElementById('preloader-word');
  const barEl = document.getElementById('preloader-bar');

  const finishPreloader = () => {
    if (!preloader || preloader.classList.contains('is-done')) return;
    preloader.classList.add('is-done');
    try { sessionStorage.setItem('sami-loaded', '1'); } catch {}
    revealHeroImmediate();
  };

  const revealHeroImmediate = () => {
    document.querySelectorAll('#home .reveal').forEach((el) => {
      el.classList.add('is-visible');
    });
  };

  if (preloader) {
    let alreadySeen = false;
    try { alreadySeen = sessionStorage.getItem('sami-loaded') === '1'; } catch {}

    if (prefersReducedMotion || alreadySeen) {
      preloader.classList.add('is-done');
      revealHeroImmediate();
    } else {
      const words = ['Local-First Systems', 'Zero-Knowledge Craft', 'Md Sami Islam'];
      const duration = 860;
      const start = performance.now();

      const tick = (now) => {
        if (preloader.classList.contains('is-done')) return;
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(eased * 100);
        if (counterEl) counterEl.textContent = String(val).padStart(3, '0');
        if (barEl) barEl.style.transform = `scaleX(${eased})`;
        if (wordEl) {
          const wIdx = Math.min(words.length - 1, Math.floor(p * words.length));
          wordEl.textContent = words[wIdx];
        }
        if (p < 1) {
          requestAnimationFrame(tick);
        } else {
          setTimeout(finishPreloader, 120);
        }
      };

      requestAnimationFrame(tick);
      preloader.addEventListener('click', finishPreloader, { once: true });
      setTimeout(finishPreloader, 1800); // Hard safety cap
    }
  } else {
    revealHeroImmediate();
  }

  // ------------------------------------------------------------------------
  // 5. Optional Lenis Smooth Scroll + Progress Bar + Header State
  // ------------------------------------------------------------------------
  let lenisInstance = null;
  const initLenis = () => {
    if (prefersReducedMotion || typeof window.Lenis !== 'function') return;
    try {
      lenisInstance = new window.Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      const raf = (time) => {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    } catch {
      lenisInstance = null;
    }
  };
  window.addEventListener('load', initLenis);

  // Smooth anchor scrolling compatible with Lenis
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      if (lenisInstance) {
        lenisInstance.scrollTo(target, { offset: -64 });
      } else {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
      history.replaceState(null, '', targetId);
    });
  });

  const siteHeader = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  let scrollTicking = false;

  const updateOnScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', y > 30);

    if (scrollProgress) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      scrollProgress.style.transform = `scaleX(${ratio})`;
    }
    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      requestAnimationFrame(updateOnScroll);
      scrollTicking = true;
    }
  }, { passive: true });
  updateOnScroll();

  // ------------------------------------------------------------------------
  // 6. Scroll Reveal Observer & Active Nav Scroll Spy
  // ------------------------------------------------------------------------
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal, .skill-card').forEach((el) => {
    if (!el.closest('#home')) revealObserver.observe(el);
  });

  // Active nav section highlight
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('data-section') === id);
          });
        }
      });
    },
    { rootMargin: '-40% 0px -48% 0px', threshold: 0 }
  );

  document.querySelectorAll('main section[id]').forEach((sec) => sectionObserver.observe(sec));

  // ------------------------------------------------------------------------
  // 7. Mobile Navigation Drawer
  // ------------------------------------------------------------------------
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  const setDrawer = (open) => {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    if (iconOpen) iconOpen.style.display = open ? 'none' : 'block';
    if (iconClose) iconClose.style.display = open ? 'block' : 'none';
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => setDrawer(!mobileDrawer.classList.contains('is-open')));
    mobileDrawer.addEventListener('click', (e) => {
      if (e.target === mobileDrawer) setDrawer(false);
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawer(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) setDrawer(false);
    });
  }

  // ------------------------------------------------------------------------
  // 8. Hero Role Typing Animation
  // ------------------------------------------------------------------------
  const roleTarget = document.getElementById('role-text');
  if (roleTarget && !prefersReducedMotion) {
    const roles = [
      'Rust & Tauri Systems Engineer',
      'Privacy-First Android Developer',
      'Local AI & Voice Toolmaker',
      'Full-Stack Web Architect'
    ];
    let rIdx = 0;
    let cIdx = roles[0].length;
    let deleting = true;

    const step = () => {
      const word = roles[rIdx];
      if (deleting) {
        cIdx--;
        roleTarget.textContent = word.slice(0, cIdx);
        if (cIdx === 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
          setTimeout(step, 320);
          return;
        }
        setTimeout(step, 32);
      } else {
        cIdx++;
        roleTarget.textContent = word.slice(0, cIdx);
        if (cIdx === word.length) {
          deleting = true;
          setTimeout(step, 2200);
          return;
        }
        setTimeout(step, 62);
      }
    };
    setTimeout(step, 2600);
  }

  // ------------------------------------------------------------------------
  // 9. Portrait Stage 3D Parallax Tilt + Card Specular Spotlight
  // ------------------------------------------------------------------------
  const portraitStage = document.getElementById('portrait-stage');
  if (portraitStage && isFinePointer && !prefersReducedMotion) {
    let targetRX = 0, targetRY = 0, curRX = 0, curRY = 0, rafId = null;

    const lerpTilt = () => {
      curRX += (targetRX - curRX) * 0.1;
      curRY += (targetRY - curRY) * 0.1;
      portraitStage.style.transform = `rotateX(${curRX.toFixed(2)}deg) rotateY(${curRY.toFixed(2)}deg)`;
      if (Math.abs(targetRX - curRX) > 0.02 || Math.abs(targetRY - curRY) > 0.02) {
        rafId = requestAnimationFrame(lerpTilt);
      } else {
        rafId = null;
      }
    };

    const startTilt = () => { if (!rafId) rafId = requestAnimationFrame(lerpTilt); };

    portraitStage.addEventListener('pointermove', (e) => {
      const rect = portraitStage.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      targetRY = px * 11;
      targetRX = -py * 9;
      startTilt();
    });

    portraitStage.addEventListener('pointerleave', () => {
      targetRX = 0;
      targetRY = 0;
      startTilt();
    });
  }

  // Mouse-tracked spotlight reflection across cards
  if (isFinePointer) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      let cardTick = false;
      let cx = 0, cy = 0;
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        cx = e.clientX - rect.left;
        cy = e.clientY - rect.top;
        if (!cardTick) {
          cardTick = true;
          requestAnimationFrame(() => {
            card.style.setProperty('--mx', `${cx}px`);
            card.style.setProperty('--my', `${cy}px`);
            cardTick = false;
          });
        }
      });
    });
  }

  // ------------------------------------------------------------------------
  // 10. Custom Ambient Cursor + Subtle Magnetic Buttons
  // ------------------------------------------------------------------------
  const cursorRing = document.getElementById('cursor-ring');
  const cursorDot = document.getElementById('cursor-dot');

  if (cursorRing && cursorDot && isFinePointer && !prefersReducedMotion) {
    let mx = -100, my = -100, rx = -100, ry = -100;
    let cursorVisible = false;

    const animateCursor = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      cursorRing.style.left = `${rx}px`;
      cursorRing.style.top = `${ry}px`;
      cursorDot.style.left = `${mx}px`;
      cursorDot.style.top = `${my}px`;
      requestAnimationFrame(animateCursor);
    };
    requestAnimationFrame(animateCursor);

    document.addEventListener('pointermove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!cursorVisible) {
        cursorVisible = true;
        document.body.classList.add('has-cursor');
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      cursorVisible = false;
      document.body.classList.remove('has-cursor');
    });

    const interactiveSel = 'a, button, input, textarea, [role="tab"]';
    document.addEventListener('pointerover', (e) => {
      if (e.target.closest(interactiveSel)) document.body.classList.add('cursor-active');
    });
    document.addEventListener('pointerout', (e) => {
      if (e.target.closest(interactiveSel)) document.body.classList.remove('cursor-active');
    });

    // Subtle magnetic pull on key CTAs
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // ------------------------------------------------------------------------
  // 11. Deterministic Project Filter with Gliding Pill Indicator
  // ------------------------------------------------------------------------
  const filterBar = document.getElementById('filter-bar');
  const filterIndicator = document.getElementById('filter-indicator');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const featuredCards = Array.from(document.querySelectorAll('#featured-grid .project-card'));
  const archiveRows = Array.from(document.querySelectorAll('#archive-list .archive-row'));
  const archiveEmpty = document.getElementById('archive-empty');

  const allProjectItems = [...featuredCards, ...archiveRows];

  // Dynamically compute exact counts so badges never drift
  const countMatches = (cat) =>
    allProjectItems.filter((item) => {
      const cats = (item.getAttribute('data-categories') || '').split(/\s+/);
      return cat === 'all' || cats.includes(cat);
    }).length;

  document.querySelectorAll('[data-count]').forEach((badge) => {
    badge.textContent = String(countMatches(badge.getAttribute('data-count')));
  });

  const moveIndicator = (activeBtn) => {
    if (!filterIndicator || !activeBtn || !filterBar) return;
    filterIndicator.style.left = '0px';
    filterIndicator.style.top = '0px';
    filterIndicator.style.width = `${activeBtn.offsetWidth}px`;
    filterIndicator.style.height = `${activeBtn.offsetHeight}px`;
    filterIndicator.style.transform = `translate(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px)`;
  };

  const applyFilter = (category) => {
    const applyGroup = (items) => {
      let visibleCount = 0;
      items.forEach((item) => {
        const cats = (item.getAttribute('data-categories') || '').split(/\s+/);
        const show = category === 'all' || cats.includes(category);
        item.classList.remove('is-entering');

        if (show) {
          visibleCount++;
          item.classList.remove('is-hidden');
          // Ensure filtered-in card is visible immediately even before scroll reveal
          item.classList.add('is-visible');
          // Force clean reflow for smooth entrance replay
          void item.offsetWidth;
          item.classList.add('is-entering');
        } else {
          item.classList.add('is-hidden');
        }
      });
      return visibleCount;
    };

    applyGroup(featuredCards);
    const visibleArchive = applyGroup(archiveRows);
    if (archiveEmpty) archiveEmpty.hidden = visibleArchive > 0;
  };

  if (filterBtns.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        moveIndicator(btn);
        applyFilter(btn.getAttribute('data-filter') || 'all');
      });
    });

    const syncIndicator = () => {
      const current = filterBtns.find((b) => b.classList.contains('is-active')) || filterBtns[0];
      moveIndicator(current);
    };
    requestAnimationFrame(syncIndicator);
    window.addEventListener('resize', syncIndicator, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncIndicator);
  }

  // ------------------------------------------------------------------------
  // 12. Live Chittagong Clock (Asia/Dhaka)
  // ------------------------------------------------------------------------
  const clockTargets = [
    document.getElementById('local-clock'),
    document.getElementById('hero-clock')
  ].filter(Boolean);

  if (clockTargets.length > 0) {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Dhaka',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
    const updateClock = () => {
      const nowStr = formatter.format(new Date());
      clockTargets.forEach((el) => { el.textContent = nowStr; });
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  // ------------------------------------------------------------------------
  // 13. Interactive Developer Terminal (Buttons + Keyboard Input)
  // ------------------------------------------------------------------------
  const termBody = document.getElementById('terminal-body');
  const termForm = document.getElementById('term-form');
  const termInput = document.getElementById('term-input');

  const commands = {
    help: 'Commands: about, projects, focus, skills, contact, clear',
    about: 'Md Sami Islam — Self-driven systems, Android & full-stack engineer based in Chittagong, Bangladesh.',
    focus: 'Shipping Local Flow v0.3.0 (100% Rust voice dictation + offline AI) & expanding privacy-first tools.',
    projects: '13 public repos — Flagships: Local Flow, Diba: Porn Blocker, ALL-IN-ONE-v1 (504 tools), VaultKey, Rust EXEL, CutPro.',
    skills: 'Rust, Tauri v2, Leptos WASM, Kotlin, Jetpack Compose, TypeScript, React 19, Node.js, SQLCipher, Whisper AI.',
    contact: () => `Email: ${EMAIL} | GitHub: github.com/Sami12901`
  };

  const runCommand = (raw) => {
    if (!termBody) return;
    const cmd = raw.trim().toLowerCase().replace(/^sami\s+--/, '');
    if (!cmd) return;

    if (cmd === 'clear') {
      termBody.replaceChildren();
      const note = document.createElement('div');
      note.className = 'term-out';
      note.textContent = 'Console cleared. Type "help" to see commands.';
      termBody.appendChild(note);
      return;
    }

    const line = document.createElement('div');
    line.className = 'term-cmd';
    line.textContent = `$ ${cmd}`;
    termBody.appendChild(line);

    const out = document.createElement('div');
    out.className = 'term-out';
    const response = commands[cmd];
    out.textContent = typeof response === 'function'
      ? response()
      : (response || `Unknown command: "${cmd}". Try help, about, projects, focus, skills, contact, or clear.`);
    termBody.appendChild(out);

    termBody.scrollTo({ top: termBody.scrollHeight, behavior: 'smooth' });
  };

  document.querySelectorAll('.term-btn').forEach((btn) => {
    btn.addEventListener('click', () => runCommand(btn.getAttribute('data-cmd') || ''));
  });

  if (termForm && termInput) {
    termForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runCommand(termInput.value);
      termInput.value = '';
    });
  }

  // ------------------------------------------------------------------------
  // 14. Hardened Contact Form (Clean JSON, HTTP Status Check, Submit Lock)
  // ------------------------------------------------------------------------
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const submitLabel = document.getElementById('submit-label');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = (document.getElementById('contact-name')?.value || '').trim();
      const userEmail = (document.getElementById('contact-email')?.value || '').trim();
      const subject = (document.getElementById('contact-subject')?.value || '').trim();
      const message = (document.getElementById('contact-message')?.value || '').trim();

      if (!name || !userEmail || !subject || !message) {
        showToast('Please complete all fields before sending.', 'error');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Sending...';

      try {
        const res = await fetch('https://formsubmit.co/ajax/' + EMAIL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name,
            email: userEmail,
            _subject: subject,
            message
          })
        });

        if (!res.ok) throw new Error('Request failed with status ' + res.status);
        const data = await res.json();
        if (data && data.success === 'false') {
          throw new Error(data.message || 'Submission rejected');
        }

        showToast(`Thank you, ${name}! Your message has been sent.`);
        contactForm.reset();
      } catch {
        showToast('Could not send right now. Please email ' + EMAIL + ' directly.', 'error');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = 'Send Message';
      }
    });
  }
})();
