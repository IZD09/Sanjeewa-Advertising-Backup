import { BubbleMover } from './BubbleMover.js';
import { ClockBox } from './ClockBox.js';
import { BackgroundController } from './BackgroundController.js';

const STORAGE_KEY = 'ory_login_screensaver_active';

/**
 * Main login screensaver lifecycle controller.
 * Coordinates idle detection, auto-logout persistence, modal safety checks,
 * ClockBox, BackgroundController, and BubbleMover.
 */
export class Screensaver {
    /**
     * @param {HTMLElement} rootEl
     */
    constructor(rootEl) {
        this.rootEl = rootEl;
        this.idleSeconds = Math.max(10, parseInt(rootEl.dataset.idleSeconds || '60', 10) || 60);
        this.startActive = rootEl.dataset.startActive === '1';

        this.clockEl = document.getElementById('orySsClock');
        this.dateEl = document.getElementById('orySsDate');
        this.timeoutBadgeEl = document.getElementById('orySsTimeoutBadge');
        this.canvasEl = document.getElementById('orySsBubblesCanvas');

        this.clockBox = new ClockBox(this.clockEl, this.dateEl);
        this.backgroundController = new BackgroundController(this.rootEl);
        this.bubbleMover = new BubbleMover(this.canvasEl, {
            orytingoLogoUrl: rootEl.dataset.orytingoLogo || '',
            shopLogoUrl: rootEl.dataset.shopLogo || '',
            shopName: rootEl.dataset.shopName || 'Sanjeewa Advertising',
        });

        this.isActive = false;
        this.shownAt = 0;
        this.idleTimerId = null;
        this._lastActivityAt = 0;

        this._boundOnActivity = () => this._handleUserActivity();
        this._boundOnWake = (event) => this._handleWakeEvent(event);
        this._boundOnVisibilityChange = () => {
            if (!document.hidden && !this.isActive) {
                this._resetIdleTimer();
            }
        };

        this._init();
    }

    /**
     * Attach listeners and determine initial screensaver state.
     */
    _init() {
        const activityEvents = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'wheel', 'pointerdown'];
        for (const evt of activityEvents) {
            window.addEventListener(evt, this._boundOnActivity, { passive: true });
        }
        document.addEventListener('visibilitychange', this._boundOnVisibilityChange);

        this.rootEl.addEventListener('click', this._boundOnWake);
        this.rootEl.addEventListener('touchstart', this._boundOnWake, { passive: true });
        window.addEventListener('keydown', this._boundOnWake);

        let shouldStartActive = this.startActive;
        try {
            if (window.sessionStorage.getItem(STORAGE_KEY) === '1') {
                shouldStartActive = true;
            }
        } catch {
            // Ignore storage access errors in restricted contexts
        }

        if (shouldStartActive) {
            this.show();
        } else {
            this.hide(false);
        }
    }

    /**
     * Check whether blocking auth/license modals are currently open.
     * @returns {boolean}
     */
    _hasBlockingModalOpen() {
        const licenseModal = document.getElementById('orytingoLicenseModal');
        const forgotModal = document.getElementById('oryForgotPasswordModal');
        return Boolean(
            (licenseModal && licenseModal.classList.contains('is-open')) ||
            (forgotModal && forgotModal.classList.contains('is-open'))
        );
    }

    /**
     * Reset idle countdown on user interaction while screensaver is hidden.
     */
    _handleUserActivity() {
        if (this.isActive) return;
        const now = Date.now();
        if (now - this._lastActivityAt < 250) return;
        this._lastActivityAt = now;
        this._resetIdleTimer();
    }

    /**
     * Wake screensaver on tap, click, or key press after brief grace period.
     * @param {Event} event
     */
    _handleWakeEvent(event) {
        if (!this.isActive) return;
        if (Date.now() - this.shownAt < 350) return;
        if (event && event.type === 'keydown' && event.key === 'Tab') {
            // Allow wake on Tab too
        }
        this.hide(true);
    }

    /**
     * Schedule or reschedule the idle timer.
     */
    _resetIdleTimer() {
        if (this.idleTimerId !== null) {
            window.clearTimeout(this.idleTimerId);
            this.idleTimerId = null;
        }
        this.idleTimerId = window.setTimeout(() => {
            if (this._hasBlockingModalOpen()) {
                this._resetIdleTimer();
                return;
            }
            this.show();
        }, this.idleSeconds * 1000);
    }

    /**
     * Activate the screensaver overlay and start child controllers.
     */
    show() {
        if (this.idleTimerId !== null) {
            window.clearTimeout(this.idleTimerId);
            this.idleTimerId = null;
        }

        this.isActive = true;
        this.shownAt = Date.now();
        this.rootEl.classList.add('is-active');
        this.rootEl.setAttribute('aria-hidden', 'false');

        try {
            window.sessionStorage.setItem(STORAGE_KEY, '1');
        } catch {
            // Ignore storage errors
        }

        this.clockBox.start();
        this.backgroundController.start();
        this.bubbleMover.start();
    }

    /**
     * Dismiss the screensaver overlay and resume idle tracking.
     * @param {boolean} [focusInput=true]
     */
    hide(focusInput = true) {
        this.isActive = false;
        this.rootEl.classList.remove('is-active');
        this.rootEl.setAttribute('aria-hidden', 'true');

        try {
            window.sessionStorage.removeItem(STORAGE_KEY);
        } catch {
            // Ignore storage errors
        }

        this.clockBox.stop();
        this.backgroundController.stop();
        this.bubbleMover.stop();
        this._resetIdleTimer();

        if (focusInput) {
            const firstInput = document.querySelector('input[name="email"], input[name="username"], input[type="text"], input[type="password"]');
            if (firstInput && typeof firstInput.focus === 'function') {
                window.setTimeout(() => firstInput.focus(), 120);
            }
        }
    }

    /**
     * Tear down timers and event listeners.
     */
    destroy() {
        if (this.idleTimerId !== null) {
            window.clearTimeout(this.idleTimerId);
            this.idleTimerId = null;
        }

        const activityEvents = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'wheel', 'pointerdown'];
        for (const evt of activityEvents) {
            window.removeEventListener(evt, this._boundOnActivity);
        }
        document.removeEventListener('visibilitychange', this._boundOnVisibilityChange);
        this.rootEl.removeEventListener('click', this._boundOnWake);
        this.rootEl.removeEventListener('touchstart', this._boundOnWake);
        window.removeEventListener('keydown', this._boundOnWake);

        this.clockBox.stop();
        this.backgroundController.stop();
        this.bubbleMover.stop();
    }
}
