"use strict";

/**
 * SeasonalAnimationEngine
 * Manages the full-viewport non-blocking Canvas overlay, animation registry,
 * requestAnimationFrame loop, DPR scaling, and visibility auto-pause.
 */
export class SeasonalAnimationEngine {
    constructor(initialRegistry = {}) {
        this.registry = new Map();
        this.canvas = null;
        this.ctx = null;
        this.rafId = null;
        this.activeAnimation = null;
        this.width = 0;
        this.height = 0;
        this.lastFrame = 0;
        this.boundResize = () => this.resize();
        this.boundVisibility = () => this.handleVisibility();

        Object.entries(initialRegistry).forEach(([code, AnimationClass]) => {
            this.register(code, AnimationClass);
        });
    }

    /**
     * Register a seasonal animation class by its unique code.
     *
     * @param {string} code
     * @param {typeof import('./BaseSeasonalAnimation.js').BaseSeasonalAnimation} AnimationClass
     */
    register(code, AnimationClass) {
        if (code && typeof AnimationClass === "function") {
            this.registry.set(code, AnimationClass);
        }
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

        if (this.activeAnimation) {
            this.activeAnimation.resize(this.width, this.height);
        }
    }

    handleVisibility() {
        if (!this.activeAnimation) return;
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

    start(animationConfig) {
        if (!animationConfig || !animationConfig.code) return;

        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        const AnimationClass = this.registry.get(animationConfig.code);
        if (!AnimationClass) {
            return;
        }

        this.stop();
        this.ensureCanvas();

        this.activeAnimation = new AnimationClass(animationConfig);
        this.activeAnimation.init(this.width, this.height);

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

        if (this.activeAnimation) {
            this.activeAnimation.destroy();
            this.activeAnimation = null;
        }

        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
        this.canvas = null;
        this.ctx = null;
    }

    tick(ts) {
        if (!this.activeAnimation || !this.ctx) return;

        const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastFrame) / 1000));
        this.lastFrame = ts;

        this.ctx.clearRect(0, 0, this.width, this.height);
        this.activeAnimation.update(dt);
        this.activeAnimation.draw(this.ctx);

        this.rafId = requestAnimationFrame((nextTs) => this.tick(nextTs));
    }
}

export default SeasonalAnimationEngine;
