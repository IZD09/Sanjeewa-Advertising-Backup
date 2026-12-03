/**
 * ConfirmModalHelper Component Class
 * Shared Cancel Order Confirmation Modal helper.
 * Provides both static helper utilities and instance method wrappers.
 */

"use strict";

export class ConfirmModalHelper {
  static activeConfirmHandler = null;
  static modalBound = false;

  /**
   * @param {Object} [options={}]
   */
  constructor(options = {}) {
    this.options = options;
  }

  /**
   * Close the cancel order confirmation modal and reset state.
   */
  static closeCancelModal() {
    if (typeof document === "undefined") return;
    const modal = document.getElementById("cancelOrderConfirmModal");
    if (!modal) return;

    if (document.activeElement && modal.contains(document.activeElement)) {
      document.activeElement.blur();
    }

    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    this.activeConfirmHandler = null;
  }

  /**
   * Bind DOM listeners for the cancel order confirmation modal.
   */
  static bindCancelModalEvents() {
    if (this.modalBound || typeof document === "undefined") return;
    const modal = document.getElementById("cancelOrderConfirmModal");
    if (!modal) return;

    this.modalBound = true;

    const closeBtn = document.getElementById("cancelOrderModalCloseBtn");
    const keepBtn = document.getElementById("cancelOrderModalKeepBtn");
    const confirmBtn = document.getElementById("cancelOrderModalConfirmBtn");

    const closeHandler = () => this.closeCancelModal();

    if (closeBtn) closeBtn.addEventListener("click", closeHandler);
    if (keepBtn) keepBtn.addEventListener("click", closeHandler);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        this.closeCancelModal();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) {
        this.closeCancelModal();
      }
    });

    if (confirmBtn) {
      confirmBtn.addEventListener("click", async () => {
        if (typeof this.activeConfirmHandler !== "function") {
          this.closeCancelModal();
          return;
        }

        const originalHtml = confirmBtn.innerHTML;
        confirmBtn.disabled = true;
        confirmBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Cancelling...';

        try {
          await this.activeConfirmHandler();
        } finally {
          confirmBtn.disabled = false;
          confirmBtn.innerHTML = originalHtml;
          this.closeCancelModal();
        }
      });
    }
  }

  /**
   * Open the cancel order confirmation modal.
   *
   * @param {Object} options
   * @param {string} [options.targetLabel="this order"]
   * @param {Function} options.onConfirm
   */
  static openCancelOrderModal({ targetLabel = "this order", onConfirm } = {}) {
    this.bindCancelModalEvents();

    const modal = document.getElementById("cancelOrderConfirmModal");
    const labelEl = document.getElementById("cancelOrderTargetLabel");
    if (!modal) {
      if (typeof onConfirm === "function") {
        onConfirm();
      }
      return;
    }

    if (labelEl) {
      labelEl.textContent = targetLabel;
    }

    this.activeConfirmHandler = onConfirm;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  /**
   * Open a reusable Promise-based confirmation modal.
   *
   * @param {Object} [options={}]
   * @param {string} [options.title="Confirm Action"]
   * @param {string} [options.message="Are you sure you want to proceed?"]
   * @param {string} [options.confirmText="Confirm"]
   * @param {string} [options.cancelText="Cancel"]
   * @param {"primary"|"warning"|"danger"} [options.type="primary"]
   * @returns {Promise<boolean>}
   */
  static confirm({
    title = "Confirm Action",
    message = "Are you sure you want to proceed?",
    confirmText = "Confirm",
    cancelText = "Cancel",
    type = "primary",
  } = {}) {
    if (typeof document === "undefined") {
      return Promise.resolve(false);
    }

    let modal = document.getElementById("saGenericConfirmModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "saGenericConfirmModal";
      modal.className = "trp-modal-overlay";
      modal.style.zIndex = "99999";
      modal.innerHTML = `
        <div class="trp-modal-card" style="max-width: 440px;">
          <div class="trp-modal-header">
            <h3 id="saConfirmModalTitle" style="display:flex;align-items:center;gap:8px;margin:0;"></h3>
            <button type="button" class="trp-modal-close" id="saConfirmModalCloseBtn" aria-label="Close">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          <div class="trp-modal-body">
            <p id="saConfirmModalMessage" style="margin:0;font-size:13.5px;line-height:1.55;color:var(--text, #1e293b);"></p>
          </div>
          <div class="trp-modal-footer">
            <button type="button" class="ant-btn ant-btn-default" id="saConfirmModalCancelBtn">Cancel</button>
            <button type="button" class="ant-btn ant-btn-primary" id="saConfirmModalOkBtn">Confirm</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    const titleEl = document.getElementById("saConfirmModalTitle");
    const msgEl = document.getElementById("saConfirmModalMessage");
    const cancelBtn = document.getElementById("saConfirmModalCancelBtn");
    const okBtn = document.getElementById("saConfirmModalOkBtn");
    const closeBtn = document.getElementById("saConfirmModalCloseBtn");

    const colorMap = {
      danger: { color: "#ef4444", icon: "fa-triangle-exclamation" },
      warning: { color: "#d97706", icon: "fa-screwdriver-wrench" },
      primary: { color: "#1677ff", icon: "fa-circle-check" },
    };
    const cfg = colorMap[type] || colorMap.primary;

    if (titleEl) {
      titleEl.innerHTML = `<i class="fa-solid ${cfg.icon}" style="color:${cfg.color};"></i><span></span>`;
      const span = titleEl.querySelector("span");
      if (span) span.textContent = title;
    }
    if (msgEl) msgEl.textContent = message;
    if (cancelBtn) cancelBtn.textContent = cancelText;
    if (okBtn) {
      okBtn.textContent = confirmText;
      okBtn.style.background = cfg.color;
      okBtn.style.borderColor = cfg.color;
      okBtn.style.color = "#ffffff";
    }

    return new Promise((resolve) => {
      let settled = false;

      const finish = (result) => {
        if (settled) return;
        settled = true;
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
        okBtn?.removeEventListener("click", onOk);
        cancelBtn?.removeEventListener("click", onCancel);
        closeBtn?.removeEventListener("click", onCancel);
        modal.removeEventListener("click", onBackdrop);
        document.removeEventListener("keydown", onKeydown);
        resolve(result);
      };

      const onOk = () => finish(true);
      const onCancel = () => finish(false);
      const onBackdrop = (e) => {
        if (e.target === modal) finish(false);
      };
      const onKeydown = (e) => {
        if (e.key === "Escape") finish(false);
      };

      okBtn?.addEventListener("click", onOk);
      cancelBtn?.addEventListener("click", onCancel);
      closeBtn?.addEventListener("click", onCancel);
      modal.addEventListener("click", onBackdrop);
      document.addEventListener("keydown", onKeydown);

      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    });
  }

  // --- Instance Method Wrappers for Flexible OOP Usage ---

  closeCancelModal() {
    ConfirmModalHelper.closeCancelModal();
  }

  openCancelOrderModal(options = {}) {
    ConfirmModalHelper.openCancelOrderModal(options);
  }
}

export const openCancelOrderModal = (...args) => ConfirmModalHelper.openCancelOrderModal(...args);
export const closeCancelModal = (...args) => ConfirmModalHelper.closeCancelModal(...args);

export default ConfirmModalHelper;
