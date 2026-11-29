/**
 * StaffWorkforceSlide (Slide 9)
 * Renders Staff workforce headcount by role and active employee / assigned vehicle roster.
 */

import { DashboardBaseSlide } from "../DashboardBaseSlide.js";

export class StaffWorkforceSlide extends DashboardBaseSlide {
  constructor(element, options = {}) {
    super(element, options);
    this.name = "staff-workforce";
  }

  escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  renderContent(data = {}) {
    const wf = data?.staff?.workforce || this.data?.staff?.workforce || {};
    this.setText("dashStaffTotal", String(wf.totalStaff ?? 0));
    this.setText("dashStaffActive", String(wf.activeStaff ?? 0));
    this.setText("dashStaffDrivers", String(wf.driversCount ?? 0));
    this.setText("dashStaffAssignedVehicles", String(wf.assignedVehiclesCount ?? 0));

    const listEl = document.getElementById("dashStaffRosterList");
    if (listEl && Array.isArray(wf.roster)) {
      if (wf.roster.length === 0) {
        listEl.innerHTML = '<div class="dash-empty-note">No staff members registered yet.</div>';
      } else {
        listEl.innerHTML = wf.roster
          .map((m) => {
            const veh = m.assigned_vehicle
              ? ` &middot; <i class="fa-solid fa-truck" style="color: #1677ff;"></i> ${this.escapeHtml(m.assigned_vehicle)}`
              : "";
            return `
              <div class="dash-list-row">
                <div class="dash-list-main">
                  <span class="dash-code-tag">${this.escapeHtml(m.role)}</span>
                  <div>
                    <strong>${this.escapeHtml(m.full_name)}</strong>
                    <small>NIC: ${this.escapeHtml(m.nic)} &middot; ${this.escapeHtml(m.mobile)}${veh}</small>
                  </div>
                </div>
                <span class="dash-status-pill green">${this.escapeHtml(m.status)}</span>
              </div>
            `;
          })
          .join("");
      }
    }
  }

  renderCharts(data = {}) {
    const wf = data?.staff?.workforce || this.data?.staff?.workforce || {};
    const roleChart = wf.roleChart || {};

    this.createChart("staffRoleChart", {
      type: "bar",
      data: {
        labels: roleChart.labels || [],
        datasets: [
          {
            label: "Staff Count",
            data: roleChart.values || [],
            backgroundColor: ["#2563eb", "#10b981", "#8b5cf6", "#f59e0b", "#06b6d4", "#ec4899"],
            borderRadius: 6,
            maxBarThickness: 34,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
      },
    });
  }
}
