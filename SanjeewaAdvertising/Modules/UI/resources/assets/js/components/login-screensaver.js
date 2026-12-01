/**
 * Orytingo Dark Ambient Login Screensaver Component
 * Sanjeewa Advertising Printing Shop Management System
 *
 * Activates immediately on auto-logout timeout or after configured idle time on
 * login pages, displays a live clock/date, and wakes only on click, tap, or keypress.
 */

"use strict";

export class LoginScreensaverComponent {
  constructor(overlayId = "orytingoScreensaver") {
    this.overlayId = overlayId;
    this.overlay = null;
    this.clockEl = null;
    this.dateEl = null;
    this.timeoutBadge = null;
    this.idleMs = 60000;
    this.isActive = false;
    this.idleTimer = null;
    this.clockInterval = null;
    this.isBound = false;

    this.handleWakeOrActivity = this.handleWakeOrActivity.bind(this);
    this.updateClock = this.updateClock.bind(this);
    this.show = this.show.bind(this);

    this.init();
  }

  init() {
    this.overlay = document.getElementById(this.overlayId);
    if (!this.overlay || this.overlay.dataset.ssBound === "1") {
      return;
    }
    this.overlay.dataset.ssBound = "1";

    const idleSeconds = parseInt(this.overlay.getAttribute("data-idle-seconds") || "60", 10);
    this.idleMs = (Number.isNaN(idleSeconds) || idleSeconds < 5 ? 60 : idleSeconds) * 1000;
    this.clockEl = document.getElementById("orySsClock");
    this.dateEl = document.getElementById("orySsDate");
    this.timeoutBadge = document.getElementById("orySsTimeoutBadge");
    this.isActive = this.overlay.getAttribute("data-start-active") === "1";

    this.restoreSessionTimeoutFlag();
    this.updateClock();

    if (!this.clockInterval) {
      this.clockInterval = window.setInterval(this.updateClock, 1000);
    }

    if (!this.isActive) {
      this.scheduleIdleTimer();
    }

    this.bindEvents();
  }

  restoreSessionTimeoutFlag() {
    try {
      if (sessionStorage.getItem("ory_screensaver_timeout") === "1") {
        sessionStorage.removeItem("ory_screensaver_timeout");
        this.isActive = true;
        this.overlay.classList.add("is-active");
        this.overlay.setAttribute("aria-hidden", "false");
        if (this.timeoutBadge) {
          this.timeoutBadge.style.display = "inline-flex";
        }
      }
    } catch (_) {}
  }

  bindEvents() {
    if (this.isBound) {
      return;
    }
    this.isBound = true;

    ["mousemove", "mousedown", "keydown", "touchstart", "scroll", "input"].forEach((evtName) => {
      document.addEventListener(evtName, this.handleWakeOrActivity, { passive: true });
    });
  }

  updateClock() {
    const now = new Date();
    if (this.clockEl) {
      this.clockEl.textContent = now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
    }
    if (this.dateEl) {
      this.dateEl.textContent = now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    }
  }

  show() {
    const licenseModal = document.getElementById("orytingoLicenseModal");
    const forgotModal = document.getElementById("oryForgotPasswordModal");
    if (
      (licenseModal && licenseModal.classList.contains("is-open")) ||
      (forgotModal && forgotModal.classList.contains("is-open"))
    ) {
      this.scheduleIdleTimer();
      return;
    }

    if (!this.overlay) {
      return;
    }

    this.isActive = true;
    this.updateClock();
    this.overlay.classList.add("is-active");
    this.overlay.setAttribute("aria-hidden", "false");
  }

  hide() {
    if (!this.isActive || !this.overlay) {
      return;
    }

    this.isActive = false;
    this.overlay.classList.remove("is-active");
    this.overlay.setAttribute("aria-hidden", "true");

    if (
      window.history &&
      window.history.replaceState &&
      (window.location.search.includes("timeout=1") || window.location.search.includes("screensaver=1"))
    ) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    this.scheduleIdleTimer();
  }

  scheduleIdleTimer() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
    }
    this.idleTimer = window.setTimeout(this.show, this.idleMs);
  }

  handleWakeOrActivity(event) {
    if (this.isActive) {
      if (event.isTrusted === false) {
        return;
      }
      if (event.type === "mousedown" || event.type === "keydown" || event.type === "touchstart") {
        this.hide();
      }
    } else {
      this.scheduleIdleTimer();
    }
  }
}

if (typeof window !== "undefined") {
  window.LoginScreensaverComponent = LoginScreensaverComponent;

  const bootLoginScreensaver = () => {
    const overlay = document.getElementById("orytingoScreensaver");
    if (!overlay) {
      return;
    }
    if (!window.loginScreensaverComponent) {
      window.loginScreensaverComponent = new LoginScreensaverComponent();
    } else {
      window.loginScreensaverComponent.init();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootLoginScreensaver);
  } else {
    bootLoginScreensaver();
  }
  document.addEventListener("turbo:load", bootLoginScreensaver);
}
