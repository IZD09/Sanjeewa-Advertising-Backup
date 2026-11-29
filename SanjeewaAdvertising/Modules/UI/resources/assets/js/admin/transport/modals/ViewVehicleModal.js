/**
 * SanjeewaAdvertising - View Vehicle Profile & Transport History Modal
 */

"use strict";

import { DispatchRowBuilder } from "../builders/DispatchRowBuilder.js";
import { VehicleRowBuilder } from "../builders/VehicleRowBuilder.js";

export class ViewVehicleModal {
  open(vehicle, dispatches = []) {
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

    const vehicleTrips = (dispatches || []).filter(
      (d) => Number(d.truck_id) === Number(vehicle.id)
    );

    const stateKey = VehicleRowBuilder.resolveStateKey(vehicle);
    const isVehicleOnTrip = stateKey === "ontrip";

    const tripsHtml =
      vehicleTrips.length === 0
        ? `<div style="padding: 20px; text-align: center; color: var(--text-muted); border: 1px dashed var(--border); border-radius: 10px;">
             No transport dispatches logged for this vehicle yet.
           </div>`
        : `<div class="trp-table-wrap" style="border: 1px solid var(--border); border-radius: 10px; max-height: 240px; overflow-y: auto;">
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
        <span class="trp-status-pill ${stateKey}">${esc(vehicle.status)}</span>
      </div>

      <div class="trp-vehicle-detail-stats">
        <div class="trp-vehicle-metric-box">
          <span class="lbl">Odometer</span>
          <strong class="val" style="font-family: monospace;">${Number(vehicle.current_km || 0).toLocaleString()} km</strong>
        </div>
        <div class="trp-vehicle-metric-box">
          <span class="lbl">Avg. Efficiency</span>
          <strong class="val" style="color: #7c3aed;">${vehicle.fuel_efficiency ? `${vehicle.fuel_efficiency} km/L` : "—"}</strong>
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

      <div>
        <h4 style="margin: 4px 0 10px; font-size: 13px; font-weight: 700; color: var(--text); display: flex; align-items: center; gap: 7px;">
          <i class="fa-solid fa-clock-rotate-left" style="color: #1677ff;"></i> Vehicle Transport &amp; Diesel History (${vehicleTrips.length})
        </h4>
        ${tripsHtml}
      </div>
    `;

    if (footerEl) {
      const modalSetDriverBtn = isVehicleOnTrip
        ? `<button type="button" class="ant-btn ant-btn-default" disabled aria-disabled="true" title="Cannot change driver while vehicle is On Trip">
             <i class="fa-solid fa-lock"></i> Set Driver
           </button>`
        : `<button type="button" class="ant-btn ant-btn-default" data-action="assign-vehicle-driver" data-vehicle-id="${vehicle.id}">
             <i class="fa-solid fa-user-gear"></i> Set Driver
           </button>`;

      footerEl.innerHTML = `
        <button type="button" class="ant-btn ant-btn-default" data-close-trp-modal="modalTrpViewVehicle">Close</button>
        ${modalSetDriverBtn}
        <button type="button" class="ant-btn ant-btn-secondary" data-action="edit-vehicle" data-vehicle-id="${vehicle.id}">
          <i class="fa-solid fa-pen"></i> Edit Vehicle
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
