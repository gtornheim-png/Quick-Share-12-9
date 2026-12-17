/**
 * Settings tab — existing NearSense Settings prototype.
 * State is independent from the NearSense menu experience.
 */

const DURATION_MS = 10 * 60 * 1000;
const DEVICE_NAME = "“Griffin’s EliteBook”";

const DISCOVER_LABEL = "Send files to supported devices";

const DISCOVER_COPY = {
  on: "",
  off: "",
  restricted: "NearSense is restricted by your IT admin.",
};

const VISIBILITY_COPY = {
  off: "Not visible to anyone",
};

const INCREASE_COPY = {
  inactive: "Increase your visibility to everyone for 10 minutes",
  enable: "Visible to everyone",
  cancel: "Cancel",
};

const state = {
  discoverNearby: true,
  myVisibility: true,
  hpPoly: "All HP & Poly devices",
  quickShare: "My Android devices",
  openDropdown: /** @type {null | "hp" | "qs"} */ (null),
  /** @type {number | null} */
  expiresAt: null,
  itRestricted: false,
};

/** Snapshot restored when leaving IT-restricted mode. */
/** @type {{ discoverNearby: boolean, myVisibility: boolean } | null } */
let unrestrictedSnapshot = null;

/** @type {ReturnType<typeof queryEls> | null} */
let els = null;
/** @type {number | null} */
let tickId = null;

function queryEls() {
  const root = document.getElementById("panel-settings");
  if (!root) throw new Error("Settings panel missing");
  return {
    root,
    window: root.querySelector(".settings-window"),
    itRestricted: root.querySelector("#toggle-it-restricted"),
    discover: root.querySelector("#toggle-discover"),
    discoverLabel: root.querySelector("#discover-label"),
    discoverDesc: root.querySelector("#discover-desc"),
    visibility: root.querySelector("#toggle-visibility"),
    visibilityDesc: root.querySelector("#visibility-desc"),
    increase: root.querySelector("#increase-visibility"),
    increaseDivider: root.querySelector("#increase-divider"),
    increaseCopy: root.querySelector("#increase-copy"),
    increaseDesc: root.querySelector("#increase-desc"),
    enable: root.querySelector("#btn-enable"),
    hpTrigger: root.querySelector("#dropdown-hp-trigger"),
    hpValue: root.querySelector("#dropdown-hp-value"),
    hpMenu: root.querySelector("#dropdown-hp-menu"),
    qsTrigger: root.querySelector("#dropdown-qs-trigger"),
    qsValue: root.querySelector("#dropdown-qs-value"),
    qsMenu: root.querySelector("#dropdown-qs-menu"),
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
      renderVisibilityCopy();
      return;
    }
    renderVisibilityCopy();
  }, 250);
}

function setToggle(el, on) {
  el.setAttribute("aria-checked", String(on));
}

function syncRestrictionChrome() {
  if (!els?.window) return;
  els.window.classList.toggle("is-restricted", state.itRestricted);
  if (els.itRestricted) {
    setToggle(els.itRestricted, state.itRestricted);
  }
  els.discover.disabled = state.itRestricted;
  els.visibility.disabled = state.itRestricted;
  els.enable.disabled = state.itRestricted;
}

function syncToggles() {
  setToggle(els.discover, state.discoverNearby);
  setToggle(els.visibility, state.myVisibility);
  if (els.discoverLabel) {
    els.discoverLabel.textContent = DISCOVER_LABEL;
  }
  if (els.discover) {
    els.discover.setAttribute("aria-label", DISCOVER_LABEL);
  }
  if (els.discoverDesc) {
    const copy = state.itRestricted
      ? DISCOVER_COPY.restricted
      : state.discoverNearby
        ? DISCOVER_COPY.on
        : DISCOVER_COPY.off;
    els.discoverDesc.textContent = copy;
    els.discoverDesc.hidden = !copy;
  }
}

function emph(text) {
  return `<span class="settings-emph">${text}</span>`;
}

function renderVisibilityCopy() {
  if (!els) return;

  const on = state.myVisibility;
  const boost = on && isBoostActive();

  if (!on) {
    els.visibilityDesc.textContent = VISIBILITY_COPY.off;
  } else {
    els.visibilityDesc.innerHTML = `Visible to supported devices as ${emph(DEVICE_NAME)}`;
  }

  if (els.increaseDivider) els.increaseDivider.hidden = false;
  if (els.increaseCopy) els.increaseCopy.hidden = false;

  if (!on) {
    els.increaseDesc.textContent = INCREASE_COPY.inactive;
    els.enable.textContent = INCREASE_COPY.enable;
    els.enable.classList.remove("is-active");
    return;
  }

  if (boost) {
    const remaining = Math.max(0, state.expiresAt - Date.now());
    const timeLabel = formatCountdown(remaining);
    els.increaseDesc.innerHTML = `Visible to everyone for ${emph(timeLabel)}`;
    els.enable.textContent = INCREASE_COPY.cancel;
    els.enable.classList.add("is-active");
  } else {
    els.increaseDesc.textContent = INCREASE_COPY.inactive;
    els.enable.textContent = INCREASE_COPY.enable;
    els.enable.classList.remove("is-active");
  }
}

function syncVisibilitySection() {
  const open = state.myVisibility;
  els.increase.classList.toggle("is-open", open);
  els.increase.setAttribute("aria-hidden", String(!open));

  if (!open && state.expiresAt != null) {
    stopBoost();
  }

  renderVisibilityCopy();
}

function syncDropdowns() {
  const enabled = state.myVisibility && !state.itRestricted;

  els.root.querySelectorAll(".dropdown").forEach((root) => {
    root.classList.toggle("is-disabled", !enabled);
  });

  els.hpTrigger.disabled = !enabled;
  els.qsTrigger.disabled = !enabled;

  // Off / restricted → show “No one”; on → restore last active selections.
  els.hpValue.textContent = enabled ? state.hpPoly : "No one";
  els.qsValue.textContent = enabled ? state.quickShare : "No one";

  syncDropdownMenu(state.hpPoly, els.hpMenu);
  syncDropdownMenu(state.quickShare, els.qsMenu);

  if (!enabled && state.openDropdown) {
    closeDropdowns();
  }
}

/**
 * @param {string} selected
 * @param {HTMLElement} menu
 */
function syncDropdownMenu(selected, menu) {
  menu.querySelectorAll(".dropdown-option").forEach((opt) => {
    const value = opt.dataset.value;
    const isSelected = value === selected;
    opt.setAttribute("aria-selected", String(isSelected));
    const img = opt.querySelector(".radio-icon");
    if (img) {
      img.setAttribute(
        "src",
        isSelected ? "./assets/radio-on.svg" : "./assets/radio-off.svg",
      );
    }
  });
}

function closeDropdowns() {
  state.openDropdown = null;
  [els.hpMenu, els.qsMenu].forEach((menu) => {
    menu.classList.remove("is-open");
    menu.hidden = true;
  });
  els.hpTrigger.setAttribute("aria-expanded", "false");
  els.qsTrigger.setAttribute("aria-expanded", "false");
}

/**
 * @param {"hp" | "qs"} id
 */
function openDropdown(id) {
  if (!state.myVisibility || state.itRestricted) return;

  const openingSame = state.openDropdown === id;
  closeDropdowns();
  if (openingSame) return;

  state.openDropdown = id;
  const menu = id === "hp" ? els.hpMenu : els.qsMenu;
  const trigger = id === "hp" ? els.hpTrigger : els.qsTrigger;
  menu.hidden = false;
  requestAnimationFrame(() => {
    menu.classList.add("is-open");
  });
  trigger.setAttribute("aria-expanded", "true");
}

function render() {
  syncRestrictionChrome();
  syncToggles();
  syncVisibilitySection();
  syncDropdowns();
}

/**
 * @param {boolean} restricted
 */
function setItRestricted(restricted) {
  if (restricted === state.itRestricted) {
    render();
    return;
  }

  if (restricted) {
    unrestrictedSnapshot = {
      discoverNearby: state.discoverNearby,
      myVisibility: state.myVisibility,
    };
    stopBoost();
    state.discoverNearby = false;
    state.myVisibility = false;
    closeDropdowns();
  } else if (unrestrictedSnapshot) {
    state.discoverNearby = unrestrictedSnapshot.discoverNearby;
    state.myVisibility = unrestrictedSnapshot.myVisibility;
    unrestrictedSnapshot = null;
  }

  state.itRestricted = restricted;
  render();
}

function onDiscoverToggle() {
  if (state.itRestricted) return;

  const turningOff = state.discoverNearby;
  state.discoverNearby = !state.discoverNearby;

  // When both are on, turning Discover off also turns My visibility off.
  if (turningOff && state.myVisibility) {
    state.myVisibility = false;
    render();
    return;
  }

  syncToggles();
}

function onVisibilityToggle() {
  if (state.itRestricted) return;

  const turningOn = !state.myVisibility;
  state.myVisibility = turningOn;

  if (turningOn && !state.discoverNearby) {
    state.discoverNearby = true;
  }

  if (!turningOn) {
    stopBoost();
  }

  render();
}

function onEnableClick() {
  if (state.itRestricted || !state.myVisibility) return;

  if (isBoostActive()) {
    stopBoost();
    renderVisibilityCopy();
    return;
  }

  startBoost();
  renderVisibilityCopy();
}

/**
 * @param {"hp" | "qs"} id
 * @param {string} value
 */
function selectOption(id, value) {
  if (id === "hp") state.hpPoly = value;
  else state.quickShare = value;
  closeDropdowns();
  syncDropdowns();
}

function bindDropdown(id, trigger, menu) {
  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    openDropdown(id);
  });

  menu.addEventListener("click", (e) => {
    e.stopPropagation();
    const opt = e.target.closest(".dropdown-option");
    if (!opt || !state.myVisibility || state.itRestricted) return;
    selectOption(id, /** @type {string} */ (opt.dataset.value));
  });
}

export function initSettings() {
  els = queryEls();

  els.discover.addEventListener("click", onDiscoverToggle);
  els.visibility.addEventListener("click", onVisibilityToggle);
  els.enable.addEventListener("click", onEnableClick);

  if (els.itRestricted) {
    els.itRestricted.addEventListener("click", () => {
      setItRestricted(!state.itRestricted);
    });
  }

  bindDropdown("hp", els.hpTrigger, els.hpMenu);
  bindDropdown("qs", els.qsTrigger, els.qsMenu);

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#panel-settings .dropdown")) {
      closeDropdowns();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDropdowns();
  });

  render();
}
