/**
 * Smoothly cycles the screensaver's ambient dark background and floating
 * glow orbs through curated high-contrast palettes.
 */
export class BackgroundController {
    /**
     * @param {HTMLElement|null} rootEl
     * @param {Object} [options]
     * @param {number} [options.intervalMs=9000]
     */
    constructor(rootEl, options = {}) {
        this.rootEl = rootEl;
        this.intervalMs = options.intervalMs || 9000;
        this.orbBlue = rootEl ? rootEl.querySelector('.ory-ss-orb.orb-blue') : null;
        this.orbOrange = rootEl ? rootEl.querySelector('.ory-ss-orb.orb-orange') : null;

        this.palettes = [
            {
                bgTint: 'rgba(37, 99, 235, 0.16)',
                orbA: '#2563eb',
                orbB: '#f97316',
            },
            {
                bgTint: 'rgba(13, 148, 136, 0.18)',
                orbA: '#0d9488',
                orbB: '#38bdf8',
            },
            {
                bgTint: 'rgba(124, 58, 237, 0.17)',
                orbA: '#7c3aed',
                orbB: '#ec4899',
            },
            {
                bgTint: 'rgba(5, 150, 105, 0.17)',
                orbA: '#059669',
                orbB: '#eab308',
            },
            {
                bgTint: 'rgba(225, 29, 72, 0.15)',
                orbA: '#e11d48',
                orbB: '#f59e0b',
            },
        ];

        this.index = 0;
        this.intervalId = null;
    }

    /**
     * Apply a palette by index with CSS transitions handling smooth blending.
     * @param {number} idx
     */
    applyPalette(idx) {
        if (!this.rootEl) return;
        const palette = this.palettes[idx % this.palettes.length];
        this.rootEl.style.setProperty('--ory-ss-bg-tint', palette.bgTint);

        if (this.orbBlue) {
            this.orbBlue.style.background = palette.orbA;
        }
        if (this.orbOrange) {
            this.orbOrange.style.background = palette.orbB;
        }
    }

    /**
     * Start cycling ambient background colors.
     */
    start() {
        this.applyPalette(this.index);
        if (this.intervalId !== null) return;

        this.intervalId = window.setInterval(() => {
            this.index = (this.index + 1) % this.palettes.length;
            this.applyPalette(this.index);
        }, this.intervalMs);
    }

    /**
     * Stop color cycling.
     */
    stop() {
        if (this.intervalId !== null) {
            window.clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }
}
