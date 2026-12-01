/**
 * Orytingo Software License Agreement Modal Component
 * Sanjeewa Advertising Printing Shop Management System
 *
 * Manages opening/closing the License Agreement modal, backdrop/Escape dismissal,
 * and syncing the login page consent checkbox on "I Agree".
 */

"use strict";

export class LicenseAgreementModalComponent {
  constructor(modalId = "orytingoLicenseModal") {
    this.modalId = modalId;
    this.isBound = false;
    this.handleDocumentClick = this.handleDocumentClick.bind(this);
    this.handleDocumentKeydown = this.handleDocumentKeydown.bind(this);
    this.init();
  }

  get modal() {
    return document.getElementById(this.modalId);
  }

  init() {
    if (this.isBound) {
      return;
    }
    this.isBound = true;
    document.addEventListener("click", this.handleDocumentClick);
    document.addEventListener("keydown", this.handleDocumentKeydown);
  }

  open() {
    const modal = this.modal;
    if (!modal) {
      return;
    }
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

  agreeAndClose() {
    document.querySelectorAll("[data-license-agree-checkbox]").forEach((checkbox) => {
      checkbox.checked = true;
      checkbox.dispatchEvent(new Event("change", { bubbles: true }));
    });
    this.close();
  }

  handleDocumentClick(event) {
    const openTrigger = event.target.closest("[data-open-license-modal]");
    if (openTrigger) {
      event.preventDefault();
      this.open();
      return;
    }

    const modal = this.modal;
    if (!modal) {
      return;
    }

    if (event.target.closest("[data-close-license-modal]")) {
      this.close();
      return;
    }

    if (event.target.closest("[data-agree-license-modal]")) {
      this.agreeAndClose();
      return;
    }

    if (event.target === modal) {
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
  window.LicenseAgreementModalComponent = LicenseAgreementModalComponent;

  const bootLicenseModal = () => {
    if (!window.licenseAgreementModalComponent) {
      window.licenseAgreementModalComponent = new LicenseAgreementModalComponent();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootLicenseModal);
  } else {
    bootLicenseModal();
  }
  document.addEventListener("turbo:load", bootLicenseModal);
}
