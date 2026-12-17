import { initSettings } from "./settings.js";
import { initNearSense, onNearSenseActivate } from "./nearsense.js";
import { initShareFile } from "./sharefile.js";

/**
 * @param {"settings" | "nearsense" | "sharefile"} tabId
 */
function setActiveTab(tabId) {
  document.querySelectorAll(".proto-tab").forEach((btn) => {
    const on = btn.dataset.tab === tabId;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-selected", String(on));
  });

  document.querySelectorAll(".proto-panel").forEach((panel) => {
    const on = panel.dataset.panel === tabId;
    panel.classList.toggle("is-active", on);
    panel.hidden = !on;
  });

  if (tabId === "nearsense") {
    onNearSenseActivate();
  }
}

function initTabs() {
  document.querySelectorAll(".proto-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      setActiveTab(
        /** @type {"settings" | "nearsense" | "sharefile"} */ (btn.dataset.tab)
      );
    });
  });
}

initTabs();
setActiveTab("settings");
initSettings();
initNearSense();
initShareFile();
