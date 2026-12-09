/**
 * NearSense Settings — interactive front-end prototype.
 * All state is local; no device discovery or backend.
 */

const VISIBILITY_COPY = {
  off: "This device is not visible to other HP & Poly devices",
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
  discoverNearby: false,
  myVisibility: false,
  hpPoly: "No one",
  quickShare: "No one",
  openDropdown: /** @type {null | "hp" | "qs"} */ (null),
};

const els = {
  discover: document.getElementById("toggle-discover"),
  visibility: document.getElementById("toggle-visibility"),
  visibilityDesc: document.getElementById("visibility-desc"),
  increase: document.getElementById("increase-visibility"),
  enable: document.getElementById("btn-enable"),
  hpTrigger: document.getElementById("dropdown-hp-trigger"),
  hpValue: document.getElementById("dropdown-hp-value"),
  hpMenu: document.getElementById("dropdown-hp-menu"),
  qsTrigger: document.getElementById("dropdown-qs-trigger"),
  qsValue: document.getElementById("dropdown-qs-value"),
  qsMenu: document.getElementById("dropdown-qs-menu"),
};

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

  document.querySelectorAll(".dropdown").forEach((root) => {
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

  syncDropdownMenu("hp", state.hpPoly, els.hpMenu);
  syncDropdownMenu("qs", state.quickShare, els.qsMenu);

  if (!enabled && state.openDropdown) {
    closeDropdowns();
  }
}

/**
 * @param {"hp" | "qs"} id
 * @param {string} selected
 * @param {HTMLElement} menu
 */
function syncDropdownMenu(id, selected, menu) {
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
  // Allow transition after un-hiding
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
  state.discoverNearby = !state.discoverNearby;
  // Independent — does not affect visibility, dropdowns, or Increase row
  syncToggles();
}

function onVisibilityToggle() {
  const turningOn = !state.myVisibility;
  state.myVisibility = turningOn;

  // Asymmetric: only when transitioning Off → On, force Discover on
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
    selectOption(id, opt.dataset.value);
  });
}

function init() {
  els.discover.addEventListener("click", onDiscoverToggle);
  els.visibility.addEventListener("click", onVisibilityToggle);

  // Enable is visual-only in this prototype
  els.enable.addEventListener("click", () => {
    els.enable.classList.add("is-pressed");
    setTimeout(() => els.enable.classList.remove("is-pressed"), 160);
  });

  bindDropdown("hp", els.hpTrigger, els.hpMenu);
  bindDropdown("qs", els.qsTrigger, els.qsMenu);

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".dropdown")) {
      closeDropdowns();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDropdowns();
  });

  render();
}

init();
