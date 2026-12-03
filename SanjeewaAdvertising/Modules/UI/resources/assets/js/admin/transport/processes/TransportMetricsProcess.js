/**
 * SanjeewaAdvertising - Transport KPI & Tab Metrics Process
 */

"use strict";

import { DispatchRowBuilder } from "../builders/DispatchRowBuilder.js";

export class TransportMetricsProcess {
  renderKpis(kpi = {}) {
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    const fmtQty = (num) => DispatchRowBuilder.formatQty(num);
    const fmtCurr = (amt) => DispatchRowBuilder.formatCurrency(amt);

    setText("kpiTotalDispatches", String(kpi.total_dispatches ?? 0));
    setText(
      "kpiTotalDistanceDesc",
      `${Number(kpi.total_distance_km || 0).toLocaleString()} km logged`
    );
    setText("kpiInTransit", String(kpi.in_transit ?? 0));
    setText("kpiDeliveredToday", String(kpi.delivered_today ?? 0));
    setText("kpiTodayDieselDesc", `${fmtQty(kpi.today_diesel_liters || 0)} L today`);
    setText("kpiActiveVehicles", String(kpi.active_vehicles ?? 0));
    setText(
      "kpiAvailableVehiclesDesc",
      `${kpi.available_vehicles ?? 0} Ready • ${kpi.drivers_count ?? 0} Drivers`
    );
    setText("kpiTotalDieselCost", fmtCurr(kpi.total_diesel_cost || 0));
    setText(
      "kpiTotalDieselLitersDesc",
      `${fmtQty(kpi.total_diesel_liters || 0)} L Consumed`
    );

    const rateEl = document.getElementById("trpHeaderDieselRate");
    if (rateEl) {
      rateEl.textContent = fmtCurr(kpi.current_diesel_rate || 286);
    }
  }

  renderTabBadges(state = {}) {
    const setBadge = (id, count) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(count);
    };

    setBadge("badgeTrpDispatches", (state.dispatches || []).length);
    setBadge("badgeTrpVehicles", (state.vehicles || []).length);
    setBadge("badgeTrpDrivers", (state.drivers || []).length);
    setBadge("badgeTrpDiesel", (state.diesel_prices || []).length);
    setBadge("badgeTrpMaintenance", (state.service_history || []).length);
  }

  populateVehicleFilterDropdown(vehicles = []) {
    const esc = (val) => DispatchRowBuilder.escapeHtml(val);

    const tripSel = document.getElementById("trpFilterTripVehicle");
    if (tripSel) {
      const current = tripSel.value || "ALL";
      tripSel.innerHTML =
        '<option value="ALL">All Vehicles</option>' +
        vehicles
          .map(
            (v) =>
              `<option value="${v.id}" ${String(v.id) === String(current) ? "selected" : ""}>${esc(v.register)} (${esc(v.model_name)})</option>`
          )
          .join("");
    }

    const histSel = document.getElementById("trpFilterHistoryVehicle");
    if (histSel) {
      const currentHist = histSel.value || "ALL";
      histSel.innerHTML =
        '<option value="ALL">All Vehicles (Fleet-Wide)</option>' +
        vehicles
          .map(
            (v) =>
              `<option value="${v.id}" ${String(v.id) === String(currentHist) ? "selected" : ""}>${esc(v.register)} — ${esc(v.model_name)} (${esc(v.status)})</option>`
          )
          .join("");
    }
  }
}

export default TransportMetricsProcess;
