/**
 * SanjeewaAdvertising - View Individual Vehicle Profile, Service History,
 * Fleet Status History & Transport Trips Modal
 */

"use strict";

import { DispatchRowBuilder } from "../builders/DispatchRowBuilder.js";
import { VehicleRowBuilder } from "../builders/VehicleRowBuilder.js";
import { ServiceHistoryRowBuilder } from "../builders/ServiceHistoryRowBuilder.js";

export class ViewVehicleModal {
  constructor() {
    this.isSubtabBound = false;
    this.bindSubtabs();
  }

  bindSubtabs() {
    if (this.isSubtabBound) return;
    this.isSubtabBound = true;

    document.addEventListener("click", (e) => {
      const tabBtn = e.target.closest("[data-veh-modal-tab]");
      if (!tabBtn) return;

      const bodyEl = document.getElementById("modalViewVehicleBody");
      if (!bodyEl || !bodyEl.contains(tabBtn)) return;

      const target = tabBtn.getAttribute("data-veh-modal-tab");
      bodyEl.querySelectorAll("[data-veh-modal-tab]").forEach((btn) => {
        btn.classList.toggle("active", btn === tabBtn);
      });
      bodyEl.querySelectorAll("[data-veh-modal-pane]").forEach((pane) => {
        pane.style.display = pane.getAttribute("data-veh-modal-pane") === target ? "block" : "none";
      });
    });
  }

  open(vehicle, dispatches = [], serviceHistory = [], statusHistory = []) {
    const titleEl = document.getElementById("viewVehicleHeaderPlate");
    const bodyEl = document.getElementById("modalViewVehicleBody");
    const footerEl = document.getElementById("modalViewVehicleFooter");
    if (!vehicle || !bodyEl) return;

    const esc = (val) => DispatchRowBuilder.escapeHtml(val);
    const fmtQty = (num) => DispatchRowBuilder.formatQty(num);
    const fmtCurr = (amt) => DispatchRowBuilder.formatCurrency(amt);

    if (titleEl) {
      titleEl.textContent = `${vehicle.register} — ${vehicle.model_name}`;
    }

    const vehicleId = Number(vehicle.id);
    const vehicleTrips = (dispatches || []).filter((d) => Number(d.truck_id) === vehicleId);
    const vehicleServices = (serviceHistory || []).filter((s) => Number(s.truck_id) === vehicleId);
    const vehicleStates = (statusHistory || []).filter((st) => Number(st.truck_id) === vehicleId);

    const stateKey = VehicleRowBuilder.resolveStateKey(vehicle);
    const isVehicleOnTrip = stateKey === "ontrip";

    const servicesHtml =
      vehicleServices.length === 0
        ? `<div style="padding: 20px; text-align: center; color: var(--text-muted); border: 1px dashed var(--border); border-radius: 10px;">
             No service records logged for this vehicle yet.
           </div>`
        : `<div class="trp-table-wrap" style="border: 1px solid var(--border); border-radius: 10px; max-height: 230px; overflow-y: auto;">
             <table class="trp-table">
               <thead>
                 <tr>
                   <th>Service #</th>
                   <th>Service Date</th>
                   <th>Serviced At</th>
                   <th>Next Service Due</th>
                   <th>Service Type</th>
                 </tr>
               </thead>
               <tbody>
                 ${vehicleServices
                   .map(
                     (s) => `
                   <tr>
                     <td style="font-family: monospace; font-weight: 700; color: #d97706;">${esc(s.service_code)}</td>
                     <td style="font-weight: 600;">${esc(s.date_formatted)}</td>
                     <td style="font-family: monospace;">${Number(s.service_at || 0).toLocaleString()} km</td>
                     <td style="font-family: monospace; font-weight: 800;">${Number(s.next_service || 0).toLocaleString()} km</td>
                     <td>${ServiceHistoryRowBuilder.buildServiceTypePill(s)}</td>
                   </tr>
                 `
                   )
                   .join("")}
               </tbody>
             </table>
           </div>`;

    const statesHtml =
      vehicleStates.length === 0
        ? `<div style="padding: 20px; text-align: center; color: var(--text-muted); border: 1px dashed var(--border); border-radius: 10px;">
             No status transitions recorded for this vehicle yet.
           </div>`
        : `<div class="trp-table-wrap" style="border: 1px solid var(--border); border-radius: 10px; max-height: 230px; overflow-y: auto;">
             <table class="trp-table">
               <thead>
                 <tr>
                   <th>Fleet State</th>
                   <th>Changed At</th>
                   <th>State Role</th>
                 </tr>
               </thead>
               <tbody>
                 ${vehicleStates
                   .map((st) => {
                     const stCss = ServiceHistoryRowBuilder.resolveStateCssClass(st.status);
                     return `
                       <tr>
                         <td><span class="trp-status-pill ${stCss}">${esc(st.status)}</span></td>
                         <td style="font-weight: 600;">${esc(st.change_at_formatted)}</td>
                         <td>${
                           st.is_current_state
                             ? '<span class="trp-svc-pill ok"><i class="fa-solid fa-circle-dot"></i> Current Active State</span>'
                             : '<span class="trp-svc-pill past">Previous Transition</span>'
                         }</td>
                       </tr>
                     `;
                   })
                   .join("")}
               </tbody>
             </table>
           </div>`;

    const tripsHtml =
      vehicleTrips.length === 0
        ? `<div style="padding: 20px; text-align: center; color: var(--text-muted); border: 1px dashed var(--border); border-radius: 10px;">
             No transport dispatches logged for this vehicle yet.
           </div>`
        : `<div class="trp-table-wrap" style="border: 1px solid var(--border); border-radius: 10px; max-height: 230px; overflow-y: auto;">
             <table class="trp-table">
               <thead>
                 <tr>
                   <th>Trip #</th>
                   <th>Date</th>
                   <th>Driver</th>
                   <th>Destination</th>
                   <th>Distance</th>
                   <th>Diesel &amp; Cost</th>
                   <th>Status</th>
                 </tr>
               </thead>
               <tbody>
                 ${vehicleTrips
                   .map(
                     (t) => `
                   <tr>
                     <td style="font-family: monospace; font-weight: 700; color: #1677ff;">${esc(t.trip_code)}</td>
                     <td>${esc(t.start_formatted)}</td>
                     <td style="font-weight: 600;">${esc(t.driver_name)}</td>
                     <td>${esc(t.destination)}</td>
                     <td style="font-family: monospace;">${t.is_completed ? `${Number(t.distance_km || 0).toLocaleString()} km` : "In Transit"}</td>
                     <td>${t.is_completed ? `<strong>${fmtQty(t.diesel_liters || 0)} L</strong> (${fmtCurr(t.diesel_cost || 0)})` : "—"}</td>
                     <td><span class="trp-status-pill ${t.is_completed ? "completed" : "transit"}">${esc(t.status)}</span></td>
                   </tr>
                 `
                   )
                   .join("")}
               </tbody>
             </table>
           </div>`;

    bodyEl.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; padding: 14px 16px; border-radius: 11px; background: var(--surface-2); border: 1px solid var(--border);">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span class="trp-plate-badge" style="font-size: 14px; padding: 5px 12px;"><i class="fa-solid fa-truck"></i> ${esc(vehicle.register)}</span>
          <div>
            <div style="font-weight: 800; font-size: 14.5px; color: var(--text);">${esc(vehicle.model_name)}</div>
            <div style="font-size: 11.5px; color: var(--text-muted);">Code: ${esc(vehicle.vehicle_code)} • Default Driver: <strong>${esc(vehicle.default_driver_name || "Unassigned")}</strong></div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          ${VehicleRowBuilder.buildNextServiceSummary(vehicle)}
          <span class="trp-status-pill ${stateKey}">${esc(vehicle.status)}</span>
        </div>
      </div>

      <div class="trp-vehicle-detail-stats">
        <div class="trp-vehicle-metric-box">
          <span class="lbl">Odometer</span>
          <strong class="val" style="font-family: monospace;">${Number(vehicle.current_km || 0).toLocaleString()} km</strong>
        </div>
        <div class="trp-vehicle-metric-box">
          <span class="lbl">Next Service Due</span>
          <strong class="val" style="font-family: monospace; color: #d97706;">${vehicle.next_service_km ? `${Number(vehicle.next_service_km).toLocaleString()} km` : "—"}</strong>
        </div>
        <div class="trp-vehicle-metric-box">
          <span class="lbl">Total Trips &amp; Distance</span>
          <strong class="val">${vehicle.trips_count} (${Number(vehicle.total_km || 0).toLocaleString()} km)</strong>
        </div>
        <div class="trp-vehicle-metric-box">
          <span class="lbl">Total Diesel Used</span>
          <strong class="val" style="color: #059669;">${fmtQty(vehicle.total_diesel_liters || 0)} L (${fmtCurr(vehicle.total_diesel_cost || 0)})</strong>
        </div>
      </div>

      <div class="trp-modal-subtabs" role="tablist">
        <button type="button" class="trp-modal-subtab-btn active" data-veh-modal-tab="services">
          <i class="fa-solid fa-screwdriver-wrench"></i> Service History (${vehicleServices.length})
        </button>
        <button type="button" class="trp-modal-subtab-btn" data-veh-modal-tab="states">
          <i class="fa-solid fa-clock-rotate-left"></i> Status History (${vehicleStates.length})
        </button>
        <button type="button" class="trp-modal-subtab-btn" data-veh-modal-tab="trips">
          <i class="fa-solid fa-route"></i> Transport Trips (${vehicleTrips.length})
        </button>
      </div>

      <div data-veh-modal-pane="services">
        ${servicesHtml}
      </div>
      <div data-veh-modal-pane="states" style="display: none;">
        ${statesHtml}
      </div>
      <div data-veh-modal-pane="trips" style="display: none;">
        ${tripsHtml}
      </div>
    `;

    if (footerEl) {
      const maintToggleBtn = isVehicleOnTrip
        ? ""
        : stateKey === "maintenance"
          ? `<button type="button" class="ant-btn ant-btn-default" style="color: #059669; border-color: #10b981;" data-action="toggle-maintenance" data-vehicle-id="${vehicle.id}" data-target-status="Available">
               <i class="fa-solid fa-circle-check"></i> Mark Available
             </button>`
          : `<button type="button" class="ant-btn ant-btn-default" style="color: #d97706; border-color: #f59e0b;" data-action="toggle-maintenance" data-vehicle-id="${vehicle.id}" data-target-status="Maintenance">
               <i class="fa-solid fa-screwdriver-wrench"></i> Move to Maintenance
             </button>`;

      footerEl.innerHTML = `
        <button type="button" class="ant-btn ant-btn-default" data-close-trp-modal="modalTrpViewVehicle">Close</button>
        ${maintToggleBtn}
        <button type="button" class="ant-btn ant-btn-secondary" data-action="open-service-modal" data-vehicle-id="${vehicle.id}">
          <i class="fa-solid fa-clipboard-list"></i> Log Service
        </button>
        <button type="button" class="ant-btn ant-btn-default" data-action="edit-vehicle" data-vehicle-id="${vehicle.id}">
          <i class="fa-solid fa-pen"></i> Edit
        </button>
        ${
          stateKey === "available"
            ? `<button type="button" class="ant-btn ant-btn-primary" data-action="dispatch-this-vehicle" data-vehicle-id="${vehicle.id}">
                 <i class="fa-solid fa-paper-plane"></i> Dispatch Vehicle
               </button>`
            : ""
        }
      `;
    }

    document.getElementById("modalTrpViewVehicle")?.classList.add("open");
  }
}

export default ViewVehicleModal;
