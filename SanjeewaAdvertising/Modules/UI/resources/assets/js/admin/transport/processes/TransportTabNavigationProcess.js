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
  }
}

export default TransportTabNavigationProcess;
