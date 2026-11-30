/**
 * Staff Forgot Password (Admin-Approved One-Time Reset Code) Modal Component
 * Sanjeewa Advertising Printing Shop Management System
 *
 * Handles opening/closing the forgot-password modal, switching between
 * Step 1 (Request Reset Code) and Step 2 (Enter 6-Digit Code & New Password),
 * and communicating with backend endpoints.
 */

"use strict";

export class ForgotPasswordModalComponent {
  constructor(modalId = "oryForgotPasswordModal") {
    this.modalId = modalId;
    this.isBound = false;

    this.handleDocumentClick = this.handleDocumentClick.bind(this);
    this.handleDocumentKeydown = this.handleDocumentKeydown.bind(this);
    this.handleRequestSubmit = this.handleRequestSubmit.bind(this);
    this.handleCompleteSubmit = this.handleCompleteSubmit.bind(this);
    this.handleCodeInput = this.handleCodeInput.bind(this);

    this.init();
  }

  get modal() {
    return document.getElementById(this.modalId);
  }

  init() {
    if (!this.isBound) {
      this.isBound = true;
      document.addEventListener("click", this.handleDocumentClick);
      document.addEventListener("keydown", this.handleDocumentKeydown);
    }

    const modal = this.modal;
    if (!modal || modal.dataset.fpBound === "1") {
      return;
    }
    modal.dataset.fpBound = "1";

    const reqForm = modal.querySelector("#oryFpRequestForm");
    const completeForm = modal.querySelector("#oryFpCompleteForm");
    const codeInput = modal.querySelector("#oryFpCode");

    if (reqForm) {
      reqForm.addEventListener("submit", this.handleRequestSubmit);
    }
    if (completeForm) {
      completeForm.addEventListener("submit", this.handleCompleteSubmit);
    }
    if (codeInput) {
      codeInput.addEventListener("input", this.handleCodeInput);
    }
  }

  open(defaultStep = "request") {
    const modal = this.modal;
    if (!modal) {
      return;
    }

    const loginUsername = document.getElementById("email")?.value?.trim() || "";
    if (loginUsername) {
      const reqUser = modal.querySelector("#oryFpReqUsername");
      const cmpUser = modal.querySelector("#oryFpCmpUsername");
      if (reqUser && !reqUser.value) reqUser.value = loginUsername;
      if (cmpUser && !cmpUser.value) cmpUser.value = loginUsername;
    }

    this.switchStep(defaultStep);
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  close() {
    const modal = this.modal;
    if (!modal) {
      return;
    }
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  switchStep(step) {
    const modal = this.modal;
    if (!modal) {
      return;
    }

    modal.querySelectorAll("[data-fp-step]").forEach((tab) => {
      tab.classList.toggle("is-active", tab.getAttribute("data-fp-step") === step);
    });
    modal.querySelectorAll("[data-fp-pane]").forEach((pane) => {
      pane.classList.toggle("is-active", pane.getAttribute("data-fp-pane") === step);
    });
  }

  showAlert(alertEl, message, type = "error") {
    if (!alertEl) {
      return;
    }
    alertEl.textContent = message;
    alertEl.className = `ory-fp-alert is-visible ${type === "success" ? "is-success" : "is-error"}`;
  }

  clearAlert(alertEl) {
    if (!alertEl) {
      return;
    }
    alertEl.textContent = "";
    alertEl.className = "ory-fp-alert";
  }

  getCsrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
  }

  extractErrorMessage(json, fallback) {
    if (json?.errors && typeof json.errors === "object") {
      const firstKey = Object.keys(json.errors)[0];
      if (firstKey && Array.isArray(json.errors[firstKey]) && json.errors[firstKey][0]) {
        return json.errors[firstKey][0];
      }
    }
    return json?.message || fallback;
  }

  handleCodeInput(event) {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 6);
    event.target.value = digits.length > 3 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : digits;
  }

  async handleRequestSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const modal = this.modal;
    const alertEl = modal?.querySelector("#oryFpRequestAlert");
    const submitBtn = form.querySelector('button[type="submit"]');
    const nextBtn = modal?.querySelector("#oryFpGoToCodeBtn");

    this.clearAlert(alertEl);
    if (nextBtn) nextBtn.classList.remove("is-visible");

    const username = form.querySelector("#oryFpReqUsername")?.value?.trim() || "";
    const mobile = form.querySelector("#oryFpReqMobile")?.value?.trim() || "";

    if (!username || !mobile) {
      this.showAlert(alertEl, "Please enter both your username and registered mobile number.", "error");
      return;
    }

    if (submitBtn) submitBtn.disabled = true;

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": this.getCsrfToken(),
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({ username, mobile }),
      });

      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.success === false) {
        this.showAlert(
          alertEl,
          this.extractErrorMessage(json, "Could not submit password reset request. Please check your details."),
          "error"
        );
        return;
      }

      const cmpUser = modal?.querySelector("#oryFpCmpUsername");
      if (cmpUser) cmpUser.value = username;

      this.showAlert(
        alertEl,
        json.message || "Request sent to your administrator. Ask them for your 6-digit one-time reset code.",
        "success"
      );
      if (nextBtn) nextBtn.classList.add("is-visible");
    } catch (_) {
      this.showAlert(alertEl, "Network error while sending request. Please try again.", "error");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  async handleCompleteSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const modal = this.modal;
    const alertEl = modal?.querySelector("#oryFpCompleteAlert");
    const submitBtn = form.querySelector('button[type="submit"]');

    this.clearAlert(alertEl);

    const username = form.querySelector("#oryFpCmpUsername")?.value?.trim() || "";
    const code = form.querySelector("#oryFpCode")?.value?.trim() || "";
    const password = form.querySelector("#oryFpNewPassword")?.value || "";
    const password_confirmation = form.querySelector("#oryFpConfirmPassword")?.value || "";

    if (!username || !code || !password || !password_confirmation) {
      this.showAlert(alertEl, "Please fill in all required fields.", "error");
      return;
    }

    if (password.length < 6) {
      this.showAlert(alertEl, "New password must be at least 6 characters.", "error");
      return;
    }

    if (password !== password_confirmation) {
      this.showAlert(alertEl, "New password and confirmation do not match.", "error");
      return;
    }

    if (submitBtn) submitBtn.disabled = true;

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": this.getCsrfToken(),
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({ username, code, password, password_confirmation }),
      });

      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.success === false) {
        this.showAlert(
          alertEl,
          this.extractErrorMessage(json, "Could not reset password. Please verify your 6-digit code."),
          "error"
        );
        return;
      }

      form.reset();
      this.showAlert(
        alertEl,
        json.message || "Password reset successfully! You can now sign in.",
        "success"
      );

      const loginEmailInput = document.getElementById("email");
      const loginPwInput = document.getElementById("pw");
      const loginStatus = document.getElementById("status");
      if (loginEmailInput) loginEmailInput.value = username;
      if (loginPwInput) loginPwInput.value = "";
      if (loginStatus) {
        loginStatus.textContent = "Password updated! Please sign in with your new password.";
        loginStatus.className = "status show";
      }

      window.setTimeout(() => {
        this.close();
        if (loginPwInput) loginPwInput.focus();
      }, 1400);
    } catch (_) {
      this.showAlert(alertEl, "Network error while resetting password. Please try again.", "error");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  handleDocumentClick(event) {
    const openTrigger = event.target.closest("[data-open-forgot-modal]");
    if (openTrigger) {
      event.preventDefault();
      this.open("request");
      return;
    }

    const modal = this.modal;
    if (!modal) {
      return;
    }

    const stepBtn = event.target.closest("[data-fp-step]");
    if (stepBtn && modal.contains(stepBtn)) {
      this.switchStep(stepBtn.getAttribute("data-fp-step") || "request");
      return;
    }

    if (event.target.closest("[data-fp-goto-code]")) {
      this.switchStep("complete");
      modal.querySelector("#oryFpCode")?.focus();
      return;
    }

    if (event.target.closest("[data-close-forgot-modal]") || event.target === modal) {
      this.close();
    }
  }

  handleDocumentKeydown(event) {
    const modal = this.modal;
    if (event.key === "Escape" && modal && modal.classList.contains("is-open")) {
      this.close();
    }
  }
}

if (typeof window !== "undefined") {
  window.ForgotPasswordModalComponent = ForgotPasswordModalComponent;

  const bootForgotPasswordModal = () => {
    if (!document.getElementById("oryForgotPasswordModal")) {
      return;
    }
    if (!window.forgotPasswordModalComponent) {
      window.forgotPasswordModalComponent = new ForgotPasswordModalComponent();
    } else {
      window.forgotPasswordModalComponent.init();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootForgotPasswordModal);
  } else {
    bootForgotPasswordModal();
  }
  document.addEventListener("turbo:load", bootForgotPasswordModal);
}
