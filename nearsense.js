/**
 * NearSense tab — floating visibility menu with temporary boost countdown.
 * State is independent from the Settings tab.
 * Background NearSense UI is static and unaffected by My visibility.
 */

const DURATION_MS = 10 * 60 * 1000;

const COPY = {
  statusOff: "You are not visible to other HP devices",
  statusOn: "You are visible to other HP devices",
  boostInactive: "Increase your visibility to supported devices for 10 minutes",
  settingsOff: "NearSense Settings",
  settingsOn: "Open NearSense Settings",
  increase: "Increase my visibility",
  decrease: "Decrease my visibility",
};

const state = {
  menuOpen: false,
  myVisibility: true,
  /** @type {number | null} */
  expiresAt: null,
};

/** @type {ReturnType<typeof queryEls> | null} */
let els = null;
/** @type {number | null} */
let tickId = null;
/** @type {((tabId: string) => void) | null} */
let onOpenSettings = null;

function queryEls() {
  const root = document.getElementById("panel-nearsense");
  if (!root) throw new Error("NearSense panel missing");
  return {
    root,
    treatment: root.querySelector(".ns-treatment"),
    scaleEl: root.querySelector(".ns-panel-scale"),
    linkHit: root.querySelector("#ns-link-hit"),
    menu: root.querySelector("#ns-menu"),
    toggle: root.querySelector("#ns-toggle-visibility"),
    status: root.querySelector("#ns-visibility-status"),
    boost: root.querySelector("#ns-boost"),
    boostCopy: root.querySelector("#ns-boost-copy"),
    boostBtn: root.querySelector("#ns-boost-btn"),
    settingsBtn: root.querySelector("#ns-settings-btn"),
  };
}

/**
 * @param {number} remainingMs
 */
function formatCountdown(remainingMs) {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));

  if (totalSec >= 60) {
    const minutes = Math.floor(totalSec / 60);
    const seconds = totalSec % 60;
    const clock = `${minutes}:${String(seconds).padStart(2, "0")}`;
    const unit = totalSec === 60 ? "minute" : "minutes";
    return `${clock} ${unit}`;
  }

  const unit = totalSec === 1 ? "second" : "seconds";
  return `${totalSec} ${unit}`;
}

function isBoostActive() {
  return state.expiresAt != null && state.expiresAt > Date.now();
}

function clearTick() {
  if (tickId != null) {
    window.clearInterval(tickId);
    tickId = null;
  }
}

function stopBoost() {
  state.expiresAt = null;
  clearTick();
}

function startBoost() {
  state.expiresAt = Date.now() + DURATION_MS;
  clearTick();
  tickId = window.setInterval(() => {
    if (!isBoostActive()) {
      stopBoost();
      render();
      return;
    }
    renderBoostCopy();
  }, 250);
}

function setMenuOpen(open) {
  state.menuOpen = open;
  if (!els) return;
  els.menu.dataset.open = String(open);
  els.linkHit.setAttribute("aria-expanded", String(open));
  els.linkHit.setAttribute(
    "aria-label",
    open ? "Close NearSense menu" : "Open NearSense menu",
  );
}

function renderBoostCopy() {
  if (!els) return;

  if (!isBoostActive()) {
    els.boostCopy.innerHTML = COPY.boostInactive;
    els.boostBtn.textContent = COPY.increase;
    els.boostBtn.classList.remove("is-secondary");
    els.boostBtn.classList.add("is-primary");
    return;
  }

  const remaining = Math.max(0, state.expiresAt - Date.now());
  const timeLabel = formatCountdown(remaining);
  els.boostCopy.innerHTML = `You are visible to supported devices for <span class="ns-time">${timeLabel}</span>.`;
  els.boostBtn.textContent = COPY.decrease;
  els.boostBtn.classList.add("is-secondary");
  els.boostBtn.classList.remove("is-primary");
}

function render() {
  if (!els) return;

  setMenuOpen(state.menuOpen);

  const on = state.myVisibility;
  els.toggle.setAttribute("aria-checked", String(on));
  els.status.textContent = on ? COPY.statusOn : COPY.statusOff;

  els.boost.classList.toggle("is-open", on);
  els.boost.setAttribute("aria-hidden", String(!on));

  els.settingsBtn.textContent = on ? COPY.settingsOn : COPY.settingsOff;

  if (!on) {
    // Visibility off cancels any active countdown
    if (state.expiresAt != null) stopBoost();
  }

  renderBoostCopy();
}

function onVisibilityToggle() {
  state.myVisibility = !state.myVisibility;
  if (!state.myVisibility) {
    stopBoost();
  }
  render();
}

function onBoostClick() {
  if (!state.myVisibility) return;

  if (isBoostActive()) {
    stopBoost();
    render();
    return;
  }

  startBoost();
  render();
}

function syncPanelScale() {
  if (!els?.treatment || !els?.scaleEl) return;
  const { width } = els.treatment.getBoundingClientRect();
  if (width <= 0) return;
  const scale = width / 660;
  els.scaleEl.style.transform = `scale(${scale})`;
}

/**
 * @param {{ onOpenSettings?: (tabId: string) => void }} [options]
 */
export function initNearSense(options = {}) {
  els = queryEls();
  onOpenSettings = options.onOpenSettings ?? null;

  els.toggle.addEventListener("click", onVisibilityToggle);
  els.boostBtn.addEventListener("click", onBoostClick);
  els.settingsBtn.addEventListener("click", () => {
    onOpenSettings?.("settings");
  });

  els.linkHit.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenuOpen(true);
  });

  // Click outside the modal (within the NearSense stage) closes it.
  // Clicks on the NearSense label/caret reopen it via linkHit above.
  els.treatment.addEventListener("click", (e) => {
    const target = /** @type {Node} */ (e.target);
    if (els.menu.contains(target) || els.linkHit.contains(target)) return;
    if (!state.menuOpen) return;
    setMenuOpen(false);
  });

  // Don't let menu clicks bubble to the treatment outside-click handler
  els.menu.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.menuOpen) {
      setMenuOpen(false);
    }
  });

  if (els.treatment) {
    const ro = new ResizeObserver(syncPanelScale);
    ro.observe(els.treatment);
    syncPanelScale();
  }

  if (isBoostActive()) {
    clearTick();
    tickId = window.setInterval(() => {
      if (!isBoostActive()) {
        stopBoost();
        render();
        return;
      }
      renderBoostCopy();
    }, 250);
  }

  render();
}

/** Re-measure after the NearSense tab becomes visible. */
export function onNearSenseActivate() {
  requestAnimationFrame(syncPanelScale);
}
