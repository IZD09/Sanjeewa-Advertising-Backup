/**
 * DashboardAnimationManager
 * Central OOP animation engine for the SanjeewaAdvertising Admin Dashboard.
 *
 * Features:
 * - PowerPoint-style Water Ripple slide transition (radial reveal + concentric 3D canvas waves)
 * - 4 selectable transition styles: ripple (default), slide, zoom, flip (3D)
 * - Interactive mouse pointer spotlight aura + water trail micro-ripples + click ripples
 * - CMYK auto-play timer progress bar
 * - KPI number count-up & live SSE delta (+change) floating badges
 * - 3D card hover tilt & glass sheen micro-interaction
 * - Live business ticker bar powered by existing dashboard/SSE payload
 * - Full-screen TV presentation mode + localStorage-persisted user preferences
 */

"use strict";

const STORAGE_KEY = "ory_dash_anim_prefs";
const STYLES_ORDER = ["ripple", "slide", "zoom", "flip"];
const SPEEDS_ORDER = [5000, 7000, 12000];

export class DashboardAnimationManager {
  /**
   * @param {HTMLElement} rootElement
   * @param {Object} [options={}]
   */
  constructor(rootElement, options = {}) {
    this.rootElement = rootElement;
    this.contentEl = rootElement ? rootElement.querySelector(".dashboard-content") : null;
    this.canvas = document.getElementById("dashboardRippleCanvas");
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    this.progressFill = document.getElementById("dashProgressFill");
    this.tickerTrack = document.getElementById("dashLiveTickerTrack");
    this.tickerBar = document.getElementById("dashLiveTickerBar");

    this.onDurationChange = typeof options.onDurationChange === "function" ? options.onDurationChange : null;

    this.prefs = this.loadPrefs(options.defaultDuration || 7000);
    this.isTvMode = false;
    this.isPaused = false;
    this.abortController = new AbortController();

    // Shared canvas ripple & cursor state
    this.ripples = [];
    this.rafId = null;
    this.lastFrameTime = 0;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    // Interactive cursor state
    this.cursor = {
      x: -999,
      y: -999,
      targetX: -999,
      targetY: -999,
      alpha: 0,
      lastMoveAt: 0,
      lastTrailX: -999,
      lastTrailY: -999,
      active: false,
    };

    // Last pointer coordinates relative to contentEl for click-originated slide ripples
    this.lastClickPoint = null;
    this.activeCountUpRafs = new Set();
    this.activeHoverCard = null;
    this.lastTickerSignature = "";

    this.animateCanvas = this.animateCanvas.bind(this);
    this.handleResize = this.handleResize.bind(this);
    this.handleFullscreenChange = this.handleFullscreenChange.bind(this);

    this.init();
  }

  /**
   * Load persisted animation preferences from localStorage.
   * @param {number} fallbackDuration
   * @returns {{ enabled: boolean, style: string, duration: number }}
   */
  loadPrefs(fallbackDuration) {
    const defaults = {
      enabled: true,
      style: "ripple",
      duration: SPEEDS_ORDER.includes(fallbackDuration) ? fallbackDuration : 7000,
    };

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return {
            enabled: typeof parsed.enabled === "boolean" ? parsed.enabled : defaults.enabled,
            style: STYLES_ORDER.includes(parsed.style) ? parsed.style : defaults.style,
            duration: SPEEDS_ORDER.includes(Number(parsed.duration)) ? Number(parsed.duration) : defaults.duration,
          };
        }
      }
    } catch (_) {}

    // Respect OS reduced-motion preference only when user has never saved a choice
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      defaults.enabled = false;
    }

    return defaults;
  }

  savePrefs() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.prefs));
    } catch (_) {}
  }

  init() {
    if (!this.contentEl) {
      return;
    }

    this.applyStateAttributes();
    this.handleResize();
    this.bindEvents();
    this.syncControlButtons();
  }

  applyStateAttributes() {
    if (!this.contentEl) return;
    this.contentEl.dataset.animEnabled = this.prefs.enabled ? "1" : "0";
    this.contentEl.dataset.animStyle = this.prefs.style;
    document.body.classList.toggle("dash-anim-disabled", !this.prefs.enabled);
  }

  bindEvents() {
    const signal = this.abortController.signal;

    window.addEventListener("resize", this.handleResize, { passive: true, signal });
    document.addEventListener("fullscreenchange", this.handleFullscreenChange, { signal });

    // Mouse pointer spotlight + water trail micro-ripples + 3D card tilt
    this.contentEl.addEventListener(
      "mousemove",
      (event) => {
        if (!this.prefs.enabled) return;

        const rect = this.contentEl.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        this.cursor.targetX = x;
        this.cursor.targetY = y;
        if (!this.cursor.active) {
          this.cursor.x = x;
          this.cursor.y = y;
          this.cursor.active = true;
        }
        this.cursor.lastMoveAt = performance.now();

        // Distance-throttled micro-ripple trail like dragging fingertips across water
        const trailDist = Math.hypot(x - this.cursor.lastTrailX, y - this.cursor.lastTrailY);
        if (trailDist >= 62) {
          this.cursor.lastTrailX = x;
          this.cursor.lastTrailY = y;
          this.spawnRipple({
            x,
            y,
            startR: 4,
            maxR: 46,
            duration: 0.62,
            alpha: 0.36,
            lineWidth: 1.35,
            hue: 196 + ((x / Math.max(1, this.width)) * 95),
            kind: "micro",
          });
        }

        this.ensureCanvasRunning();
        this.updateCardHoverTilt(event);
      },
      { passive: true, signal }
    );

    this.contentEl.addEventListener(
      "mouseleave",
      () => {
        this.cursor.active = false;
        this.resetCardHoverTilt();
      },
      { passive: true, signal }
    );

    this.contentEl.addEventListener(
      "mousedown",
      (event) => {
        const rect = this.contentEl.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        this.lastClickPoint = { x, y, at: performance.now() };

        if (!this.prefs.enabled) return;

        // Crisp 2-ring water-drop click ripple
        this.spawnRipple({
          x,
          y,
          startR: 5,
          maxR: 84,
          duration: 0.72,
          alpha: 0.52,
          lineWidth: 1.8,
          hue: 202,
          kind: "click",
        });
        this.spawnRipple({
          x,
          y,
          startR: 3,
          maxR: 58,
          duration: 0.64,
          delay: 0.08,
          alpha: 0.38,
          lineWidth: 1.25,
          hue: 315,
          kind: "click",
        });
        this.ensureCanvasRunning();
      },
      { passive: true, signal }
    );

    // Quick animation controls in #slideControls
    const styleBtn = document.getElementById("dashAnimStyleBtn");
    if (styleBtn) {
      styleBtn.addEventListener(
        "click",
        () => {
          this.cycleStyle();
        },
        { signal }
      );
    }

    const speedBtn = document.getElementById("dashAnimSpeedBtn");
    if (speedBtn) {
      speedBtn.addEventListener(
        "click",
        () => {
          this.cycleSpeed();
        },
        { signal }
      );
    }

    const toggleBtn = document.getElementById("dashAnimToggleBtn");
    if (toggleBtn) {
      toggleBtn.addEventListener(
        "click",
        () => {
          this.toggleEnabled();
        },
        { signal }
      );
    }

    const tvBtn = document.getElementById("dashTvModeBtn");
    if (tvBtn) {
      tvBtn.addEventListener(
        "click",
        () => {
          this.toggleTvMode();
        },
        { signal }
      );
    }

    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape" && this.isTvMode) {
          this.setTvMode(false);
        }
      },
      { signal }
    );

    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) {
          this.stopCanvas();
        }
      },
      { signal }
    );
  }

  // =========================================================================
  // 3D Card Hover Tilt & Glass Sheen
  // =========================================================================

  updateCardHoverTilt(event) {
    const card = event.target.closest(".stat-card");
    if (card !== this.activeHoverCard) {
      this.resetCardHoverTilt();
      this.activeHoverCard = card || null;
    }

    if (!this.activeHoverCard) return;

    const rect = this.activeHoverCard.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const relX = (event.clientX - rect.left) / rect.width;
    const relY = (event.clientY - rect.top) / rect.height;
    const tiltY = ((relX - 0.5) * 7.5).toFixed(2);
    const tiltX = ((0.5 - relY) * 7.5).toFixed(2);

    this.activeHoverCard.style.setProperty("--tilt-x", `${tiltX}deg`);
    this.activeHoverCard.style.setProperty("--tilt-y", `${tiltY}deg`);
    this.activeHoverCard.style.setProperty("--sheen-x", `${(relX * 100).toFixed(1)}%`);
    this.activeHoverCard.style.setProperty("--sheen-y", `${(relY * 100).toFixed(1)}%`);
    this.activeHoverCard.classList.add("is-tilting");
  }

  resetCardHoverTilt() {
    if (!this.activeHoverCard) return;
    this.activeHoverCard.classList.remove("is-tilting");
    this.activeHoverCard.style.removeProperty("--tilt-x");
    this.activeHoverCard.style.removeProperty("--tilt-y");
    this.activeHoverCard.style.removeProperty("--sheen-x");
    this.activeHoverCard.style.removeProperty("--sheen-y");
    this.activeHoverCard = null;
  }

  // =========================================================================
  // Slide Transitions (Water Ripple + Slide + Zoom + 3D Flip)
  // =========================================================================

  /**
   * Animate transition into a slide element.
   * @param {HTMLElement|null} slideEl
   * @param {{ direction?: 'next'|'prev', isInitial?: boolean }} [meta={}]
   */
  onSlideActivated(slideEl, meta = {}) {
    if (!slideEl || !this.contentEl) return;

    const direction = meta.direction === "prev" ? "prev" : "next";
    const isInitial = Boolean(meta.isInitial);

    this.contentEl.dataset.animDir = direction;
    this.contentEl.dataset.animStyle = this.prefs.style;

    // Clean any leftover transition classes
    slideEl.classList.remove("anim-enter", "anim-ripple-reveal");

    if (!this.prefs.enabled) {
      return;
    }

    // Determine water-drop origin for Ripple transition
    if (this.prefs.style === "ripple" && !isInitial) {
      const origin = this.resolveRippleOrigin();
      const pctX = `${((origin.x / Math.max(1, this.width)) * 100).toFixed(2)}%`;
      const pctY = `${((origin.y / Math.max(1, this.height)) * 100).toFixed(2)}%`;
      slideEl.style.setProperty("--ripple-x", pctX);
      slideEl.style.setProperty("--ripple-y", pctY);

      // Force reflow so animation retriggers cleanly
      void slideEl.offsetWidth;
      slideEl.classList.add("anim-ripple-reveal", "anim-enter");
      this.triggerSlideWaterRipple(origin.x, origin.y);
    } else {
      void slideEl.offsetWidth;
      slideEl.classList.add("anim-enter");
    }

    // Animate KPI numbers on the entering slide
    this.animateSlideKpis(slideEl);
  }

  /**
   * Choose the water-drop origin: use recent click point if within 450ms, else center-ish gentle drop.
   * @returns {{ x: number, y: number }}
   */
  resolveRippleOrigin() {
    const now = performance.now();
    if (this.lastClickPoint && now - this.lastClickPoint.at < 450) {
      return {
        x: Math.min(Math.max(20, this.lastClickPoint.x), Math.max(20, this.width - 20)),
        y: Math.min(Math.max(20, this.lastClickPoint.y), Math.max(20, this.height - 20)),
      };
    }

    // Natural center-biased drop point for auto-play transitions
    return {
      x: this.width * (0.44 + Math.random() * 0.12),
      y: this.height * (0.42 + Math.random() * 0.14),
    };
  }

  /**
   * Launch PowerPoint-style concentric water ripples across the dashboard canvas.
   * @param {number} x
   * @param {number} y
   */
  triggerSlideWaterRipple(x, y) {
    if (!this.prefs.enabled || !this.canvas || !this.ctx) return;

    this.handleResize();

    // Distance to the farthest corner so waves sweep cleanly off-screen
    const d1 = Math.hypot(x, y);
    const d2 = Math.hypot(this.width - x, y);
    const d3 = Math.hypot(x, this.height - y);
    const d4 = Math.hypot(this.width - x, this.height - y);
    const maxR = Math.max(d1, d2, d3, d4) * 1.06;

    // 4 concentric liquid waves mimicking a stone dropped in calm water
    const waves = [
      { delay: 0.0, duration: 0.92, alpha: 0.72, lineWidth: 3.4, hue: 196, speedExp: 0.72 },
      { delay: 0.09, duration: 0.98, alpha: 0.56, lineWidth: 2.5, hue: 215, speedExp: 0.76 },
      { delay: 0.19, duration: 1.04, alpha: 0.4, lineWidth: 1.8, hue: 315, speedExp: 0.8 },
      { delay: 0.3, duration: 1.08, alpha: 0.26, lineWidth: 1.3, hue: 42, speedExp: 0.84 },
    ];

    waves.forEach((w) => {
      this.spawnRipple({
        x,
        y,
        startR: 6,
        maxR,
        delay: w.delay,
        duration: w.duration,
        alpha: w.alpha,
        lineWidth: w.lineWidth,
        hue: w.hue,
        speedExp: w.speedExp,
        kind: "slide",
      });
    });

    // Subtle impact splash ring at center
    this.spawnRipple({
      x,
      y,
      startR: 2,
      maxR: 64,
      delay: 0,
      duration: 0.36,
      alpha: 0.78,
      lineWidth: 2.2,
      hue: 192,
      kind: "splash",
    });

    this.ensureCanvasRunning();
  }

  spawnRipple(cfg) {
    if (this.ripples.length > 36) {
      this.ripples.shift();
    }

    this.ripples.push({
      x: cfg.x,
      y: cfg.y,
      startR: cfg.startR ?? 4,
      maxR: cfg.maxR ?? 80,
      delay: cfg.delay ?? 0,
      elapsed: 0,
      duration: cfg.duration ?? 0.8,
      alpha: cfg.alpha ?? 0.5,
      lineWidth: cfg.lineWidth ?? 2,
      hue: cfg.hue ?? 200,
      speedExp: cfg.speedExp ?? 0.75,
      kind: cfg.kind ?? "micro",
    });
  }

  // =========================================================================
  // Shared Canvas Engine (60fps, Zero Idle CPU)
  // =========================================================================

  handleResize() {
    if (!this.canvas || !this.ctx || !this.contentEl) return;

    const rect = this.contentEl.getBoundingClientRect();
    this.width = Math.max(1, rect.width || window.innerWidth);
    this.height = Math.max(1, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  ensureCanvasRunning() {
    if (this.rafId || !this.ctx || document.hidden || !this.prefs.enabled) return;
    this.lastFrameTime = performance.now();
    this.rafId = window.requestAnimationFrame(this.animateCanvas);
  }

  stopCanvas() {
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  animateCanvas(now) {
    if (!this.ctx) {
      this.rafId = null;
      return;
    }

    const dt = Math.min(Math.max((now - this.lastFrameTime) / 1000, 0.001), 0.05);
    this.lastFrameTime = now;

    this.ctx.clearRect(0, 0, this.width, this.height);

    // 1. Update & draw soft mouse cursor spotlight aura
    const isCursorFresh = this.cursor.active && now - this.cursor.lastMoveAt < 650;
    const targetAlpha = isCursorFresh ? 1 : 0;
    this.cursor.alpha += (targetAlpha - this.cursor.alpha) * Math.min(1, dt * 8);
    this.cursor.x += (this.cursor.targetX - this.cursor.x) * Math.min(1, dt * 16);
    this.cursor.y += (this.cursor.targetY - this.cursor.y) * Math.min(1, dt * 16);

    if (this.cursor.alpha > 0.015) {
      this.drawCursorAura(this.ctx, this.cursor.x, this.cursor.y, this.cursor.alpha);
    }

    // 2. Update & draw all active water ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.elapsed += dt;

      if (rp.elapsed < rp.delay) {
        continue;
      }

      const t = (rp.elapsed - rp.delay) / rp.duration;
      if (t >= 1) {
        this.ripples.splice(i, 1);
        continue;
      }

      this.drawWaterRippleRing(this.ctx, rp, t);
    }

    const stillActive = this.ripples.length > 0 || this.cursor.alpha > 0.015 || isCursorFresh;
    if (stillActive && this.prefs.enabled && !document.hidden) {
      this.rafId = window.requestAnimationFrame(this.animateCanvas);
    } else {
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.rafId = null;
    }
  }

  drawCursorAura(ctx, x, y, alpha) {
    const r = 105;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, `rgba(56, 189, 248, ${(0.16 * alpha).toFixed(3)})`);
    grad.addColorStop(0.45, `rgba(99, 102, 241, ${(0.08 * alpha).toFixed(3)})`);
    grad.addColorStop(1, "rgba(56, 189, 248, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  drawWaterRippleRing(ctx, rp, t) {
    const eased = 1 - Math.pow(1 - t, 2.35);
    const r = rp.startR + (rp.maxR - rp.startR) * Math.pow(eased, rp.speedExp);
    const fadeIn = Math.min(1, t * 7);
    const fadeOut = Math.pow(1 - t, 1.55);
    const a = rp.alpha * fadeIn * fadeOut;

    if (a <= 0.005 || r <= 1) return;

    ctx.save();

    if (rp.kind === "slide") {
      // 3D water wave trough (soft dark edge just outside the crest)
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, r + rp.lineWidth * 1.45, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(1, rp.lineWidth * 1.4);
      ctx.strokeStyle = `rgba(15, 23, 42, ${(a * 0.22).toFixed(3)})`;
      ctx.stroke();

      // Broad liquid refraction halo
      const bandWidth = Math.max(4, rp.lineWidth * 4.2 * (1 - t * 0.45));
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, r, 0, Math.PI * 2);
      ctx.lineWidth = bandWidth;
      ctx.strokeStyle = `hsla(${rp.hue}, 92%, 68%, ${(a * 0.24).toFixed(3)})`;
      ctx.stroke();

      // Sharp glossy specular water crest
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, r - rp.lineWidth * 0.35, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(1, rp.lineWidth * (1 - t * 0.35));
      ctx.strokeStyle = `rgba(255, 255, 255, ${(a * 0.72).toFixed(3)})`;
      ctx.stroke();
    } else {
      // Delicate translucent water ring for cursor trail & click ripples
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, r + 1.2, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(0.8, rp.lineWidth * 1.5);
      ctx.strokeStyle = `hsla(${rp.hue}, 90%, 66%, ${(a * 0.38).toFixed(3)})`;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(rp.x, rp.y, r, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(0.75, rp.lineWidth * 0.85);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(a * 0.58).toFixed(3)})`;
      ctx.stroke();
    }

    ctx.restore();
  }

  // =========================================================================
  // KPI Number Count-Up & Live SSE Delta Badges
  // =========================================================================

  /**
   * Parse a KPI string like "Rs. 1,245,000" or "94.5%" into prefix/number/decimals/suffix.
   * @param {string} raw
   */
  parseNumericLabel(raw) {
    const text = String(raw ?? "").trim();
    if (!text || text === "—" || text === "-") return null;

    const match = text.match(/^([^0-9-]*)(-?[0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
    if (!match) return null;

    const prefix = match[1];
    const numStr = match[2];
    const suffix = match[3];
    const numeric = Number(numStr.replace(/,/g, ""));
    if (!Number.isFinite(numeric)) return null;

    const decimalPart = numStr.split(".")[1];
    const decimals = decimalPart ? decimalPart.length : 0;
    const hasCommas = numStr.includes(",") || Math.abs(numeric) >= 1000;

    return { prefix, numeric, decimals, hasCommas, suffix };
  }

  formatNumericLabel(parsed, value) {
    const formatted = parsed.hasCommas
      ? value.toLocaleString("en-US", {
          minimumFractionDigits: parsed.decimals,
          maximumFractionDigits: parsed.decimals,
        })
      : value.toFixed(parsed.decimals);

    return `${parsed.prefix}${formatted}${parsed.suffix}`;
  }

  /**
   * Smoothly count up KPI values inside a newly activated slide.
   * @param {HTMLElement} slideEl
   */
  animateSlideKpis(slideEl) {
    if (!this.prefs.enabled || !slideEl) return;

    this.cancelCountUps();

    const kpiNodes = slideEl.querySelectorAll(".stat-card h3");
    kpiNodes.forEach((node, idx) => {
      const parsed = this.parseNumericLabel(node.textContent);
      if (!parsed || parsed.numeric === 0) return;

      node.dataset.lastNumericVal = String(parsed.numeric);

      const startAt = performance.now() + idx * 55;
      const duration = 620;

      const tick = (now) => {
        if (!node.isConnected) return;
        const elapsed = now - startAt;
        if (elapsed < 0) {
          const id = window.requestAnimationFrame(tick);
          this.activeCountUpRafs.add(id);
          return;
        }

        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentVal = parsed.numeric * eased;
        node.textContent = this.formatNumericLabel(parsed, progress >= 1 ? parsed.numeric : currentVal);

        if (progress < 1) {
          const id = window.requestAnimationFrame(tick);
          this.activeCountUpRafs.add(id);
        }
      };

      const id = window.requestAnimationFrame(tick);
      this.activeCountUpRafs.add(id);
    });
  }

  cancelCountUps() {
    this.activeCountUpRafs.forEach((id) => window.cancelAnimationFrame(id));
    this.activeCountUpRafs.clear();
  }

  /**
   * Detect KPI numeric changes after a live SSE update and show floating +delta badge.
   * @param {HTMLElement} slideEl
   */
  highlightLiveKpiChanges(slideEl) {
    if (!this.prefs.enabled || !slideEl) return;

    slideEl.querySelectorAll(".stat-card").forEach((card) => {
      const valueEl = card.querySelector("h3");
      if (!valueEl) return;

      const parsed = this.parseNumericLabel(valueEl.textContent);
      if (!parsed) return;

      const prevRaw = valueEl.dataset.lastNumericVal;
      valueEl.dataset.lastNumericVal = String(parsed.numeric);

      if (prevRaw === undefined) return;

      const prevVal = Number(prevRaw);
      if (!Number.isFinite(prevVal) || prevVal === parsed.numeric) return;

      const delta = parsed.numeric - prevVal;
      const isPositive = delta > 0;
      const sign = isPositive ? "+" : "-";
      const formattedDelta = `${sign}${this.formatNumericLabel(parsed, Math.abs(delta))}`;

      card.classList.remove("is-live-updated");
      void card.offsetWidth;
      card.classList.add("is-live-updated");

      const badge = document.createElement("span");
      badge.className = `kpi-delta-badge ${isPositive ? "is-up" : "is-down"}`;
      badge.textContent = formattedDelta;
      card.appendChild(badge);

      window.setTimeout(() => {
        badge.remove();
        card.classList.remove("is-live-updated");
      }, 1600);
    });
  }

  // =========================================================================
  // CMYK Auto-Play Progress Bar
  // =========================================================================

  /**
   * Restart the CMYK slide countdown progress bar.
   * @param {number} durationMs
   * @param {boolean} isPaused
   */
  restartProgressBar(durationMs, isPaused = false) {
    this.isPaused = isPaused;
    if (!this.progressFill) return;

    this.progressFill.style.animation = "none";
    void this.progressFill.offsetWidth;

    if (!this.prefs.enabled) {
      this.progressFill.style.width = "0%";
      return;
    }

    this.progressFill.style.animation = `dashCmykProgress ${durationMs}ms linear forwards`;
    this.progressFill.style.animationPlayState = isPaused ? "paused" : "running";
  }

  setProgressPaused(isPaused) {
    this.isPaused = isPaused;
    if (!this.progressFill) return;
    this.progressFill.style.animationPlayState = isPaused ? "paused" : "running";
  }

  // =========================================================================
  // Live Business Ticker Bar
  // =========================================================================

  /**
   * Update the bottom live business ticker from the dashboard/SSE payload.
   * @param {Object} data
   */
  updateTicker(data = {}) {
    if (!this.tickerTrack || !data || typeof data !== "object") return;

    const items = [];
    const articles = data?.overview?.states?.articles || {};
    const totalSales = articles?.article1?.value;
    const activeJobs = articles?.article2?.value;
    const totalCustomers = articles?.article3?.value;
    const pendingInvoices = articles?.article4?.value;

    if (totalSales !== undefined) {
      items.push({ icon: "fa-chart-line", tone: "cyan", label: "Total Sales", value: `Rs. ${Number(totalSales).toLocaleString("en-US")}` });
    }
    if (activeJobs !== undefined) {
      items.push({ icon: "fa-print", tone: "magenta", label: "Active Print Jobs", value: `${activeJobs} in queue` });
    }
    if (pendingInvoices !== undefined) {
      items.push({ icon: "fa-clock", tone: "yellow", label: "Pending Invoices", value: `Rs. ${Number(pendingInvoices).toLocaleString("en-US")}` });
    }
    if (totalCustomers !== undefined) {
      items.push({ icon: "fa-users", tone: "green", label: "Customers", value: `${totalCustomers} registered` });
    }

    const lowStockCount =
      data?.stock?.lowStockCount ??
      data?.stock?.states?.lowStockCount ??
      data?.inventory?.low_stock_count ??
      null;
    if (lowStockCount !== null && Number(lowStockCount) > 0) {
      items.push({ icon: "fa-triangle-exclamation", tone: "red", label: "Low Stock Alert", value: `${lowStockCount} items need restock` });
    }

    const activeTrucks =
      data?.fleet?.activeDispatches ??
      data?.fleet?.onTripCount ??
      data?.transport?.activeTrips ??
      null;
    if (activeTrucks !== null) {
      items.push({ icon: "fa-truck-fast", tone: "blue", label: "Live Dispatches", value: `${activeTrucks} active` });
    }

    if (!items.length) return;

    const signature = JSON.stringify(items);
    if (signature === this.lastTickerSignature) return;
    this.lastTickerSignature = signature;

    const renderGroup = () =>
      items
        .map(
          (item) =>
            `<span class="dash-ticker-item"><i class="fa-solid ${item.icon} ticker-tone-${item.tone}" aria-hidden="true"></i><strong>${item.label}:</strong><span>${item.value}</span></span>`
        )
        .join('<span class="dash-ticker-sep" aria-hidden="true">&bull;</span>');

    // Duplicate track twice for seamless infinite marquee scrolling
    const groupHtml = renderGroup();
    this.tickerTrack.innerHTML = `<div class="dash-ticker-group">${groupHtml}</div><div class="dash-ticker-group" aria-hidden="true">${groupHtml}</div>`;
    if (this.tickerBar) {
      this.tickerBar.classList.add("has-items");
    }
  }

  // =========================================================================
  // User Controls: Style, Speed, Toggle, TV Mode
  // =========================================================================

  cycleStyle() {
    const idx = STYLES_ORDER.indexOf(this.prefs.style);
    this.prefs.style = STYLES_ORDER[(idx + 1) % STYLES_ORDER.length];
    this.savePrefs();
    this.applyStateAttributes();
    this.syncControlButtons();

    // Give instant preview ripple when switching to ripple style
    if (this.prefs.enabled && this.prefs.style === "ripple") {
      this.triggerSlideWaterRipple(this.width * 0.5, this.height * 0.5);
    }
  }

  cycleSpeed() {
    const idx = SPEEDS_ORDER.indexOf(this.prefs.duration);
    this.prefs.duration = SPEEDS_ORDER[(idx + 1) % SPEEDS_ORDER.length];
    this.savePrefs();
    this.syncControlButtons();

    if (this.onDurationChange) {
      this.onDurationChange(this.prefs.duration);
    }
  }

  toggleEnabled() {
    this.prefs.enabled = !this.prefs.enabled;
    this.savePrefs();
    this.applyStateAttributes();
    this.syncControlButtons();

    if (!this.prefs.enabled) {
      this.stopCanvas();
      this.cancelCountUps();
      this.resetCardHoverTilt();
      this.restartProgressBar(this.prefs.duration, true);
    } else {
      this.restartProgressBar(this.prefs.duration, this.isPaused);
    }
  }

  toggleTvMode() {
    this.setTvMode(!this.isTvMode);
  }

  setTvMode(enable) {
    this.isTvMode = Boolean(enable);
    document.body.classList.toggle("dashboard-tv-mode", this.isTvMode);
    this.syncControlButtons();

    if (this.isTvMode) {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }

    window.setTimeout(() => {
      this.handleResize();
      window.dispatchEvent(new Event("resize"));
    }, 120);
  }

  handleFullscreenChange() {
    if (!document.fullscreenElement && this.isTvMode) {
      this.isTvMode = false;
      document.body.classList.remove("dashboard-tv-mode");
      this.syncControlButtons();
      window.setTimeout(() => {
        this.handleResize();
        window.dispatchEvent(new Event("resize"));
      }, 120);
    }
  }

  syncControlButtons() {
    const styleLabels = {
      ripple: "Ripple",
      slide: "Slide",
      zoom: "Zoom",
      flip: "3D",
    };

    const styleBtn = document.getElementById("dashAnimStyleBtn");
    if (styleBtn) {
      const label = styleLabels[this.prefs.style] || "Ripple";
      styleBtn.innerHTML = `<i class="fa-solid fa-water" aria-hidden="true"></i><span>${label}</span>`;
      styleBtn.title = `Transition style: ${label} (click to switch)`;
    }

    const speedBtn = document.getElementById("dashAnimSpeedBtn");
    if (speedBtn) {
      const secs = Math.round(this.prefs.duration / 1000);
      speedBtn.innerHTML = `<i class="fa-solid fa-gauge-high" aria-hidden="true"></i><span>${secs}s</span>`;
      speedBtn.title = `Slide speed: ${secs}s (click to switch)`;
    }

    const toggleBtn = document.getElementById("dashAnimToggleBtn");
    if (toggleBtn) {
      toggleBtn.classList.toggle("is-active", this.prefs.enabled);
      toggleBtn.setAttribute("aria-pressed", String(this.prefs.enabled));
      toggleBtn.innerHTML = this.prefs.enabled
        ? '<i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-ban" aria-hidden="true"></i>';
      toggleBtn.title = this.prefs.enabled ? "Animations ON (click to disable)" : "Animations OFF (click to enable)";
    }

    const tvBtn = document.getElementById("dashTvModeBtn");
    if (tvBtn) {
      tvBtn.classList.toggle("is-active", this.isTvMode);
      tvBtn.setAttribute("aria-pressed", String(this.isTvMode));
      tvBtn.innerHTML = this.isTvMode
        ? '<i class="fa-solid fa-compress" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-tv" aria-hidden="true"></i>';
      tvBtn.title = this.isTvMode ? "Exit TV Full-Screen Mode (Esc)" : "Enter TV Full-Screen Mode";
    }
  }

  destroy() {
    this.stopCanvas();
    this.cancelCountUps();
    this.resetCardHoverTilt();
    this.abortController.abort();
    document.body.classList.remove("dashboard-tv-mode", "dash-anim-disabled");
  }
}
