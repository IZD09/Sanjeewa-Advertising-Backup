/**
 * SanjeewaAdvertising - Diesel Price History Row Builder
 */

"use strict";

import { DispatchRowBuilder } from "./DispatchRowBuilder.js";

export class DieselPriceRowBuilder {
  static buildRow(dp, idx, allPrices = []) {
    const esc = (val) => DispatchRowBuilder.escapeHtml(val);
    const fmtCurr = (amt) => DispatchRowBuilder.formatCurrency(amt);

    const badge =
      idx === 0
        ? `<span class="trp-status-pill available"><i class="fa-solid fa-bolt"></i> Current Active Rate</span>`
        : `<span class="trp-status-pill" style="background: rgba(100,116,139,0.12); color: var(--text-muted);">Historical Rate</span>`;

    const prevEntry = allPrices[idx + 1];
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
        <td>${esc(dp.date_formatted)}</td>
        <td style="font-weight: 800; font-size: 14px; color: #059669;">${fmtCurr(dp.price)} / L</td>
        <td>${deltaHtml}</td>
        <td>${dp.transports_count} Trip${dp.transports_count === 1 ? "" : "s"}</td>
        <td>${badge}</td>
      </tr>
    `;
  }
}

export default DieselPriceRowBuilder;
