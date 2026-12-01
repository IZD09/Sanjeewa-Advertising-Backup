/**
 * Orytingo License Payment Grace Period Countdown Banner Component
 * Sanjeewa Advertising Printing Shop Management System
 *
 * Updates all live grace-period countdown banners every second and redirects
 * to the system-locked screen automatically when the grace period expires.
 */

"use strict";

export class LicenseCountdownBannerComponent {
  constructor() {
    this.intervalId = null;
    this.isRedirecting = false;
    this.tick = this.tick.bind(this);
    this.init();
  }

  init() {
    this.tick();
    if (!this.intervalId) {
      this.intervalId = window.setInterval(this.tick, 1000);
    }
  }

  pad(value) {
    return value < 10 ? `0${value}` : String(value);
  }

  formatRemaining(diffSec) {
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;
    return `${days}d ${this.pad(hours)}h ${this.pad(mins)}m ${this.pad(secs)}s`;
  }

  tick() {
    const nodes = document.querySelectorAll("[data-ory-license-countdown]");
    if (!nodes.length) {
      return;
    }

    const nowMs = Date.now();
    nodes.forEach((el) => {
      const lockIso = el.getAttribute("data-lock-at");
      if (!lockIso) {
        return;
      }

      const lockMs = Date.parse(lockIso);
      if (Number.isNaN(lockMs)) {
        return;
      }

      const diffSec = Math.max(0, Math.floor((lockMs - nowMs) / 1000));
      const out = el.querySelector("[data-ory-countdown-text]");
      if (out) {
        out.textContent = this.formatRemaining(diffSec);
      }

      if (diffSec === 0 && !this.isRedirecting) {
        const lockUrl = el.getAttribute("data-lock-url") || "/system-locked";
        this.isRedirecting = true;
        window.location.href = lockUrl;
      }
    });
  }
}

if (typeof window !== "undefined") {
  window.LicenseCountdownBannerComponent = LicenseCountdownBannerComponent;

  const bootLicenseCountdown = () => {
    if (!window.licenseCountdownBannerComponent) {
      window.licenseCountdownBannerComponent = new LicenseCountdownBannerComponent();
    } else {
      window.licenseCountdownBannerComponent.tick();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootLicenseCountdown);
  } else {
    bootLicenseCountdown();
  }
  document.addEventListener("turbo:load", bootLicenseCountdown);
}
