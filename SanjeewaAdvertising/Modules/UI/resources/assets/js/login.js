/**
 * SanjeewaAdvertising - Staff / User Login Entrypoint
 *
 * Imports and initializes LoginManager from the modular ./login/ directory.
 */

"use strict";

import { BaseLoginManager, LoginManager } from "./login/index.js";

export { BaseLoginManager, LoginManager };

if (typeof document !== "undefined") {
  const bootLogin = () => {
    const formEl = document.getElementById("form");
    if (formEl && !formEl.dataset.loginBooted) {
      formEl.dataset.loginBooted = "1";
      window.loginManager = new LoginManager();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootLogin);
  } else {
    bootLogin();
  }

  document.addEventListener("turbo:load", bootLogin);
}

export default LoginManager;
