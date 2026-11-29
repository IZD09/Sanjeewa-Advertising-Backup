/**
 * SanjeewaAdvertising - Administrator Login Manager
 *
 * Extends BaseLoginManager with Administrator Console specifics:
 * - Stricter identifier & security key minimum lengths
 * - FontAwesome password toggle icon switching
 * - Icon-enhanced status alert banners
 */

"use strict";

import { BaseLoginManager } from "./BaseLoginManager.js";

export class AdminLoginManager extends BaseLoginManager {
  getDefaultOptions() {
    return {
      ...super.getDefaultOptions(),
      formId: "adminLoginForm",
      usernameId: "adminUsername",
      passwordId: "adminPassword",
      statusId: "adminStatusBanner",
      submitButtonId: "adminSubmitBtn",
      submitLabelId: "adminSubmitLabel",
      eyeButtonId: "adminPasswordToggle",
      eyeIconId: null,
      rememberId: "adminRemember",
      usernameFieldId: "adminUsernameField",
      passwordFieldId: "adminPasswordField",
      yearId: "adminCopyrightYear",
      minUsernameLength: 3,
      minPasswordLength: 4,
      validatePasswordOnBlur: true,
      focusInvalidInput: true,
      showValidationSummaryBanner: true,
      useStatusIcons: true,
      defaultActionUrl: "/admin/login",
      defaultRedirectUrl: "/admin/dashboard",
      defaultSubmitLabel: "Authenticate & Enter Console",
      loadingLabel: "Verifying Credentials...",
      transitionSubtitle: "Initializing Administrator Console...",
      invalidCredentialsMessage: "Invalid administrator credentials or access denied.",
      networkErrorMessage: "Authentication failed. Please check credentials and try again.",
    };
  }

  renderPasswordEyeIcon(isVisible) {
    if (!this.eyeButton) return;

    const icon = this.eyeButton.querySelector("i");
    if (icon) {
      icon.className = isVisible ? "fa-solid fa-eye" : "fa-solid fa-eye-slash";
    }
  }

  resolveUsernameError(val) {
    return val
      ? "Admin username must be at least 3 characters."
      : "Enter your administrator username or email.";
  }

  resolvePasswordError(val) {
    return val
      ? "Password must be at least 4 characters."
      : "Enter your administrator security key.";
  }

  async handleAuthResponse(response, defaultRedirectUrl) {
    if (response && (response.success || response.status === "success" || response.data)) {
      const targetUrl = response?.data?.redirect_url || response?.redirect_url || defaultRedirectUrl;
      await this.playSuccessTransition(targetUrl);
      return { handled: true, redirecting: true };
    }

    return { handled: false, redirecting: false };
  }
}

export default AdminLoginManager;
