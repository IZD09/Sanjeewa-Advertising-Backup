/**
 * SanjeewaAdvertising - Vehicle Service History & Status History Handler
 *
 * Supports both Fleet-Wide ("All Vehicles") and Individual Vehicle views
 * for `service_history` and `truck_has_felest_states`.
 */

"use strict";

import { DispatchRowBuilder } from "../builders/DispatchRowBuilder.js";
import { ServiceHistoryRowBuilder } from "../builders/ServiceHistoryRowBuilder.js";

export class ServiceAndStatusHistoryHandler {
  render(state = {}, filters = {}) {
    const serviceTbody = document.getElementById("trpServiceHistoryTbody");
    const currentFleetTbody = document.getElementById("trpCurrentFleetStatusTbody");
    const statusTbody = document.getElementById("trpStatusHistoryTbody");
    const serviceCountEl = document.getElementById("trpServiceHistoryCount");
    const currentFleetCountEl = document.getElementById("trpCurrentFleetCount");
    const statusCountEl = document.getElementById("trpStatusHistoryCount");
    const statusTitleEl = document.getElementById("trpStatusHistoryTitle");
    const statusSubtitleEl = document.getElementById("trpStatusHistorySubtitle");
    const selectedBannerEl = document.getElementById("trpSelectedHistoryVehicleBanner");

    const q = (filters.search || "").trim().toLowerCase();
    const vehicleId = filters.vehicleId || "ALL";

    const allServices = state.service_history || [];
    const allStatuses = state.status_history || [];
    const vehicles = state.vehicles || [];

    const filteredServices = allServices.filter((s) => {
      if (vehicleId !== "ALL" && Number(s.truck_id) !== Number(vehicleId)) return false;
      if (q) {
        const hay = `${s.service_code} ${s.truck_register} ${s.truck_model} ${s.date_formatted} ${s.service_type || ""} ${s.health_status}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const filteredStatuses = allStatuses.filter((st) => {
      if (vehicleId !== "ALL" && Number(st.truck_id) !== Number(vehicleId)) return false;
      if (q) {
        const hay = `${st.truck_register} ${st.truck_model} ${st.status} ${st.change_at_formatted}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const filteredFleetVehicles = vehicles.filter((v) => {
      if (q) {
        const hay = `${v.register} ${v.model_name} ${v.status}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const selectedVeh = vehicleId !== "ALL"
      ? vehicles.find((v) => Number(v.id) === Number(vehicleId)) || null
      : null;

    if (serviceCountEl) serviceCountEl.textContent = String(filteredServices.length);
    if (currentFleetCountEl) currentFleetCountEl.textContent = String(filteredFleetVehicles.length);
    if (statusCountEl) statusCountEl.textContent = selectedVeh ? String(filteredStatuses.length) : "0";

    if (statusTitleEl || statusSubtitleEl) {
      if (selectedVeh) {
        if (statusTitleEl) {
          statusTitleEl.innerHTML = `<i class="fa-solid fa-clock-rotate-left" style="color: #1677ff;"></i> ${DispatchRowBuilder.escapeHtml(selectedVeh.model_name)} <span class="trp-plate-badge" style="margin-left: 4px;"><i class="fa-solid fa-truck"></i> ${DispatchRowBuilder.escapeHtml(selectedVeh.register)}</span>`;
        }
        if (statusSubtitleEl) {
          statusSubtitleEl.textContent = `Showing ${filteredStatuses.length} status transition(s). Click the row again to clear.`;
        }
      } else {
        if (statusTitleEl) {
          statusTitleEl.innerHTML = `<i class="fa-solid fa-clock-rotate-left" style="color: #1677ff;"></i> Fleet Status History`;
        }
        if (statusSubtitleEl) {
          statusSubtitleEl.textContent = "Select a vehicle on the left to view its status transition history.";
        }
      }
    }

    // Individual vehicle summary banner when filtered to a single truck
    if (selectedBannerEl) {
      if (vehicleId !== "ALL") {
        const veh = vehicles.find((v) => Number(v.id) === Number(vehicleId));
        if (veh) {
          const esc = (val) => DispatchRowBuilder.escapeHtml(val);
          const stateKey = ServiceHistoryRowBuilder.resolveStateCssClass(veh.status);
          const maintBtn =
            veh.status === "On Trip"
              ? ""
              : veh.status === "Maintenance"
                ? `<button type="button" class="ant-btn ant-btn-default ant-btn-sm" data-action="toggle-maintenance" data-vehicle-id="${veh.id}" data-target-status="Available" style="color: #059669; border-color: #10b981;">
                     <i class="fa-solid fa-circle-check"></i> Mark Available
                   </button>`
                : `<button type="button" class="ant-btn ant-btn-default ant-btn-sm" data-action="toggle-maintenance" data-vehicle-id="${veh.id}" data-target-status="Maintenance" style="color: #d97706; border-color: #f59e0b;">
                     <i class="fa-solid fa-screwdriver-wrench"></i> Put in Maintenance
                   </button>`;

          selectedBannerEl.style.display = "flex";
          selectedBannerEl.innerHTML = `
            <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
              <span class="trp-plate-badge"><i class="fa-solid fa-truck"></i> ${esc(veh.register)}</span>
              <strong>${esc(veh.model_name)}</strong>
              <span class="trp-status-pill ${stateKey}">${esc(veh.status)}</span>
              <span style="font-size: 12px; color: var(--text-muted);">
                Odometer: <strong style="font-family: monospace; color: var(--text);">${Number(veh.current_km || 0).toLocaleString()} km</strong>
                ${veh.next_service_km ? ` • Next Service: <strong style="font-family: monospace; color: var(--text);">${Number(veh.next_service_km).toLocaleString()} km</strong>` : ""}
              </span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              ${maintBtn}
              <button type="button" class="ant-btn ant-btn-primary ant-btn-sm" data-action="open-service-modal" data-vehicle-id="${veh.id}">
                <i class="fa-solid fa-plus"></i> Log Service for ${esc(veh.register)}
              </button>
            </div>
          `;
        } else {
          selectedBannerEl.style.display = "none";
        }
      } else {
        selectedBannerEl.style.display = "none";
      }
    }

    if (serviceTbody) {
      if (filteredServices.length === 0) {
        serviceTbody.innerHTML = `
          <tr>
            <td colspan="7" class="trp-empty-row">
              No service history records match this filter. Click <strong>"Log Vehicle Service"</strong> to add one.
            </td>
          </tr>
        `;
      } else {
        serviceTbody.innerHTML = filteredServices
          .map((s) => ServiceHistoryRowBuilder.buildServiceRow(s))
          .join("");
      }
    }

    if (currentFleetTbody) {
      if (filteredFleetVehicles.length === 0) {
        currentFleetTbody.innerHTML = `
          <tr>
            <td colspan="4" class="trp-empty-row">
              No fleet vehicles match this filter.
            </td>
          </tr>
        `;
      } else {
        currentFleetTbody.innerHTML = filteredFleetVehicles
          .map((v) =>
            ServiceHistoryRowBuilder.buildCurrentFleetStatusRow(
              v,
              vehicleId !== "ALL" && Number(v.id) === Number(vehicleId)
            )
          )
          .join("");
      }
    }

    if (statusTbody) {
      if (!selectedVeh) {
        statusTbody.innerHTML = `
          <tr>
            <td colspan="2" class="trp-empty-row">
              Click any vehicle on the left to load its Fleet Status History.
            </td>
          </tr>
        `;
      } else if (filteredStatuses.length === 0) {
        statusTbody.innerHTML = `
          <tr>
            <td colspan="2" class="trp-empty-row">
              No status transitions recorded for this vehicle yet.
            </td>
          </tr>
        `;
      } else {
        statusTbody.innerHTML = filteredStatuses
          .map((st) => ServiceHistoryRowBuilder.buildStatusHistoryRow(st))
          .join("");
      }
    }
  }
}

export default ServiceAndStatusHistoryHandler;
