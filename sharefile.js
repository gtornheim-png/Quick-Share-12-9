/**
 * Share file tab — lightweight prototype showing how
 * Enable sending files (on / off / restricted) changes the Share file modal,
 * with Settings shown side-by-side.
 */

const SHARE_BG = {
  on: "./assets/share-modal-bg-on.png",
  off: "./assets/share-modal-bg-off.png",
  restricted: "./assets/share-modal-bg-restricted.png",
};

const SETTINGS_BG = {
  on: "./assets/share-settings-bg-on.png",
  off: "./assets/share-settings-bg-off.png",
  restricted: "./assets/share-settings-bg-restricted.png",
};

/** @type {"on" | "off" | "restricted"} */
let shareState = "on";

/** @type {{
 *   bg: HTMLImageElement | null,
 *   settingsBg: HTMLImageElement | null,
 *   settingsToggle: HTMLButtonElement | null,
 *   visibilityHit: HTMLButtonElement | null,
 *   visibilityTip: HTMLElement | null,
 *   settingsEl: HTMLElement | null,
 *   settingsScaleEl: HTMLElement | null,
 *   buttons: NodeListOf<HTMLButtonElement> | null,
 *   enableHit: HTMLButtonElement | null,
 *   treatment: HTMLElement | null,
 *   scaleEl: HTMLElement | null,
 * }} */
const els = {
  bg: null,
  settingsBg: null,
  settingsToggle: null,
  visibilityHit: null,
  visibilityTip: null,
  settingsEl: null,
  settingsScaleEl: null,
  buttons: null,
  enableHit: null,
  treatment: null,
  scaleEl: null,
};

/** @type {number | null} */
let tipTimer = null;

function hideVisibilityTip() {
  if (tipTimer != null) {
    window.clearTimeout(tipTimer);
    tipTimer = null;
  }
  if (els.visibilityTip) els.visibilityTip.hidden = true;
}

function showVisibilityTip() {
  if (!els.visibilityTip) return;
  els.visibilityTip.hidden = false;
  if (tipTimer != null) window.clearTimeout(tipTimer);
  tipTimer = window.setTimeout(() => {
    hideVisibilityTip();
  }, 2800);
}

/**
 * @param {"on" | "off" | "restricted"} next
 */
function setShareState(next) {
  shareState = next;
  renderShareFile();
}

function renderShareFile() {
  if (els.bg) {
    els.bg.src = SHARE_BG[shareState];
  }

  if (els.settingsBg) {
    els.settingsBg.src = SETTINGS_BG[shareState];
  }

  if (els.buttons) {
    els.buttons.forEach((btn) => {
      const on = btn.dataset.shareState === shareState;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  }

  if (els.settingsToggle) {
    const checked = shareState === "on";
    const restricted = shareState === "restricted";
    els.settingsToggle.setAttribute("aria-checked", String(checked));
    els.settingsToggle.disabled = restricted;
    els.settingsToggle.classList.toggle("is-restricted", restricted);
    els.settingsToggle.setAttribute("aria-disabled", String(restricted));
  }

  if (els.enableHit) {
    els.enableHit.hidden = shareState !== "off";
  }

  if (els.visibilityHit) {
    const showVisibility = shareState !== "restricted";
    els.visibilityHit.hidden = !showVisibility;
    if (!showVisibility) hideVisibilityTip();
  }
}

function syncPanelScale() {
  if (els.treatment && els.scaleEl) {
    const { width } = els.treatment.getBoundingClientRect();
    if (width > 0) els.scaleEl.style.transform = `scale(${width / 660})`;
  }

  if (els.settingsEl && els.settingsScaleEl) {
    const { width } = els.settingsEl.getBoundingClientRect();
    if (width > 0) {
      els.settingsScaleEl.style.transform = `scale(${width / 900})`;
    }
  }
}

function prefetchBackgrounds() {
  [...Object.values(SHARE_BG), ...Object.values(SETTINGS_BG)].forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}

function onSettingsToggleClick() {
  if (shareState === "restricted") return;
  setShareState(shareState === "on" ? "off" : "on");
}

/**
 * @param {HTMLElement} root
 */
export function initShareFile(root = document) {
  els.bg = root.querySelector("#share-bg");
  els.settingsBg = root.querySelector("#share-settings-bg");
  els.settingsToggle = root.querySelector("#share-settings-toggle");
  els.visibilityHit = root.querySelector("#share-visibility-hit");
  els.visibilityTip = root.querySelector("#share-visibility-tip");
  els.settingsEl = root.querySelector("#share-settings");
  els.settingsScaleEl = root.querySelector("#share-settings-scale");
  els.buttons = root.querySelectorAll("[data-share-state]");
  els.enableHit = root.querySelector("#share-enable-hit");
  els.treatment = root.querySelector("#share-treatment");
  els.scaleEl = root.querySelector("#share-panel-scale");

  prefetchBackgrounds();

  els.buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      hideVisibilityTip();
      const next = /** @type {"on" | "off" | "restricted"} */ (
        btn.dataset.shareState
      );
      if (next) setShareState(next);
    });
  });

  els.settingsToggle?.addEventListener("click", (e) => {
    e.stopPropagation();
    hideVisibilityTip();
    onSettingsToggleClick();
  });

  els.visibilityHit?.addEventListener("click", (e) => {
    e.stopPropagation();
    showVisibilityTip();
  });

  els.enableHit?.addEventListener("click", (e) => {
    e.stopPropagation();
    hideVisibilityTip();
    setShareState("on");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hideVisibilityTip();
  });

  if (els.treatment || els.settingsEl) {
    const ro = new ResizeObserver(syncPanelScale);
    if (els.treatment) ro.observe(els.treatment);
    if (els.settingsEl) ro.observe(els.settingsEl);
    syncPanelScale();
  }

  renderShareFile();
}
