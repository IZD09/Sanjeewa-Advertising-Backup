/**
 * SanjeewaAdvertising - Fleet Vehicle Card & Table Row Builder
 *
 * Orders vehicles strictly by status: On Trip -> Available -> Maintenance
 * and applies state-specific color classes to both Fleet Cards and Table Rows.
 */

"use strict";

import { DispatchRowBuilder } from "./DispatchRowBuilder.js";

export class VehicleRowBuilder {
  static STATUS_PRIORITY = {
    "On Trip": 0,
    Available: 1,
    Maintenance: 2,
  };

  /**
   * Sort vehicles in the order: On Trip -> Available -> Maintenance.
   * @param {Array<Object>} vehicles
   * @returns {Array<Object>}
   */
  static sortVehiclesByState(vehicles = []) {
    return [...vehicles].sort((a, b) => {
      const stateA = a.status === "On Trip" || a.active_trip_id ? "On Trip" : a.status || "Available";
      const stateB = b.status === "On Trip" || b.active_trip_id ? "On Trip" : b.status || "Available";
      const prioA = this.STATUS_PRIORITY[stateA] ?? 3;
      const prioB = this.STATUS_PRIORITY[stateB] ?? 3;
      if (prioA !== prioB) return prioA - prioB;
      return (Number(a.id) || 0) - (Number(b.id) || 0);
    });
  }

  static resolveStateKey(v) {
    if (v.status === "On Trip" || v.active_trip_id) return "ontrip";
    if (v.status === "Maintenance") return "maintenance";
    return "available";
  }

  static buildNextServiceSummary(v) {
    if (!v.next_service_km) {
      return `<span style="font-size: 11px; color: var(--text-muted);">No service logged</span>`;
    }
    const rem = Number(v.remaining_service_km ?? 0);
    if (rem <= 0) {
      return `<span class="trp-svc-pill overdue" title="Next service was due at ${Number(v.next_service_km).toLocaleString()} km"><i class="fa-solid fa-triangle-exclamation"></i> Overdue (${Math.abs(rem).toLocaleString()} km)</span>`;
    }
    if (rem <= 500) {
      return `<span class="trp-svc-pill due_soon" title="Next service due at ${Number(v.next_service_km).toLocaleString()} km"><i class="fa-solid fa-bell"></i> Due in ${rem.toLocaleString()} km</span>`;
    }
    return `<span class="trp-svc-pill ok" title="Last serviced: ${DispatchRowBuilder.escapeHtml(v.last_service_formatted || "—")}"><i class="fa-solid fa-screwdriver-wrench"></i> Next: ${Number(v.next_service_km).toLocaleString()} km</span>`;
  }

  static buildCard(v) {
    const esc = (val) => DispatchRowBuilder.escapeHtml(val);
    const fmtQty = (num) => DispatchRowBuilder.formatQty(num);
    const fmtCurr = (amt) => DispatchRowBuilder.formatCurrency(amt);

    const stateKey = this.resolveStateKey(v);
    const isOnTrip = stateKey === "ontrip";

    const activeRouteBanner = v.active_trip_id
      ? `<div class="trp-vehicle-live-route">
           <i class="fa-solid fa-route"></i>
           <span>In Transit: <strong>${esc(v.active_trip_destination || "Active Delivery")}</strong> (${esc(v.active_trip_driver_name || "Assigned Driver")})</span>
         </div>`
      : "";

    const driverText = v.default_driver_name
      ? `<div style="min-width: 0;">
           <div style="font-size: 12.5px; font-weight: 700; color: var(--text);">${esc(v.default_driver_name)}</div>
           <div style="font-size: 11px; color: var(--text-muted);">${esc(v.default_driver_mobile || "Default Assigned Driver")}</div>
         </div>`
      : `<div style="font-size: 12px; color: var(--text-muted); font-style: italic;">No default driver assigned</div>`;

    const setDriverBtn = isOnTrip
      ? `<button type="button" class="trp-btn-icon is-disabled" disabled aria-disabled="true" title="Cannot change driver while vehicle is On Trip">
           <i class="fa-solid fa-lock"></i> Set Driver
         </button>`
      : `<button type="button" class="trp-btn-icon" data-action="assign-vehicle-driver" data-vehicle-id="${v.id}" title="Assign or change driver">
           <i class="fa-solid fa-user-gear"></i> Set Driver
         </button>`;

    const primaryBtn =
      stateKey === "available"
        ? `<button type="button" class="trp-btn-icon" style="color: #1677ff; border-color: rgba(22,119,255,0.35);" data-action="dispatch-this-vehicle" data-vehicle-id="${v.id}">
             <i class="fa-solid fa-paper-plane"></i> Dispatch
           </button>`
        : v.active_trip_id
          ? `<button type="button" class="trp-btn-complete" data-action="complete-trip" data-trip-id="${v.active_trip_id}">
               <i class="fa-solid fa-gas-pump"></i> Complete
             </button>`
          : "";

    return `
      <article class="trp-vehicle-card is-state-${stateKey} ${isOnTrip ? "is-ontrip" : ""}">
        <div class="trp-vehicle-card-top">
          <div class="trp-vehicle-card-identity">
            <div class="trp-vehicle-card-avatar">
              <i class="fa-solid fa-truck-front"></i>
            </div>
            <div style="min-width: 0;">
              <h4 class="trp-vehicle-card-title">
                <span class="trp-plate-badge" data-action="view-vehicle" data-vehicle-id="${v.id}" style="cursor: pointer;"><i class="fa-solid fa-truck"></i> ${esc(v.register)}</span>
                <span style="font-size: 11px; font-family: monospace; color: var(--text-muted);">${esc(v.vehicle_code)}</span>
              </h4>
              <div class="trp-vehicle-card-sub">${esc(v.model_name)}</div>
            </div>
          </div>
          <span class="trp-status-pill ${stateKey}">${esc(v.status)}</span>
        </div>

        ${activeRouteBanner}

        <div class="trp-vehicle-metrics-grid">
          <div class="trp-vehicle-metric-box">
            <span class="lbl">Current Odometer</span>
            <strong class="val" style="font-family: monospace;">${Number(v.current_km || 0).toLocaleString()} km</strong>
          </div>
          <div class="trp-vehicle-metric-box">
            <span class="lbl">Fuel Efficiency</span>
            <strong class="val" style="color: #7c3aed;">${v.fuel_efficiency ? `${v.fuel_efficiency} km/L` : "—"}</strong>
          </div>
          <div class="trp-vehicle-metric-box">
            <span class="lbl">Lifetime Trips</span>
            <strong class="val">${v.trips_count} Trip${v.trips_count === 1 ? "" : "s"} (${Number(v.total_km || 0).toLocaleString()} km)</strong>
          </div>
          <div class="trp-vehicle-metric-box">
            <span class="lbl">Lifetime Diesel</span>
            <strong class="val" style="color: #059669;">${fmtQty(v.total_diesel_liters || 0)} L (${fmtCurr(v.total_diesel_cost || 0)})</strong>
          </div>
        </div>

        <div class="trp-vehicle-driver-bar">
          <div class="trp-vehicle-driver-info">
            <i class="fa-solid fa-id-card-clip"></i>
            ${driverText}
          </div>
          ${setDriverBtn}
        </div>

        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 2px 0;">
          <span style="font-size: 11.5px; font-weight: 600; color: var(--text-muted);">Service Schedule</span>
          ${this.buildNextServiceSummary(v)}
        </div>

        <div class="trp-vehicle-card-footer">
          <button type="button" class="trp-btn-icon" data-action="view-vehicle" data-vehicle-id="${v.id}" title="View vehicle profile, service & status history">
            <i class="fa-solid fa-eye"></i> History
          </button>
          <div class="trp-actions">
            ${primaryBtn}
            ${
              !isOnTrip
                ? stateKey === "maintenance"
                  ? `<button type="button" class="trp-btn-icon ready" data-action="toggle-maintenance" data-vehicle-id="${v.id}" data-target-status="Available" title="Mark vehicle Available (Complete Maintenance)">
                       <i class="fa-solid fa-circle-check"></i> Ready
                     </button>`
                  : `<button type="button" class="trp-btn-icon maint" data-action="toggle-maintenance" data-vehicle-id="${v.id}" data-target-status="Maintenance" title="Move vehicle to Maintenance">
                       <i class="fa-solid fa-screwdriver-wrench"></i>
                     </button>`
                : ""
            }
            <button type="button" class="trp-btn-icon" data-action="open-service-modal" data-vehicle-id="${v.id}" title="Log service record for this vehicle">
              <i class="fa-solid fa-clipboard-list"></i>
            </button>
            <button type="button" class="trp-btn-icon" data-action="edit-vehicle" data-vehicle-id="${v.id}" title="Edit vehicle details">
              <i class="fa-solid fa-pen"></i>
            </button>
            ${
              v.trips_count === 0
                ? `<button type="button" class="trp-btn-icon danger" data-action="delete-vehicle" data-vehicle-id="${v.id}" title="Remove vehicle">
                     <i class="fa-solid fa-trash-can"></i>
                   </button>`
                : ""
            }
          </div>
        </div>
      </article>
    `;
  }

  static buildTableRow(v) {
    const esc = (val) => DispatchRowBuilder.escapeHtml(val);
    const fmtQty = (num) => DispatchRowBuilder.formatQty(num);
    const fmtCurr = (amt) => DispatchRowBuilder.formatCurrency(amt);

    const stateKey = this.resolveStateKey(v);
    const isOnTrip = stateKey === "ontrip";

    const driverHtml = v.default_driver_name
      ? `<div style="font-weight: 700;">${esc(v.default_driver_name)}</div>
         <div style="font-size: 11px; color: var(--text-muted);">${esc(v.default_driver_mobile || "Default Driver")}</div>`
      : `<span style="color: var(--text-muted); font-style: italic;">No default driver</span>`;

    const activeRouteNote = v.active_trip_id
      ? `<div style="font-size: 11px; color: #0284c7; margin-top: 2px;"><i class="fa-solid fa-route"></i> Active: ${esc(v.active_trip_destination || "In Transit")}</div>`
      : "";

    const effHtml = v.fuel_efficiency
      ? `<span class="trp-eff-pill">${v.fuel_efficiency} km/L</span>`
      : `<span style="color: var(--text-muted);">—</span>`;

    const setDriverBtn = isOnTrip
      ? `<button type="button" class="trp-btn-icon is-disabled" disabled aria-disabled="true" title="Cannot change driver while vehicle is On Trip">
           <i class="fa-solid fa-lock"></i> Set Driver
         </button>`
      : `<button type="button" class="trp-btn-icon" data-action="assign-vehicle-driver" data-vehicle-id="${v.id}" title="Assign or change driver for this vehicle">
           <i class="fa-solid fa-id-badge"></i> Set Driver
         </button>`;

    return `
      <tr class="trp-vehicle-row is-state-${stateKey}">
        <td>
          <span class="trp-plate-badge" data-action="view-vehicle" data-vehicle-id="${v.id}" style="cursor: pointer;"><i class="fa-solid fa-truck"></i> ${esc(v.register)}</span>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${esc(v.vehicle_code)}</div>
        </td>
        <td style="font-weight: 600;">
          ${esc(v.model_name)}
          ${activeRouteNote}
        </td>
        <td>
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
            <div>${driverHtml}</div>
            ${setDriverBtn}
          </div>
        </td>
        <td style="font-family: monospace; font-weight: 700;">
          <div>${Number(v.current_km || 0).toLocaleString()} km</div>
          <div style="margin-top: 3px;">${this.buildNextServiceSummary(v)}</div>
        </td>
        <td>${effHtml}</td>
        <td>
          <div style="font-weight: 600;">${v.trips_count} Trip${v.trips_count === 1 ? "" : "s"} • ${Number(v.total_km || 0).toLocaleString()} km</div>
          <div style="font-size: 11px; color: #059669; font-weight: 600;">${fmtQty(v.total_diesel_liters || 0)} L (${fmtCurr(v.total_diesel_cost || 0)})</div>
        </td>
        <td>
          <span class="trp-status-pill ${stateKey}">${esc(v.status)}</span>
        </td>
        <td class="text-right">
          <div class="trp-actions">
            <button type="button" class="trp-btn-icon" data-action="view-vehicle" data-vehicle-id="${v.id}" title="View vehicle profile, service & status history">
              <i class="fa-solid fa-eye"></i>
            </button>
            ${
              stateKey === "available"
                ? `<button type="button" class="trp-btn-icon" style="color: #1677ff; border-color: rgba(22,119,255,0.35);" data-action="dispatch-this-vehicle" data-vehicle-id="${v.id}" title="Start transport with this vehicle">
                     <i class="fa-solid fa-paper-plane"></i> Dispatch
                   </button>`
                : v.active_trip_id
                  ? `<button type="button" class="trp-btn-complete" data-action="complete-trip" data-trip-id="${v.active_trip_id}" title="Complete active trip and log diesel">
                       <i class="fa-solid fa-gas-pump"></i> Complete
                     </button>`
                  : ""
            }
            ${
              !isOnTrip
                ? stateKey === "maintenance"
                  ? `<button type="button" class="trp-btn-icon ready" data-action="toggle-maintenance" data-vehicle-id="${v.id}" data-target-status="Available" title="Return from Maintenance to Available">
                       <i class="fa-solid fa-circle-check"></i> Ready
                     </button>`
                  : `<button type="button" class="trp-btn-icon maint" data-action="toggle-maintenance" data-vehicle-id="${v.id}" data-target-status="Maintenance" title="Move vehicle to Maintenance">
                       <i class="fa-solid fa-screwdriver-wrench"></i>
                     </button>`
                : ""
            }
            <button type="button" class="trp-btn-icon" data-action="open-service-modal" data-vehicle-id="${v.id}" title="Log service record">
              <i class="fa-solid fa-clipboard-list"></i>
            </button>
            <button type="button" class="trp-btn-icon" data-action="edit-vehicle" data-vehicle-id="${v.id}" title="Edit vehicle details">
              <i class="fa-solid fa-pen"></i>
            </button>
            ${
              v.trips_count === 0
                ? `<button type="button" class="trp-btn-icon danger" data-action="delete-vehicle" data-vehicle-id="${v.id}" title="Remove vehicle">
                     <i class="fa-solid fa-trash-can"></i>
                   </button>`
                : ""
            }
          </div>
        </td>
      </tr>
    `;
  }
}

export default VehicleRowBuilder;
