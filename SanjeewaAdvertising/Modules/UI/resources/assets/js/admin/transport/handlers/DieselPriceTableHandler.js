/**
 * SanjeewaAdvertising - Diesel Price History Table & Line Chart Handler
 */

"use strict";

import { DispatchRowBuilder } from "../builders/DispatchRowBuilder.js";
import { DieselPriceRowBuilder } from "../builders/DieselPriceRowBuilder.js";

export class DieselPriceTableHandler {
  constructor() {
    this.dieselChartInstance = null;
  }

  render(dieselPrices = []) {
    this.renderStatsAndChart(dieselPrices);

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
      .map((dp, idx) => DieselPriceRowBuilder.buildRow(dp, idx, dieselPrices))
      .join("");
  }

  renderStatsAndChart(dieselPrices = []) {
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

    const fmtCurr = (amt) => DispatchRowBuilder.formatCurrency(amt);
    const numericPrices = dieselPrices.map((d) => parseFloat(d.price) || 0);
    const currentPrice = numericPrices[0] || 0;
    const minPrice = Math.min(...numericPrices);
    const maxPrice = Math.max(...numericPrices);

    setText("dieselStatCurrent", `${fmtCurr(currentPrice)} / L`);
    setText("dieselStatMin", `${fmtCurr(minPrice)} / L`);
    setText("dieselStatMax", `${fmtCurr(maxPrice)} / L`);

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
          legend: { display: false },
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
            grid: { display: false },
            ticks: { color: tickColor, font: { size: 11, weight: "600" } },
          },
          y: {
            grid: { color: gridColor },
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

export default DieselPriceTableHandler;
