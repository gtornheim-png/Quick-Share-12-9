/**
 * NearSense tab — floating visibility menu with temporary boost countdown.
 * State is independent from the Settings tab.
 * Background swaps across Not visible / Visible / Everyone Figma frames.
 */

const DURATION_MS = 10 * 60 * 1000;
const DEVICE_NAME = "Griffin’s EliteBook";

const BG = {
  off: "./assets/nearsense-bg-off.png",
  on: "./assets/nearsense-bg-on.png",
  everyone: "./assets/nearsense-bg-everyone.png",
};

const COPY = {
  statusOff: "Not visible to anyone",
  boostInactive: "Be visible to everyone for 10 minutes",
  increase: "Visible to everyone",
  cancel: "Cancel",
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

function queryEls() {
  const root = document.getElementById("panel-nearsense");
  if (!root) throw new Error("NearSense panel missing");
  return {
    root,
    treatment: root.querySelector(".ns-treatment"),
    scaleEl: root.querySelector(".ns-panel-scale"),
    bg: root.querySelector("#ns-bg"),
    linkHit: root.querySelector("#ns-link-hit"),
    menu: root.querySelector("#ns-menu"),
    toggle: root.querySelector("#ns-toggle-visibility"),
    status: root.querySelector("#ns-visibility-status"),
    boost: root.querySelector("#ns-boost"),
    boostDivider: root.querySelector("#ns-boost-divider"),
    boostCopy: root.querySelector("#ns-boost-copy"),
    boostBtn: root.querySelector("#ns-boost-btn"),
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
    renderStatusAndBoost();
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

function emph(text) {
  return `<span class="ns-emph">${text}</span>`;
}

function syncBackground() {
  if (!els?.bg) return;

  const on = state.myVisibility;
  const boost = on && isBoostActive();
  const next = !on ? BG.off : boost ? BG.everyone : BG.on;

  if (els.bg.getAttribute("src") !== next) {
    els.bg.setAttribute("src", next);
  }
}

function renderStatusAndBoost() {
  if (!els) return;

  const on = state.myVisibility;
  const boost = on && isBoostActive();

  syncBackground();

  if (!on) {
    els.status.textContent = COPY.statusOff;
  } else if (boost) {
    const remaining = Math.max(0, state.expiresAt - Date.now());
    const timeLabel = formatCountdown(remaining);
    els.status.innerHTML = `Visible to everyone for ${emph(timeLabel)} as ${emph(DEVICE_NAME)}`;
  } else {
    els.status.innerHTML = `Visible to supported devices as ${emph(DEVICE_NAME)}`;
  }

  els.boost.classList.toggle("is-open", on);
  els.boost.setAttribute("aria-hidden", String(!on));
  els.boost.classList.toggle("is-active", boost);

  if (els.boostDivider) {
    els.boostDivider.hidden = boost;
  }

  if (!on) return;

  if (boost) {
    els.boostCopy.hidden = true;
    els.boostCopy.textContent = "";
    els.boostBtn.textContent = COPY.cancel;
    els.boostBtn.classList.add("is-secondary");
    els.boostBtn.classList.remove("is-primary");
  } else {
    els.boostCopy.hidden = false;
    els.boostCopy.textContent = COPY.boostInactive;
    els.boostBtn.textContent = COPY.increase;
    els.boostBtn.classList.remove("is-secondary");
    els.boostBtn.classList.add("is-primary");
  }
}

function render() {
  if (!els) return;

  setMenuOpen(state.menuOpen);

  const on = state.myVisibility;
  els.toggle.setAttribute("aria-checked", String(on));

  if (!on && state.expiresAt != null) {
    stopBoost();
  }

  renderStatusAndBoost();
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
 * Prefetch all state backgrounds so swaps don’t flash.
 */
function prefetchBackgrounds() {
  Object.values(BG).forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}

/**
 * @param {{ onOpenSettings?: (tabId: string) => void }} [options]
 */
export function initNearSense(_options = {}) {
  els = queryEls();
  prefetchBackgrounds();

  els.toggle.addEventListener("click", onVisibilityToggle);
  els.boostBtn.addEventListener("click", onBoostClick);

  els.linkHit.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenuOpen(true);
  });

  // Click outside the modal (within the NearSense stage) closes it.
  // Clicks on the NearSense label/status reopen it via linkHit above.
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
      renderStatusAndBoost();
    }, 250);
  }

  render();
}

/** Re-measure after the NearSense tab becomes visible. */
export function onNearSenseActivate() {
  requestAnimationFrame(syncPanelScale);
}
