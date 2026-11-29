/**
 * SanjeewaAdvertising - Driver Roster Row Builder
 */

"use strict";

import { DispatchRowBuilder } from "./DispatchRowBuilder.js";

export class DriverRowBuilder {
  static buildRow(d) {
    const esc = (val) => DispatchRowBuilder.escapeHtml(val);
    const fmtQty = (num) => DispatchRowBuilder.formatQty(num);

    const vehiclesHtml =
      Array.isArray(d.assigned_vehicles) && d.assigned_vehicles.length > 0
        ? d.assigned_vehicles
            .map(
              (reg) =>
                `<span class="trp-plate-badge" style="margin-right: 4px;"><i class="fa-solid fa-truck"></i> ${esc(reg)}</span>`
            )
            .join("")
        : `<span style="color: var(--text-muted);">—</span>`;

    const dutyBadge = d.is_on_trip
      ? `<span class="trp-status-pill transit"><i class="fa-solid fa-route"></i> On Trip (${esc(d.active_trip_truck || "")})</span>`
      : d.is_active
        ? `<span class="trp-status-pill available"><i class="fa-solid fa-circle-check"></i> Available</span>`
        : `<span class="trp-status-pill maintenance">${esc(d.status)}</span>`;

    return `
      <tr>
        <td>
          <div style="font-weight: 700;">${esc(d.full_name)}</div>
          <div style="font-size: 11px; color: #0284c7; font-weight: 600;">${esc(d.staff_type)}</div>
        </td>
        <td style="font-family: monospace;">${esc(d.nic)}</td>
        <td>${esc(d.mobile)}</td>
        <td>${vehiclesHtml}</td>
        <td>${dutyBadge}</td>
        <td>
          <div style="font-weight: 600;">${d.transports_count} Trip${d.transports_count === 1 ? "" : "s"} • ${Number(d.total_km || 0).toLocaleString()} km</div>
          <div style="font-size: 11px; color: var(--text-muted);">${fmtQty(d.total_diesel_liters || 0)} L Diesel Logged</div>
        </td>
      </tr>
    `;
  }
}

export default DriverRowBuilder;
