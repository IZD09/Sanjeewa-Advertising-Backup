/**
 * SanjeewaAdvertising - Transport Tab & View Switcher Navigation Process
 */

"use strict";

export class TransportTabNavigationProcess {
  constructor({ root, onDieselChartVisible }) {
    this.root = root;
    this.onDieselChartVisible = onDieselChartVisible;
    if (this.root) {
      this.bind();
    }
  }

  bind() {
    const buttons = this.root.querySelectorAll("[data-trp-tab]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-trp-tab");
        buttons.forEach((b) => b.classList.toggle("active", b === btn));
        this.root.querySelectorAll(".trp-tab-pane").forEach((pane) => {
          pane.style.display = pane.id === targetId ? "block" : "none";
          pane.classList.toggle("active", pane.id === targetId);
        });
        if (targetId === "paneTrpDiesel" && typeof this.onDieselChartVisible === "function") {
          this.onDieselChartVisible();
        }
      });
    });

    const dieselViewButtons = this.root.querySelectorAll("[data-diesel-view]");
    const chartViewEl = document.getElementById("trpDieselChartView");
    const tableViewEl = document.getElementById("trpDieselTableView");

    dieselViewButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-diesel-view") || "chart";
        dieselViewButtons.forEach((b) => b.classList.toggle("active", b === btn));

        if (chartViewEl) {
          chartViewEl.style.display = mode === "chart" ? "flex" : "none";
        }
        if (tableViewEl) {
          tableViewEl.style.display = mode === "table" ? "block" : "none";
        }
        if (mode === "chart" && typeof this.onDieselChartVisible === "function") {
          this.onDieselChartVisible();
        }
      });
    });

    const vehicleViewButtons = this.root.querySelectorAll("[data-vehicle-view]");
    const vehicleCardsEl = document.getElementById("trpVehiclesCardsView");
    const vehicleTableEl = document.getElementById("trpVehiclesTableView");

    vehicleViewButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-vehicle-view") || "cards";
        vehicleViewButtons.forEach((b) => b.classList.toggle("active", b === btn));

        if (vehicleCardsEl) {
          vehicleCardsEl.style.display = mode === "cards" ? "grid" : "none";
        }
        if (vehicleTableEl) {
          vehicleTableEl.style.display = mode === "table" ? "block" : "none";
        }
      });
    });

    document.getElementById("kpiCardActiveVehicles")?.addEventListener("click", () => {
      const vehiclesTabBtn = this.root.querySelector('[data-trp-tab="paneTrpVehicles"]');
      vehiclesTabBtn?.click();
      vehiclesTabBtn?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    // History display mode switcher (Service History | Status History)
    const historyViewBtns = this.root.querySelectorAll("[data-history-view]");
    const historyGridEl = document.getElementById("trpHistorySplitGrid");
    const svcSec = document.getElementById("trpServiceHistorySection");
    const stsSec = document.getElementById("trpStatusHistorySection");

    historyViewBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-history-view") || "service";
        historyViewBtns.forEach((b) => b.classList.toggle("active", b === btn));
        if (historyGridEl) historyGridEl.setAttribute("data-mode", mode);
        if (svcSec) svcSec.style.display = mode === "status" ? "none" : "flex";
        if (stsSec) stsSec.style.display = mode === "service" ? "none" : "flex";
      });
    });
  }

  activateTab(tabId) {
    const btn = this.root?.querySelector(`[data-trp-tab="${tabId}"]`);
    if (btn) {
      btn.click();
      btn.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }
}

export default TransportTabNavigationProcess;
