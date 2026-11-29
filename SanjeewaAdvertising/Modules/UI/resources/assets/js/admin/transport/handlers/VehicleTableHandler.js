/**
 * SanjeewaAdvertising - Fleet Vehicles Cards & Table Handler
 *
 * Orders vehicles: On Trip -> Available -> Maintenance
 * and renders both Fleet Cards Grid and Table View with state-based color accents.
 */

"use strict";

import { VehicleRowBuilder } from "../builders/VehicleRowBuilder.js";

export class VehicleTableHandler {
  render(vehicles = [], filters = {}) {
    const tbody = document.getElementById("trpVehiclesTbody");
    const cardsGrid = document.getElementById("trpVehiclesCardsView");

    const q = (filters.search || "").trim().toLowerCase();
    const statusFilter = filters.status || "ALL";

    const sorted = VehicleRowBuilder.sortVehiclesByState(vehicles);
    const rows = sorted.filter((v) => {
      if (statusFilter !== "ALL" && v.status !== statusFilter) return false;
      if (q) {
        const hay = `${v.register} ${v.model_name} ${v.default_driver_name || ""} ${v.active_trip_driver_name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (cardsGrid) {
      if (rows.length === 0) {
        cardsGrid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 40px 20px; color: var(--text-muted);">
            <i class="fa-solid fa-truck-front" style="font-size: 24px; color: #1677ff; opacity: 0.65; display: block; margin-bottom: 8px;"></i>
            No fleet vehicles match your search. Click <strong>"Add New Vehicle"</strong> to register a vehicle.
          </div>
        `;
      } else {
        cardsGrid.innerHTML = rows.map((v) => VehicleRowBuilder.buildCard(v)).join("");
      }
    }

    if (!tbody) return;

    if (rows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="trp-empty-row">
            No fleet vehicles found. Click <strong>"Add Vehicle"</strong> to register a truck, van, or three-wheeler.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = rows.map((v) => VehicleRowBuilder.buildTableRow(v)).join("");
  }
}

export default VehicleTableHandler;
