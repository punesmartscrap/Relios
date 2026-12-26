// ============================================================
// DRAGGABLE STANDARD IR VS. 4K AI COLORVU SLIDER
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const compareBox = document.querySelector('#compare-box');
  const irLayer = document.querySelector('#ir-layer');
  const divider = document.querySelector('#compare-divider');
  const handle = document.querySelector('#compare-handle');
  if (!compareBox || !irLayer || !divider || !handle) return;

  let dragging = false;

  const setCompare = (pct) => {
    const clamped = Math.max(0, Math.min(100, pct));
    irLayer.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    divider.style.left = `${clamped}%`;
    handle.style.left = `${clamped}%`;
    document.querySelectorAll('.compare-btn').forEach(btn => {
      const isMatch = Number(btn.dataset.comparePos) === Math.round(clamped);
      btn.classList.toggle('border-cyanHud', isMatch);
      btn.classList.toggle('bg-cyanHud/15', isMatch);
      btn.classList.toggle('text-cyanHud', isMatch);
      btn.classList.toggle('font-semibold', isMatch);
      btn.classList.toggle('border-white/15', !isMatch);
      btn.classList.toggle('text-silver', !isMatch);
    });
  };

  const pointerToPct = (clientX) => {
    const rect = compareBox.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * 100;
  };

  compareBox.addEventListener('pointerdown', e => {
    dragging = true;
    compareBox.setPointerCapture(e.pointerId);
    setCompare(pointerToPct(e.clientX));
  });
  compareBox.addEventListener('pointermove', e => { if (dragging) setCompare(pointerToPct(e.clientX)); });
  compareBox.addEventListener('pointerup', () => { dragging = false; });
  compareBox.addEventListener('pointercancel', () => { dragging = false; });
  document.querySelectorAll('.compare-btn').forEach(btn => {
    btn.addEventListener('click', () => setCompare(Number(btn.dataset.comparePos)));
  });
});
