"use strict";

/**
 * BaseSeasonalAnimation
 * Shared contract and utility helpers for all seasonal animation objects.
 */
export class BaseSeasonalAnimation {
    /**
     * @param {Object} options
     * @param {string} [options.code]
     * @param {string} [options.intensity]
     * @param {Object} [options.config]
     */
    constructor(options = {}) {
        this.code = options.code || "base";
        this.intensity = options.intensity || "medium";
        this.config = options.config || {};
        this.width = 0;
        this.height = 0;
        this.particles = [];
    }

    /**
     * Compute responsive particle density multiplier based on intensity & viewport width.
     *
     * @returns {number}
     */
    intensityMultiplier() {
        const isSmall = typeof window !== "undefined" && window.innerWidth < 768;
        const base = this.intensity === "high" ? 1.45 : this.intensity === "low" ? 0.55 : 1.0;
        return isSmall ? base * 0.65 : base;
    }

    /**
     * Initialize animation particles for the given viewport dimensions.
     *
     * @param {number} width
     * @param {number} height
     */
    init(width, height) {
        this.width = width;
        this.height = height;
        this.particles = [];
        this.seedParticles();
    }

    /**
     * Handle viewport resize while keeping existing particles smoothly bounded.
     *
     * @param {number} width
     * @param {number} height
     */
    resize(width, height) {
        this.width = width;
        this.height = height;
    }

    /**
     * Populate initial particle state. Subclasses override this method.
     */
    seedParticles() {}

    /**
     * Advance particle physics by dt seconds. Subclasses override this method.
     *
     * @param {number} _dt
     */
    update(_dt) {}

    /**
     * Render the current frame to the 2D canvas context. Subclasses override this method.
     *
     * @param {CanvasRenderingContext2D} _ctx
     */
    draw(_ctx) {}

    /**
     * Clean up internal state when the animation stops.
     */
    destroy() {
        this.particles = [];
    }
}

export default BaseSeasonalAnimation;
