"use strict";

import { BaseSeasonalAnimation } from "./BaseSeasonalAnimation.js";

/**
 * VesakLanternsAnimation (code: vesak_lanterns)
 * Warm glowing octagonal Vesak lanterns drifting upward with gentle swaying tassels.
 */
export class VesakLanternsAnimation extends BaseSeasonalAnimation {
    static code = "vesak_lanterns";

    seedParticles() {
        const palette = this.config?.palette || ["#fde047", "#fb923c", "#f43f5e", "#38bdf8", "#ffffff"];
        const mult = this.intensityMultiplier();
        const count = Math.max(8, Math.round(16 * mult));
        const speedScale = Number(this.config?.speed || 1.0);

        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: 10 + Math.random() * 12,
                vy: -(12 + Math.random() * 22) * speedScale,
                swayPhase: Math.random() * Math.PI * 2,
                swayAmp: 12 + Math.random() * 18,
                color: palette[i % palette.length],
                alpha: 0.5 + Math.random() * 0.35,
            });
        }
    }

    update(dt) {
        for (const p of this.particles) {
            p.swayPhase += 0.9 * dt;
            p.y += p.vy * dt;

            if (p.y < -p.size * 3) {
                p.y = this.height + p.size * 2;
                p.x = Math.random() * this.width;
            }
        }
    }

    draw(ctx) {
        for (const p of this.particles) {
            const drawX = p.x + Math.sin(p.swayPhase) * p.swayAmp;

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
            ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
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
}

export default VesakLanternsAnimation;
