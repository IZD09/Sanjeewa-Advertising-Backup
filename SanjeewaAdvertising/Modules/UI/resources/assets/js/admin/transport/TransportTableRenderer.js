/**
 * SanjeewaAdvertising - Admin Transport Table & KPI Renderer
 *
 * Renders KPI summary cards and the 4 Transport tabs (Dispatches, Vehicles, Drivers, Diesel History).
 */

"use strict";

export class TransportTableRenderer {
  escapeHtml(val) {
    if (val === null || val === undefined) return "";
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  formatQty(num) {
    const n = parseFloat(num);
    if (isNaN(n)) return "0";
    return String(Number(n.toFixed(3)));
  }

  formatCurrency(amount) {
    const n = parseFloat(amount) || 0;
    return `Rs. ${n.toLocaleString("en-LK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  renderKpis(kpi = {}) {
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText("kpiTotalDispatches", String(kpi.total_dispatches ?? 0));
    setText(
      "kpiTotalDistanceDesc",
      `${Number(kpi.total_distance_km || 0).toLocaleString()} km logged`
    );
    setText("kpiInTransit", String(kpi.in_transit ?? 0));
    setText("kpiDeliveredToday", String(kpi.delivered_today ?? 0));
    setText(
      "kpiTodayDieselDesc",
      `${this.formatQty(kpi.today_diesel_liters || 0)} L today`
    );
    setText("kpiActiveVehicles", String(kpi.active_vehicles ?? 0));
    setText(
      "kpiAvailableVehiclesDesc",
      `${kpi.available_vehicles ?? 0} Ready • ${kpi.drivers_count ?? 0} Drivers`
    );
    setText("kpiTotalDieselCost", this.formatCurrency(kpi.total_diesel_cost || 0));
    setText(
      "kpiTotalDieselLitersDesc",
      `${this.formatQty(kpi.total_diesel_liters || 0)} L Consumed`
    );

    const rateEl = document.getElementById("trpHeaderDieselRate");
    if (rateEl) {
      rateEl.textContent = this.formatCurrency(kpi.current_diesel_rate || 286);
    }
  }

  renderTabBadges(state) {
    const setBadge = (id, count) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(count);
    };

    setBadge("badgeTrpDispatches", (state.dispatches || []).length);
    setBadge("badgeTrpVehicles", (state.vehicles || []).length);
    setBadge("badgeTrpDrivers", (state.drivers || []).length);
    setBadge("badgeTrpDiesel", (state.diesel_prices || []).length);
  }

  populateVehicleFilterDropdown(vehicles = []) {
    const sel = document.getElementById("trpFilterTripVehicle");
    if (!sel) return;

    const current = sel.value || "ALL";
    sel.innerHTML =
      '<option value="ALL">All Vehicles</option>' +
      vehicles
        .map(
          (v) =>
            `<option value="${v.id}" ${String(v.id) === String(current) ? "selected" : ""}>${this.escapeHtml(v.register)} (${this.escapeHtml(v.model_name)})</option>`
        )
        .join("");
  }

  renderDispatches(dispatches = [], filters = {}) {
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

    tbody.innerHTML = rows
      .map((d) => {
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
      })
      .join("");
  }

  renderVehicles(vehicles = [], filters = {}) {
    const tbody = document.getElementById("trpVehiclesTbody");
    const cardsGrid = document.getElementById("trpVehiclesCardsView");

    const q = (filters.search || "").trim().toLowerCase();
    const statusFilter = filters.status || "ALL";

    const rows = vehicles.filter((v) => {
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
        cardsGrid.innerHTML = rows
          .map((v) => {
            const statusClass =
              v.status === "On Trip"
                ? "ontrip"
                : v.status === "Maintenance"
                  ? "maintenance"
                  : "available";

            const activeRouteBanner = v.active_trip_id
              ? `<div class="trp-vehicle-live-route">
                   <i class="fa-solid fa-route"></i>
                   <span>In Transit: <strong>${this.escapeHtml(v.active_trip_destination || "Active Delivery")}</strong> (${this.escapeHtml(v.active_trip_driver_name || "Assigned Driver")})</span>
                 </div>`
              : "";

            const driverText = v.default_driver_name
              ? `<div style="min-width: 0;">
                   <div style="font-size: 12.5px; font-weight: 700; color: var(--text);">${this.escapeHtml(v.default_driver_name)}</div>
                   <div style="font-size: 11px; color: var(--text-muted);">${this.escapeHtml(v.default_driver_mobile || "Default Assigned Driver")}</div>
                 </div>`
              : `<div style="font-size: 12px; color: var(--text-muted); font-style: italic;">No default driver assigned</div>`;

            const isOnTrip = v.status === "On Trip" || Boolean(v.active_trip_id);
            const setDriverCardBtn = isOnTrip
              ? `<button type="button" class="trp-btn-icon is-disabled" disabled aria-disabled="true" title="Cannot change driver while vehicle is On Trip">
                   <i class="fa-solid fa-lock"></i> Set Driver
                 </button>`
              : `<button type="button" class="trp-btn-icon" data-action="assign-vehicle-driver" data-vehicle-id="${v.id}" title="Assign or change driver">
                   <i class="fa-solid fa-user-gear"></i> Set Driver
                 </button>`;

            const primaryBtn =
              v.status === "Available"
                ? `<button type="button" class="trp-btn-icon" style="color: #1677ff; border-color: rgba(22,119,255,0.35);" data-action="dispatch-this-vehicle" data-vehicle-id="${v.id}">
                     <i class="fa-solid fa-paper-plane"></i> Dispatch
                   </button>`
                : v.active_trip_id
                  ? `<button type="button" class="trp-btn-complete" data-action="complete-trip" data-trip-id="${v.active_trip_id}">
                       <i class="fa-solid fa-gas-pump"></i> Complete
                     </button>`
                  : "";

            return `
              <article class="trp-vehicle-card ${v.status === "On Trip" ? "is-ontrip" : ""}">
                <div class="trp-vehicle-card-top">
                  <div class="trp-vehicle-card-identity">
                    <div class="trp-vehicle-card-avatar">
                      <i class="fa-solid fa-truck-front"></i>
                    </div>
                    <div style="min-width: 0;">
                      <h4 class="trp-vehicle-card-title">
                        <span class="trp-plate-badge" data-action="view-vehicle" data-vehicle-id="${v.id}" style="cursor: pointer;"><i class="fa-solid fa-truck"></i> ${this.escapeHtml(v.register)}</span>
                        <span style="font-size: 11px; font-family: monospace; color: var(--text-muted);">${this.escapeHtml(v.vehicle_code)}</span>
                      </h4>
                      <div class="trp-vehicle-card-sub">${this.escapeHtml(v.model_name)}</div>
                    </div>
                  </div>
                  <span class="trp-status-pill ${statusClass}">${this.escapeHtml(v.status)}</span>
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
                    <strong class="val" style="color: #059669;">${this.formatQty(v.total_diesel_liters || 0)} L (${this.formatCurrency(v.total_diesel_cost || 0)})</strong>
                  </div>
                </div>

                <div class="trp-vehicle-driver-bar">
                  <div class="trp-vehicle-driver-info">
                    <i class="fa-solid fa-id-card-clip"></i>
                    ${driverText}
                  </div>
                  ${setDriverCardBtn}
                </div>

                <div class="trp-vehicle-card-footer">
                  <button type="button" class="trp-btn-icon" data-action="view-vehicle" data-vehicle-id="${v.id}" title="View full vehicle profile and trip history">
                    <i class="fa-solid fa-eye"></i> View Details
                  </button>
                  <div class="trp-actions">
                    ${primaryBtn}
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
          })
          .join("");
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

    tbody.innerHTML = rows
      .map((v) => {
        const statusClass =
          v.status === "On Trip"
            ? "ontrip"
            : v.status === "Maintenance"
              ? "maintenance"
              : "available";

        const driverHtml = v.default_driver_name
          ? `<div style="font-weight: 700;">${this.escapeHtml(v.default_driver_name)}</div>
             <div style="font-size: 11px; color: var(--text-muted);">${this.escapeHtml(v.default_driver_mobile || "Default Driver")}</div>`
          : `<span style="color: var(--text-muted); font-style: italic;">No default driver</span>`;

        const activeRouteNote = v.active_trip_id
          ? `<div style="font-size: 11px; color: #0284c7; margin-top: 2px;"><i class="fa-solid fa-route"></i> Active: ${this.escapeHtml(v.active_trip_destination || "In Transit")}</div>`
          : "";

        const effHtml = v.fuel_efficiency
          ? `<span class="trp-eff-pill">${v.fuel_efficiency} km/L</span>`
          : `<span style="color: var(--text-muted);">—</span>`;

        const isOnTripRow = v.status === "On Trip" || Boolean(v.active_trip_id);
        const setDriverRowBtn = isOnTripRow
          ? `<button type="button" class="trp-btn-icon is-disabled" disabled aria-disabled="true" title="Cannot change driver while vehicle is On Trip">
               <i class="fa-solid fa-lock"></i> Set Driver
             </button>`
          : `<button type="button" class="trp-btn-icon" data-action="assign-vehicle-driver" data-vehicle-id="${v.id}" title="Assign or change driver for this vehicle">
               <i class="fa-solid fa-id-badge"></i> Set Driver
             </button>`;

        return `
          <tr>
            <td>
              <span class="trp-plate-badge" data-action="view-vehicle" data-vehicle-id="${v.id}" style="cursor: pointer;"><i class="fa-solid fa-truck"></i> ${this.escapeHtml(v.register)}</span>
              <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${this.escapeHtml(v.vehicle_code)}</div>
            </td>
            <td style="font-weight: 600;">
              ${this.escapeHtml(v.model_name)}
              ${activeRouteNote}
            </td>
            <td>
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                <div>${driverHtml}</div>
                ${setDriverRowBtn}
              </div>
            </td>
            <td style="font-family: monospace; font-weight: 700;">
              ${Number(v.current_km || 0).toLocaleString()} km
            </td>
            <td>${effHtml}</td>
            <td>
              <div style="font-weight: 600;">${v.trips_count} Trip${v.trips_count === 1 ? "" : "s"} • ${Number(v.total_km || 0).toLocaleString()} km</div>
              <div style="font-size: 11px; color: #059669; font-weight: 600;">${this.formatQty(v.total_diesel_liters || 0)} L (${this.formatCurrency(v.total_diesel_cost || 0)})</div>
            </td>
            <td>
              <span class="trp-status-pill ${statusClass}">${this.escapeHtml(v.status)}</span>
            </td>
            <td class="text-right">
              <div class="trp-actions">
                <button type="button" class="trp-btn-icon" data-action="view-vehicle" data-vehicle-id="${v.id}" title="View vehicle profile and history">
                  <i class="fa-solid fa-eye"></i>
                </button>
                ${
                  v.status === "Available"
                    ? `<button type="button" class="trp-btn-icon" style="color: #1677ff; border-color: rgba(22,119,255,0.35);" data-action="dispatch-this-vehicle" data-vehicle-id="${v.id}" title="Start transport with this vehicle">
                         <i class="fa-solid fa-paper-plane"></i> Dispatch
                       </button>`
                    : v.active_trip_id
                      ? `<button type="button" class="trp-btn-complete" data-action="complete-trip" data-trip-id="${v.active_trip_id}" title="Complete active trip and log diesel">
                           <i class="fa-solid fa-gas-pump"></i> Complete
                         </button>`
                      : ""
                }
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
      })
      .join("");
  }

  renderVehicleProfileModal(vehicle, dispatches = []) {
    const titleEl = document.getElementById("viewVehicleHeaderPlate");
    const bodyEl = document.getElementById("modalViewVehicleBody");
    const footerEl = document.getElementById("modalViewVehicleFooter");
    if (!vehicle || !bodyEl) return;

    if (titleEl) {
      titleEl.textContent = `${vehicle.register} — ${vehicle.model_name}`;
    }

    const vehicleTrips = (dispatches || []).filter(
      (d) => Number(d.truck_id) === Number(vehicle.id)
    );

    const statusClass =
      vehicle.status === "On Trip"
        ? "ontrip"
        : vehicle.status === "Maintenance"
          ? "maintenance"
          : "available";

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
                     <td style="font-family: monospace; font-weight: 700; color: #1677ff;">${this.escapeHtml(t.trip_code)}</td>
                     <td>${this.escapeHtml(t.start_formatted)}</td>
                     <td style="font-weight: 600;">${this.escapeHtml(t.driver_name)}</td>
                     <td>${this.escapeHtml(t.destination)}</td>
                     <td style="font-family: monospace;">${t.is_completed ? `${Number(t.distance_km || 0).toLocaleString()} km` : "In Transit"}</td>
                     <td>${t.is_completed ? `<strong>${this.formatQty(t.diesel_liters || 0)} L</strong> (${this.formatCurrency(t.diesel_cost || 0)})` : "—"}</td>
                     <td><span class="trp-status-pill ${t.is_completed ? "completed" : "transit"}">${this.escapeHtml(t.status)}</span></td>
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
          <span class="trp-plate-badge" style="font-size: 14px; padding: 5px 12px;"><i class="fa-solid fa-truck"></i> ${this.escapeHtml(vehicle.register)}</span>
          <div>
            <div style="font-weight: 800; font-size: 14.5px; color: var(--text);">${this.escapeHtml(vehicle.model_name)}</div>
            <div style="font-size: 11.5px; color: var(--text-muted);">Code: ${this.escapeHtml(vehicle.vehicle_code)} • Default Driver: <strong>${this.escapeHtml(vehicle.default_driver_name || "Unassigned")}</strong></div>
          </div>
        </div>
        <span class="trp-status-pill ${statusClass}">${this.escapeHtml(vehicle.status)}</span>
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
          <strong class="val" style="color: #059669;">${this.formatQty(vehicle.total_diesel_liters || 0)} L (${this.formatCurrency(vehicle.total_diesel_cost || 0)})</strong>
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
      const isVehicleOnTrip = vehicle.status === "On Trip" || Boolean(vehicle.active_trip_id);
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
          vehicle.status === "Available"
            ? `<button type="button" class="ant-btn ant-btn-primary" data-action="dispatch-this-vehicle" data-vehicle-id="${vehicle.id}">
                 <i class="fa-solid fa-paper-plane"></i> Dispatch Vehicle
               </button>`
            : ""
        }
      `;
    }
  }

  renderDrivers(drivers = [], search = "") {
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

    tbody.innerHTML = rows
      .map((d) => {
        const vehiclesHtml =
          Array.isArray(d.assigned_vehicles) && d.assigned_vehicles.length > 0
            ? d.assigned_vehicles
                .map(
                  (reg) =>
                    `<span class="trp-plate-badge" style="margin-right: 4px;"><i class="fa-solid fa-truck"></i> ${this.escapeHtml(reg)}</span>`
                )
                .join("")
            : `<span style="color: var(--text-muted);">—</span>`;

        const dutyBadge = d.is_on_trip
          ? `<span class="trp-status-pill transit"><i class="fa-solid fa-route"></i> On Trip (${this.escapeHtml(d.active_trip_truck || "")})</span>`
          : d.is_active
            ? `<span class="trp-status-pill available"><i class="fa-solid fa-circle-check"></i> Available</span>`
            : `<span class="trp-status-pill maintenance">${this.escapeHtml(d.status)}</span>`;

        return `
          <tr>
            <td>
              <div style="font-weight: 700;">${this.escapeHtml(d.full_name)}</div>
              <div style="font-size: 11px; color: #0284c7; font-weight: 600;">${this.escapeHtml(d.staff_type)}</div>
            </td>
            <td style="font-family: monospace;">${this.escapeHtml(d.nic)}</td>
            <td>${this.escapeHtml(d.mobile)}</td>
            <td>${vehiclesHtml}</td>
            <td>${dutyBadge}</td>
            <td>
              <div style="font-weight: 600;">${d.transports_count} Trip${d.transports_count === 1 ? "" : "s"} • ${Number(d.total_km || 0).toLocaleString()} km</div>
              <div style="font-size: 11px; color: var(--text-muted);">${this.formatQty(d.total_diesel_liters || 0)} L Diesel Logged</div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  renderDieselPrices(dieselPrices = []) {
    this.renderDieselPriceStatsAndChart(dieselPrices);

    const tbody = document.getElementById("trpDieselTbody");
    if (!tbody) return;

    if (dieselPrices.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="trp-empty-row">No diesel price history recorded yet.</td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = dieselPrices
      .map((dp, idx) => {
        const badge =
          idx === 0
            ? `<span class="trp-status-pill available"><i class="fa-solid fa-bolt"></i> Current Active Rate</span>`
            : `<span class="trp-status-pill" style="background: rgba(100,116,139,0.12); color: var(--text-muted);">Historical Rate</span>`;

        const prevEntry = dieselPrices[idx + 1];
        let deltaHtml = `<span class="trp-diesel-delta is-flat">Initial Rate</span>`;
        if (prevEntry) {
          const currPrice = parseFloat(dp.price) || 0;
          const prevPrice = parseFloat(prevEntry.price) || 0;
          const diff = currPrice - prevPrice;
          const pct = prevPrice > 0 ? ((diff / prevPrice) * 100).toFixed(1) : "0.0";
          if (diff > 0.004) {
            deltaHtml = `<span class="trp-diesel-delta is-up"><i class="fa-solid fa-arrow-trend-up"></i> +Rs. ${diff.toFixed(2)} (+${pct}%)</span>`;
          } else if (diff < -0.004) {
            deltaHtml = `<span class="trp-diesel-delta is-down"><i class="fa-solid fa-arrow-trend-down"></i> -Rs. ${Math.abs(diff).toFixed(2)} (${pct}%)</span>`;
          } else {
            deltaHtml = `<span class="trp-diesel-delta is-flat"><i class="fa-solid fa-minus"></i> No change</span>`;
          }
        }

        return `
          <tr>
            <td style="font-family: monospace; font-weight: 700;">#DSL-${String(dp.id).padStart(3, "0")}</td>
            <td>${this.escapeHtml(dp.date_formatted)}</td>
            <td style="font-weight: 800; font-size: 14px; color: #059669;">${this.formatCurrency(dp.price)} / L</td>
            <td>${deltaHtml}</td>
            <td>${dp.transports_count} Trip${dp.transports_count === 1 ? "" : "s"}</td>
            <td>${badge}</td>
          </tr>
        `;
      })
      .join("");
  }

  renderDieselPriceStatsAndChart(dieselPrices = []) {
    const setText = (id, val, color = "") => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = val;
      if (color) {
        el.style.color = color;
      } else {
        el.style.removeProperty("color");
      }
    };

    if (!Array.isArray(dieselPrices) || dieselPrices.length === 0) {
      setText("dieselStatCurrent", "—");
      setText("dieselStatChange", "—");
      setText("dieselStatMin", "—");
      setText("dieselStatMax", "—");
      if (this.dieselChartInstance) {
        this.dieselChartInstance.destroy();
        this.dieselChartInstance = null;
      }
      return;
    }

    const numericPrices = dieselPrices.map((d) => parseFloat(d.price) || 0);
    const currentPrice = numericPrices[0] || 0;
    const minPrice = Math.min(...numericPrices);
    const maxPrice = Math.max(...numericPrices);

    setText("dieselStatCurrent", `${this.formatCurrency(currentPrice)} / L`);
    setText("dieselStatMin", `${this.formatCurrency(minPrice)} / L`);
    setText("dieselStatMax", `${this.formatCurrency(maxPrice)} / L`);

    if (dieselPrices.length > 1) {
      const prevPrice = numericPrices[1] || 0;
      const diff = currentPrice - prevPrice;
      const pct = prevPrice > 0 ? ((diff / prevPrice) * 100).toFixed(1) : "0.0";
      if (diff > 0.004) {
        setText("dieselStatChange", `▲ +Rs. ${diff.toFixed(2)} (+${pct}%)`, "#dc2626");
      } else if (diff < -0.004) {
        setText("dieselStatChange", `▼ -Rs. ${Math.abs(diff).toFixed(2)} (${pct}%)`, "#059669");
      } else {
        setText("dieselStatChange", "No change (0.0%)", "");
      }
    } else {
      setText("dieselStatChange", "Initial Rate", "");
    }

    const canvas = document.getElementById("trpDieselPriceChart");
    if (!canvas || typeof window.Chart === "undefined") {
      return;
    }

    const chronological = [...dieselPrices].reverse();
    const labels = chronological.map((d) => d.date_formatted || d.date || `#${d.id}`);
    const dataPoints = chronological.map((d) => parseFloat(d.price) || 0);

    const pointColors = dataPoints.map((price, i) => {
      if (i === 0) return "#1677ff";
      const prev = dataPoints[i - 1];
      if (price > prev + 0.004) return "#ef4444";
      if (price < prev - 0.004) return "#10b981";
      return "#1677ff";
    });

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const gridColor = isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(148, 163, 184, 0.22)";
    const tickColor = isDark ? "#94a3b8" : "#64748b";

    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(0, 0, 0, 240);
    gradient.addColorStop(0, "rgba(22, 119, 255, 0.24)");
    gradient.addColorStop(1, "rgba(22, 119, 255, 0.01)");

    if (this.dieselChartInstance) {
      this.dieselChartInstance.destroy();
      this.dieselChartInstance = null;
    }

    this.dieselChartInstance = new window.Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Diesel Price (Rs. / L)",
            data: dataPoints,
            borderColor: "#1677ff",
            backgroundColor: gradient,
            borderWidth: 2.5,
            fill: true,
            tension: 0,
            pointStyle: "rect",
            pointBackgroundColor: pointColors,
            pointBorderColor: isDark ? "#0f172a" : "#ffffff",
            pointBorderWidth: 2,
            pointRadius: 5,
            pointHoverRadius: 7,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false,
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: isDark ? "#1e293b" : "#0f172a",
            titleColor: "#f8fafc",
            bodyColor: "#e2e8f0",
            padding: 11,
            cornerRadius: 9,
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const entry = chronological[idx];
                if (!entry) return "";
                return `${entry.date_formatted} (#DSL-${String(entry.id).padStart(3, "0")})`;
              },
              label: (item) => {
                const idx = item.dataIndex;
                const price = Number(item.raw || 0);
                const lines = [`Rate: Rs. ${price.toFixed(2)} / L`];
                if (idx > 0) {
                  const prev = dataPoints[idx - 1];
                  const diff = price - prev;
                  const pct = prev > 0 ? ((diff / prev) * 100).toFixed(1) : "0.0";
                  if (diff > 0.004) {
                    lines.push(`Change: ▲ +Rs. ${diff.toFixed(2)} (+${pct}%)`);
                  } else if (diff < -0.004) {
                    lines.push(`Change: ▼ -Rs. ${Math.abs(diff).toFixed(2)} (${pct}%)`);
                  } else {
                    lines.push("Change: No change");
                  }
                } else {
                  lines.push("Change: Initial recorded rate");
                }
                const entry = chronological[idx];
                if (entry) {
                  lines.push(`Trips at rate: ${entry.transports_count ?? 0}`);
                }
                return lines;
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            ticks: {
              color: tickColor,
              font: { size: 11, weight: "600" },
            },
          },
          y: {
            grid: {
              color: gridColor,
            },
            ticks: {
              color: tickColor,
              font: { size: 11, weight: "600" },
              callback: (value) => `Rs. ${value}`,
            },
          },
        },
      },
    });
  }
}

export default TransportTableRenderer;
