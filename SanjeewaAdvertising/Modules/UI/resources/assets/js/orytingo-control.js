"use strict";

document.addEventListener("DOMContentLoaded", () => {
    // 1. Password visibility toggles
    document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const target = document.querySelector(btn.getAttribute("data-toggle-password"));
            if (!target) return;
            const isHidden = target.type === "password";
            target.type = isHidden ? "text" : "password";
            const icon = btn.querySelector("i");
            if (icon) {
                icon.className = isHidden ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
            }
        });
    });

    // 2. Control Panel tabs
    const tabs = document.querySelectorAll("[data-ory-tab]");
    const panes = document.querySelectorAll(".ory-pane");
    const savedTab = sessionStorage.getItem("ory-control-tab");

    const activateTab = (tabName) => {
        tabs.forEach((t) => t.classList.toggle("active", t.getAttribute("data-ory-tab") === tabName));
        panes.forEach((p) => p.classList.toggle("active", p.id === `oryPane-${tabName}`));
        sessionStorage.setItem("ory-control-tab", tabName);
    };

    if (tabs.length > 0) {
        tabs.forEach((btn) => {
            btn.addEventListener("click", () => activateTab(btn.getAttribute("data-ory-tab")));
        });
        if (savedTab && document.getElementById(`oryPane-${savedTab}`)) {
            activateTab(savedTab);
        }
    }

    // 3. Copy monthly unlock code
    document.querySelectorAll("[data-copy-target]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const el = document.querySelector(btn.getAttribute("data-copy-target"));
            if (!el) return;
            try {
                await navigator.clipboard.writeText(el.textContent.trim());
                const original = btn.innerHTML;
                btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
                setTimeout(() => {
                    btn.innerHTML = original;
                }, 1800);
            } catch (_) {}
        });
    });

    // 4. Live Seasonal Animation Preview
    const previewBar = document.getElementById("oryPreviewBar");
    const previewName = document.getElementById("oryPreviewName");
    const stopPreviewBtn = document.getElementById("oryStopPreviewBtn");

    document.querySelectorAll("[data-preview-animation]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const code = btn.getAttribute("data-preview-animation");
            const name = btn.getAttribute("data-preview-name") || code;
            const card = btn.closest(".ory-anim-card");
            const intensity = card?.querySelector(".ory-intensity-select")?.value || "medium";

            if (window.SeasonalAnimationEngine) {
                window.SeasonalAnimationEngine.start({ code, name, intensity, config: {} });
                if (previewBar && previewName) {
                    previewName.textContent = `${name} (${intensity})`;
                    previewBar.hidden = false;
                }
            }
        });
    });

    if (stopPreviewBtn) {
        stopPreviewBtn.addEventListener("click", () => {
            if (window.SeasonalAnimationEngine) {
                window.SeasonalAnimationEngine.stop();
            }
            if (previewBar) {
                previewBar.hidden = true;
            }
        });
    }
});
