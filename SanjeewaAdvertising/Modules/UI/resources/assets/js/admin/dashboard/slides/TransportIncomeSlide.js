/**
 * TransportIncomeSlide (Slide 6)
 * Renders Transport Delivery Income vs Diesel Fuel Expenditure charts and KPIs.
 */

import { DashboardBaseSlide } from "../DashboardBaseSlide.js";

export class TransportIncomeSlide extends DashboardBaseSlide {
  constructor(element, options = {}) {
    super(element, options);
    this.name = "transport-income";
  }

  renderContent(data = {}) {
    const inc = data?.transport?.income || this.data?.transport?.income || {};
    this.setText("dashTrpTotalIncome", inc.totalIncome || "Rs. 0");
    this.setText("dashTrpTotalTrips", String(inc.totalTrips ?? 0));
    this.setText("dashTrpTotalDieselCost", inc.totalDieselCost || "Rs. 0");
    this.setText("dashTrpTotalLiters", inc.totalLiters || "0 L");
    this.setText("dashTrpNetMargin", inc.netMargin || "Rs. 0");
    this.setText("dashTrpTotalDistance", inc.totalDistance || "0 km");
  }

  renderCharts(data = {}) {
    const inc = data?.transport?.income || this.data?.transport?.income || {};

    const tripChart = inc.tripChart || {};
    this.createChart("transportIncomeChart", {
      type: "bar",
      data: {
        labels: tripChart.labels || [],
        datasets: [
          {
            label: "Delivery Income (Rs.)",
            data: tripChart.income || [],
            backgroundColor: "#10b981",
            borderRadius: 6,
            maxBarThickness: 28,
          },
          {
            label: "Diesel Cost (Rs.)",
            data: tripChart.dieselCost || [],
            backgroundColor: "#ef4444",
            borderRadius: 6,
            maxBarThickness: 28,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
      },
    });

    const vehicleChart = inc.vehicleChart || {};
    this.createChart("transportVehicleIncomeChart", {
      type: "bar",
      data: {
        labels: vehicleChart.labels || [],
        datasets: [
          {
            label: "Vehicle Delivery Revenue (Rs.)",
            data: vehicleChart.values || [],
            backgroundColor: ["#2563eb", "#06b6d4", "#8b5cf6", "#10b981", "#f59e0b"],
            borderRadius: 6,
            maxBarThickness: 32,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
      },
    });
  }
}
