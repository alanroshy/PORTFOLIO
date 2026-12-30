/* ═══════════════════════════════════════════════════════════
   PORTFOLIO MOTION & INTERACTION ENGINE
   Pure Vanilla JS · requestAnimationFrame · IntersectionObserver
   Zero external dependencies · Reduced-motion accessible
   ═══════════════════════════════════════════════════════════ */

(() => {
  "use strict";

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReducedMotion = reducedMotionQuery.matches;
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const clamp = (val, min = 0, max = 1) => Math.max(min, Math.min(max, val));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /* Utility: Scroll progress (0 → 1) of a sticky scroll track */
  function getTrackProgress(el) {
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const scrollable = rect.height - window.innerHeight;
    if (scrollable <= 0) return rect.top < window.innerHeight * 0.5 ? 1 : 0;
    return clamp(-rect.top / scrollable, 0, 1);
  }

  /* ───────────────────────────────────────────────────────────
     1. TOAST NOTIFICATION
     ─────────────────────────────────────────────────────────── */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2600);
  }

  /* ───────────────────────────────────────────────────────────
     2. OPTIONAL WEB AUDIO ENGINE (OFF BY DEFAULT)
     ─────────────────────────────────────────────────────────── */
  let audioCtx = null;
  let soundEnabled = false;
  const soundToggle = document.getElementById("sound-toggle");

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioContextCtor) audioCtx = new AudioContextCtor();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq = 320, duration = 0.08, gainPeak = 0.025, type = "sine") {
    if (!soundEnabled || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, audioCtx.currentTime + duration);
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(gainPeak, audioCtx.currentTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration + 0.02);
    } catch (_) {
      /* Audio blocked safely */
    }
  }

  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      soundToggle.setAttribute("aria-pressed", String(soundEnabled));
      soundToggle.classList.toggle("is-on", soundEnabled);
      soundToggle.title = soundEnabled ? "Sound effects (ON)" : "Sound effects (OFF)";
      if (soundEnabled) {
        ensureAudio();
        playTone(440, 0.14, 0.03);
        showToast("Scroll audio enabled");
      } else {
        showToast("Scroll audio muted");
      }
    });
  }

  /* ───────────────────────────────────────────────────────────
     3. THEME TOGGLE (DARK / LIGHT)
     ─────────────────────────────────────────────────────────── */
  const themeToggle = document.getElementById("theme-toggle");
  const rootEl = document.documentElement;
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    rootEl.setAttribute("data-theme", savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = rootEl.getAttribute("data-theme") === "light" ? "dark" : "light";
      rootEl.setAttribute("data-theme", next);
      localStorage.setItem("portfolio-theme", next);
      playTone(next === "light" ? 560 : 280, 0.1, 0.02);
      showToast(next === "light" ? "Light theme active" : "Dark theme active");
    });
  }

  /* ───────────────────────────────────────────────────────────
     4. PRELOADER — CINEMATIC OPENING SEQUENCE
     ─────────────────────────────────────────────────────────── */
  const preloader = document.getElementById("preloader");
  const preloaderCount = document.getElementById("preloader-count");
  const preloaderBar = document.getElementById("preloader-bar");
  const preloaderStatus = document.getElementById("preloader-status");

  function finishPreloader() {
    document.body.classList.remove("is-loading");
    document.body.classList.add("hero-ready");
    if (preloader) preloader.classList.add("is-done");
  }

  if (preloader && !prefersReducedMotion) {
    const duration = 1450;
    const start = performance.now();
    let initialsShown = false;

    const statusSteps = [
      "INITIALIZING EXPERIENCE",
      "CALIBRATING MOTION STAGE",
      "ASSEMBLING TYPOGRAPHY",
      "READY",
    ];

    function stepLoader(now) {
      const elapsed = now - start;
      const raw = clamp(elapsed / duration, 0, 1);
      const eased = easeInOutCubic(raw);
      const pct = Math.round(eased * 100);

      if (preloaderCount) preloaderCount.textContent = String(pct).padStart(3, "0");
      if (preloaderBar) preloaderBar.style.transform = `scaleX(${eased})`;

      if (pct >= 26 && !initialsShown) {
        initialsShown = true;
        preloader.classList.add("show-initials");
      }
      if (preloaderStatus) {
        const idx = Math.min(statusSteps.length - 1, Math.floor(raw * statusSteps.length));
        preloaderStatus.textContent = statusSteps[idx];
      }

      if (raw < 1) {
        requestAnimationFrame(stepLoader);
      } else {
        setTimeout(finishPreloader, 260);
      }
    }
    requestAnimationFrame(stepLoader);
  } else {
    finishPreloader();
  }

  /* ───────────────────────────────────────────────────────────
     5. CUSTOM ANIMATED CURSOR (DESKTOP / FINE POINTER ONLY)
     ─────────────────────────────────────────────────────────── */
  const cursorDot = document.getElementById("cursor-dot");
  const cursorRing = document.getElementById("cursor-ring");
  const cursorLabel = document.getElementById("cursor-label");

  if (isFinePointer && !prefersReducedMotion && cursorDot && cursorRing) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let active = false;

    window.addEventListener("pointermove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!active) {
        active = true;
        document.body.classList.add("has-custom-cursor");
      }
      cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    }, { passive: true });

    window.addEventListener("pointerdown", () => cursorRing.classList.add("is-pressed"));
    window.addEventListener("pointerup", () => cursorRing.classList.remove("is-pressed"));
    document.addEventListener("mouseleave", () => document.body.classList.remove("has-custom-cursor"));
    document.addEventListener("mouseenter", () => {
      if (active) document.body.classList.add("has-custom-cursor");
    });

    const interactiveSelector = "a, button, [data-cursor], .filter-pill, .gallery-item, .skill-card";
    document.addEventListener("pointerover", (e) => {
      const target = e.target.closest(interactiveSelector);
      if (target) {
        cursorRing.classList.add("is-hovering");
        const label = target.getAttribute("data-cursor") || "";
        if (cursorLabel) cursorLabel.textContent = label;
      }
    });
    document.addEventListener("pointerout", (e) => {
      const target = e.target.closest(interactiveSelector);
      if (target) {
        cursorRing.classList.remove("is-hovering");
        if (cursorLabel) cursorLabel.textContent = "";
      }
    });

    function renderCursor() {
      ringX = lerp(ringX, mouseX, 0.16);
      ringY = lerp(ringY, mouseY, 0.16);
      cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);
  }

  /* ───────────────────────────────────────────────────────────
     6. MAGNETIC BUTTONS
     ─────────────────────────────────────────────────────────── */
  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        btn.style.transform = `translate3d(${relX * 0.22}px, ${relY * 0.26}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ───────────────────────────────────────────────────────────
     7. TEXT SCRAMBLE ANIMATION
     ─────────────────────────────────────────────────────────── */
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+#";
  function scrambleElement(el) {
    const finalText = el.getAttribute("data-scramble") || el.textContent;
    if (!finalText || el._scrambling) return;
    el._scrambling = true;
    let frame = 0;
    const totalFrames = Math.max(14, finalText.length * 2.2);

    function tick() {
      frame += 0.65;
      let out = "";
      for (let i = 0; i < finalText.length; i++) {
        const ch = finalText[i];
        if (ch === " " || i < frame - 3) {
          out += ch;
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      el.textContent = out;
      if (frame < totalFrames + 3) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = finalText;
        el._scrambling = false;
      }
    }
    requestAnimationFrame(tick);
  }

  document.querySelectorAll("[data-scramble]").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      if (!prefersReducedMotion) scrambleElement(el);
    });
  });

  /* ───────────────────────────────────────────────────────────
     8. NAVIGATION OVERLAY & ACTIVE INDICATOR PILL
     ─────────────────────────────────────────────────────────── */
  const siteHeader = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const navOverlay = document.getElementById("nav-overlay");
  const navLinks = Array.from(document.querySelectorAll(".site-nav__link"));
  const navIndicator = document.getElementById("nav-indicator");

  function setMenuOpen(open) {
    if (!menuToggle || !navOverlay) return;
    menuToggle.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    navOverlay.classList.toggle("is-open", open);
    navOverlay.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("menu-open", open);
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const open = !navOverlay.classList.contains("is-open");
      setMenuOpen(open);
      playTone(open ? 380 : 260, 0.09, 0.02);
    });
  }

  document.querySelectorAll("[data-overlay-close]").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  function updateNavIndicator(targetId) {
    let activeLink = null;
    navLinks.forEach((link) => {
      const match = link.getAttribute("data-nav-target") === targetId;
      link.classList.toggle("is-active", match);
      if (match) activeLink = link;
    });
    if (navIndicator && activeLink) {
      navIndicator.style.width = `${activeLink.offsetWidth}px`;
      navIndicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
      navIndicator.style.opacity = "1";
    } else if (navIndicator) {
      navIndicator.style.opacity = "0";
    }
  }

  /* Dynamic section ambient background shifting */
  const sectionThemes = {
    hero: ["rgba(139, 92, 246, 0.14)", "rgba(109, 40, 217, 0.08)"],
    about: ["rgba(124, 58, 237, 0.12)", "rgba(167, 139, 250, 0.06)"],
    morph: ["rgba(139, 92, 246, 0.18)", "rgba(76, 29, 149, 0.12)"],
    skills: ["rgba(109, 40, 217, 0.12)", "rgba(139, 92, 246, 0.07)"],
    projects: ["rgba(139, 92, 246, 0.14)", "rgba(59, 7, 100, 0.11)"],
    gallery: ["rgba(167, 139, 250, 0.11)", "rgba(139, 92, 246, 0.07)"],
    experience: ["rgba(124, 58, 237, 0.12)", "rgba(139, 92, 246, 0.06)"],
    contact: ["rgba(139, 92, 246, 0.18)", "rgba(109, 40, 217, 0.1)"],
  };

  let lastActiveSection = "";
  const trackedSections = Array.from(document.querySelectorAll("section[data-theme-shift]"));
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("data-theme-shift");
          if (id && id !== lastActiveSection) {
            lastActiveSection = id;
            updateNavIndicator(id === "morph" ? "about" : id);
            const colors = sectionThemes[id];
            if (colors && rootEl.getAttribute("data-theme") !== "light") {
              rootEl.style.setProperty("--ambient-a", colors[0]);
              rootEl.style.setProperty("--ambient-b", colors[1]);
            }
          }
        }
      });
    },
    { rootMargin: "-35% 0px -45% 0px", threshold: 0.02 }
  );
  trackedSections.forEach((s) => sectionObserver.observe(s));

  /* ───────────────────────────────────────────────────────────
     9. ABOUT STORYTELLING — CHARACTER SPLITTING
     ─────────────────────────────────────────────────────────── */
  const aboutStatements = Array.from(document.querySelectorAll(".about-statement"));
  const aboutDetails = Array.from(document.querySelectorAll(".about-detail"));
  const aboutCounter = document.getElementById("about-counter");
  const aboutProgressFill = document.getElementById("about-progress-fill");
  const portraitFrame = document.getElementById("portrait-frame");
  const portraitImg = portraitFrame ? portraitFrame.querySelector(".portrait-frame__img") : null;

  const statementChars = aboutStatements.map((stmt) => {
    const target = stmt.querySelector(".split-target");
    if (!target) return [];
    const text = target.textContent.trim();
    target.textContent = "";
    const chars = [];
    text.split(" ").forEach((word) => {
      const wordWrap = document.createElement("span");
      wordWrap.className = "word-wrap";
      for (const ch of word) {
        const span = document.createElement("span");
        span.className = "char";
        span.textContent = ch;
        wordWrap.appendChild(span);
        chars.push(span);
      }
      target.appendChild(wordWrap);
    });
    return chars;
  });

  let activeAboutAct = -1;
  function updateAboutAct(index) {
    if (index === activeAboutAct) return;
    activeAboutAct = index;
    aboutStatements.forEach((s, i) => s.classList.toggle("is-active", i === index));
    aboutDetails.forEach((d, i) => d.classList.toggle("is-active", i === index));
    if (aboutCounter) {
      aboutCounter.textContent = `0${index + 1} — 0${aboutStatements.length}`;
    }
    playTone(260 + index * 55, 0.07, 0.015);
  }

  /* Animated stat counters */
  let statsAnimated = false;
  const aboutStatsEl = document.querySelector(".about-stats");
  if (aboutStatsEl) {
    const statObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !statsAnimated) {
          statsAnimated = true;
          document.querySelectorAll("[data-count-target]").forEach((el) => {
            const target = parseInt(el.getAttribute("data-count-target"), 10);
            const suffix = el.getAttribute("data-suffix") || "";
            if (prefersReducedMotion) {
              el.textContent = `${target}${suffix}`;
              return;
            }
            const t0 = performance.now();
            const dur = 1100;
            function step(now) {
              const p = clamp((now - t0) / dur, 0, 1);
              el.textContent = `${Math.round(easeOutCubic(p) * target)}${suffix}`;
              if (p < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
          });
        }
      },
      { threshold: 0.4 }
    );
    statObserver.observe(aboutStatsEl);
  }

  /* ───────────────────────────────────────────────────────────
     10. MASSIVE 5-SCENE 3D SPHERE → SHARDS → NAME MORPH SETUP
     ─────────────────────────────────────────────────────────── */
  const morphTrack = document.getElementById("morph");
  const morphSphere = document.getElementById("morph-sphere");
  const morphGlow = document.getElementById("morph-glow");
  const morphParticlesWrap = document.getElementById("morph-particles");
  const morphNameWrap = document.getElementById("morph-name-wrap");
  const morphSceneLabel = document.getElementById("morph-scene-label");
  const morphCaption = document.getElementById("morph-caption");
  const morphScrubberFill = document.getElementById("morph-scrubber-fill");
  const morphSteps = Array.from(document.querySelectorAll("[data-mstep]"));

  const sceneMeta = [
    { label: "SCENE 01 / 05 — EMERGENCE", caption: "Every experience begins as pure geometry & intent." },
    { label: "SCENE 02 / 05 — MOMENTUM", caption: "Motion turns static structure into kinetic energy." },
    { label: "SCENE 03 / 05 — FRACTURE", caption: "Ideas break open into infinite moving possibilities." },
    { label: "SCENE 04 / 05 — FORMATION", caption: "Craft brings every detail together into identity." },
    { label: "SCENE 05 / 05 — EXPANSION", caption: "Step into the capabilities behind the work." },
  ];

  /* Build 32 deterministic 3D shards/particles */
  const PARTICLE_COUNT = 32;
  const particles = [];
  if (morphParticlesWrap) {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const el = document.createElement("div");
      const isDot = i % 3 === 0;
      el.className = isDot ? "morph-particle is-dot" : "morph-particle";
      const size = isDot ? 5 + (i % 5) * 2 : 10 + (i % 4) * 6;
      el.style.setProperty("--p-size", `${size}px`);
      el.style.setProperty("--p-radius", isDot ? "50%" : `${2 + (i % 3) * 2}px`);
      morphParticlesWrap.appendChild(el);

      // Golden-angle sphere explosion vectors
      const phi = Math.acos(1 - (2 * (i + 0.5)) / PARTICLE_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const spread = 200 + (i % 5) * 78;
      particles.push({
        el,
        dx: Math.sin(phi) * Math.cos(theta) * spread,
        dy: Math.cos(phi) * spread * 0.85,
        dz: Math.sin(phi) * Math.sin(theta) * 260,
        rx: ((i * 73) % 360) - 180,
        ry: ((i * 137) % 360) - 180,
        // Final convergence target along horizontal name band
        tx: ((i / (PARTICLE_COUNT - 1)) - 0.5) * Math.min(window.innerWidth * 0.66, 680),
        ty: ((i % 2 === 0 ? -1 : 1) * (10 + (i % 3) * 14)),
      });
    }
  }

  /* Build sculptural morph name letters from editable data-morph-name */
  const morphChars = [];
  if (morphNameWrap) {
    const rawName = (morphNameWrap.getAttribute("data-morph-name") || "YOUR NAME").trim();
    morphNameWrap.innerHTML = "";
    [...rawName].forEach((ch, idx) => {
      const span = document.createElement("span");
      if (ch === " ") {
        span.className = "morph-char morph-char--space";
        span.innerHTML = "&nbsp;";
      } else {
        span.className = "morph-char";
        span.textContent = ch;
      }
      morphNameWrap.appendChild(span);
      morphChars.push({
        el: span,
        offsetY: (idx % 2 === 0 ? -1 : 1) * (48 + (idx % 3) * 24),
        offsetZ: -260 - (idx % 4) * 60,
        rot: (idx % 2 === 0 ? -12 : 12),
      });
    });
  }

  let lastMorphScene = -1;

  /* ───────────────────────────────────────────────────────────
     11. SKILLS — CONSTELLATION CANVAS, 3D TILT & FILTERS
     ─────────────────────────────────────────────────────────── */
  const skillsStage = document.getElementById("skills-stage");
  const skillsCanvas = document.getElementById("skills-constellation");
  const skillCards = Array.from(document.querySelectorAll(".skill-card"));
  const skillFilterBtns = Array.from(document.querySelectorAll("[data-skill-filter]"));
  let skillPointer = { x: -9999, y: -9999, active: false };

  /* Skill card reveal + orbital ring animation */
  const skillObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const card = entry.target;
          card.classList.add("is-visible");
          const ring = card.querySelector(".meter-value");
          if (ring) {
            const pct = parseFloat(ring.getAttribute("data-percent")) || 0;
            const circumference = 2 * Math.PI * 23; // 144.51
            ring.style.strokeDashoffset = String(circumference * (1 - pct / 100));
          }
          skillObserver.unobserve(card);
        }
      });
    },
    { threshold: 0.2 }
  );
  skillCards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 65}ms`;
    skillObserver.observe(card);
  });

  /* 3D tilt + spotlight glow on skill cards */
  if (isFinePointer && !prefersReducedMotion) {
    skillCards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const nx = x / rect.width - 0.5;
        const ny = y / rect.height - 0.5;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        card.style.transform = `rotateY(${nx * 10}deg) rotateX(${ny * -10}deg) translateZ(8px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* Filter pills */
  skillFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-skill-filter");
      skillFilterBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", String(on));
      });
      skillCards.forEach((card) => {
        const match = cat === "all" || card.getAttribute("data-category") === cat;
        card.classList.toggle("is-filtered-out", !match);
      });
      playTone(390, 0.06, 0.015);
    });
  });

  /* Constellation Canvas Lines */
  if (skillsCanvas && skillsStage && !prefersReducedMotion) {
    const ctx = skillsCanvas.getContext("2d");
    function resizeConstellation() {
      const rect = skillsStage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      skillsCanvas.width = (rect.width + 48) * dpr;
      skillsCanvas.height = (rect.height + 48) * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeConstellation();
    window.addEventListener("resize", resizeConstellation, { passive: true });

    skillsStage.addEventListener("pointermove", (e) => {
      const rect = skillsStage.getBoundingClientRect();
      skillPointer.x = e.clientX - rect.left + 24;
      skillPointer.y = e.clientY - rect.top + 24;
      skillPointer.active = true;
    }, { passive: true });
    skillsStage.addEventListener("pointerleave", () => {
      skillPointer.active = false;
    });

    function drawConstellation() {
      const rect = skillsStage.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width + 48, rect.height + 48);

      // Compute card center nodes only while roughly in view
      if (rect.top < window.innerHeight + 160 && rect.bottom > -160) {
        const centers = skillCards.map((card) => {
          const r = card.getBoundingClientRect();
          return {
            x: r.left - rect.left + r.width / 2 + 24,
            y: r.top - rect.top + r.height / 2 + 24,
            dim: card.classList.contains("is-filtered-out"),
          };
        });

        const isLight = rootEl.getAttribute("data-theme") === "light";
        const baseColor = isLight ? "124, 58, 237" : "139, 92, 246";

        for (let i = 0; i < centers.length; i++) {
          for (let j = i + 1; j < centers.length; j++) {
            const a = centers[i];
            const b = centers[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < 560 && !a.dim && !b.dim) {
              const alpha = (1 - dist / 560) * (isLight ? 0.16 : 0.22);
              ctx.strokeStyle = `rgba(${baseColor}, ${alpha})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
          if (skillPointer.active && !centers[i].dim) {
            const pDist = Math.hypot(centers[i].x - skillPointer.x, centers[i].y - skillPointer.y);
            if (pDist < 420) {
              ctx.strokeStyle = `rgba(${baseColor}, ${(1 - pDist / 420) * 0.45})`;
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(centers[i].x, centers[i].y);
              ctx.lineTo(skillPointer.x, skillPointer.y);
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(drawConstellation);
    }
    requestAnimationFrame(drawConstellation);
  }

  /* ───────────────────────────────────────────────────────────
     12. PROJECTS — PINNED HORIZONTAL SCROLL SHOWCASE
     ─────────────────────────────────────────────────────────── */
  const projectsTrack = document.getElementById("projects");
  const projectsRail = document.getElementById("projects-rail");
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  const projectCounter = document.getElementById("project-counter");
  const projectActiveName = document.getElementById("project-active-name");
  const projectsProgressFill = document.getElementById("projects-progress-fill");
  const projectNames = [
    "VELOCITY — Vehicle Rental System",
    "MONOGRAPH — Personal Portfolio Website",
    "NOCTURNE — Creative Event Management",
    "ATELIER LAB — Creative Design & Experiments",
  ];

  /* ───────────────────────────────────────────────────────────
     13. GALLERY — FILTERS, PARALLAX & LIGHTBOX
     ─────────────────────────────────────────────────────────── */
  const galleryFilterBtns = Array.from(document.querySelectorAll("[data-gallery-filter]"));
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxMeta = document.getElementById("lightbox-meta");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxBackdrop = document.getElementById("lightbox-backdrop");
  let lightboxIndex = 0;

  function getVisibleGalleryItems() {
    return galleryItems.filter((item) => !item.classList.contains("is-hidden"));
  }

  galleryFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-gallery-filter");
      galleryFilterBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", String(on));
      });
      galleryItems.forEach((item) => {
        const show = cat === "all" || item.getAttribute("data-gallery-cat") === cat;
        item.classList.toggle("is-hidden", !show);
      });
      playTone(340, 0.06, 0.015);
    });
  });

  function renderLightbox(index) {
    const visible = getVisibleGalleryItems();
    if (!visible.length) return;
    lightboxIndex = (index + visible.length) % visible.length;
    const item = visible[lightboxIndex];
    const img = item.querySelector("img");
    if (lightboxImg && img) {
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
    }
    if (lightboxTitle) lightboxTitle.innerHTML = item.getAttribute("data-title") || "";
    if (lightboxMeta) lightboxMeta.textContent = item.getAttribute("data-meta") || "";
    if (lightboxCounter) {
      lightboxCounter.textContent = `${String(lightboxIndex + 1).padStart(2, "0")} / ${String(visible.length).padStart(2, "0")}`;
    }
  }

  function openLightbox(item) {
    const visible = getVisibleGalleryItems();
    const idx = visible.indexOf(item);
    if (idx === -1 || !lightbox) return;
    renderLightbox(idx);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    playTone(520, 0.09, 0.02);
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
  }

  galleryItems.forEach((item) => {
    item.setAttribute("tabindex", "0");
    item.setAttribute("role", "button");
    item.addEventListener("click", () => openLightbox(item));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => renderLightbox(lightboxIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => renderLightbox(lightboxIndex + 1));

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (lightbox && lightbox.classList.contains("is-open")) closeLightbox();
      if (navOverlay && navOverlay.classList.contains("is-open")) setMenuOpen(false);
      if (document.body.classList.contains("easter-active")) toggleEasterEgg(false);
    } else if (lightbox && lightbox.classList.contains("is-open")) {
      if (e.key === "ArrowLeft") renderLightbox(lightboxIndex - 1);
      if (e.key === "ArrowRight") renderLightbox(lightboxIndex + 1);
    }
  });

  /* ───────────────────────────────────────────────────────────
     14. GENERIC REVEALS & TIMELINE YEAR ANIMATION
     ─────────────────────────────────────────────────────────── */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll(".reveal-up").forEach((el) => revealObserver.observe(el));

  const contactHeadline = document.getElementById("contact-headline");
  if (contactHeadline) {
    const chObs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          contactHeadline.classList.add("is-in");
          chObs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    chObs.observe(contactHeadline);
  }

  /* Timeline elements */
  const timelineEl = document.getElementById("timeline");
  const timelineFill = document.getElementById("timeline-fill");
  const timelineItems = Array.from(document.querySelectorAll(".timeline-item"));

  function animateYearRoll(el) {
    if (el._rolled || prefersReducedMotion) return;
    el._rolled = true;
    const targetYear = parseInt(el.getAttribute("data-year-anim"), 10);
    if (!targetYear) return;
    const startYear = targetYear - 14;
    const start = performance.now();
    const dur = 680;
    function tick(now) {
      const p = clamp((now - start) / dur, 0, 1);
      el.textContent = String(Math.round(lerp(startYear, targetYear, easeOutCubic(p))));
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = String(targetYear);
    }
    requestAnimationFrame(tick);
  }

  /* ───────────────────────────────────────────────────────────
     15. CONTACT SPOTLIGHT, COPY EMAIL, YEAR & BACK TO TOP
     ─────────────────────────────────────────────────────────── */
  const contactSection = document.getElementById("contact");
  const contactSpotlight = document.getElementById("contact-spotlight");
  if (contactSection && contactSpotlight && isFinePointer) {
    contactSection.addEventListener("pointermove", (e) => {
      const rect = contactSection.getBoundingClientRect();
      contactSpotlight.style.setProperty("--cx", `${e.clientX - rect.left}px`);
      contactSpotlight.style.setProperty("--cy", `${e.clientY - rect.top}px`);
    }, { passive: true });
  }

  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const email = copyBtn.getAttribute("data-email") || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          () => showToast(`Copied ${email}`),
          () => showToast(`Email: ${email}`)
        );
      } else {
        showToast(`Email: ${email}`);
      }
      playTone(620, 0.08, 0.02);
    });
  }

  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const backToTopBtn = document.getElementById("back-to-top");
  const backToTopRing = document.getElementById("back-to-top-ring");
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      playTone(480, 0.12, 0.02);
    });
  }

  /* Hero subtle pointer tilt on sculpture */
  const heroSculpture = document.getElementById("hero-sculpture");
  let heroMouseX = 0;
  let heroMouseY = 0;
  if (heroSculpture && isFinePointer && !prefersReducedMotion) {
    window.addEventListener("pointermove", (e) => {
      heroMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      heroMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  /* ───────────────────────────────────────────────────────────
     16. EASTER EGG (5× LOGO CLICK OR KONAMI CODE)
     ─────────────────────────────────────────────────────────── */
  const easterCanvas = document.getElementById("easter-canvas");
  let easterRunning = false;
  let easterStars = [];

  function toggleEasterEgg(force) {
    const next = typeof force === "boolean" ? force : !document.body.classList.contains("easter-active");
    document.body.classList.toggle("easter-active", next);
    if (next) {
      showToast("HYPERDRIVE MODE ENGAGED · ESC TO EXIT");
      playTone(220, 0.25, 0.03, "triangle");
      setTimeout(() => playTone(330, 0.25, 0.03, "triangle"), 90);
      setTimeout(() => playTone(440, 0.35, 0.03, "triangle"), 180);
      if (!easterRunning && easterCanvas && !prefersReducedMotion) {
        easterRunning = true;
        const ctx = easterCanvas.getContext("2d");
        const resize = () => {
          easterCanvas.width = window.innerWidth;
          easterCanvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener("resize", resize, { passive: true });
        easterStars = Array.from({ length: 120 }, () => ({
          x: (Math.random() - 0.5) * window.innerWidth * 2,
          y: (Math.random() - 0.5) * window.innerHeight * 2,
          z: Math.random() * 1200 + 20,
        }));
        const loop = () => {
          if (!document.body.classList.contains("easter-active")) {
            easterRunning = false;
            ctx.clearRect(0, 0, easterCanvas.width, easterCanvas.height);
            return;
          }
          ctx.clearRect(0, 0, easterCanvas.width, easterCanvas.height);
          const cx = easterCanvas.width / 2;
          const cy = easterCanvas.height / 2;
          for (const s of easterStars) {
            s.z -= 16;
            if (s.z <= 2) {
              s.x = (Math.random() - 0.5) * easterCanvas.width * 2;
              s.y = (Math.random() - 0.5) * easterCanvas.height * 2;
              s.z = 1200;
            }
            const k = 280 / s.z;
            const px = cx + s.x * k;
            const py = cy + s.y * k;
            const sz = (1 - s.z / 1200) * 3.2;
            ctx.fillStyle = `rgba(139, 92, 246, ${(1 - s.z / 1200) * 0.72})`;
            ctx.beginPath();
            ctx.arc(px, py, Math.max(0.6, sz), 0, Math.PI * 2);
            ctx.fill();
          }
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }
    } else {
      showToast("Hyperdrive mode off");
    }
  }

  const brandLogo = document.getElementById("brand-logo");
  let logoClicks = 0;
  let logoTimer = null;
  if (brandLogo) {
    brandLogo.addEventListener("click", () => {
      logoClicks++;
      clearTimeout(logoTimer);
      logoTimer = setTimeout(() => { logoClicks = 0; }, 1600);
      if (logoClicks >= 5) {
        logoClicks = 0;
        toggleEasterEgg();
      }
    });
  }

  const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konamiPos = 0;
  window.addEventListener("keydown", (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === konami[konamiPos]) {
      konamiPos++;
      if (konamiPos === konami.length) {
        konamiPos = 0;
        toggleEasterEgg();
      }
    } else {
      konamiPos = 0;
    }
  });

  /* ───────────────────────────────────────────────────────────
     17. UNIFIED 60FPS SCROLL CHOREOGRAPHY LOOP
     ─────────────────────────────────────────────────────────── */
  const heroTrack = document.getElementById("home");
  const heroTitle = document.getElementById("hero-title");
  const heroVisual = document.getElementById("hero-visual");
  const heroLight = document.querySelector(".hero-light");
  const aboutTrack = document.getElementById("about");
  const scrollProgressBar = document.getElementById("scroll-progress-bar");

  let scrollDirty = true;
  window.addEventListener("scroll", () => { scrollDirty = true; }, { passive: true });
  window.addEventListener("resize", () => { scrollDirty = true; }, { passive: true });

  function updateScrollDrivenScenes() {
    const scrollY = window.scrollY;
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const docScrollable = document.documentElement.scrollHeight - vh;
    const globalProgress = docScrollable > 0 ? clamp(scrollY / docScrollable, 0, 1) : 0;

    // Header & global progress
    if (siteHeader) siteHeader.classList.toggle("is-scrolled", scrollY > 36);
    if (scrollProgressBar) scrollProgressBar.style.transform = `scaleX(${globalProgress})`;
    if (backToTopRing) {
      const c = 131.95;
      backToTopRing.style.strokeDashoffset = String(c * (1 - globalProgress));
    }

    if (prefersReducedMotion) return;

    /* ── A. HERO SCROLL TRANSITION (Desktop) ── */
    if (heroTrack && vw > 900) {
      const hp = getTrackProgress(heroTrack);
      if (heroTitle) {
        const s = lerp(1, 0.8, hp);
        const y = lerp(0, -90, hp);
        heroTitle.style.transform = `translate3d(0, ${y}px, 0) scale(${s})`;
        heroTitle.style.opacity = String(1 - hp * 0.72);
      }
      if (heroVisual) {
        heroVisual.style.transform = `translate3d(0, ${lerp(0, -64, hp)}px, 0) scale(${lerp(1, 1.18, hp)})`;
        heroVisual.style.opacity = String(1 - hp * 0.65);
      }
      if (heroSculpture) {
        heroSculpture.style.transform = `rotateX(${-16 + hp * 52 + heroMouseY * -10}deg) rotateY(${22 + hp * 165 + heroMouseX * 14}deg)`;
      }
      if (heroLight) {
        heroLight.style.transform = `translate(-50%, -50%) scale(${lerp(1, 1.35, hp)})`;
        heroLight.style.opacity = String(lerp(1, 0.45, hp));
      }
    }

    /* ── B. PINNED ABOUT STORYTELLING (Desktop) ── */
    if (aboutTrack && vw > 900) {
      const ap = getTrackProgress(aboutTrack);
      const actCount = aboutStatements.length;
      const scaled = ap * actCount;
      const currentAct = Math.min(actCount - 1, Math.floor(scaled));
      const localP = clamp(scaled - currentAct, 0, 1);

      updateAboutAct(currentAct);
      if (aboutProgressFill) aboutProgressFill.style.transform = `scaleX(${ap})`;

      // Character-by-character blur/rise/drift on active act
      aboutStatements.forEach((stmt, idx) => {
        const chars = statementChars[idx];
        if (!chars.length) return;
        if (idx === currentAct) {
          const shiftX = lerp(24, -18, localP);
          stmt.style.transform = `translate3d(${shiftX}px, 0, 0) scale(${lerp(0.96, 1.02, localP)})`;
          for (let c = 0; c < chars.length; c++) {
            const thresh = (c / Math.max(1, chars.length)) * 0.36;
            const reveal = clamp((localP - thresh) / 0.24, 0, 1);
            const charP = ap < 0.04 && idx === 0 ? 1 : reveal;
            chars[c].style.opacity = String(lerp(0.18, 1, charP));
            chars[c].style.filter = `blur(${(1 - charP) * 7}px)`;
            chars[c].style.transform = `translate3d(0, ${(1 - charP) * 20}px, 0)`;
          }
        }
      });

      // Portrait clip-path reveal + slow zoom parallax
      if (portraitFrame) {
        const clipInset = lerp(10, 0, clamp(ap * 2.5, 0, 1));
        portraitFrame.style.clipPath = `inset(${clipInset}% 0% ${clipInset}% 0% round 26px)`;
      }
      if (portraitImg) {
        portraitImg.style.transform = `scale(${lerp(1.14, 1.01, ap)}) translate3d(0, ${lerp(-14, 14, ap)}px, 0)`;
      }
    } else if (aboutTrack) {
      updateAboutAct(0);
      aboutStatements.forEach((stmt, idx) => {
        stmt.style.transform = "";
        const chars = statementChars[idx] || [];
        chars.forEach((ch) => {
          ch.style.opacity = "";
          ch.style.filter = "";
          ch.style.transform = "";
        });
      });
      if (portraitFrame) portraitFrame.style.clipPath = "";
      if (portraitImg) portraitImg.style.transform = "";
    }

    /* ── C. MASSIVE 5-SCENE 3D MORPH (Sphere → Shards → Name → Zoom) ── */
    if (morphTrack) {
      const mp = getTrackProgress(morphTrack);
      if (morphScrubberFill) morphScrubberFill.style.transform = `scaleX(${mp})`;

      const sceneIdx = Math.min(4, Math.floor(mp * 5));
      if (sceneIdx !== lastMorphScene) {
        lastMorphScene = sceneIdx;
        if (morphSceneLabel) morphSceneLabel.textContent = sceneMeta[sceneIdx].label;
        if (morphCaption) morphCaption.textContent = sceneMeta[sceneIdx].caption;
        morphSteps.forEach((s, i) => s.classList.toggle("is-on", i <= sceneIdx));
        if (mp > 0.01 && mp < 0.99) playTone(210 + sceneIdx * 65, 0.08, 0.014);
      }

      // Scene 1 (0–0.20): Sphere emerges
      // Scene 2 (0.20–0.40): Rapid 3D rotation
      // Scene 3 (0.40–0.62): Sphere shatters into particles
      // Scene 4 (0.62–0.82): Particles converge into sculptural name
      // Scene 5 (0.82–1.00): Name expands hugely across viewport into Skills
      const emerge = easeOutCubic(clamp(mp / 0.2, 0, 1));
      const shatter = clamp((mp - 0.36) / 0.26, 0, 1);
      const shatterEase = easeInOutCubic(shatter);
      const assemble = clamp((mp - 0.58) / 0.24, 0, 1);
      const assembleEase = easeOutCubic(assemble);
      const expand = clamp((mp - 0.80) / 0.2, 0, 1);
      const expandEase = easeInOutCubic(expand);

      if (morphSphere) {
        const sphereScale = lerp(0.32, 1.08, emerge) * lerp(1, 1.75, shatterEase);
        const sphereOpacity = clamp(emerge * 1.15, 0, 1) * (1 - shatterEase);
        const rx = -14 + mp * 440;
        const ry = mp * 780;
        const rz = mp * 120;
        morphSphere.style.opacity = String(sphereOpacity);
        morphSphere.style.transform = `scale(${sphereScale}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
      }

      if (morphGlow) {
        const gScale = lerp(0.5, 1.4, emerge) * lerp(1, 1.8, expandEase);
        const gOpacity = lerp(0.25, 0.95, clamp(mp * 2, 0, 1)) * (1 - expandEase * 0.65);
        morphGlow.style.transform = `scale(${gScale})`;
        morphGlow.style.opacity = String(gOpacity);
      }

      // Shards explode outward in Scene 3, then pull into name line in Scene 4
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let x = 0, y = 0, z = 0, opacity = 0, scale = 1, rotX = 0, rotY = 0;

        if (mp >= 0.34 && mp < 0.82) {
          const xOut = lerp(0, p.dx, shatterEase);
          const yOut = lerp(0, p.dy, shatterEase);
          const zOut = lerp(0, p.dz, shatterEase);
          x = lerp(xOut, p.tx, assembleEase);
          y = lerp(yOut, p.ty, assembleEase);
          z = lerp(zOut, 0, assembleEase);
          rotX = p.rx * shatterEase;
          rotY = p.ry * shatterEase;
          scale = lerp(0.4, 1.15, shatterEase) * lerp(1, 0.35, assembleEase);
          opacity = clamp(shatterEase * 2.2, 0, 1) * (1 - clamp((mp - 0.72) / 0.1, 0, 1));
        }
        p.el.style.opacity = String(opacity);
        p.el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`;
      }

      // Name letters land in Scene 4, expand across screen in Scene 5
      if (morphNameWrap) {
        const wrapScale = lerp(0.86, 1, assembleEase) * lerp(1, 2.9, expandEase);
        const wrapOpacity = clamp((mp - 0.60) / 0.12, 0, 1) * (1 - clamp((mp - 0.88) / 0.12, 0, 1));
        const tracking = lerp(0.02, 0.28, expandEase);
        morphNameWrap.style.opacity = String(wrapOpacity);
        morphNameWrap.style.transform = `scale(${wrapScale})`;
        morphNameWrap.style.letterSpacing = `${tracking}em`;

        for (let i = 0; i < morphChars.length; i++) {
          const mc = morphChars[i];
          const delayShift = (i / Math.max(1, morphChars.length)) * 0.28;
          const cp = clamp((assemble - delayShift) / 0.68, 0, 1);
          const cEase = easeOutCubic(cp);
          const y = lerp(mc.offsetY, 0, cEase);
          const z = lerp(mc.offsetZ, 0, cEase);
          const rot = lerp(mc.rot, 0, cEase);
          mc.el.style.opacity = String(cEase);
          mc.el.style.transform = `translate3d(0, ${y}px, ${z}px) rotateZ(${rot}deg)`;
          mc.el.style.filter = `blur(${(1 - cEase) * 10 + expandEase * 5}px)`;
        }
      }
    }

    /* ── D. PROJECTS PINNED HORIZONTAL SCROLL (Desktop) ── */
    if (projectsTrack && projectsRail && vw > 900) {
      const pp = getTrackProgress(projectsTrack);
      const maxShift = Math.max(0, projectsRail.scrollWidth - vw);
      const tx = -pp * maxShift;
      projectsRail.style.transform = `translate3d(${tx}px, 0, 0)`;

      if (projectsProgressFill) projectsProgressFill.style.transform = `scaleX(${pp})`;

      const activeIdx = Math.min(projectCards.length - 1, Math.round(pp * (projectCards.length - 1)));
      if (projectCounter) projectCounter.textContent = `0${activeIdx + 1} / 0${projectCards.length}`;
      if (projectActiveName) projectActiveName.textContent = projectNames[activeIdx] || "";

      // Per-card subtle scale, rotateY tilt & image parallax
      const centerViewport = vw / 2;
      projectCards.forEach((card) => {
        const r = card.getBoundingClientRect();
        const cardCenter = r.left + r.width / 2;
        const norm = clamp((cardCenter - centerViewport) / vw, -1, 1);
        const absNorm = Math.abs(norm);
        const scale = lerp(1, 0.93, absNorm);
        const rotY = norm * -6;
        card.style.transform = `perspective(1100px) scale(${scale}) rotateY(${rotY}deg)`;
        const img = card.querySelector(".project-card__img");
        if (img) {
          img.style.transform = `scale(1.1) translate3d(${norm * -24}px, 0, 0)`;
        }
      });
    }

    /* ── E. GALLERY SUBTLE PARALLAX ── */
    galleryItems.forEach((item) => {
      if (item.classList.contains("is-hidden")) return;
      const factor = parseFloat(item.getAttribute("data-parallax")) || 0;
      const rect = item.getBoundingClientRect();
      if (rect.top < vh + 100 && rect.bottom > -100 && vw > 900) {
        const offset = (rect.top + rect.height / 2 - vh / 2) * factor;
        item.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
    });

    /* ── F. TIMELINE SPINE FILL & NODE ACTIVATION ── */
    if (timelineEl && timelineFill) {
      const tr = timelineEl.getBoundingClientRect();
      const triggerY = vh * 0.65;
      const fillP = clamp((triggerY - tr.top) / Math.max(1, tr.height), 0, 1);
      timelineFill.style.transform = `scaleY(${fillP})`;

      timelineItems.forEach((item) => {
        const ir = item.getBoundingClientRect();
        if (ir.top < vh * 0.78) {
          item.classList.add("is-active");
          const yEl = item.querySelector("[data-year-anim]");
          if (yEl) animateYearRoll(yEl);
        }
      });
    }
  }

  function frameLoop() {
    if (scrollDirty) {
      updateScrollDrivenScenes();
      scrollDirty = false;
    } else if (heroSculpture && isFinePointer && !prefersReducedMotion && window.scrollY < window.innerHeight) {
      // Keep subtle idle pointer response on hero sculpture
      const hp = heroTrack ? getTrackProgress(heroTrack) : 0;
      heroSculpture.style.transform = `rotateX(${-16 + hp * 52 + heroMouseY * -10}deg) rotateY(${22 + hp * 165 + heroMouseX * 14}deg)`;
    }
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);

  /* Smooth resize refresh for active nav pill */
  window.addEventListener("resize", () => {
    if (lastActiveSection) updateNavIndicator(lastActiveSection === "morph" ? "about" : lastActiveSection);
  }, { passive: true });
})();
