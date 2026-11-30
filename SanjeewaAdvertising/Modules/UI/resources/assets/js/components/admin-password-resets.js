/**
 * Admin User Control - Password Reset Requests Panel Component
 * Sanjeewa Advertising Printing Shop Management System
 *
 * Loads staff password reset requests, lets administrators approve requests to
 * generate a one-time 6-digit reset code or reject requests, and supports
 * deep-linking via ?tab=password-resets.
 */

"use strict";

export class AdminPasswordResetPanelComponent {
  constructor(rootId = "panePasswordResets") {
    this.rootId = rootId;
    this.pollInterval = null;
    this.lastGeneratedCode = null;
    this.isBound = false;

    this.handleClick = this.handleClick.bind(this);
    this.loadRequests = this.loadRequests.bind(this);

    this.init();
  }

  get root() {
    return document.getElementById(this.rootId);
  }

  init() {
    const root = this.root;
    if (!root) {
      return;
    }

    if (!this.isBound) {
      this.isBound = true;
      document.addEventListener("click", this.handleClick);
    }

    this.activateFromQueryParam();
    this.loadRequests();

    if (!this.pollInterval) {
      this.pollInterval = window.setInterval(() => {
        if (this.root) {
          this.loadRequests(true);
        }
      }, 15000);
    }
  }

  activateFromQueryParam() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") !== "password-resets") {
      return;
    }

    const tabBtn = document.querySelector('.uc-tab-btn[data-tab="panePasswordResets"]');
    if (tabBtn) {
      window.setTimeout(() => tabBtn.click(), 60);
    }
  }

  getCsrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
  }

  getEndpoints() {
    const root = this.root;
    return {
      list: root?.getAttribute("data-list-url") || "/admin/password-reset-requests",
      approveTpl: root?.getAttribute("data-approve-url") || "/admin/password-reset-requests/__ID__/approve",
      rejectTpl: root?.getAttribute("data-reject-url") || "/admin/password-reset-requests/__ID__/reject",
    };
  }

  showToast(message, type = "success") {
    const toast = document.getElementById("ucToast");
    if (!toast) {
      return;
    }
    const msgEl = toast.querySelector(".toast-msg");
    const iconEl = toast.querySelector("i");
    if (msgEl) msgEl.textContent = message;
    if (iconEl) {
      iconEl.className = type === "error" ? "fa-solid fa-circle-xmark" : "fa-solid fa-circle-check";
      iconEl.style.color = type === "error" ? "#ff4d4f" : "#52c41a";
    }
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 3200);
  }

  async loadRequests(silent = false) {
    const root = this.root;
    if (!root) {
      return;
    }

    const tbody = root.querySelector("#ucPasswordResetTableBody");
    const { list } = this.getEndpoints();

    try {
      const response = await fetch(list, {
        headers: {
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
      });

      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.success === false) {
        if (!silent && tbody) {
          tbody.innerHTML = '<tr><td colspan="6" class="uc-pr-empty">Unable to load password reset requests.</td></tr>';
        }
        return;
      }

      const data = json.data || {};
      this.updatePendingBadge(data.pending_count || 0);
      this.renderTable(data.requests || []);
    } catch (_) {
      if (!silent && tbody) {
        tbody.innerHTML = '<tr><td colspan="6" class="uc-pr-empty">Network error loading requests.</td></tr>';
      }
    }
  }

  updatePendingBadge(count) {
    const badge = document.getElementById("badgeResetRequestsCount");
    if (!badge) {
      return;
    }
    badge.textContent = String(count);
    badge.classList.toggle("uc-pr-badge-alert", count > 0);
  }

  escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  renderStatusBadge(req) {
    const map = {
      pending: { cls: "is-pending", icon: "fa-clock", label: "Pending Approval" },
      approved: { cls: "is-approved", icon: "fa-key", label: "Code Active" },
      completed: { cls: "is-completed", icon: "fa-circle-check", label: "Completed" },
      rejected: { cls: "is-rejected", icon: "fa-ban", label: "Rejected" },
      expired: { cls: "is-expired", icon: "fa-hourglass-end", label: "Expired" },
    };
    const meta = map[req.status] || map.expired;
    return `<span class="uc-pr-status-badge ${meta.cls}"><i class="fa-solid ${meta.icon}" aria-hidden="true"></i> ${meta.label}</span>`;
  }

  renderExpiryMeta(req) {
    if (req.status === "approved" && req.expires_at) {
      const diffMs = Date.parse(req.expires_at) - Date.now();
      const mins = Math.max(0, Math.ceil(diffMs / 60000));
      return `Expires in ~${mins} min`;
    }
    if (req.status === "completed") {
      return "Password updated";
    }
    if (req.status === "rejected") {
      return this.escapeHtml(req.rejection_reason || "Rejected");
    }
    if (req.status === "pending") {
      return "Awaiting admin action";
    }
    return "Expired";
  }

  renderActions(req) {
    if (req.status === "pending" || req.status === "approved" || req.status === "expired") {
      const approveLabel = req.status === "approved" ? "Regenerate Code" : "Approve & Generate Code";
      return `
        <div class="uc-pr-actions">
          <button type="button" class="uc-pr-btn is-approve" data-pr-approve="${req.id}">
            <i class="fa-solid fa-key" aria-hidden="true"></i> ${approveLabel}
          </button>
          <button type="button" class="uc-pr-btn is-reject" data-pr-reject="${req.id}">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i> Reject
          </button>
        </div>
      `;
    }
    return `<span style="color: var(--text-muted, #94a3b8); font-size: 12px;">No actions</span>`;
  }

  renderTable(requests) {
    const tbody = this.root?.querySelector("#ucPasswordResetTableBody");
    if (!tbody) {
      return;
    }

    if (!requests.length) {
      tbody.innerHTML =
        '<tr><td colspan="6" class="uc-pr-empty"><i class="fa-solid fa-shield-check" style="margin-right: 6px; color: #52c41a;"></i> No password reset requests yet.</td></tr>';
      return;
    }

    tbody.innerHTML = requests
      .map((req) => {
        return `
          <tr>
            <td>
              <strong>${this.escapeHtml(req.full_name)}</strong>
              <div style="font-size: 12px; color: var(--text-muted, #64748b);">@${this.escapeHtml(req.username)}</div>
            </td>
            <td>${this.escapeHtml(req.mobile)}</td>
            <td>${this.renderStatusBadge(req)}</td>
            <td style="font-size: 12.5px; color: var(--text-muted, #64748b);">${this.escapeHtml(req.created_at_human || "-")}</td>
            <td style="font-size: 12.5px;">${this.renderExpiryMeta(req)}</td>
            <td>${this.renderActions(req)}</td>
          </tr>
        `;
      })
      .join("");
  }

  showGeneratedCodeBanner(payload) {
    const root = this.root;
    const banner = root?.querySelector("#ucPrGeneratedCodeBanner");
    const codeEl = root?.querySelector("#ucPrGeneratedCodeValue");
    const metaEl = root?.querySelector("#ucPrGeneratedCodeMeta");

    if (!banner || !codeEl || !metaEl) {
      return;
    }

    this.lastGeneratedCode = payload.formatted_code || payload.code;
    codeEl.textContent = this.lastGeneratedCode;
    metaEl.textContent = `Share this one-time code with @${payload.username} (${payload.mobile}). Valid for ${payload.ttl_minutes || 15} minutes (single use).`;
    banner.classList.add("is-visible");
  }

  async approveRequest(id, button) {
    const { approveTpl } = this.getEndpoints();
    const url = approveTpl.replace("__ID__", String(id));
    if (button) button.disabled = true;

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": this.getCsrfToken(),
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({}),
      });

      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.success === false) {
        this.showToast(json.message || "Failed to approve request.", "error");
        return;
      }

      this.showGeneratedCodeBanner(json.data || {});
      this.showToast(`Reset code generated for @${json.data?.username || "user"}!`, "success");
      await this.loadRequests(true);
    } catch (_) {
      this.showToast("Network error while approving request.", "error");
    } finally {
      if (button) button.disabled = false;
    }
  }

  async rejectRequest(id, button) {
    const { rejectTpl } = this.getEndpoints();
    const url = rejectTpl.replace("__ID__", String(id));
    if (button) button.disabled = true;

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": this.getCsrfToken(),
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({ reason: "Rejected by administrator" }),
      });

      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.success === false) {
        this.showToast(json.message || "Failed to reject request.", "error");
        return;
      }

      this.showToast("Password reset request rejected.", "success");
      await this.loadRequests(true);
    } catch (_) {
      this.showToast("Network error while rejecting request.", "error");
    } finally {
      if (button) button.disabled = false;
    }
  }

  async copyGeneratedCode(btn) {
    if (!this.lastGeneratedCode) {
      return;
    }

    try {
      await navigator.clipboard.writeText(this.lastGeneratedCode);
      const original = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
      window.setTimeout(() => {
        btn.innerHTML = original;
      }, 1800);
    } catch (_) {
      this.showToast(`Code: ${this.lastGeneratedCode}`, "success");
    }
  }

  handleClick(event) {
    const root = this.root;
    if (!root) {
      return;
    }

    const refreshBtn = event.target.closest("#btnRefreshPasswordResets");
    if (refreshBtn && root.contains(refreshBtn)) {
      this.loadRequests();
      return;
    }

    const copyBtn = event.target.closest("#btnCopyResetCode");
    if (copyBtn && root.contains(copyBtn)) {
      this.copyGeneratedCode(copyBtn);
      return;
    }

    const approveBtn = event.target.closest("[data-pr-approve]");
    if (approveBtn && root.contains(approveBtn)) {
      this.approveRequest(approveBtn.getAttribute("data-pr-approve"), approveBtn);
      return;
    }

    const rejectBtn = event.target.closest("[data-pr-reject]");
    if (rejectBtn && root.contains(rejectBtn)) {
      this.rejectRequest(rejectBtn.getAttribute("data-pr-reject"), rejectBtn);
    }
  }
}

if (typeof window !== "undefined") {
  window.AdminPasswordResetPanelComponent = AdminPasswordResetPanelComponent;

  const bootAdminPasswordResets = () => {
    if (!document.getElementById("panePasswordResets")) {
      return;
    }
    if (!window.adminPasswordResetPanelComponent) {
      window.adminPasswordResetPanelComponent = new AdminPasswordResetPanelComponent();
    } else {
      window.adminPasswordResetPanelComponent.init();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootAdminPasswordResets);
  } else {
    bootAdminPasswordResets();
  }
  document.addEventListener("turbo:load", bootAdminPasswordResets);
}
