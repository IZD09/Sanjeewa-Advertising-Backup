/**
 * Orytingo Software Lease Agreement Modal Component
 * Sanjeewa Advertising Printing Shop Management System
 *
 * Manages opening/closing the Lease Agreement modal, backdrop/Escape dismissal,
 * and syncing the login page consent checkbox on "I Agree".
 */

"use strict";

export class LeaseAgreementModalComponent {
  constructor(modalId = "orytingoLeaseModal") {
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
    document.querySelectorAll("[data-lease-agree-checkbox]").forEach((checkbox) => {
      checkbox.checked = true;
      checkbox.dispatchEvent(new Event("change", { bubbles: true }));
    });
    this.close();
  }

  handleDocumentClick(event) {
    const openTrigger = event.target.closest("[data-open-lease-modal]");
    if (openTrigger) {
      event.preventDefault();
      this.open();
      return;
    }

    const modal = this.modal;
    if (!modal) {
      return;
    }

    if (event.target.closest("[data-close-lease-modal]")) {
      this.close();
      return;
    }

    if (event.target.closest("[data-agree-lease-modal]")) {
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
  window.LeaseAgreementModalComponent = LeaseAgreementModalComponent;

  const bootLeaseModal = () => {
    if (!window.leaseAgreementModalComponent) {
      window.leaseAgreementModalComponent = new LeaseAgreementModalComponent();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootLeaseModal);
  } else {
    bootLeaseModal();
  }
  document.addEventListener("turbo:load", bootLeaseModal);
}
