/**
 * SanjeewaAdvertising - Admin Transport & Fleet Management Entrypoint
 *
 * Thin bootstrapper delegating to modular `processes/AdminTransportManager.js`.
 */

"use strict";

import { AdminTransportManager } from "./processes/AdminTransportManager.js";

if (typeof window !== "undefined") {
  window.TransportManager = AdminTransportManager;
  window.AdminTransportManager = AdminTransportManager;

  const bootTransport = () => {
    const container = document.getElementById("module-transport");
    if (container && container.dataset.transportBooted !== "1") {
      container.dataset.transportBooted = "1";
      window.transportManager = new AdminTransportManager();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootTransport);
  } else {
    bootTransport();
  }

  document.addEventListener("turbo:load", bootTransport);
}

export { AdminTransportManager, AdminTransportManager as TransportManager };
export default AdminTransportManager;
