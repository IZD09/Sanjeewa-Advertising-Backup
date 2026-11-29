/**
 * FleetStatusSlide (Slide 7)
 * Renders live vehicle status breakdown and currently transporting vehicles list.
 */

import { DashboardBaseSlide } from "../DashboardBaseSlide.js";

export class FleetStatusSlide extends DashboardBaseSlide {
  constructor(element, options = {}) {
    super(element, options);
    this.name = "fleet-status";
  }

  escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  renderContent(data = {}) {
    const fleet = data?.transport?.fleet || this.data?.transport?.fleet || {};
    this.setText("dashFleetTotal", String(fleet.totalVehicles ?? 0));
    this.setText("dashFleetOnTrip", String(fleet.onTripCount ?? 0));
    this.setText("dashFleetAvailable", String(fleet.availableCount ?? 0));
    this.setText("dashFleetMaintenance", String(fleet.maintenanceCount ?? 0));

    const listEl = document.getElementById("dashFleetVehiclesList");
    if (listEl && Array.isArray(fleet.vehicles)) {
      if (fleet.vehicles.length === 0) {
        listEl.innerHTML = '<div class="dash-empty-note">No fleet vehicles registered yet.</div>';
      } else {
        listEl.innerHTML = fleet.vehicles
          .map((v) => {
            const isOnTrip = v.status === "On Trip";
            const pillClass = isOnTrip ? "amber" : v.status === "Maintenance" ? "red" : "green";
            const sub = isOnTrip
              ? `<i class="fa-solid fa-route" style="color: #0284c7;"></i> Transporting to: ${this.escapeHtml(v.active_destination || "Active Route")}`
              : `Odometer: ${Number(v.current_km || 0).toLocaleString()} km &middot; ${v.fuel_efficiency || "—"} km/L`;

            return `
              <div class="dash-list-row ${isOnTrip ? "is-highlight" : ""}">
                <div class="dash-list-main">
                  <span class="dash-code-tag"><i class="fa-solid fa-truck"></i> ${this.escapeHtml(v.register)}</span>
                  <div>
                    <strong>${this.escapeHtml(v.model_name)} &middot; ${this.escapeHtml(v.driver_name)}</strong>
                    <small>${sub}</small>
                  </div>
                </div>
                <span class="dash-status-pill ${pillClass}">${this.escapeHtml(v.status)}</span>
              </div>
            `;
          })
          .join("");
      }
    }
  }

  renderCharts(data = {}) {
    const fleet = data?.transport?.fleet || this.data?.transport?.fleet || {};
    const statusChart = fleet.statusChart || {};

    this.createChart("fleetStatusChart", {
      type: "doughnut",
      data: {
        labels: statusChart.labels || ["In Transit (On Trip)", "Available (Ready)", "Under Maintenance"],
        datasets: [
          {
            data: statusChart.values || [0, 0, 0],
            backgroundColor: ["#f59e0b", "#10b981", "#ef4444"],
            borderWidth: 2,
            borderColor: "#ffffff",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: "bottom",
          },
        },
      },
    });
  }
}
