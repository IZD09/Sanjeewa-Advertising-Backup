"use strict";

import { BaseSeasonalAnimation } from "./BaseSeasonalAnimation.js";

/**
 * ChristmasSnowAnimation (code: christmas_snow)
 * Soft multi-depth falling snowflakes with gentle wind sway and radial frost glow.
 */
export class ChristmasSnowAnimation extends BaseSeasonalAnimation {
    static code = "christmas_snow";

    seedParticles() {
        const mult = this.intensityMultiplier();
        const count = Math.max(24, Math.round(68 * mult));
        const speedScale = Number(this.config?.speed || 1.0);

        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                r: 0.7 + Math.random() * 1.7,
                vy: (20 + Math.random() * 40) * speedScale,
                vx: (Math.random() - 0.5) * 16,
                swayPhase: Math.random() * Math.PI * 2,
                swaySpeed: 0.7 + Math.random() * 1.4,
                alpha: 0.35 + Math.random() * 0.55,
            });
        }
    }

    update(dt) {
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
        }
    }

    draw(ctx) {
        for (const p of this.particles) {
            const glowRadius = p.r * 1.6;
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
            grad.addColorStop(0, `rgba(255, 255, 255, ${p.alpha})`);
            grad.addColorStop(0.55, `rgba(224, 242, 254, ${p.alpha * 0.65})`);
            grad.addColorStop(1, "rgba(255, 255, 255, 0)");

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

export default ChristmasSnowAnimation;
