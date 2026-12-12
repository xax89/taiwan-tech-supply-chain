(function () {
  "use strict";
  const drawer = document.getElementById("drawer");
  const grip = document.getElementById("drawerGrip");
  const storageKey = "company-detail-width-v1";
  const min = Number(grip.getAttribute("aria-valuemin"));
  const max = Number(grip.getAttribute("aria-valuemax"));
  let width = Number(grip.getAttribute("aria-valuenow"));

  function setWidth(value) {
    width = Math.max(min, Math.min(max, Math.round(value * 100) / 100));
    drawer.style.setProperty("--drawer-width", width + "vw");
    grip.setAttribute("aria-valuenow", width);
    grip.setAttribute("aria-valuetext", "視窗寬度的 " + width + "%");
  }

  function save() {
    try { localStorage.setItem(storageKey, String(width)); } catch (_) { /* Optional preference. */ }
  }

  try {
    const stored = Number(localStorage.getItem(storageKey));
    if (stored >= min && stored <= max) width = stored;
  } catch (_) { /* Use the default when local storage is unavailable. */ }
  setWidth(width);

  grip.addEventListener("pointerdown", function (event) {
    if (!event.isPrimary || event.button !== 0) return;
    grip.setPointerCapture(event.pointerId);
    drawer.setAttribute("data-resizing", "");
  });
  grip.addEventListener("pointermove", function (event) {
    if (grip.hasPointerCapture(event.pointerId)) {
      setWidth(100 * (1 - event.clientX / document.documentElement.clientWidth));
    }
  });
  grip.addEventListener("lostpointercapture", function () {
    drawer.removeAttribute("data-resizing");
    save();
  });
  grip.addEventListener("keydown", function (event) {
    const step = event.shiftKey ? 10 : 2;
    const positions = { ArrowLeft: width + step, ArrowRight: width - step, Home: max, End: min };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    setWidth(positions[event.key]);
    save();
  });
})();
