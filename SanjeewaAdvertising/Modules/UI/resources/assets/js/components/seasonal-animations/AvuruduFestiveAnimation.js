"use strict";

import { BaseSeasonalAnimation } from "./BaseSeasonalAnimation.js";

/**
 * AvuruduFestiveAnimation (code: avurudu_festive)
 * Warm golden and festive drifting floral petals for Sinhala & Tamil New Year.
 */
export class AvuruduFestiveAnimation extends BaseSeasonalAnimation {
    static code = "avurudu_festive";

    seedParticles() {
        const palette = this.config?.palette || ["#f59e0b", "#fbbf24", "#ef4444", "#fef08a"];
        const mult = this.intensityMultiplier();
        const count = Math.max(18, Math.round(42 * mult));
        const speedScale = Number(this.config?.speed || 1.0);

        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                w: 6 + Math.random() * 6,
                h: 3 + Math.random() * 3.5,
                vy: (20 + Math.random() * 34) * speedScale,
                vx: (10 + Math.random() * 18) * speedScale,
                rot: Math.random() * Math.PI * 2,
                vRot: (Math.random() - 0.5) * 2.4,
                color: palette[i % palette.length],
                alpha: 0.45 + Math.random() * 0.4,
            });
        }
    }

    update(dt) {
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
        }
    }

    draw(ctx) {
        for (const p of this.particles) {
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

export default AvuruduFestiveAnimation;
