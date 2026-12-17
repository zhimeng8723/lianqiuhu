"use strict";

(() => {
  const touch = matchMedia("(pointer:coarse)");
  const hint = document.getElementById("orientation-status");
  const fullscreenButton = document.getElementById("enter-fullscreen");
  let forced = false, hintTimer, triedLock = false;

  function updateFullscreenButton() {
    fullscreenButton.hidden = !touch.matches || !!document.fullscreenElement ||
      !document.documentElement.requestFullscreen || document.fullscreenEnabled === false;
  }

  function update() {
    const next = touch.matches && innerWidth < innerHeight;
    document.documentElement.dataset.forceLandscape = String(next);
    if (next !== forced) {
      clearTimeout(hintTimer);
      hint.hidden = !next;
      if (next) hintTimer = setTimeout(() => { hint.hidden = true; }, 4000);
      forced = next;
      window.dispatchEvent(new Event("lakeorientationchange"));
    }
  }

  window.LakeOrientation = {
    delta(x, y) { return forced ? [y, -x] : [x, y]; }
  };
  window.addEventListener("resize", update);
  touch.addEventListener("change", update);
  touch.addEventListener("change", updateFullscreenButton);
  document.addEventListener("fullscreenchange", updateFullscreenButton);
  fullscreenButton.addEventListener("click", () => {
    try { document.documentElement.requestFullscreen()?.catch(() => {}); } catch {}
  });
  document.addEventListener("pointerdown", () => {
    if (!touch.matches || triedLock) return;
    triedLock = true;
    try { screen.orientation?.lock?.("landscape")?.catch(() => {}); } catch {}
  }, { passive: true });
  update();
  updateFullscreenButton();
})();
