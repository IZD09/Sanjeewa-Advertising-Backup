/**
 * Orytingo Software License Agreement Content Component
 * Sanjeewa Advertising Printing Shop Management System
 *
 * Handles bilingual language filter switching, admin one-time agreement acceptance,
 * and safe DOM-based print window rendering.
 */

"use strict";

export class LicenseAgreementContentComponent {
  constructor() {
    this.isBound = false;
    this.handleDocumentClick = this.handleDocumentClick.bind(this);
    this.init();
  }

  init() {
    if (this.isBound) {
      return;
    }
    this.isBound = true;
    document.addEventListener("click", this.handleDocumentClick);
  }

  handleDocumentClick(event) {
    const langBtn = event.target.closest("[data-ory-license-lang]");
    if (langBtn) {
      this.handleLanguageSwitch(langBtn);
      return;
    }

    const acceptBtn = event.target.closest("[data-ory-license-accept-url]");
    if (acceptBtn) {
      this.handleAcceptAgreement(acceptBtn);
      return;
    }

    const printBtn = event.target.closest("[data-ory-license-print]");
    if (printBtn) {
      this.handlePrintAgreement(printBtn);
    }
  }

  handleLanguageSwitch(langBtn) {
    const root = langBtn.closest("[data-ory-license-root]");
    if (!root) {
      return;
    }

    const lang = langBtn.getAttribute("data-ory-license-lang") || "both";
    root.setAttribute("data-lang", lang);
    root.querySelectorAll("[data-ory-license-lang]").forEach((btn) => {
      btn.classList.toggle("is-active", btn === langBtn);
    });
  }

  async handleAcceptAgreement(acceptBtn) {
    const acceptUrl = acceptBtn.getAttribute("data-ory-license-accept-url");
    if (!acceptUrl) {
      return;
    }

    const csrfMeta = document.querySelector('meta[name="csrf-token"]');
    const csrfToken = csrfMeta ? csrfMeta.getAttribute("content") : "";
    acceptBtn.disabled = true;

    try {
      const response = await fetch(acceptUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": csrfToken,
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({ agree_license: true }),
      });

      const json = await response.json();
      if (json && json.success !== false) {
        this.renderAcceptedPill(acceptBtn, json.data?.license_agreed_by || "admin");
      } else {
        acceptBtn.disabled = false;
      }
    } catch (_) {
      acceptBtn.disabled = false;
    }
  }

  renderAcceptedPill(acceptBtn, agreedBy) {
    const slot = acceptBtn.closest("[data-ory-license-status-slot]");
    if (!slot) {
      return;
    }

    const pill = document.createElement("span");
    pill.className = "ory-license-status-pill";

    const icon = document.createElement("i");
    icon.className = "fa-solid fa-circle-check";
    icon.setAttribute("aria-hidden", "true");

    const dateStamp = new Date().toISOString().slice(0, 10);
    pill.appendChild(icon);
    pill.appendChild(document.createTextNode(` Accepted by ${agreedBy} on ${dateStamp}`));

    slot.innerHTML = "";
    slot.appendChild(pill);
  }

  handlePrintAgreement(printBtn) {
    const section = printBtn.closest("[data-ory-license-root]");
    if (!section) {
      window.print();
      return;
    }

    const printWin = window.open("", "_blank", "width=860,height=720");
    if (!printWin) {
      window.print();
      return;
    }

    const printDoc = printWin.document;
    printDoc.open();
    printDoc.close();
    printDoc.title = "Orytingo Software License Agreement";

    const styleEl = printDoc.createElement("style");
    styleEl.textContent = this.getPrintStyles();
    printDoc.head.appendChild(styleEl);

    const activeLang = section.getAttribute("data-lang") || "both";
    const wrapper = printDoc.createElement("div");
    wrapper.setAttribute("data-lang", activeLang);

    wrapper.appendChild(this.buildPrintHeader(printDoc));
    section.querySelectorAll(".ory-license-clause").forEach((clauseEl) => {
      const box = printDoc.createElement("div");
      box.className = "clause";
      box.innerHTML = clauseEl.innerHTML;
      wrapper.appendChild(box);
    });
    wrapper.appendChild(this.buildPrintFooter(printDoc));

    printDoc.body.appendChild(wrapper);
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 250);
  }

  buildPrintHeader(printDoc) {
    const hdr = printDoc.createElement("div");
    hdr.className = "hdr";

    const hdrLeft = printDoc.createElement("div");
    const h1 = printDoc.createElement("h1");
    h1.textContent = "Orytingo Software License Agreement";

    const sub = printDoc.createElement("p");
    sub.textContent = "මෘදුකාංග බලපත්‍ර ගිවිසුම \u00b7 Code. Innovate. Elevate";

    hdrLeft.appendChild(h1);
    hdrLeft.appendChild(sub);

    const hdrDate = printDoc.createElement("div");
    hdrDate.className = "hdr-date";
    hdrDate.textContent = `Printed: ${new Date().toLocaleDateString()}`;

    hdr.appendChild(hdrLeft);
    hdr.appendChild(hdrDate);
    return hdr;
  }

  buildPrintFooter(printDoc) {
    const ftr = printDoc.createElement("div");
    ftr.className = "ftr";

    const ftrLeft = printDoc.createElement("span");
    ftrLeft.textContent = `\u00a9 ${new Date().getFullYear()} Orytingo. All rights reserved.`;

    const ftrRight = printDoc.createElement("span");
    ftrRight.textContent = "Authorized Software License Terms";

    ftr.appendChild(ftrLeft);
    ftr.appendChild(ftrRight);
    return ftr;
  }

  getPrintStyles() {
    return [
      "body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:32px 40px;color:#0f172a;line-height:1.55;margin:0;}",
      ".hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f172a;padding-bottom:14px;margin-bottom:22px;}",
      ".hdr h1{margin:0;font-size:20px;}",
      ".hdr p{margin:4px 0 0;font-size:12px;color:#475569;}",
      ".hdr-date{font-size:12px;color:#475569;}",
      ".clause{border:1px solid #cbd5e1;border-radius:8px;padding:12px 16px;margin-bottom:12px;page-break-inside:avoid;}",
      ".ory-license-clause-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:6px;}",
      ".ory-license-clause-title-wrap{display:flex;align-items:flex-start;gap:8px;}",
      ".ory-license-num{font-weight:800;color:#1d4ed8;font-size:12px;}",
      ".ory-license-clause-title{margin:0;font-size:14px;}",
      ".ory-license-grace-pill{font-size:11px;font-weight:700;color:#c2410c;white-space:nowrap;}",
      ".ory-license-lang-block{margin:4px 0;font-size:12.5px;color:#334155;}",
      ".ory-lang-tag{font-size:10px;background:#e2e8f0;padding:1px 5px;border-radius:3px;margin-right:6px;}",
      '[data-lang="en"] .ory-lang-si,[data-lang="en"] .ory-title-si,[data-lang="en"] .ory-title-sep{display:none!important;}',
      '[data-lang="si"] .ory-lang-en,[data-lang="si"] .ory-title-en,[data-lang="si"] .ory-title-sep{display:none!important;}',
      ".ftr{margin-top:20px;font-size:11.5px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:10px;display:flex;justify-content:space-between;}",
    ].join("");
  }
}

if (typeof window !== "undefined") {
  window.LicenseAgreementContentComponent = LicenseAgreementContentComponent;

  const bootLicenseContent = () => {
    if (!window.licenseAgreementContentComponent) {
      window.licenseAgreementContentComponent = new LicenseAgreementContentComponent();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootLicenseContent);
  } else {
    bootLicenseContent();
  }
  document.addEventListener("turbo:load", bootLicenseContent);
}
