/**
 * Manages the live time and date display box inside the screensaver.
 */
export class ClockBox {
    /**
     * @param {HTMLElement|null} clockEl
     * @param {HTMLElement|null} dateEl
     */
    constructor(clockEl, dateEl) {
        this.clockEl = clockEl;
        this.dateEl = dateEl;
        this.intervalId = null;
    }

    /**
     * Update the clock and date DOM elements immediately.
     */
    render() {
        const now = new Date();

        if (this.clockEl) {
            this.clockEl.textContent = now.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            });
        }

        if (this.dateEl) {
            this.dateEl.textContent = now.toLocaleDateString([], {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
            });
        }
    }

    /**
     * Start updating every second.
     */
    start() {
        this.render();
        if (this.intervalId !== null) return;
        this.intervalId = window.setInterval(() => this.render(), 1000);
    }

    /**
     * Stop the clock interval.
     */
    stop() {
        if (this.intervalId !== null) {
            window.clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }
}
