/**
 * Orytingo Dark Ambient Login Screensaver Component
 * Sanjeewa Advertising Printing Shop Management System
 *
 * Activates immediately on auto-logout timeout or after configured idle time on
 * login pages, displays a live clock/date, renders Windows 7-style translucent
 * iridescent soap bubbles (mixing Orytingo logo, Orytingo name, and plain bubbles)
 * floating transparently across the entire screen, and wakes only on click, tap, or keypress.
 */

"use strict";

class SoapBubblesRenderer {
  constructor(canvas, logoUrl = "") {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext("2d") : null;
    this.logoUrl = logoUrl;
    this.logoSprite = null;
    this.bubbles = [];
    this.rafId = null;
    this.isRunning = false;
    this.lastFrameTime = 0;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.handleResize = this.handleResize.bind(this);
    this.animate = this.animate.bind(this);

    if (this.logoUrl) {
      this.prepareLogoSprite(this.logoUrl);
    }
  }

  /**
   * Load Orytingo logo image and unmultiply its black background into a clean transparent emblem sprite.
   */
  prepareLogoSprite(url) {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      try {
        const srcW = img.naturalWidth || img.width;
        const srcH = img.naturalHeight || img.height;
        if (!srcW || !srcH) {
          return;
        }

        // Crop upper 56% where the Orytingo circuit-C emblem sits (excluding bottom caption text)
        const cropH = Math.floor(srcH * 0.56);
        const off = document.createElement("canvas");
        off.width = srcW;
        off.height = cropH;
        const octx = off.getContext("2d", { willReadFrequently: true });
        if (!octx) {
          return;
        }

        octx.drawImage(img, 0, 0, srcW, cropH, 0, 0, srcW, cropH);
        const imgData = octx.getImageData(0, 0, srcW, cropH);
        const data = imgData.data;

        let minX = srcW;
        let minY = cropH;
        let maxX = 0;
        let maxY = 0;
        let foundPixels = false;

        for (let y = 0; y < cropH; y++) {
          for (let x = 0; x < srcW; x++) {
            const idx = (y * srcW + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const maxC = Math.max(r, g, b);

            if (maxC <= 26) {
              data[idx + 3] = 0;
            } else {
              const scale = 255 / maxC;
              data[idx] = Math.min(255, Math.round(r * scale));
              data[idx + 1] = Math.min(255, Math.round(g * scale));
              data[idx + 2] = Math.min(255, Math.round(b * scale));
              const alpha = Math.min(255, Math.round(((maxC - 26) / 204) * 255));
              data[idx + 3] = alpha;

              if (alpha > 25) {
                foundPixels = true;
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }
        }

        if (!foundPixels) {
          return;
        }

        octx.putImageData(imgData, 0, 0);

        const trimW = Math.max(1, maxX - minX + 1);
        const trimH = Math.max(1, maxY - minY + 1);
        const trimmed = document.createElement("canvas");
        trimmed.width = trimW;
        trimmed.height = trimH;
        const tctx = trimmed.getContext("2d");
        if (tctx) {
          tctx.drawImage(off, minX, minY, trimW, trimH, 0, 0, trimW, trimH);
          this.logoSprite = trimmed;
        }
      } catch (_) {
        this.logoSprite = null;
      }
    };
    img.src = url;
  }

  handleResize() {
    if (!this.canvas || !this.ctx) {
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, rect.width || window.innerWidth);
    this.height = Math.max(1, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (!this.bubbles.length) {
      this.seedBubbles();
    } else {
      this.bubbles.forEach((b) => {
        b.x = Math.min(Math.max(b.r + 4, b.x), Math.max(b.r + 4, this.width - b.r - 4));
        b.y = Math.min(Math.max(b.r + 4, b.y), Math.max(b.r + 4, this.height - b.r - 4));
      });
    }
  }

  seedBubbles() {
    this.bubbles = [];
    const isCompact = this.width < 680;
    const count = isCompact ? 9 : 14;
    const minRadius = isCompact ? 38 : 48;
    const maxRadius = isCompact ? 64 : 86;

    // Balanced cycle of Orytingo logo bubbles, Orytingo name bubbles, and plain empty soap bubbles
    const variants = ["logo", "empty", "name", "empty", "logo", "name", "empty"];

    for (let i = 0; i < count; i++) {
      const r = minRadius + ((i * 37) % 100) / 100 * (maxRadius - minRadius);
      let x = r + Math.random() * Math.max(10, this.width - r * 2);
      let y = r + Math.random() * Math.max(10, this.height - r * 2);

      // Try non-overlapping initial placement
      for (let attempt = 0; attempt < 25; attempt++) {
        const candidateX = r + Math.random() * Math.max(10, this.width - r * 2);
        const candidateY = r + Math.random() * Math.max(10, this.height - r * 2);
        const overlaps = this.bubbles.some((other) => {
          const dx = candidateX - other.x;
          const dy = candidateY - other.y;
          return Math.hypot(dx, dy) < r + other.r + 8;
        });
        if (!overlaps) {
          x = candidateX;
          y = candidateY;
          break;
        }
      }

      const speed = 38 + Math.random() * 28;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;

      this.bubbles.push({
        x,
        y,
        r,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        mass: r * r,
        variant: variants[i % variants.length],
        hue: (i * 52 + Math.random() * 25) % 360,
        hueSpeed: (14 + Math.random() * 14) * (i % 2 === 0 ? 1 : -1),
        floatPhase: Math.random() * Math.PI * 2,
        wobbleAmp: 0,
        wobblePhase: 0,
      });
    }
  }

  start() {
    if (!this.canvas || !this.ctx || this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.handleResize();
    if (!this.bubbles.length) {
      this.seedBubbles();
    }

    window.addEventListener("resize", this.handleResize, { passive: true });
    this.lastFrameTime = performance.now();
    this.rafId = window.requestAnimationFrame(this.animate);
  }

  stop() {
    this.isRunning = false;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener("resize", this.handleResize);
  }

  animate(now) {
    if (!this.isRunning || !this.ctx) {
      return;
    }

    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    this.stepPhysics(dt);
    this.render();

    this.rafId = window.requestAnimationFrame(this.animate);
  }

  stepPhysics(dt) {
    const w = this.width;
    const h = this.height;
    const list = this.bubbles;

    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.hue = (b.hue + b.hueSpeed * dt + 360) % 360;
      b.floatPhase += dt * 1.4;

      if (b.wobbleAmp > 0.001) {
        b.wobblePhase += dt * 9.5;
        b.wobbleAmp *= Math.pow(0.18, dt);
      } else {
        b.wobbleAmp = 0;
      }

      if (b.x - b.r < 0) {
        b.x = b.r;
        b.vx = Math.abs(b.vx);
        b.wobbleAmp = Math.min(0.055, b.wobbleAmp + 0.028);
      } else if (b.x + b.r > w) {
        b.x = w - b.r;
        b.vx = -Math.abs(b.vx);
        b.wobbleAmp = Math.min(0.055, b.wobbleAmp + 0.028);
      }

      if (b.y - b.r < 0) {
        b.y = b.r;
        b.vy = Math.abs(b.vy);
        b.wobbleAmp = Math.min(0.055, b.wobbleAmp + 0.028);
      } else if (b.y + b.r > h) {
        b.y = h - b.r;
        b.vy = -Math.abs(b.vy);
        b.wobbleAmp = Math.min(0.055, b.wobbleAmp + 0.028);
      }
    }

    // 2D elastic circle-to-circle soap bubble collision
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.r + b.r;
        const distSq = dx * dx + dy * dy;

        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq) || 0.001;
          const nx = dx / dist;
          const ny = dy / dist;

          // Separate overlapping bubbles proportionally to inverse mass
          const overlap = minDist - dist;
          const totalMass = a.mass + b.mass;
          a.x -= nx * overlap * (b.mass / totalMass);
          a.y -= ny * overlap * (b.mass / totalMass);
          b.x += nx * overlap * (a.mass / totalMass);
          b.y += ny * overlap * (a.mass / totalMass);

          const dvx = a.vx - b.vx;
          const dvy = a.vy - b.vy;
          const relVelAlongNormal = dvx * nx + dvy * ny;

          if (relVelAlongNormal > 0) {
            const impulse = (2 * relVelAlongNormal) / totalMass;
            a.vx -= impulse * b.mass * nx;
            a.vy -= impulse * b.mass * ny;
            b.vx += impulse * a.mass * nx;
            b.vy += impulse * a.mass * ny;

            a.wobbleAmp = Math.min(0.065, a.wobbleAmp + 0.035);
            b.wobbleAmp = Math.min(0.065, b.wobbleAmp + 0.035);
          }
        }
      }
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.bubbles.length; i++) {
      this.drawBubble(ctx, this.bubbles[i]);
    }
  }

  drawBubble(ctx, b) {
    const r = b.r;
    const hue1 = Math.round(b.hue);
    const hue2 = (hue1 + 125) % 360;
    const hue3 = (hue1 + 245) % 360;

    const stretch = b.wobbleAmp > 0 ? Math.sin(b.wobblePhase) * b.wobbleAmp : 0;
    const scaleX = 1 + stretch;
    const scaleY = 1 - stretch;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(scaleX, scaleY);

    // Clip interior layers neatly inside sphere
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.save();
    ctx.clip();

    // 1. Translucent Windows 7 iridescent soap film body (crystal clear center)
    const bodyGrad = ctx.createRadialGradient(0, 0, r * 0.12, 0, 0, r);
    bodyGrad.addColorStop(0, "rgba(255, 255, 255, 0.01)");
    bodyGrad.addColorStop(0.62, "rgba(255, 255, 255, 0.02)");
    bodyGrad.addColorStop(0.82, `hsla(${hue1}, 92%, 72%, 0.11)`);
    bodyGrad.addColorStop(0.93, `hsla(${hue2}, 95%, 70%, 0.24)`);
    bodyGrad.addColorStop(1, `hsla(${hue3}, 95%, 78%, 0.42)`);
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(-r, -r, r * 2, r * 2);

    // 2. Iridescent color interference washes on opposite sides of the soap wall
    const leftWash = ctx.createRadialGradient(-r * 0.48, -r * 0.28, r * 0.05, -r * 0.3, -r * 0.2, r * 0.95);
    leftWash.addColorStop(0, `hsla(${hue1}, 96%, 74%, 0.18)`);
    leftWash.addColorStop(0.55, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = leftWash;
    ctx.fillRect(-r, -r, r * 2, r * 2);

    const rightWash = ctx.createRadialGradient(r * 0.48, r * 0.36, r * 0.05, r * 0.32, r * 0.28, r * 0.92);
    rightWash.addColorStop(0, `hsla(${hue2}, 96%, 68%, 0.2)`);
    rightWash.addColorStop(0.6, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = rightWash;
    ctx.fillRect(-r, -r, r * 2, r * 2);

    // 3. Variant interior content (Orytingo Logo OR Orytingo Name) beneath glass glare
    if (b.variant === "logo") {
      this.drawBubbleLogoInterior(ctx, b);
    } else if (b.variant === "name") {
      this.drawBubbleNameInterior(ctx, b);
    }

    // 4. Signature Windows 7 glossy top-left specular highlight crescent
    ctx.save();
    ctx.translate(-r * 0.33, -r * 0.35);
    ctx.rotate(-0.62);
    const specGrad = ctx.createLinearGradient(0, -r * 0.22, 0, r * 0.22);
    specGrad.addColorStop(0, "rgba(255, 255, 255, 0.68)");
    specGrad.addColorStop(0.55, "rgba(255, 255, 255, 0.22)");
    specGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.36, r * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bright pinpoint glint inside specular reflection
    ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.1, -r * 0.03, r * 0.08, r * 0.038, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 5. Soft bottom-right secondary curved reflection
    ctx.save();
    ctx.translate(r * 0.34, r * 0.36);
    ctx.rotate(-0.62);
    const bounceGrad = ctx.createLinearGradient(0, -r * 0.14, 0, r * 0.14);
    bounceGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
    bounceGrad.addColorStop(0.6, `hsla(${hue1}, 95%, 82%, 0.2)`);
    bounceGrad.addColorStop(1, "rgba(255, 255, 255, 0.34)");
    ctx.fillStyle = bounceGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.3, r * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore(); // End spherical clip

    // 6. Crisp iridescent outer soap-film rim
    const rimGrad = ctx.createLinearGradient(-r, -r, r, r);
    rimGrad.addColorStop(0, "rgba(255, 255, 255, 0.72)");
    rimGrad.addColorStop(0.35, `hsla(${hue1}, 95%, 76%, 0.55)`);
    rimGrad.addColorStop(0.7, `hsla(${hue2}, 95%, 74%, 0.52)`);
    rimGrad.addColorStop(1, "rgba(255, 255, 255, 0.62)");

    ctx.beginPath();
    ctx.arc(0, 0, r - 0.6, 0, Math.PI * 2);
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = rimGrad;
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Draw the Orytingo circuit-C emblem inside a "logo" soap bubble.
   */
  drawBubbleLogoInterior(ctx, b) {
    const r = b.r;
    const tilt = Math.sin(b.floatPhase) * 0.06;

    ctx.save();
    ctx.rotate(tilt);
    ctx.globalAlpha = 0.6;

    if (this.logoSprite && this.logoSprite.width > 0) {
      const aspect = this.logoSprite.width / this.logoSprite.height;
      const maxW = r * 1.08;
      const maxH = r * 0.86;
      let drawW = maxW;
      let drawH = drawW / aspect;
      if (drawH > maxH) {
        drawH = maxH;
        drawW = drawH * aspect;
      }
      ctx.drawImage(this.logoSprite, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      this.drawVectorOrytingoEmblem(ctx, r * 0.46);
    }

    ctx.restore();
  }

  /**
   * Vector fallback matching Orytingo's white circuit-C + orange core emblem.
   */
  drawVectorOrytingoEmblem(ctx, unit) {
    ctx.save();
    ctx.translate(unit * 0.14, 0);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Outer & inner 'C' arcs
    ctx.lineWidth = Math.max(2, unit * 0.16);
    ctx.beginPath();
    ctx.arc(0, 0, unit * 0.72, 0.48, Math.PI * 2 - 0.48);
    ctx.stroke();

    ctx.lineWidth = Math.max(1.6, unit * 0.13);
    ctx.beginPath();
    ctx.arc(0, 0, unit * 0.44, 0.52, Math.PI * 2 - 0.52);
    ctx.stroke();

    // Left circuit traces & nodes
    const traces = [
      { y: -unit * 0.42, x1: -unit * 0.6, x2: -unit * 1.02 },
      { y: 0, x1: -unit * 0.72, x2: -unit * 1.25 },
      { y: unit * 0.42, x1: -unit * 0.6, x2: -unit * 1.02 },
    ];
    ctx.lineWidth = Math.max(1.6, unit * 0.13);
    traces.forEach((t) => {
      ctx.beginPath();
      ctx.moveTo(t.x1, t.y);
      ctx.lineTo(t.x2 + unit * 0.14, t.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(t.x2, t.y, unit * 0.13, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Signature Orytingo orange core dot
    ctx.fillStyle = "#fb923c";
    ctx.beginPath();
    ctx.arc(0, 0, unit * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draw the Orytingo brand name inside a "name" soap bubble.
   */
  drawBubbleNameInterior(ctx, b) {
    const r = b.r;
    const tilt = Math.sin(b.floatPhase) * 0.045;

    ctx.save();
    ctx.rotate(tilt);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const fontSize = Math.max(11, Math.round(r * 0.25));
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
    ctx.shadowColor = "rgba(249, 115, 22, 0.35)";
    ctx.shadowBlur = 8;
    ctx.fillStyle = "rgba(248, 250, 252, 0.62)";

    const hasTagline = r >= 60;
    const titleY = hasTagline ? -r * 0.07 : 0;
    ctx.fillText("ORYTINGO", 0, titleY);

    // Subtle orange accent dot & tagline on medium/large bubbles
    if (hasTagline) {
      const subSize = Math.max(6.5, Math.round(r * 0.095));
      ctx.shadowBlur = 0;
      ctx.font = `700 ${subSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = "rgba(251, 146, 60, 0.68)";
      ctx.fillText("CODE \u00b7 INNOVATE \u00b7 ELEVATE", 0, r * 0.15);
    }

    ctx.restore();
  }
}

export class LoginScreensaverComponent {
  constructor(overlayId = "orytingoScreensaver") {
    this.overlayId = overlayId;
    this.overlay = null;
    this.clockEl = null;
    this.dateEl = null;
    this.timeoutBadge = null;
    this.bubblesRenderer = null;
    this.idleMs = 60000;
    this.isActive = false;
    this.idleTimer = null;
    this.clockInterval = null;
    this.isBound = false;

    this.handleWakeOrActivity = this.handleWakeOrActivity.bind(this);
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    this.updateClock = this.updateClock.bind(this);
    this.show = this.show.bind(this);

    this.init();
  }

  init() {
    this.overlay = document.getElementById(this.overlayId);
    if (!this.overlay || this.overlay.dataset.ssBound === "1") {
      return;
    }
    this.overlay.dataset.ssBound = "1";

    const idleSeconds = parseInt(this.overlay.getAttribute("data-idle-seconds") || "60", 10);
    this.idleMs = (Number.isNaN(idleSeconds) || idleSeconds < 5 ? 60 : idleSeconds) * 1000;
    this.clockEl = document.getElementById("orySsClock");
    this.dateEl = document.getElementById("orySsDate");
    this.timeoutBadge = document.getElementById("orySsTimeoutBadge");
    this.isActive = this.overlay.getAttribute("data-start-active") === "1";

    const bubblesCanvas = document.getElementById("orySsBubblesCanvas");
    const logoUrl = this.overlay.getAttribute("data-orytingo-logo") || "";
    if (bubblesCanvas) {
      this.bubblesRenderer = new SoapBubblesRenderer(bubblesCanvas, logoUrl);
    }

    this.restoreSessionTimeoutFlag();
    this.updateClock();

    if (!this.clockInterval) {
      this.clockInterval = window.setInterval(this.updateClock, 1000);
    }

    if (this.isActive) {
      this.bubblesRenderer?.start();
    } else {
      this.scheduleIdleTimer();
    }

    this.bindEvents();
  }

  restoreSessionTimeoutFlag() {
    try {
      if (sessionStorage.getItem("ory_screensaver_timeout") === "1") {
        sessionStorage.removeItem("ory_screensaver_timeout");
        this.isActive = true;
        this.overlay.classList.add("is-active");
        this.overlay.setAttribute("aria-hidden", "false");
        if (this.timeoutBadge) {
          this.timeoutBadge.style.display = "inline-flex";
        }
      }
    } catch (_) {}
  }

  bindEvents() {
    if (this.isBound) {
      return;
    }
    this.isBound = true;

    ["mousemove", "mousedown", "keydown", "touchstart", "scroll", "input"].forEach((evtName) => {
      document.addEventListener(evtName, this.handleWakeOrActivity, { passive: true });
    });

    document.addEventListener("visibilitychange", this.handleVisibilityChange);
  }

  handleVisibilityChange() {
    if (!this.bubblesRenderer) {
      return;
    }
    if (document.hidden) {
      this.bubblesRenderer.stop();
    } else if (this.isActive) {
      this.bubblesRenderer.start();
    }
  }

  updateClock() {
    const now = new Date();
    if (this.clockEl) {
      this.clockEl.textContent = now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
    }
    if (this.dateEl) {
      this.dateEl.textContent = now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    }
  }

  show() {
    const licenseModal = document.getElementById("orytingoLicenseModal");
    const forgotModal = document.getElementById("oryForgotPasswordModal");
    if (
      (licenseModal && licenseModal.classList.contains("is-open")) ||
      (forgotModal && forgotModal.classList.contains("is-open"))
    ) {
      this.scheduleIdleTimer();
      return;
    }

    if (!this.overlay) {
      return;
    }

    this.isActive = true;
    this.updateClock();
    this.overlay.classList.add("is-active");
    this.overlay.setAttribute("aria-hidden", "false");
    this.bubblesRenderer?.start();
  }

  hide() {
    if (!this.isActive || !this.overlay) {
      return;
    }

    this.isActive = false;
    this.overlay.classList.remove("is-active");
    this.overlay.setAttribute("aria-hidden", "true");
    this.bubblesRenderer?.stop();

    if (
      window.history &&
      window.history.replaceState &&
      (window.location.search.includes("timeout=1") || window.location.search.includes("screensaver=1"))
    ) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    this.scheduleIdleTimer();
  }

  scheduleIdleTimer() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
    }
    this.idleTimer = window.setTimeout(this.show, this.idleMs);
  }

  handleWakeOrActivity(event) {
    if (this.isActive) {
      if (event.isTrusted === false) {
        return;
      }
      if (event.type === "mousedown" || event.type === "keydown" || event.type === "touchstart") {
        this.hide();
      }
    } else {
      this.scheduleIdleTimer();
    }
  }
}

if (typeof window !== "undefined") {
  window.LoginScreensaverComponent = LoginScreensaverComponent;

  const bootLoginScreensaver = () => {
    const overlay = document.getElementById("orytingoScreensaver");
    if (!overlay) {
      return;
    }
    if (!window.loginScreensaverComponent) {
      window.loginScreensaverComponent = new LoginScreensaverComponent();
    } else {
      window.loginScreensaverComponent.init();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootLoginScreensaver);
  } else {
    bootLoginScreensaver();
  }
  document.addEventListener("turbo:load", bootLoginScreensaver);
}
