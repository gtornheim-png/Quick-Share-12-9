/**
 * Share file tab — lightweight prototype showing how
 * Enable sending files (on / off / restricted) changes the Share file modal.
 */

const SHARE_BG = {
  on: "./assets/share-modal-bg-on.png",
  off: "./assets/share-modal-bg-off.png",
  /** Post–Enable sending files screen within the Off flow (Figma 288:207622) */
  offEnabled: "./assets/share-modal-bg-on.png",
  restricted: "./assets/share-modal-bg-restricted.png",
};

/** @type {"on" | "off" | "restricted"} */
let shareState = "on";

/** Within Off: show the enable CTA modal, or the post-enable Share file screen */
let offEnabled = false;

/** @type {{
 *   bg: HTMLImageElement | null,
 *   buttons: NodeListOf<HTMLButtonElement> | null,
 *   enableHit: HTMLButtonElement | null,
 *   treatment: HTMLElement | null,
 *   scaleEl: HTMLElement | null,
 * }} */
const els = {
  bg: null,
  buttons: null,
  enableHit: null,
  treatment: null,
  scaleEl: null,
};

/**
 * @param {"on" | "off" | "restricted"} next
 */
function setShareState(next) {
  shareState = next;
  offEnabled = false;
  renderShareFile();
}

function renderShareFile() {
  if (els.bg) {
    if (shareState === "off" && offEnabled) {
      els.bg.src = SHARE_BG.offEnabled;
    } else {
      els.bg.src = SHARE_BG[shareState];
    }
  }

  if (els.buttons) {
    els.buttons.forEach((btn) => {
      const on = btn.dataset.shareState === shareState;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  }

  if (els.enableHit) {
    const show = shareState === "off" && !offEnabled;
    els.enableHit.hidden = !show;
  }
}

function syncPanelScale() {
  if (!els.treatment || !els.scaleEl) return;
  const { width } = els.treatment.getBoundingClientRect();
  if (width <= 0) return;
  els.scaleEl.style.transform = `scale(${width / 660})`;
}

function prefetchBackgrounds() {
  Object.values(SHARE_BG).forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}

/**
 * @param {HTMLElement} root
 */
export function initShareFile(root = document) {
  els.bg = root.querySelector("#share-bg");
  els.buttons = root.querySelectorAll("[data-share-state]");
  els.enableHit = root.querySelector("#share-enable-hit");
  els.treatment = root.querySelector("#share-treatment");
  els.scaleEl = root.querySelector("#share-panel-scale");

  prefetchBackgrounds();

  els.buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = /** @type {"on" | "off" | "restricted"} */ (
        btn.dataset.shareState
      );
      if (next) setShareState(next);
    });
  });

  els.enableHit?.addEventListener("click", (e) => {
    e.stopPropagation();
    offEnabled = true;
    renderShareFile();
  });

  if (els.treatment) {
    const ro = new ResizeObserver(syncPanelScale);
    ro.observe(els.treatment);
    syncPanelScale();
  }

  renderShareFile();
}
