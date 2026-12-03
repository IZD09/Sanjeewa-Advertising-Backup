import { Bubble } from './Bubble.js';

/**
 * Manages the soap bubble population, sprite preparation, 2D elastic
 * circle-to-circle collisions, and the requestAnimationFrame render loop.
 */
export class BubbleMover {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {Object} [options]
     * @param {string} [options.orytingoLogoUrl]
     * @param {string} [options.shopLogoUrl]
     * @param {string} [options.shopName]
     */
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.ctx = canvas ? canvas.getContext('2d') : null;
        this.orytingoLogoUrl = options.orytingoLogoUrl || '';
        this.shopLogoUrl = options.shopLogoUrl || '';
        this.shopName = options.shopName || 'Sanjeewa Advertising';

        this.bubbles = [];
        this.rafId = null;
        this.lastFrameTime = 0;
        this.width = 0;
        this.height = 0;
        this.isRunning = false;

        this.sprites = {
            orytingoLogo: null,
            shopLogo: null,
        };

        this._boundResize = () => this.resize();
        this._loadSprites();
    }

    /**
     * Preload and prepare both Orytingo and Shop logo sprites.
     */
    _loadSprites() {
        if (this.orytingoLogoUrl) {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                this.sprites.orytingoLogo = this._prepareOrytingoLogoSprite(img);
            };
            img.src = this.orytingoLogoUrl;
        }

        if (this.shopLogoUrl) {
            const shopImg = new Image();
            shopImg.crossOrigin = 'anonymous';
            shopImg.onload = () => {
                this.sprites.shopLogo = shopImg;
            };
            shopImg.onerror = () => {
                this.sprites.shopLogo = null;
            };
            shopImg.src = this.shopLogoUrl;
        }
    }

    /**
     * Remove black background and crop the upper 56% emblem of orytingo_logo.jpg.
     * @param {HTMLImageElement} img
     * @returns {HTMLCanvasElement|null}
     */
    _prepareOrytingoLogoSprite(img) {
        try {
            const cropW = img.naturalWidth;
            const cropH = Math.max(1, Math.round(img.naturalHeight * 0.56));
            const offscreen = document.createElement('canvas');
            offscreen.width = cropW;
            offscreen.height = cropH;

            const octx = offscreen.getContext('2d');
            if (!octx) return null;

            octx.drawImage(img, 0, 0, cropW, cropH, 0, 0, cropW, cropH);
            const imageData = octx.getImageData(0, 0, cropW, cropH);
            const data = imageData.data;

            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                const lum = Math.max(r, g, b);

                if (lum < 22) {
                    data[i + 3] = 0;
                } else if (lum < 75) {
                    const alpha = (lum - 22) / (75 - 22);
                    data[i] = Math.min(255, Math.round(r / Math.max(alpha, 0.2)));
                    data[i + 1] = Math.min(255, Math.round(g / Math.max(alpha, 0.2)));
                    data[i + 2] = Math.min(255, Math.round(b / Math.max(alpha, 0.2)));
                    data[i + 3] = Math.round(alpha * 255);
                }
            }

            octx.putImageData(imageData, 0, 0);
            return offscreen;
        } catch {
            return null;
        }
    }

    /**
     * Resize the canvas to match the viewport with DPR crispness and re-seed if needed.
     */
    resize() {
        if (!this.canvas || !this.ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = window.innerWidth || document.documentElement.clientWidth || 1280;
        const height = window.innerHeight || document.documentElement.clientHeight || 720;

        this.width = width;
        this.height = height;

        this.canvas.width = Math.round(width * dpr);
        this.canvas.height = Math.round(height * dpr);
        this.canvas.style.width = `${width}px`;
        this.canvas.style.height = `${height}px`;

        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (this.bubbles.length === 0) {
            this._seedBubbles();
        } else {
            // Keep existing bubbles inside new bounds
            for (const b of this.bubbles) {
                b.x = Math.min(Math.max(b.r, b.x), Math.max(b.r, width - b.r));
                b.y = Math.min(Math.max(b.r, b.y), Math.max(b.r, height - b.r));
            }
        }
    }

    /**
     * Seed a higher count of smaller bubbles across all 4 variants.
     */
    _seedBubbles() {
        this.bubbles = [];
        const isCompact = this.width < 768;
        const totalCount = isCompact ? 16 : 28;
        const minR = isCompact ? 18 : 22;
        const maxR = isCompact ? 34 : 48;

        // Build balanced variant distribution:
        // ~50% normal, ~18% orytingo_text, ~16% orytingo_logo, ~16% shop_logo
        const variants = [];
        for (let i = 0; i < totalCount; i++) {
            const mod = i % 6;
            if (mod === 0) {
                variants.push('orytingo_logo');
            } else if (mod === 2) {
                variants.push('shop_logo');
            } else if (mod === 4) {
                variants.push('orytingo_text');
            } else {
                variants.push('normal');
            }
        }

        for (let i = 0; i < totalCount; i++) {
            const variant = variants[i];
            // Branded bubbles slightly larger than smallest normal ones for legibility
            const rMin = variant === 'normal' ? minR : minR + 6;
            const r = rMin + Math.random() * (maxR - rMin);

            let x = r + Math.random() * Math.max(10, this.width - r * 2);
            let y = r + Math.random() * Math.max(10, this.height - r * 2);

            // Try a few times to avoid initial overlap
            for (let attempt = 0; attempt < 25; attempt++) {
                const candidateX = r + Math.random() * Math.max(10, this.width - r * 2);
                const candidateY = r + Math.random() * Math.max(10, this.height - r * 2);
                const overlaps = this.bubbles.some((other) => {
                    const dx = candidateX - other.x;
                    const dy = candidateY - other.y;
                    return Math.hypot(dx, dy) < r + other.r + 6;
                });
                if (!overlaps) {
                    x = candidateX;
                    y = candidateY;
                    break;
                }
            }

            const angle = Math.random() * Math.PI * 2;
            const speed = 0.28 + Math.random() * 0.55;

            this.bubbles.push(
                new Bubble({
                    x,
                    y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    r,
                    variant,
                    shopName: this.shopName,
                })
            );
        }
    }

    /**
     * Resolve pairwise 2D elastic collisions between bubbles.
     */
    _resolveCollisions() {
        const count = this.bubbles.length;
        for (let i = 0; i < count; i++) {
            const a = this.bubbles[i];
            for (let j = i + 1; j < count; j++) {
                const b = this.bubbles[j];
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const dist = Math.hypot(dx, dy);
                const minDist = a.r + b.r;

                if (dist > 0 && dist < minDist) {
                    const nx = dx / dist;
                    const ny = dy / dist;
                    const overlap = minDist - dist;

                    // Separate bubbles proportionally by inverse mass
                    const totalMass = a.mass + b.mass;
                    a.x -= nx * overlap * (b.mass / totalMass);
                    a.y -= ny * overlap * (b.mass / totalMass);
                    b.x += nx * overlap * (a.mass / totalMass);
                    b.y += ny * overlap * (a.mass / totalMass);

                    // Relative velocity along normal
                    const dvx = a.vx - b.vx;
                    const dvy = a.vy - b.vy;
                    const relVel = dvx * nx + dvy * ny;

                    if (relVel > 0) {
                        const restitution = 0.94;
                        const impulse = ((1 + restitution) * relVel) / totalMass;
                        a.vx -= impulse * b.mass * nx;
                        a.vy -= impulse * b.mass * ny;
                        b.vx += impulse * a.mass * nx;
                        b.vy += impulse * a.mass * ny;

                        const impactAngle = Math.atan2(dy, dx);
                        const impactStrength = Math.min(0.095, 0.03 + relVel * 0.05);
                        a.triggerJelly(impactStrength, impactAngle);
                        b.triggerJelly(impactStrength, impactAngle);
                    }
                }
            }
        }
    }

    /**
     * Start animation loop and resize listener.
     */
    start() {
        if (this.isRunning || !this.canvas || !this.ctx) return;
        this.isRunning = true;
        this.resize();
        window.addEventListener('resize', this._boundResize);

        this.lastFrameTime = performance.now();
        const tick = (now) => {
            if (!this.isRunning) return;
            const elapsed = Math.min(48, Math.max(4, now - this.lastFrameTime));
            this.lastFrameTime = now;
            const dtNormalized = elapsed / 16.667;

            this.ctx.clearRect(0, 0, this.width, this.height);

            for (const bubble of this.bubbles) {
                bubble.update(dtNormalized, this.width, this.height);
            }
            this._resolveCollisions();
            for (const bubble of this.bubbles) {
                bubble.draw(this.ctx, this.sprites);
            }

            this.rafId = window.requestAnimationFrame(tick);
        };

        this.rafId = window.requestAnimationFrame(tick);
    }

    /**
     * Stop animation loop and clean up resize listener.
     */
    stop() {
        this.isRunning = false;
        if (this.rafId !== null) {
            window.cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        window.removeEventListener('resize', this._boundResize);
    }
}
