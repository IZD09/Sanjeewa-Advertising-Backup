/**
 * DieselPriceHistorySlide (Slide 8)
 * Renders the Diesel Price History sharp-point Line Chart and recent rate log.
 */

import { DashboardBaseSlide } from "../DashboardBaseSlide.js";

export class DieselPriceHistorySlide extends DashboardBaseSlide {
  constructor(element, options = {}) {
    super(element, options);
    this.name = "diesel-price-history";
  }

  escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  renderContent(data = {}) {
    const diesel = data?.transport?.diesel || this.data?.transport?.diesel || {};
    this.setText("dashDieselCurrent", diesel.currentRate || "Rs. 286.00 / L");
    this.setText("dashDieselLastChange", diesel.lastChange || "Rs. 0.00 (0%)");
    this.setText("dashDieselMin", diesel.minRate || "Rs. 0.00 / L");
    this.setText("dashDieselMax", diesel.maxRate || "Rs. 0.00 / L");

    const listEl = document.getElementById("dashDieselRateList");
    if (listEl && Array.isArray(diesel.history)) {
      if (diesel.history.length === 0) {
        listEl.innerHTML = '<div class="dash-empty-note">No diesel price history recorded yet.</div>';
      } else {
        listEl.innerHTML = diesel.history
          .map((d) => {
            const diff = Number(d.diff || 0);
            const pillClass = diff > 0 ? "red" : diff < 0 ? "green" : "blue";
            const pillText =
              diff > 0
                ? `+Rs. ${diff.toFixed(2)}`
                : diff < 0
                  ? `-Rs. ${Math.abs(diff).toFixed(2)}`
                  : "Active";

            return `
              <div class="dash-list-row ${d.is_current ? "is-highlight" : ""}">
                <div class="dash-list-main">
                  <span class="dash-code-tag">${this.escapeHtml(d.code)}</span>
                  <div>
                    <strong>Rs. ${Number(d.price || 0).toFixed(2)} / L</strong>
                    <small>${this.escapeHtml(d.date_formatted)} &middot; ${d.trips_count ?? 0} Trips</small>
                  </div>
                </div>
                <span class="dash-status-pill ${pillClass}">${pillText}</span>
              </div>
            `;
          })
          .join("");
      }
    }
  }

  renderCharts(data = {}) {
    const diesel = data?.transport?.diesel || this.data?.transport?.diesel || {};
    const chartData = diesel.chart || {};
    const labels = chartData.labels || [];
    const values = chartData.values || [];

    const pointColors = values.map((price, idx) => {
      if (idx === 0) return "#2563eb";
      const prev = values[idx - 1];
      if (price > prev + 0.004) return "#ef4444";
      if (price < prev - 0.004) return "#10b981";
      return "#2563eb";
    });

    this.createChart("dashDieselHistoryChart", {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Diesel Price (Rs. / L)",
            data: values,
            borderColor: "#2563eb",
            backgroundColor: "rgba(37, 99, 235, 0.14)",
            borderWidth: 2.5,
            fill: true,
            tension: 0,
            pointStyle: "rect",
            pointBackgroundColor: pointColors,
            pointRadius: 5,
            pointHoverRadius: 7,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
      },
    });
  }
}
