/**
 * SanjeewaAdvertising - Transport Dispatches Table Handler
 */

"use strict";

import { DispatchRowBuilder } from "../builders/DispatchRowBuilder.js";

export class DispatchTableHandler {
  render(dispatches = [], filters = {}) {
    const tbody = document.getElementById("trpDispatchesTbody");
    if (!tbody) return;

    const q = (filters.search || "").trim().toLowerCase();
    const statusFilter = filters.status || "ALL";
    const vehicleFilter = filters.vehicleId || "ALL";
    const dateFilter = filters.date || "";

    const rows = dispatches.filter((d) => {
      if (statusFilter !== "ALL" && d.status !== statusFilter) return false;
      if (vehicleFilter !== "ALL" && String(d.truck_id) !== String(vehicleFilter)) return false;
      if (dateFilter && d.start_date !== dateFilter) return false;
      if (q) {
        const hay = `${d.trip_code} ${d.truck_register} ${d.truck_model} ${d.driver_name} ${d.destination} ${d.print_job_code || ""} ${d.print_job_customer || ""} ${d.notes || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (rows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="9" class="trp-empty-row">
            <i class="fa-solid fa-truck-ramp-box" style="font-size: 22px; display: block; margin-bottom: 8px; color: #1677ff; opacity: 0.65;"></i>
            No transport dispatches match the current filters. Click <strong>"Start Transport"</strong> to dispatch a vehicle.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = rows.map((d) => DispatchRowBuilder.buildRow(d)).join("");
  }
}

export default DispatchTableHandler;
