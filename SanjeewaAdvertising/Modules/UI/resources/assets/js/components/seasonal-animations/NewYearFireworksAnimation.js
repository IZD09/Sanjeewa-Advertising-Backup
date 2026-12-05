"use strict";

import { BaseSeasonalAnimation } from "./BaseSeasonalAnimation.js";

/**
 * NewYearFireworksAnimation (code: new_year_fireworks)
 * Celebratory soft fireworks bursts with fading radial sparks and gravity.
 */
export class NewYearFireworksAnimation extends BaseSeasonalAnimation {
    static code = "new_year_fireworks";

    seedParticles() {
        this.nextBurstIn = 0.25;
    }

    spawnBurst() {
        const palette = this.config?.palette || ["#facc15", "#38bdf8", "#f472b6", "#a78bfa", "#34d399"];
        const cx = this.width * (0.15 + Math.random() * 0.7);
        const cy = this.height * (0.12 + Math.random() * 0.42);
        const color = palette[Math.floor(Math.random() * palette.length)];
        const mult = this.intensityMultiplier();
        const count = Math.max(18, Math.round(28 * mult));

        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
            const speed = 55 + Math.random() * 115;
            this.particles.push({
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

    update(dt) {
        this.nextBurstIn = (this.nextBurstIn ?? 0.4) - dt;
        if (this.nextBurstIn <= 0) {
            this.spawnBurst();
            const mult = this.intensityMultiplier();
            this.nextBurstIn = Math.max(0.55, (1.65 / mult) * (0.65 + Math.random() * 0.7));
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const b = this.particles[i];
            b.life -= b.decay * dt;
            if (b.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            b.vy += 65 * dt;
            b.vx *= 0.985;
            b.vy *= 0.985;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
        }
    }

    draw(ctx) {
        for (const b of this.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, b.life * 0.85);
            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.size * b.life, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
}

export default NewYearFireworksAnimation;
