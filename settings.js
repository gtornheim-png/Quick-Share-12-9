/**
 * Settings tab — existing NearSense Settings prototype.
 * State is independent from the NearSense menu experience.
 */

const VISIBILITY_COPY = {
  off: "NearSense is not visible to other devices",
  on: "This device is visible as “Griffin’s EliteBook”",
};

/** Display label for dropdown trigger (matches Figma). */
function visibleToLabel(value) {
  const map = {
    "No one": "Visible to no one",
    Everyone: "Visible to everyone",
    "My Android devices": "Visible to my Android devices",
    "My Google contacts": "Visible to my Google contacts",
  };
  return map[value] ?? `Visible to ${value}`;
}

const state = {
  discoverNearby: true,
  myVisibility: true,
  hpPoly: "Everyone",
  quickShare: "My Android devices",
  openDropdown: /** @type {null | "hp" | "qs"} */ (null),
};

/** @type {ReturnType<typeof queryEls> | null} */
let els = null;

function queryEls() {
  const root = document.getElementById("panel-settings");
  if (!root) throw new Error("Settings panel missing");
  return {
    root,
    discover: root.querySelector("#toggle-discover"),
    visibility: root.querySelector("#toggle-visibility"),
    visibilityDesc: root.querySelector("#visibility-desc"),
    increase: root.querySelector("#increase-visibility"),
    enable: root.querySelector("#btn-enable"),
    hpTrigger: root.querySelector("#dropdown-hp-trigger"),
    hpValue: root.querySelector("#dropdown-hp-value"),
    hpMenu: root.querySelector("#dropdown-hp-menu"),
    qsTrigger: root.querySelector("#dropdown-qs-trigger"),
    qsValue: root.querySelector("#dropdown-qs-value"),
    qsMenu: root.querySelector("#dropdown-qs-menu"),
  };
}

function setToggle(el, on) {
  el.setAttribute("aria-checked", String(on));
}

function syncToggles() {
  setToggle(els.discover, state.discoverNearby);
  setToggle(els.visibility, state.myVisibility);
}

function syncVisibilitySection() {
  els.visibilityDesc.textContent = state.myVisibility
    ? VISIBILITY_COPY.on
    : VISIBILITY_COPY.off;

  const open = state.myVisibility;
  els.increase.classList.toggle("is-open", open);
  els.increase.setAttribute("aria-hidden", String(!open));
}

function syncDropdowns() {
  const enabled = state.myVisibility;

  els.root.querySelectorAll(".dropdown").forEach((root) => {
    root.classList.toggle("is-disabled", !enabled);
  });

  els.hpTrigger.disabled = !enabled;
  els.qsTrigger.disabled = !enabled;

  // When visibility is off, triggers show "Visible to no one" while the
  // underlying selections stay stored and restore when visibility turns on.
  els.hpValue.textContent = enabled
    ? visibleToLabel(state.hpPoly)
    : visibleToLabel("No one");
  els.qsValue.textContent = enabled
    ? visibleToLabel(state.quickShare)
    : visibleToLabel("No one");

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
  if (!state.myVisibility) return;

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
  syncToggles();
  syncVisibilitySection();
  syncDropdowns();
}

function onDiscoverToggle() {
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
  const turningOn = !state.myVisibility;
  state.myVisibility = turningOn;

  if (turningOn && !state.discoverNearby) {
    state.discoverNearby = true;
  }

  render();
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
    if (!opt || !state.myVisibility) return;
    selectOption(id, /** @type {string} */ (opt.dataset.value));
  });
}

export function initSettings() {
  els = queryEls();

  els.discover.addEventListener("click", onDiscoverToggle);
  els.visibility.addEventListener("click", onVisibilityToggle);

  els.enable.addEventListener("click", () => {
    els.enable.classList.add("is-pressed");
    setTimeout(() => els.enable.classList.remove("is-pressed"), 160);
  });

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
