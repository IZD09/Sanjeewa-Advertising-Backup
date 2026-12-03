/**
 * SanjeewaAdvertising - Vehicle Service & Status History Row Builder
 */

"use strict";

import { DispatchRowBuilder } from "./DispatchRowBuilder.js";

export class ServiceHistoryRowBuilder {
  static buildServiceTypePill(item) {
    const esc = (val) => DispatchRowBuilder.escapeHtml(val);
    const label = item.service_type || "Full Service";
    return `<span class="trp-svc-pill ok"><i class="fa-solid fa-wrench"></i> ${esc(label)}</span>`;
  }

  static buildHealthPill(item) {
    const remaining = Number(item.remaining_km ?? 0);
    if (!item.is_latest_for_truck) {
      return `<span class="trp-svc-pill past"><i class="fa-solid fa-check"></i> Completed Cycle</span>`;
    }
    if (remaining <= 0) {
      return `<span class="trp-svc-pill overdue"><i class="fa-solid fa-triangle-exclamation"></i> Overdue by ${Math.abs(remaining).toLocaleString()} km</span>`;
    }
    if (remaining <= 500) {
      return `<span class="trp-svc-pill due_soon"><i class="fa-solid fa-bell"></i> Due in ${remaining.toLocaleString()} km</span>`;
    }
    return `<span class="trp-svc-pill ok"><i class="fa-solid fa-shield-heart"></i> ${remaining.toLocaleString()} km left</span>`;
  }

  static buildServiceRow(s) {
    const esc = (val) => DispatchRowBuilder.escapeHtml(val);

    return `
      <tr>
        <td style="font-family: monospace; font-weight: 700; color: #d97706;">
          ${esc(s.service_code)}
        </td>
        <td>
          <span class="trp-plate-badge" data-action="view-vehicle" data-vehicle-id="${s.truck_id}" style="cursor: pointer;">
            <i class="fa-solid fa-truck"></i> ${esc(s.truck_register)}
          </span>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${esc(s.truck_model)}</div>
        </td>
        <td style="font-weight: 600;">${esc(s.date_formatted)}</td>
        <td style="font-family: monospace; font-weight: 700;">
          ${Number(s.service_at || 0).toLocaleString()} km
        </td>
        <td>
          <div style="font-family: monospace; font-weight: 800; color: var(--text);">
            ${Number(s.next_service || 0).toLocaleString()} km
          </div>
          <div style="font-size: 10.5px; color: var(--text-muted);">
            Interval: +${Number(s.interval_km || 0).toLocaleString()} km
          </div>
        </td>
        <td>${this.buildServiceTypePill(s)}</td>
        <td class="text-right">
          <div class="trp-actions">
            <button type="button" class="trp-btn-icon" data-action="filter-vehicle-history" data-vehicle-id="${s.truck_id}" title="Filter history to this vehicle">
              <i class="fa-solid fa-filter"></i>
            </button>
            <button type="button" class="trp-btn-icon" data-action="open-service-modal" data-vehicle-id="${s.truck_id}" title="Log new service for this vehicle">
              <i class="fa-solid fa-screwdriver-wrench"></i>
            </button>
            <button type="button" class="trp-btn-icon danger" data-action="delete-service" data-service-id="${s.id}" title="Delete service record">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  static resolveStateCssClass(status) {
    if (status === "On Trip") return "ontrip";
    if (status === "Maintenance") return "maintenance";
    return "available";
  }

  static buildCurrentFleetStatusRow(v, isSelected = false) {
    const esc = (val) => DispatchRowBuilder.escapeHtml(val);
    const stateKey = this.resolveStateCssClass(v.status);

    const toggleActionBtn =
      v.status === "On Trip"
        ? `<button type="button" class="trp-btn-icon" data-action="view-vehicle" data-vehicle-id="${v.id}" title="Vehicle is currently On Trip — view details">
             <i class="fa-solid fa-eye"></i>
           </button>`
        : v.status === "Maintenance"
          ? `<button type="button" class="trp-btn-icon ready" data-action="toggle-maintenance" data-vehicle-id="${v.id}" data-target-status="Available" title="Return vehicle from Maintenance to Available">
               <i class="fa-solid fa-circle-check"></i> Mark Ready
             </button>`
          : `<button type="button" class="trp-btn-icon maint" data-action="toggle-maintenance" data-vehicle-id="${v.id}" data-target-status="Maintenance" title="Put vehicle into Maintenance">
               <i class="fa-solid fa-screwdriver-wrench"></i> Maintenance
             </button>`;

    return `
      <tr class="trp-status-veh-row ${isSelected ? "is-selected" : ""}" data-status-vehicle-id="${v.id}" title="Click to view status history for ${esc(v.register)}">
        <td style="font-weight: 700; color: var(--text);">
          ${esc(v.model_name)}
        </td>
        <td>
          <span class="trp-plate-badge">
            <i class="fa-solid fa-truck"></i> ${esc(v.register)}
          </span>
        </td>
        <td>
          <span class="trp-status-pill ${stateKey}">${esc(v.status)}</span>
        </td>
        <td class="text-right">
          <div class="trp-actions">
            ${toggleActionBtn}
          </div>
        </td>
      </tr>
    `;
  }

  static buildStatusHistoryRow(row) {
    const esc = (val) => DispatchRowBuilder.escapeHtml(val);
    const stateKey = this.resolveStateCssClass(row.status);

    return `
      <tr>
        <td>
          <span class="trp-status-pill ${stateKey}">${esc(row.status)}</span>
        </td>
        <td style="font-weight: 600; font-size: 12px;">
          ${esc(row.change_at_formatted)}
        </td>
      </tr>
    `;
  }
}

export default ServiceHistoryRowBuilder;
