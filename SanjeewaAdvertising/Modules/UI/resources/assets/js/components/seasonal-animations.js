/**
 * Orytingo Seasonal Animation Overlay Engine
 * Lightweight, non-blocking HTML5 Canvas animations for:
 * - christmas_snow (Christmas Snowfall)
 * - vesak_lanterns (Vesak Lanterns)
 * - new_year_fireworks (New Year Fireworks)
 * - avurudu_festive (Sinhala & Tamil New Year)
 */

"use strict";

class SeasonalAnimationEngine {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.rafId = null;
        this.activeConfig = null;
        this.particles = [];
        this.bursts = [];
        this.width = 0;
        this.height = 0;
        this.lastFrame = 0;
        this.boundResize = () => this.resize();
        this.boundVisibility = () => this.handleVisibility();
    }

    ensureCanvas() {
        let existing = document.getElementById("orySeasonalCanvas");
        if (!existing) {
            existing = document.createElement("canvas");
            existing.id = "orySeasonalCanvas";
            existing.setAttribute("aria-hidden", "true");
            existing.style.cssText =
                "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9998;";
            document.body.appendChild(existing);
        }
        this.canvas = existing;
        this.ctx = existing.getContext("2d");
        this.resize();
    }

    resize() {
        if (!this.canvas || !this.ctx) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = Math.floor(this.width * dpr);
        this.canvas.height = Math.floor(this.height * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    handleVisibility() {
        if (!this.activeConfig) return;
        if (document.hidden) {
            if (this.rafId) {
                cancelAnimationFrame(this.rafId);
                this.rafId = null;
            }
        } else if (!this.rafId) {
            this.lastFrame = performance.now();
            this.rafId = requestAnimationFrame((ts) => this.tick(ts));
        }
    }

    intensityMultiplier(intensity) {
        const isSmall = window.innerWidth < 768;
        const base = intensity === "high" ? 1.45 : intensity === "low" ? 0.55 : 1.0;
        return isSmall ? base * 0.65 : base;
    }

    start(animationConfig) {
        if (!animationConfig || !animationConfig.code) return;

        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        this.stop();
        this.activeConfig = animationConfig;
        this.ensureCanvas();
        this.seedParticles(animationConfig);

        window.addEventListener("resize", this.boundResize);
        document.addEventListener("visibilitychange", this.boundVisibility);

        this.lastFrame = performance.now();
        this.rafId = requestAnimationFrame((ts) => this.tick(ts));
    }

    stop() {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        window.removeEventListener("resize", this.boundResize);
        document.removeEventListener("visibilitychange", this.boundVisibility);
        this.activeConfig = null;
        this.particles = [];
        this.bursts = [];
        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
        this.canvas = null;
        this.ctx = null;
    }

    seedParticles(cfg) {
        const mult = this.intensityMultiplier(cfg.intensity || "medium");
        this.particles = [];
        this.bursts = [];

        if (cfg.code === "christmas_snow") {
            const count = Math.max(24, Math.round(68 * mult));
            for (let i = 0; i < count; i++) {
                this.particles.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height,
                    r: 1.4 + Math.random() * 3.6,
                    vy: 22 + Math.random() * 44,
                    vx: (Math.random() - 0.5) * 18,
                    swayPhase: Math.random() * Math.PI * 2,
                    swaySpeed: 0.7 + Math.random() * 1.4,
                    alpha: 0.35 + Math.random() * 0.55,
                });
            }
            return;
        }

        if (cfg.code === "vesak_lanterns") {
            const palette = cfg.config?.palette || ["#fde047", "#fb923c", "#f43f5e", "#38bdf8", "#ffffff"];
            const count = Math.max(8, Math.round(16 * mult));
            for (let i = 0; i < count; i++) {
                this.particles.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height,
                    size: 10 + Math.random() * 12,
                    vy: -(12 + Math.random() * 22),
                    swayPhase: Math.random() * Math.PI * 2,
                    swayAmp: 12 + Math.random() * 18,
                    color: palette[i % palette.length],
                    alpha: 0.5 + Math.random() * 0.35,
                });
            }
            return;
        }

        if (cfg.code === "avurudu_festive") {
            const palette = cfg.config?.palette || ["#f59e0b", "#fbbf24", "#ef4444", "#fef08a"];
            const count = Math.max(18, Math.round(42 * mult));
            for (let i = 0; i < count; i++) {
                this.particles.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height,
                    w: 6 + Math.random() * 6,
                    h: 3 + Math.random() * 3.5,
                    vy: 20 + Math.random() * 34,
                    vx: 10 + Math.random() * 18,
                    rot: Math.random() * Math.PI * 2,
                    vRot: (Math.random() - 0.5) * 2.4,
                    color: palette[i % palette.length],
                    alpha: 0.45 + Math.random() * 0.4,
                });
            }
            return;
        }

        if (cfg.code === "new_year_fireworks") {
            this.nextBurstIn = 0.25;
        }
    }

    spawnFireworkBurst() {
        const palette = this.activeConfig?.config?.palette || ["#facc15", "#38bdf8", "#f472b6", "#a78bfa", "#34d399"];
        const cx = this.width * (0.15 + Math.random() * 0.7);
        const cy = this.height * (0.12 + Math.random() * 0.42);
        const color = palette[Math.floor(Math.random() * palette.length)];
        const mult = this.intensityMultiplier(this.activeConfig?.intensity || "medium");
        const count = Math.max(18, Math.round(28 * mult));

        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
            const speed = 55 + Math.random() * 115;
            this.bursts.push({
                x: cx,
                y: cy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1.0,
                decay: 0.55 + Math.random() * 0.45,
                size: 1.8 + Math.random() * 2.2,
                color,
            });
        }
    }

    tick(ts) {
        if (!this.activeConfig || !this.ctx) return;

        const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastFrame) / 1000));
        this.lastFrame = ts;

        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        const code = this.activeConfig.code;

        if (code === "christmas_snow") {
            this.drawSnow(ctx, dt);
        } else if (code === "vesak_lanterns") {
            this.drawVesakLanterns(ctx, dt);
        } else if (code === "new_year_fireworks") {
            this.drawFireworks(ctx, dt);
        } else if (code === "avurudu_festive") {
            this.drawAvurudu(ctx, dt);
        }

        this.rafId = requestAnimationFrame((nextTs) => this.tick(nextTs));
    }

    drawSnow(ctx, dt) {
        for (const p of this.particles) {
            p.swayPhase += p.swaySpeed * dt;
            p.y += p.vy * dt;
            p.x += (p.vx + Math.sin(p.swayPhase) * 20) * dt;

            if (p.y > this.height + 10) {
                p.y = -10;
                p.x = Math.random() * this.width;
            }
            if (p.x > this.width + 10) p.x = -10;
            if (p.x < -10) p.x = this.width + 10;

            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.2);
            grad.addColorStop(0, `rgba(255, 255, 255, ${p.alpha})`);
            grad.addColorStop(0.55, `rgba(224, 242, 254, ${p.alpha * 0.65})`);
            grad.addColorStop(1, "rgba(255, 255, 255, 0)");

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawVesakLanterns(ctx, dt) {
        for (const p of this.particles) {
            p.swayPhase += 0.9 * dt;
            p.y += p.vy * dt;
            const drawX = p.x + Math.sin(p.swayPhase) * p.swayAmp;

            if (p.y < -p.size * 3) {
                p.y = this.height + p.size * 2;
                p.x = Math.random() * this.width;
            }

            ctx.save();
            ctx.translate(drawX, p.y);
            ctx.globalAlpha = p.alpha;

            // Warm outer glow
            const glow = ctx.createRadialGradient(0, 0, p.size * 0.2, 0, 0, p.size * 2.2);
            glow.addColorStop(0, p.color);
            glow.addColorStop(1, "rgba(253, 224, 71, 0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 2.2, 0, Math.PI * 2);
            ctx.fill();

            // Octagonal Vesak lantern body
            ctx.fillStyle = p.color;
            ctx.strokeStyle = "rgba(255,255,255,0.65)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const a = (Math.PI * 2 * i) / 8 + Math.PI / 8;
                const rx = Math.cos(a) * p.size;
                const ry = Math.sin(a) * p.size;
                if (i === 0) ctx.moveTo(rx, ry);
                else ctx.lineTo(rx, ry);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Gentle hanging tassels
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-p.size * 0.35, p.size * 0.95);
            ctx.lineTo(-p.size * 0.45, p.size * 1.9);
            ctx.moveTo(0, p.size);
            ctx.lineTo(0, p.size * 2.15);
            ctx.moveTo(p.size * 0.35, p.size * 0.95);
            ctx.lineTo(p.size * 0.45, p.size * 1.9);
            ctx.stroke();

            ctx.restore();
        }
    }

    drawFireworks(ctx, dt) {
        this.nextBurstIn = (this.nextBurstIn ?? 0.4) - dt;
        if (this.nextBurstIn <= 0) {
            this.spawnFireworkBurst();
            const mult = this.intensityMultiplier(this.activeConfig?.intensity || "medium");
            this.nextBurstIn = Math.max(0.55, (1.65 / mult) * (0.65 + Math.random() * 0.7));
        }

        for (let i = this.bursts.length - 1; i >= 0; i--) {
            const b = this.bursts[i];
            b.life -= b.decay * dt;
            if (b.life <= 0) {
                this.bursts.splice(i, 1);
                continue;
            }
            b.vy += 65 * dt;
            b.vx *= 0.985;
            b.vy *= 0.985;
            b.x += b.vx * dt;
            b.y += b.vy * dt;

            ctx.save();
            ctx.globalAlpha = Math.max(0, b.life * 0.85);
            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.size * b.life, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    drawAvurudu(ctx, dt) {
        for (const p of this.particles) {
            p.y += p.vy * dt;
            p.x += p.vx * dt;
            p.rot += p.vRot * dt;

            if (p.y > this.height + 16) {
                p.y = -12;
                p.x = Math.random() * this.width;
            }
            if (p.x > this.width + 16) {
                p.x = -12;
            }

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.w, p.h, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
}

const engine = new SeasonalAnimationEngine();
window.SeasonalAnimationEngine = engine;

const bootSeasonalOverlay = () => {
    const el = document.getElementById("ory-seasonal-animation-config");
    if (!el) return;
    try {
        const cfg = JSON.parse(el.textContent || "null");
        if (cfg && cfg.code) {
            engine.start(cfg);
        }
    } catch (_) {}
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootSeasonalOverlay, { once: true });
} else {
    bootSeasonalOverlay();
}
document.addEventListener("turbo:load", bootSeasonalOverlay);
