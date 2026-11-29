/**
 * SanjeewaAdvertising - Administrator Login Entrypoint
 *
 * Imports and initializes AdminLoginManager from the modular ../login/ directory.
 */

"use strict";

import { BaseLoginManager, AdminLoginManager } from "../login/index.js";

export { BaseLoginManager, AdminLoginManager };

if (typeof document !== "undefined") {
  const bootAdminLogin = () => {
    const formEl = document.getElementById("adminLoginForm");
    if (formEl && !formEl.dataset.adminLoginBooted) {
      formEl.dataset.adminLoginBooted = "1";
      window.adminLoginManager = new AdminLoginManager();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootAdminLogin);
  } else {
    bootAdminLogin();
  }

  document.addEventListener("turbo:load", bootAdminLogin);
}

export default AdminLoginManager;
