/**
 * SanjeewaAdvertising - Admin Transport & Fleet Management Process Controller
 *
 * Follows the modular architecture of hr-management, user-control, and payments modules:
 * - TransportDataLoader
 * - builders/ (DispatchRowBuilder, VehicleRowBuilder, DriverRowBuilder, DieselPriceRowBuilder)
 * - handlers/ (DispatchTableHandler, VehicleTableHandler, DriverTableHandler, DieselPriceTableHandler)
 * - modals/ (ViewVehicleModal, TransportModalsController)
 * - processes/ (TransportMetricsProcess, TransportTabNavigationProcess, AdminTransportManager)
 */

"use strict";

import { LiveSyncManager } from "../../../core/LiveSyncManager.js";
import { ConfirmModalHelper } from "../../../core/ConfirmModalHelper.js";
import { TransportDataLoader } from "../TransportDataLoader.js";
import {
  DispatchTableHandler,
  VehicleTableHandler,
  DriverTableHandler,
  DieselPriceTableHandler,
  ServiceAndStatusHistoryHandler,
} from "../handlers/index.js";
import { ViewVehicleModal, TransportModalsController } from "../modals/index.js";
import { TransportMetricsProcess } from "./TransportMetricsProcess.js";
import { TransportTabNavigationProcess } from "./TransportTabNavigationProcess.js";

export class AdminTransportManager {
  constructor() {
    this.root = document.getElementById("module-transport");
    if (!this.root) return;

    this.state = window.__INITIAL_TRANSPORT_DATA__ || {
      kpi: {},
      dispatches: [],
      vehicles: [],
      models: [],
      drivers: [],
      all_staff: [],
      diesel_prices: [],
      service_history: [],
      status_history: [],
      deliverable_jobs: [],
    };

    this.tripFilters = {
      search: "",
      status: "ALL",
      vehicleId: "ALL",
      date: "",
    };

    this.vehicleFilters = {
      search: "",
      status: "ALL",
    };

    this.historyFilters = {
      search: "",
      vehicleId: "ALL",
    };

    this.driverSearch = "";

    this.dataService = new TransportDataLoader();
    this.metricsProcess = new TransportMetricsProcess();
    this.dispatchHandler = new DispatchTableHandler();
    this.vehicleHandler = new VehicleTableHandler();
    this.driverHandler = new DriverTableHandler();
    this.dieselHandler = new DieselPriceTableHandler();
    this.historyHandler = new ServiceAndStatusHistoryHandler();
    this.viewVehicleModal = new ViewVehicleModal();

    this.modals = new TransportModalsController({
      getState: () => this.state,
      dataService: this.dataService,
      onMutated: () => this.refreshData(),
      showToast: (msg, type) => this.showToast(msg, type),
    });

    this.tabNavigationProcess = new TransportTabNavigationProcess({
      root: this.root,
      onDieselChartVisible: () => {
        this.dieselHandler.renderStatsAndChart(this.state.diesel_prices || []);
      },
    });

    this.init();
  }

  init() {
    if (window.sidebarComponent) {
      window.sidebarComponent.setActiveRoute("transport");
    }

    this.bindHeaderAndToolbarActions();
    this.bindFilters();
    this.bindTableActions();

    this.renderAll();

    if (!window.__INITIAL_TRANSPORT_DATA__) {
      this.refreshData();
    }

    LiveSyncManager.subscribe(
      ["transport", "hr"],
      () => {
        this.refreshData();
      },
      { key: "admin-transport-live-sync" }
    );
  }

  async refreshData() {
    try {
      const fresh = await this.dataService.fetchDashboardData();
      if (fresh) {
        this.state = fresh;
        this.renderAll();
      }
    } catch (err) {
      // Non-blocking refresh failure
    }
  }

  renderAll() {
    this.metricsProcess.renderKpis(this.state.kpi || {});
    this.metricsProcess.renderTabBadges(this.state);
    this.metricsProcess.populateVehicleFilterDropdown(this.state.vehicles || []);
    this.dispatchHandler.render(this.state.dispatches || [], this.tripFilters);
    this.vehicleHandler.render(this.state.vehicles || [], this.vehicleFilters);
    this.driverHandler.render(this.state.drivers || [], this.driverSearch);
    this.dieselHandler.render(this.state.diesel_prices || []);
    this.historyHandler.render(this.state, this.historyFilters);
  }

  bindHeaderAndToolbarActions() {
    const openAddVehicle = () => this.modals.openVehicleModal(null);
    const openStartDispatch = () => this.modals.openStartDispatchModal(null);
    const openDiesel = () => this.modals.openDieselPriceModal();
    const openAddDriver = () => this.modals.openAddDriverModal();
    const openAddService = () => {
      const preselect = this.historyFilters.vehicleId !== "ALL" ? Number(this.historyFilters.vehicleId) : null;
      this.modals.openAddServiceModal(preselect);
    };

    document.getElementById("btnOpenAddVehicleModal")?.addEventListener("click", openAddVehicle);
    document.getElementById("btnToolbarAddVehicle")?.addEventListener("click", openAddVehicle);

    document.getElementById("btnOpenStartDispatchModal")?.addEventListener("click", openStartDispatch);
    document.getElementById("btnToolbarStartDispatch")?.addEventListener("click", openStartDispatch);

    document.getElementById("btnOpenDieselModal")?.addEventListener("click", openDiesel);
    document.getElementById("btnToolbarUpdateDiesel")?.addEventListener("click", openDiesel);

    document.getElementById("btnOpenAddDriverModal")?.addEventListener("click", openAddDriver);
    document.getElementById("btnToolbarAddDriver")?.addEventListener("click", openAddDriver);

    document.getElementById("btnOpenAddServiceModal")?.addEventListener("click", openAddService);
    document.getElementById("btnToolbarAddService")?.addEventListener("click", openAddService);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.modals.closeAll();
      }
    });
  }

  bindFilters() {
    document.getElementById("trpSearchDispatches")?.addEventListener("input", (e) => {
      this.tripFilters.search = e.target.value;
      this.dispatchHandler.render(this.state.dispatches || [], this.tripFilters);
    });

    document.getElementById("trpFilterTripStatus")?.addEventListener("change", (e) => {
      this.tripFilters.status = e.target.value;
      this.dispatchHandler.render(this.state.dispatches || [], this.tripFilters);
    });

    document.getElementById("trpFilterTripVehicle")?.addEventListener("change", (e) => {
      this.tripFilters.vehicleId = e.target.value;
      this.dispatchHandler.render(this.state.dispatches || [], this.tripFilters);
    });

    document.getElementById("trpFilterTripDate")?.addEventListener("change", (e) => {
      this.tripFilters.date = e.target.value;
      this.dispatchHandler.render(this.state.dispatches || [], this.tripFilters);
    });

    document.getElementById("btnResetTripFilters")?.addEventListener("click", () => {
      this.tripFilters = { search: "", status: "ALL", vehicleId: "ALL", date: "" };
      const s = document.getElementById("trpSearchDispatches");
      const st = document.getElementById("trpFilterTripStatus");
      const vh = document.getElementById("trpFilterTripVehicle");
      const dt = document.getElementById("trpFilterTripDate");
      if (s) s.value = "";
      if (st) st.value = "ALL";
      if (vh) vh.value = "ALL";
      if (dt) dt.value = "";
      this.dispatchHandler.render(this.state.dispatches || [], this.tripFilters);
    });

    document.getElementById("trpSearchVehicles")?.addEventListener("input", (e) => {
      this.vehicleFilters.search = e.target.value;
      this.vehicleHandler.render(this.state.vehicles || [], this.vehicleFilters);
    });

    document.getElementById("trpFilterVehicleStatus")?.addEventListener("change", (e) => {
      this.vehicleFilters.status = e.target.value;
      this.vehicleHandler.render(this.state.vehicles || [], this.vehicleFilters);
    });

    document.getElementById("trpSearchDrivers")?.addEventListener("input", (e) => {
      this.driverSearch = e.target.value;
      this.driverHandler.render(this.state.drivers || [], this.driverSearch);
    });

    document.getElementById("trpSearchHistory")?.addEventListener("input", (e) => {
      this.historyFilters.search = e.target.value;
      this.historyHandler.render(this.state, this.historyFilters);
    });

    document.getElementById("trpFilterHistoryVehicle")?.addEventListener("change", (e) => {
      this.historyFilters.vehicleId = e.target.value;
      this.historyHandler.render(this.state, this.historyFilters);
    });

    document.getElementById("btnResetHistoryFilters")?.addEventListener("click", () => {
      this.historyFilters = { search: "", vehicleId: "ALL" };
      const hs = document.getElementById("trpSearchHistory");
      const hv = document.getElementById("trpFilterHistoryVehicle");
      if (hs) hs.value = "";
      if (hv) hv.value = "ALL";
      this.historyHandler.render(this.state, this.historyFilters);
    });

    document.getElementById("trpCurrentFleetStatusTbody")?.addEventListener("click", (e) => {
      if (e.target.closest("button, [data-action]")) return;
      const row = e.target.closest("tr[data-status-vehicle-id]");
      if (!row) return;
      const clickedId = String(row.getAttribute("data-status-vehicle-id") || "");
      if (!clickedId) return;

      this.historyFilters.vehicleId = this.historyFilters.vehicleId === clickedId ? "ALL" : clickedId;
      const hv = document.getElementById("trpFilterHistoryVehicle");
      if (hv) hv.value = this.historyFilters.vehicleId;
      this.historyHandler.render(this.state, this.historyFilters);
    });
  }

  bindTableActions() {
    document.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      if (!this.root.contains(btn) && !btn.closest("#modalTrpViewVehicle")) return;

      const action = btn.getAttribute("data-action");
      const tripId = Number(btn.getAttribute("data-trip-id") || 0);
      const vehicleId = Number(btn.getAttribute("data-vehicle-id") || 0);
      const serviceId = Number(btn.getAttribute("data-service-id") || 0);

      if (action === "view-vehicle" && vehicleId) {
        const vehicle = (this.state.vehicles || []).find((v) => Number(v.id) === vehicleId);
        if (vehicle) {
          this.viewVehicleModal.open(
            vehicle,
            this.state.dispatches || [],
            this.state.service_history || [],
            this.state.status_history || []
          );
        }
        return;
      }

      if (btn.closest("#modalTrpViewVehicle")) {
        this.modals.closeModal("modalTrpViewVehicle");
      }

      if (action === "open-service-modal") {
        this.modals.openAddServiceModal(vehicleId || null);
        return;
      }

      if (action === "filter-vehicle-history" && vehicleId) {
        this.historyFilters.vehicleId = String(vehicleId);
        const hv = document.getElementById("trpFilterHistoryVehicle");
        if (hv) hv.value = String(vehicleId);
        this.tabNavigationProcess.activateTab("paneTrpMaintenance");
        this.historyHandler.render(this.state, this.historyFilters);
        return;
      }

      if (action === "toggle-maintenance" && vehicleId) {
        const targetStatus = btn.getAttribute("data-target-status") || "Maintenance";
        const vehicle = (this.state.vehicles || []).find((v) => Number(v.id) === vehicleId);
        const isGoingToMaint = targetStatus === "Maintenance";
        const confirmed = await ConfirmModalHelper.confirm({
          title: isGoingToMaint ? "Move Vehicle to Maintenance" : "Mark Vehicle Available",
          message: isGoingToMaint
            ? `Put vehicle ${vehicle?.register || ""} under Maintenance? It will be paused from new dispatches and recorded in status history.`
            : `Mark vehicle ${vehicle?.register || ""} as Available for transport dispatches?`,
          confirmText: isGoingToMaint ? "Move to Maintenance" : "Mark Available",
          type: isGoingToMaint ? "warning" : "primary",
        });
        if (!confirmed) return;
        try {
          const res = await this.dataService.updateVehicleStatus(vehicleId, targetStatus);
          this.showToast(res?.message || `Vehicle status updated to ${targetStatus}.`);
          await this.refreshData();
        } catch (err) {
          this.showToast(err?.message || "Failed to update vehicle status.", "error");
        }
        return;
      }

      if (action === "delete-service" && serviceId) {
        const confirmed = await ConfirmModalHelper.confirm({
          title: "Delete Service Record",
          message: "Are you sure you want to delete this service history entry?",
          confirmText: "Yes, Delete",
          type: "danger",
        });
        if (!confirmed) return;
        try {
          const res = await this.dataService.deleteServiceHistory(serviceId);
          this.showToast(res?.message || "Service record deleted.");
          await this.refreshData();
        } catch (err) {
          this.showToast(err?.message || "Failed to delete service record.", "error");
        }
        return;
      }

      if (action === "complete-trip" && tripId) {
        const trip = (this.state.dispatches || []).find((t) => Number(t.id) === tripId);
        if (trip) this.modals.openCompleteTripModal(trip);
      } else if (action === "change-trip-driver" && tripId) {
        const trip = (this.state.dispatches || []).find((t) => Number(t.id) === tripId);
        if (trip) this.modals.openAssignDriverModal({ mode: "trip", trip });
      } else if (action === "delete-trip" && tripId) {
        const trip = (this.state.dispatches || []).find((t) => Number(t.id) === tripId);
        const confirmed = await ConfirmModalHelper.confirm({
          title: "Delete Transport Trip",
          message: `Are you sure you want to delete ${trip?.trip_code || "this transport trip"}?`,
          confirmText: "Yes, Delete",
          type: "danger",
        });
        if (!confirmed) return;
        try {
          const res = await this.dataService.deleteTrip(tripId);
          this.showToast(res?.message || "Transport trip deleted.");
          await this.refreshData();
        } catch (err) {
          this.showToast(err?.message || "Failed to delete trip.", "error");
        }
      } else if (action === "assign-vehicle-driver" && vehicleId) {
        const vehicle = (this.state.vehicles || []).find((v) => Number(v.id) === vehicleId);
        if (!vehicle) return;
        if (vehicle.status === "On Trip" || vehicle.active_trip_id) {
          this.showToast("Cannot change driver while vehicle is On Trip.", "warning");
          return;
        }
        this.modals.openAssignDriverModal({ mode: "vehicle", vehicle });
      } else if (action === "dispatch-this-vehicle" && vehicleId) {
        this.modals.openStartDispatchModal(vehicleId);
      } else if (action === "edit-vehicle" && vehicleId) {
        const vehicle = (this.state.vehicles || []).find((v) => Number(v.id) === vehicleId);
        if (vehicle) this.modals.openVehicleModal(vehicle);
      } else if (action === "delete-vehicle" && vehicleId) {
        const vehicle = (this.state.vehicles || []).find((v) => Number(v.id) === vehicleId);
        const confirmed = await ConfirmModalHelper.confirm({
          title: "Remove Vehicle",
          message: `Remove vehicle ${vehicle?.register || ""} from the fleet?`,
          confirmText: "Remove Vehicle",
          type: "danger",
        });
        if (!confirmed) return;
        try {
          const res = await this.dataService.deleteVehicle(vehicleId);
          this.showToast(res?.message || "Vehicle removed.");
          await this.refreshData();
        } catch (err) {
          this.showToast(err?.message || "Failed to remove vehicle.", "error");
        }
      }
    });
  }

  showToast(message, type = "success") {
    const toast = document.getElementById("trpToast");
    const msgEl = document.getElementById("trpToastMsg");
    const iconEl = document.getElementById("trpToastIcon");
    if (!toast || !msgEl) return;

    msgEl.textContent = message;
    if (iconEl) {
      if (type === "error") {
        iconEl.className = "fa-solid fa-circle-exclamation";
        iconEl.style.color = "#ef4444";
      } else if (type === "warning") {
        iconEl.className = "fa-solid fa-triangle-exclamation";
        iconEl.style.color = "#f59e0b";
      } else {
        iconEl.className = "fa-solid fa-circle-check";
        iconEl.style.color = "#10b981";
      }
    }

    toast.classList.add("show");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3400);
  }
}

export { AdminTransportManager as TransportManager };
export default AdminTransportManager;
