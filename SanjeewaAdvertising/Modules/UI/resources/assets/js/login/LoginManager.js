/**
 * SanjeewaAdvertising - Staff / User Login Manager
 *
 * Extends BaseLoginManager with Staff Portal specifics:
 * - SVG password visibility eye icon
 * - Zero-permission detection & redirect to /access-restricted
 * - Admin-account portal guard notice
 * - One-click Permission Request card workflow
 */

"use strict";

import { BaseLoginManager } from "./BaseLoginManager.js";

export class LoginManager extends BaseLoginManager {
  getDefaultOptions() {
    return {
      ...super.getDefaultOptions(),
      formId: "form",
      usernameId: "email",
      passwordId: "pw",
      statusId: "status",
      submitButtonId: "go",
      submitLabelId: "lbl",
      eyeButtonId: "eye",
      eyeIconId: "eye-i",
      yearId: "yr",
      rememberId: "rem",
      usernameFieldId: "fe",
      passwordFieldId: "fp",
      minUsernameLength: 2,
      minPasswordLength: 0,
      validatePasswordOnBlur: false,
      focusInvalidInput: true,
      showValidationSummaryBanner: false,
      useStatusIcons: false,
      defaultActionUrl: "/advertising/auth/login",
      defaultRedirectUrl: "/dashboard",
      defaultSubmitLabel: "Sign in",
      loadingLabel: "Signing in…",
      transitionSubtitle: "Signing in to your workspace...",
    };
  }

  initElements() {
    super.initElements();

    const $ = (id) => document.getElementById(id);
    this.loginFormSection = $("loginFormSection");
    this.loginPermissionCard = $("loginPermissionCard");
    this.btnRequestAccess = $("btnRequestAccess");
    this.btnBackToLogin = $("btnBackToLogin");
    this.permUserId = $("permUserId");
    this.permUserName = $("permUserName");
    this.permUserAvatar = $("permUserAvatar");
    this.permUserTag = $("permUserTag");
    this.permUserStatus = $("permUserStatus");
    this.permStatus = $("permStatus");
    this.permSpin = $("permSpin");
    this.btnRequestIcon = $("btnRequestIcon");
    this.btnRequestLabel = $("btnRequestLabel");
  }

  bindExtraEvents() {
    if (this.btnRequestAccess) {
      this.btnRequestAccess.addEventListener("click", () => this.handleRequestAccess());
    }

    if (this.btnBackToLogin) {
      this.btnBackToLogin.addEventListener("click", () => this.hidePermissionCard());
    }
  }

  renderPasswordEyeIcon(isVisible) {
    if (!this.eyeIcon) return;

    this.eyeIcon.innerHTML = isVisible
      ? '<path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
      : '<path d="M3 3l18 18"/><path d="M10.600 6.100A9.700 9.700 0 0112 5c6.500 0 10 7 10 7a17 17 0 01-3.200 4M6.600 6.600A17 17 0 002 12s3.500 7 10 7c1.600 0 3-.4 4.300-1"/><path d="M9.900 9.900a3 3 0 004.200 4.200"/>';
  }

  async handleAuthResponse(data, defaultRedirectUrl) {
    if (data?.requires_permissions) {
      window.location.href = data.redirect_url || "/access-restricted";
      return { handled: true, redirecting: true };
    }

    if (data?.is_admin) {
      this.setStatus(
        data.message || "Administrators must log in via the Admin Portal at /admin/login.",
        "error"
      );
      return { handled: true, redirecting: false };
    }

    return super.handleAuthResponse(data, defaultRedirectUrl);
  }

  async handleAuthError(err) {
    if (err?.data?.requires_permissions) {
      window.location.href = err.data.redirect_url || "/access-restricted";
      return { handled: true, redirecting: true };
    }

    if (err?.data?.is_admin) {
      this.setStatus(
        err.data.message || "Administrators must log in via the Admin Portal at /admin/login.",
        "error"
      );
      return { handled: true, redirecting: false };
    }

    return { handled: false, redirecting: false };
  }

  /**
   * Display Permission Restricted card when user has 0 assigned modules.
   * @param {Object} [user={}]
   */
  showPermissionCard(user = {}) {
    if (this.loginFormSection) this.loginFormSection.style.display = "none";
    if (this.loginPermissionCard) this.loginPermissionCard.style.display = "block";

    if (this.permUserId) this.permUserId.value = user.id || "";
    if (this.permUserName) this.permUserName.textContent = user.name || user.username || "Staff Member";
    if (this.permUserAvatar) this.permUserAvatar.textContent = user.initials || "U";
    if (this.permUserTag) this.permUserTag.textContent = `@${user.username || "user"}`;
    if (this.permUserStatus) this.permUserStatus.textContent = user.status || "Active";

    if (this.btnRequestAccess) {
      this.btnRequestAccess.disabled = false;
      this.btnRequestAccess.classList.remove("sent-success");
    }
    if (this.btnRequestLabel) this.btnRequestLabel.textContent = "Request Permissions from Admin";
    if (this.btnRequestIcon) {
      this.btnRequestIcon.style.display = "inline-block";
      this.btnRequestIcon.className = "fa-solid fa-paper-plane";
    }
    if (this.permSpin) this.permSpin.style.display = "none";
    if (this.permStatus) {
      this.permStatus.className = "status";
      this.permStatus.textContent = "";
    }
  }

  /**
   * Return from Permission Restricted card back to standard login inputs.
   */
  hidePermissionCard() {
    if (this.loginPermissionCard) this.loginPermissionCard.style.display = "none";
    if (this.loginFormSection) this.loginFormSection.style.display = "block";
    if (this.passwordInput) {
      this.passwordInput.value = "";
      this.passwordInput.focus();
    }
    this.clearStatus();
  }

  /**
   * Submit one-click permission request to all Administrators.
   */
  async handleRequestAccess() {
    const userId = this.permUserId?.value;
    if (!userId) return;

    if (this.btnRequestAccess) this.btnRequestAccess.disabled = true;
    if (this.permSpin) this.permSpin.style.display = "inline-block";
    if (this.btnRequestIcon) this.btnRequestIcon.style.display = "none";
    if (this.btnRequestLabel) this.btnRequestLabel.textContent = "Sending Request…";

    try {
      const response = await this.http.post("/advertising/permissions/request", {
        user_id: parseInt(userId, 10),
      });

      if (this.btnRequestAccess) {
        this.btnRequestAccess.classList.add("sent-success");
        this.btnRequestAccess.disabled = true;
      }
      if (this.permSpin) this.permSpin.style.display = "none";
      if (this.btnRequestIcon) {
        this.btnRequestIcon.style.display = "inline-block";
        this.btnRequestIcon.className = "fa-solid fa-circle-check";
      }
      if (this.btnRequestLabel) this.btnRequestLabel.textContent = "Request Sent to Administrators!";

      if (this.permStatus) {
        this.permStatus.className = "status show is-success";
        this.permStatus.textContent =
          response?.message ||
          "Notification delivered to all Administrators. You will be able to log in once permissions are granted.";
      }
    } catch (err) {
      if (this.btnRequestAccess) this.btnRequestAccess.disabled = false;
      if (this.permSpin) this.permSpin.style.display = "none";
      if (this.btnRequestIcon) this.btnRequestIcon.style.display = "inline-block";
      if (this.btnRequestLabel) this.btnRequestLabel.textContent = "Retry Requesting Permissions";

      if (this.permStatus) {
        this.permStatus.className = "status show is-error";
        this.permStatus.textContent =
          err?.data?.message ||
          err?.message ||
          "Failed to submit permission request. Please contact your administrator directly.";
      }
    }
  }
}

export default LoginManager;
