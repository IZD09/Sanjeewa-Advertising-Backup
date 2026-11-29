/**
 * SanjeewaAdvertising - Drivers Roster Table Handler
 */

"use strict";

import { DriverRowBuilder } from "../builders/DriverRowBuilder.js";

export class DriverTableHandler {
  render(drivers = [], search = "") {
    const tbody = document.getElementById("trpDriversTbody");
    if (!tbody) return;

    const q = (search || "").trim().toLowerCase();
    const rows = drivers.filter((d) => {
      if (!q) return true;
      const hay = `${d.full_name} ${d.nic} ${d.mobile} ${(d.assigned_vehicles || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });

    if (rows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="trp-empty-row">
            No drivers registered yet. Click <strong>"Add Driver"</strong> to register a driver.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = rows.map((d) => DriverRowBuilder.buildRow(d)).join("");
  }
}

export default DriverTableHandler;
