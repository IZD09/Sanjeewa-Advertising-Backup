/**
 * Orytingo Seasonal Animation Overlay — Entry Point
 *
 * Delegates rendering to modular animation objects inside ./seasonal-animations/:
 * - ChristmasSnowAnimation (christmas_snow)
 * - VesakLanternsAnimation (vesak_lanterns)
 * - NewYearFireworksAnimation (new_year_fireworks)
 * - AvuruduFestiveAnimation (avurudu_festive)
 */

"use strict";

import {
    SeasonalAnimationEngine,
    SEASONAL_ANIMATION_REGISTRY,
} from "./seasonal-animations/index.js";

const engine = new SeasonalAnimationEngine(SEASONAL_ANIMATION_REGISTRY);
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
