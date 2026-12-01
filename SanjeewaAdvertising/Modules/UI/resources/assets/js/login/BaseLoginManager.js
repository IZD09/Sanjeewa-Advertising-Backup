/**
 * SanjeewaAdvertising - Base Login Manager (Abstract/Parent OOP Class)
 *
 * Centralizes shared authentication mechanics for both Staff and Administrator portals:
 * - Dynamic copyright year updates
 * - Password visibility toggling & accessibility attributes
 * - Real-time input validation via ValidatBuilder
 * - Loading button states & status alert rendering
 * - CSRF-protected async authentication via RequestHandler
 * - Post-authentication Orytingo splash transition
 */

"use strict";

import { ValidatBuilder } from "../core/ValidatBuilder.js";
import { RequestHandler } from "../core/RequestHandler.js";
import { OrytingoLoginTransition } from "../core/OrytingoLoginTransition.js";

export class BaseLoginManager {
  /**
   * @param {Object} [options={}]
   */
  constructor(options = {}) {
    this.options = {
      ...this.getDefaultOptions(),
      ...options,
    };

    this.http = new RequestHandler();

    this.form = null;
    this.usernameInput = null;
    this.passwordInput = null;
    this.statusElement = null;
    this.submitButton = null;
    this.submitLabel = null;
    this.eyeButton = null;
    this.eyeIcon = null;
    this.yearElement = null;
    this.rememberCheckbox = null;
    this.usernameField = null;
    this.passwordField = null;
    this.licenseAgreeCheckbox = null;
    this.licenseAgreeField = null;

    this.init();
  }

  /**
   * Default configuration options (overridden by subclasses).
   * @returns {Object}
   */
  getDefaultOptions() {
    return {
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
      transitionSubtitle: "Launching workspace...",
      invalidCredentialsMessage: "Invalid username or password. Please check your credentials.",
      networkErrorMessage: "Unable to connect to sign-in service. Please try again.",
    };
  }

  /**
   * Initialize DOM references, dynamic UI state, and event listeners.
   */
  init() {
    this.initElements();
    this.updateCopyrightYear();
    this.updatePasswordEyeIcon();
    this.bindEvents();
  }

  /**
   * Query core login DOM elements (extended by subclasses if needed).
   */
  initElements() {
    const $ = (id) => (id ? document.getElementById(id) : null);

    this.form = $(this.options.formId);
    this.usernameInput = $(this.options.usernameId);
    this.passwordInput = $(this.options.passwordId);
    this.statusElement = $(this.options.statusId);
    this.submitButton = $(this.options.submitButtonId);
    this.submitLabel = $(this.options.submitLabelId);
    this.eyeButton = $(this.options.eyeButtonId);
    this.eyeIcon = $(this.options.eyeIconId);
    this.yearElement = $(this.options.yearId);
    this.rememberCheckbox = $(this.options.rememberId);
    this.usernameField = $(this.options.usernameFieldId);
    this.passwordField = $(this.options.passwordFieldId);
    this.licenseAgreeCheckbox = this.form?.querySelector("[data-license-agree-checkbox]") || null;
    this.licenseAgreeField = this.form?.querySelector("[data-license-agree-field]") || null;
  }

  /**
   * Automatically update footer copyright year.
   */
  updateCopyrightYear() {
    if (this.yearElement) {
      this.yearElement.textContent = String(new Date().getFullYear());
    }
  }

  /**
   * Attach standard login form listeners and delegate subclass-specific bindings.
   */
  bindEvents() {
    if (this.eyeButton && this.passwordInput) {
      this.eyeButton.addEventListener("click", () => this.togglePasswordVisibility());
    }

    if (this.usernameInput) {
      this.usernameInput.addEventListener("blur", () => {
        if (this.usernameInput.value) {
          this.validateUsername();
        }
      });

      this.usernameInput.addEventListener("input", () => {
        if (this.usernameField?.classList.contains("bad")) {
          this.validateUsername();
        }
      });
    }

    if (this.passwordInput) {
      if (this.options.validatePasswordOnBlur) {
        this.passwordInput.addEventListener("blur", () => {
          if (this.passwordInput.value) {
            this.validatePassword();
          }
        });
      }

      this.passwordInput.addEventListener("input", () => {
        this.updatePasswordEyeIcon();
        if (this.passwordField?.classList.contains("bad")) {
          this.validatePassword();
        }
      });
    }

    if (this.licenseAgreeCheckbox) {
      this.licenseAgreeCheckbox.addEventListener("change", () => {
        if (this.licenseAgreeField?.classList.contains("bad") || this.licenseAgreeCheckbox.checked) {
          this.validateLicenseAgreement();
        }
      });
    }

    if (this.form) {
      this.form.addEventListener("submit", (e) => this.handleSubmit(e));
    }

    this.bindExtraEvents();
  }

  /**
   * Hook for subclasses to bind extra UI controls.
   */
  bindExtraEvents() {}

  /**
   * Toggle password input between masked and plain text.
   */
  togglePasswordVisibility() {
    if (!this.passwordInput) return;

    this.passwordInput.type = this.passwordInput.type === "password" ? "text" : "password";
    this.updatePasswordEyeIcon();
  }

  /**
   * Synchronize accessibility attributes and delegate icon rendering.
   */
  updatePasswordEyeIcon() {
    if (!this.passwordInput) return;

    const isVisible = this.passwordInput.type === "text";

    if (this.eyeButton) {
      this.eyeButton.setAttribute("aria-pressed", String(isVisible));
      this.eyeButton.setAttribute(
        "aria-label",
        isVisible ? "Hide password" : "Show password"
      );
    }

    this.renderPasswordEyeIcon(isVisible);
  }

  /**
   * Polymorphic hook for updating the password toggle icon.
   * @param {boolean} _isVisible
   */
  renderPasswordEyeIcon(_isVisible) {}

  /**
   * Toggle validation error state and message on a field wrapper.
   * @param {HTMLElement|null} fieldContainer
   * @param {HTMLInputElement|null} inputElement
   * @param {boolean} isInvalid
   * @param {string|null} [errorMessage=null]
   */
  markField(fieldContainer, inputElement, isInvalid, errorMessage = null) {
    if (fieldContainer) {
      fieldContainer.classList.toggle("bad", isInvalid);
      if (isInvalid && errorMessage) {
        const errEl = fieldContainer.querySelector(".err");
        if (errEl) {
          errEl.textContent = errorMessage;
        }
      }
    }

    if (inputElement) {
      inputElement.setAttribute("aria-invalid", String(isInvalid));
    }
  }

  /**
   * Resolve custom username validation message (overridable by subclasses).
   * @param {string} _val
   * @param {Object} result
   * @returns {string}
   */
  resolveUsernameError(_val, result) {
    return result.getMessage();
  }

  /**
   * Resolve custom password validation message (overridable by subclasses).
   * @param {string} _val
   * @param {Object} result
   * @returns {string}
   */
  resolvePasswordError(_val, result) {
    return result.getMessage();
  }

  /**
   * Validate username or email field using ValidatBuilder.
   * @returns {boolean}
   */
  validateUsername() {
    if (!this.usernameInput) return true;

    const val = this.usernameInput.value.trim();
    const validator = new ValidatBuilder();

    if (val.includes("@")) {
      validator.addEmailValidator(val, "email");
    } else {
      validator.addTextValidator(val, "username", 50, this.options.minUsernameLength);
    }

    const result = validator.validate();
    const hasError = result.getStatus();
    const errorMessage = hasError ? this.resolveUsernameError(val, result) : "";

    this.markField(this.usernameField, this.usernameInput, hasError, errorMessage);
    return !hasError;
  }

  /**
   * Validate password field using ValidatBuilder.
   * @returns {boolean}
   */
  validatePassword() {
    if (!this.passwordInput) return true;

    const val = this.passwordInput.value;
    const validator = new ValidatBuilder().addPasswordValidator(
      val,
      val,
      100,
      this.options.minPasswordLength
    );

    const result = validator.validate();
    const hasError = result.getStatus();
    const errorMessage = hasError ? this.resolvePasswordError(val, result) : "";

    this.markField(this.passwordField, this.passwordInput, hasError, errorMessage);
    return !hasError;
  }

  /**
   * Validate License Agreement consent checkbox if present on the login form.
   * @returns {boolean}
   */
  validateLicenseAgreement() {
    if (!this.licenseAgreeCheckbox) return true;

    const isAgreed = Boolean(this.licenseAgreeCheckbox.checked);
    this.markField(
      this.licenseAgreeField,
      this.licenseAgreeCheckbox,
      !isAgreed,
      !isAgreed ? "Please agree to the Software License Agreement to continue." : null
    );
    return isAgreed;
  }

  /**
   * Validate all login inputs before submitting.
   * @returns {boolean}
   */
  validateForm() {
    const isUserValid = this.validateUsername();
    const isPassValid = this.validatePassword();
    const isLicenseValid = this.validateLicenseAgreement();

    if (!isUserValid || !isPassValid || !isLicenseValid) {
      if (this.options.showValidationSummaryBanner) {
        this.setStatus(
          !isLicenseValid && isUserValid && isPassValid
            ? "Please agree to the Software License Agreement to continue."
            : "Please correct the errors before submitting.",
          "error"
        );
      }
      if (this.options.focusInvalidInput) {
        if (!isUserValid) {
          this.usernameInput?.focus();
        } else if (!isPassValid) {
          this.passwordInput?.focus();
        } else {
          this.licenseAgreeCheckbox?.focus();
        }
      }
      return false;
    }

    return true;
  }

  /**
   * Toggle loading spinner and label on the submit button.
   * @param {boolean} isLoading
   * @param {string|null} [customLabel=null]
   */
  setLoading(isLoading, customLabel = null) {
    if (this.submitButton) {
      this.submitButton.disabled = isLoading;
      this.submitButton.classList.toggle("load", isLoading);
    }

    if (this.submitLabel) {
      this.submitLabel.textContent = isLoading
        ? (customLabel || this.options.loadingLabel)
        : this.options.defaultSubmitLabel;
    }
  }

  /**
   * Render status banner message.
   * @param {string} message
   * @param {"normal"|"error"|"success"} [type="error"]
   */
  setStatus(message, type = "error") {
    if (!this.statusElement) return;

    if (!message) {
      this.statusElement.className = "status";
      this.statusElement.innerHTML = "";
      return;
    }

    if (type === "error") {
      this.statusElement.className = "status show is-error";
    } else if (type === "success") {
      this.statusElement.className = "status show is-success";
    } else {
      this.statusElement.className = "status show";
    }

    if (this.options.useStatusIcons) {
      const iconClass = type === "error" ? "fa-triangle-exclamation" : "fa-circle-check";
      this.statusElement.innerHTML = "";
      const iconEl = document.createElement("i");
      iconEl.className = `fa-solid ${iconClass}`;
      const spanEl = document.createElement("span");
      spanEl.textContent = message;
      this.statusElement.appendChild(iconEl);
      this.statusElement.appendChild(document.createTextNode(" "));
      this.statusElement.appendChild(spanEl);
    } else {
      this.statusElement.textContent = message;
    }
  }

  /**
   * Clear status feedback banner.
   */
  clearStatus() {
    this.setStatus("", "normal");
  }

  /**
   * Retrieve active CSRF token from meta tag or form input.
   * @returns {string}
   */
  getCsrfToken() {
    const csrfMeta = document.querySelector('meta[name="csrf-token"]');
    const csrfInput = this.form?.querySelector('input[name="_token"]');
    return csrfMeta?.getAttribute("content") || csrfInput?.value || "";
  }

  /**
   * Extract a human-readable message from API response or thrown error.
   * @param {any} source
   * @param {string} fallback
   * @returns {string}
   */
  extractErrorMessage(source, fallback) {
    if (!source) return fallback;

    const data = source.data || source.response?.data || source;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    if (data?.errors && typeof data.errors === "object") {
      const joined = Object.values(data.errors).flat().join(" ");
      if (joined) return joined;
    }

    return source.message || fallback;
  }

  /**
   * Play Orytingo post-login splash animation and redirect to workspace.
   * @param {string} targetUrl
   * @returns {Promise<void>}
   */
  async playSuccessTransition(targetUrl) {
    await OrytingoLoginTransition.play({
      redirectUrl: targetUrl,
      subtitle: this.options.transitionSubtitle,
    });
  }

  /**
   * Evaluate successful HTTP payload. Returns `{ redirecting: boolean }` when handled.
   * Overridden by subclasses for portal-specific checks.
   *
   * @param {any} response
   * @param {string} defaultRedirectUrl
   * @returns {Promise<{ handled: boolean, redirecting: boolean }>}
   */
  async handleAuthResponse(response, defaultRedirectUrl) {
    if (response && response.success !== false) {
      const targetUrl = response?.data?.redirect_url || response?.redirect_url || defaultRedirectUrl;
      await this.playSuccessTransition(targetUrl);
      return { handled: true, redirecting: true };
    }

    return { handled: false, redirecting: false };
  }

  /**
   * Evaluate thrown HTTP error. Returns `{ handled: boolean, redirecting: boolean }`.
   * Overridden by subclasses for portal-specific error flows.
   *
   * @param {any} _err
   * @returns {Promise<{ handled: boolean, redirecting: boolean }>}
   */
  async handleAuthError(_err) {
    return { handled: false, redirecting: false };
  }

  /**
   * Template method handling form submission lifecycle.
   * @param {Event} event
   */
  async handleSubmit(event) {
    event.preventDefault();
    this.clearStatus();

    if (!this.validateForm()) {
      return;
    }

    this.setLoading(true);

    const payload = {
      username: this.usernameInput?.value.trim() || "",
      password: this.passwordInput?.value || "",
      remember: this.rememberCheckbox ? this.rememberCheckbox.checked : false,
    };

    if (this.licenseAgreeCheckbox) {
      payload.agree_license = Boolean(this.licenseAgreeCheckbox.checked);
    }

    const actionUrl = this.form?.getAttribute("action") || this.options.defaultActionUrl;
    const redirectUrl =
      this.form?.dataset?.redirect ||
      this.form?.getAttribute("data-redirect") ||
      this.options.defaultRedirectUrl;

    let isRedirecting = false;

    try {
      const response = await this.http.post(actionUrl, payload);
      const outcome = await this.handleAuthResponse(response, redirectUrl);
      isRedirecting = outcome.redirecting;

      if (!outcome.handled) {
        this.setStatus(
          this.extractErrorMessage(response, this.options.invalidCredentialsMessage),
          "error"
        );
      }
    } catch (err) {
      const errOutcome = await this.handleAuthError(err);
      isRedirecting = errOutcome.redirecting;

      if (!errOutcome.handled) {
        this.setStatus(
          this.extractErrorMessage(err, this.options.networkErrorMessage),
          "error"
        );
      }
    } finally {
      if (!isRedirecting) {
        this.setLoading(false);
      }
    }
  }
}

export default BaseLoginManager;
