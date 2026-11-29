/**
 * SanjeewaAdvertising - Transport Dispatch Row Builder
 */

"use strict";

export class DispatchRowBuilder {
  static escapeHtml(val) {
    if (val === null || val === undefined) return "";
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  static formatQty(num) {
    const n = parseFloat(num);
    if (isNaN(n)) return "0";
    return String(Number(n.toFixed(3)));
  }

  static formatCurrency(amount) {
    const n = parseFloat(amount) || 0;
    return `Rs. ${n.toLocaleString("en-LK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  static buildRow(d) {
    const isTransit = !d.is_completed;
    const jobTag = d.print_job_code
      ? `<div class="trp-job-pill"><i class="fa-solid fa-print"></i> ${this.escapeHtml(d.print_job_code)}${d.print_job_customer ? " • " + this.escapeHtml(d.print_job_customer) : ""}</div>`
      : "";
    const notesSub = d.notes
      ? `<div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${this.escapeHtml(d.notes)}</div>`
      : "";

    const odoHtml = d.is_completed
      ? `<div style="font-family: monospace; font-size: 12px;">${Number(d.start_km).toLocaleString()} &rarr; <strong>${Number(d.end_km).toLocaleString()} km</strong></div>
         <div style="font-size: 11.5px; font-weight: 700; color: #1677ff;">${Number(d.distance_km).toLocaleString()} km trip</div>`
      : `<div style="font-family: monospace; font-size: 12px;">Start: <strong>${Number(d.start_km).toLocaleString()} km</strong></div>
         <div style="font-size: 11px; color: #d97706;">Awaiting return reading</div>`;

    const dieselHtml = d.is_completed
      ? `<div><strong>${this.formatQty(d.diesel_liters || 0)} L</strong> <span style="font-size: 11px; color: var(--text-muted);">@ Rs. ${Number(d.diesel_rate || 0).toFixed(2)}</span></div>
         <div style="font-weight: 800; color: #059669;">${this.formatCurrency(d.diesel_cost || 0)}</div>
         ${d.actual_km_per_liter ? `<span class="trp-eff-pill">${d.actual_km_per_liter} km/L</span>` : ""}`
      : `<span style="font-size: 11.5px; color: var(--text-muted); font-style: italic;">Log on completion</span>`;

    const statusBadge = isTransit
      ? `<span class="trp-status-pill transit"><i class="fa-solid fa-spinner fa-spin"></i> In Transit</span>`
      : `<span class="trp-status-pill completed"><i class="fa-solid fa-circle-check"></i> Completed</span>`;

    const primaryAction = isTransit
      ? `<button type="button" class="trp-btn-complete" data-action="complete-trip" data-trip-id="${d.id}" title="Complete transport and record diesel used">
           <i class="fa-solid fa-gas-pump"></i> Complete &amp; Diesel
         </button>
         <button type="button" class="trp-btn-icon" data-action="change-trip-driver" data-trip-id="${d.id}" title="Change driver on this vehicle">
           <i class="fa-solid fa-user-pen"></i>
         </button>`
      : `<button type="button" class="trp-btn-icon" data-action="complete-trip" data-trip-id="${d.id}" title="Edit completion odometer or diesel log">
           <i class="fa-solid fa-pen-to-square"></i> Fuel
         </button>`;

    return `
      <tr class="${isTransit ? "trp-row-transit" : ""}">
        <td style="font-family: monospace; font-weight: 700; color: #1677ff;">${this.escapeHtml(d.trip_code)}</td>
        <td>
          <span class="trp-plate-badge" data-action="view-vehicle" data-vehicle-id="${d.truck_id}" style="cursor: pointer;" title="Click to view vehicle profile"><i class="fa-solid fa-truck"></i> ${this.escapeHtml(d.truck_register)}</span>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 3px;">${this.escapeHtml(d.truck_model)}</div>
        </td>
        <td>
          <div style="font-weight: 700;">${this.escapeHtml(d.driver_name)}</div>
          <div style="font-size: 11px; color: var(--text-muted);">${this.escapeHtml(d.driver_mobile || d.driver_type)}</div>
        </td>
        <td style="max-width: 240px;">
          <div style="font-weight: 600;">${this.escapeHtml(d.destination || "Standard Delivery Route")}</div>
          ${jobTag}
          ${notesSub}
        </td>
        <td>
          <div style="font-size: 11.5px;"><strong>Out:</strong> ${this.escapeHtml(d.start_formatted)}</div>
          <div style="font-size: 11.5px; color: ${isTransit ? "#d97706" : "var(--text-muted)"};"><strong>In:</strong> ${this.escapeHtml(d.end_formatted)}</div>
        </td>
        <td>${odoHtml}</td>
        <td>${dieselHtml}</td>
        <td>${statusBadge}</td>
        <td class="text-right">
          <div class="trp-actions">
            ${primaryAction}
            <button type="button" class="trp-btn-icon danger" data-action="delete-trip" data-trip-id="${d.id}" title="Delete trip record">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }
}

export default DispatchRowBuilder;
