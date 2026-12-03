/**
 * Single soap bubble entity and Canvas 2D renderer.
 * Supports 4 variants:
 *  1. normal        - translucent iridescent soap bubble
 *  2. orytingo_text - Orytingo brand name bubble
 *  3. orytingo_logo - Orytingo emblem bubble (sprite or vector fallback)
 *  4. shop_logo     - Settings-configured Shop Logo bubble (circular clip or initials fallback)
 */
export class Bubble {
    /**
     * @param {Object} options
     * @param {number} options.x
     * @param {number} options.y
     * @param {number} options.vx
     * @param {number} options.vy
     * @param {number} options.r
     * @param {'normal'|'orytingo_text'|'orytingo_logo'|'shop_logo'} options.variant
     * @param {number} [options.hue]
     * @param {number} [options.hueSpeed]
     * @param {number} [options.phase]
     * @param {string} [options.shopName]
     */
    constructor({
        x,
        y,
        vx,
        vy,
        r,
        variant = 'normal',
        hue = Math.random() * 360,
        hueSpeed = (Math.random() * 0.35 + 0.15) * (Math.random() < 0.5 ? 1 : -1),
        phase = Math.random() * Math.PI * 2,
        shopName = 'Sanjeewa Advertising',
    }) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.r = r;
        this.mass = r * r;
        this.variant = variant;
        this.hue = hue;
        this.hueSpeed = hueSpeed;
        this.phase = phase;
        this.wobbleAmp = 0;
        this.wobblePhase = 0;
        this.wobbleAngle = 0;
        this.shopName = shopName || 'Sanjeewa Advertising';
    }

    /**
     * Trigger a subtle soap-bubble squash-and-stretch oscillation on impact.
     * @param {number} [strength=0.06]
     * @param {number} [angle=0]
     */
    triggerJelly(strength = 0.06, angle = 0) {
        this.wobbleAmp = Math.min(0.095, Math.max(this.wobbleAmp, strength));
        this.wobbleAngle = angle;
        this.wobblePhase = 0;
    }

    /**
     * Advance bubble position and color phase.
     * @param {number} dtNormalized - Normalized frame delta (1.0 ~= 60fps)
     * @param {number} width - Canvas logical width
     * @param {number} height - Canvas logical height
     */
    update(dtNormalized, width, height) {
        this.phase += 0.02 * dtNormalized;
        this.hue = (this.hue + this.hueSpeed * dtNormalized + 360) % 360;

        if (this.wobbleAmp > 0.001) {
            this.wobblePhase += 0.24 * dtNormalized;
            this.wobbleAmp *= Math.pow(0.94, dtNormalized);
            if (this.wobbleAmp < 0.0015) {
                this.wobbleAmp = 0;
            }
        }

        // Subtle organic drift
        this.vx += Math.cos(this.phase * 0.7) * 0.004 * dtNormalized;
        this.vy += Math.sin(this.phase * 0.9) * 0.004 * dtNormalized;

        // Clamp max speed to keep motion calm and ambient
        const speed = Math.hypot(this.vx, this.vy);
        const maxSpeed = 1.25;
        if (speed > maxSpeed) {
            const scale = maxSpeed / speed;
            this.vx *= scale;
            this.vy *= scale;
        }

        this.x += this.vx * dtNormalized;
        this.y += this.vy * dtNormalized;

        // Bounce cleanly off viewport edges with subtle soap-bubble squish
        if (this.x - this.r < 0) {
            this.x = this.r;
            this.vx = Math.abs(this.vx);
            this.triggerJelly(Math.min(0.075, 0.025 + Math.abs(this.vx) * 0.045), 0);
        } else if (this.x + this.r > width) {
            this.x = width - this.r;
            this.vx = -Math.abs(this.vx);
            this.triggerJelly(Math.min(0.075, 0.025 + Math.abs(this.vx) * 0.045), 0);
        }

        if (this.y - this.r < 0) {
            this.y = this.r;
            this.vy = Math.abs(this.vy);
            this.triggerJelly(Math.min(0.075, 0.025 + Math.abs(this.vy) * 0.045), Math.PI / 2);
        } else if (this.y + this.r > height) {
            this.y = height - this.r;
            this.vy = -Math.abs(this.vy);
            this.triggerJelly(Math.min(0.075, 0.025 + Math.abs(this.vy) * 0.045), Math.PI / 2);
        }
    }

    /**
     * Render the bubble and its inner variant content.
     * @param {CanvasRenderingContext2D} ctx
     * @param {Object} sprites
     * @param {HTMLCanvasElement|null} sprites.orytingoLogo
     * @param {HTMLImageElement|null} sprites.shopLogo
     */
    draw(ctx, sprites = {}) {
        const { x, y, r, hue } = this;
        const ambientWobble = Math.sin(this.phase) * 0.01;
        const jellyWobble = this.wobbleAmp > 0 ? -Math.cos(this.wobblePhase) * this.wobbleAmp : 0;
        const totalSquish = ambientWobble + jellyWobble;
        const scaleX = 1 + totalSquish;
        const scaleY = 1 - totalSquish;
        const angle = this.wobbleAmp > 0 ? this.wobbleAngle : 0;

        ctx.save();
        ctx.translate(x, y);

        // Apply squish along impact axis while keeping inner logos/text upright
        if (angle !== 0) ctx.rotate(angle);
        ctx.scale(scaleX, scaleY);
        if (angle !== 0) ctx.rotate(-angle);

        // 1. Subtle interior radial tint
        const fillGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
        fillGrad.addColorStop(0, `hsla(${hue}, 80%, 80%, 0.06)`);
        fillGrad.addColorStop(0.65, `hsla(${(hue + 55) % 360}, 75%, 65%, 0.08)`);
        fillGrad.addColorStop(1, `hsla(${(hue + 140) % 360}, 85%, 70%, 0.22)`);

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = fillGrad;
        ctx.fill();

        // 2. Variant-specific inner content (deforms naturally with the bubble)
        if (this.variant === 'orytingo_text') {
            this._drawOrytingoText(ctx, r);
        } else if (this.variant === 'orytingo_logo') {
            this._drawOrytingoLogo(ctx, r, sprites.orytingoLogo);
        } else if (this.variant === 'shop_logo') {
            this._drawShopLogo(ctx, r, sprites.shopLogo);
        }

        // 3. Iridescent soap rim
        const rimGrad = ctx.createLinearGradient(-r, -r, r, r);
        rimGrad.addColorStop(0, `hsla(${hue}, 95%, 78%, 0.65)`);
        rimGrad.addColorStop(0.35, `hsla(${(hue + 90) % 360}, 90%, 75%, 0.45)`);
        rimGrad.addColorStop(0.7, `hsla(${(hue + 185) % 360}, 95%, 74%, 0.55)`);
        rimGrad.addColorStop(1, `hsla(${(hue + 280) % 360}, 90%, 80%, 0.68)`);

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.lineWidth = Math.max(1.1, r * 0.045);
        ctx.strokeStyle = rimGrad;
        ctx.stroke();

        // 4. Primary upper-left specular highlight
        ctx.save();
        ctx.rotate(-Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(-r * 0.36, -r * 0.14, r * 0.24, r * 0.11, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.fill();
        ctx.restore();

        // 5. Secondary lower-right reflection dot
        ctx.beginPath();
        ctx.arc(r * 0.42, r * 0.42, Math.max(1.5, r * 0.065), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.fill();

        ctx.restore();
    }

    /**
     * Draw "Orytingo" brand name inside bubble.
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} r
     */
    _drawOrytingoText(ctx, r) {
        const fontSize = Math.max(8, Math.round(r * 0.31));
        ctx.save();
        ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", "Inter", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(15, 23, 42, 0.75)';
        ctx.shadowBlur = 6;
        ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
        ctx.fillText('Orytingo', 0, 0);
        ctx.restore();
    }

    /**
     * Draw Orytingo emblem sprite (or clean vector fallback).
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} r
     * @param {HTMLCanvasElement|null} sprite
     */
    _drawOrytingoLogo(ctx, r, sprite) {
        ctx.save();
        if (sprite && sprite.width > 0 && sprite.height > 0) {
            const maxDim = r * 1.15;
            const aspect = sprite.width / sprite.height;
            const drawW = aspect >= 1 ? maxDim : maxDim * aspect;
            const drawH = aspect >= 1 ? maxDim / aspect : maxDim;

            ctx.beginPath();
            ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2);
            ctx.clip();
            ctx.globalAlpha = 0.88;
            ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
        } else {
            // Vector geometric emblem fallback
            ctx.globalAlpha = 0.85;
            ctx.lineWidth = Math.max(1.6, r * 0.08);
            ctx.strokeStyle = 'rgba(96, 165, 250, 0.9)';
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = 'rgba(249, 115, 22, 0.9)';
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    /**
     * Draw Settings-configured Shop Logo inside a clean circular clip,
     * falling back to shop initials if no logo image is available.
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} r
     * @param {HTMLImageElement|null} img
     */
    _drawShopLogo(ctx, r, img) {
        ctx.save();
        if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
            const clipRadius = r * 0.72;
            ctx.beginPath();
            ctx.arc(0, 0, clipRadius, 0, Math.PI * 2);
            ctx.clip();

            // Soft translucent backing so dark logos stay subtly visible on dark ambient gradients
            ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
            ctx.fillRect(-clipRadius, -clipRadius, clipRadius * 2, clipRadius * 2);

            const boxSize = clipRadius * 1.85;
            const aspect = img.naturalWidth / img.naturalHeight;
            const drawW = aspect >= 1 ? boxSize : boxSize * aspect;
            const drawH = aspect >= 1 ? boxSize / aspect : boxSize;

            ctx.globalAlpha = 0.45;
            ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        } else {
            // Initials fallback when shop logo is unset or still loading
            const initials = this._getShopInitials(this.shopName);
            const fontSize = Math.max(9, Math.round(r * 0.42));
            ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", "Inter", system-ui, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = 'rgba(248, 250, 252, 0.5)';
            ctx.fillText(initials, 0, 1);
        }
        ctx.restore();
    }

    /**
     * Extract up to 2 initials from the configured shop name.
     * @param {string} name
     * @returns {string}
     */
    _getShopInitials(name) {
        const parts = String(name || 'SA')
            .trim()
            .split(/\s+/)
            .filter(Boolean);
        if (parts.length === 0) return 'SA';
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
}
