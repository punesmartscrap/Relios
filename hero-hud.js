// ============================================================
// HERO LENS GIMBAL + AZ/EL TELEMETRY + AI NIGHT VISION TOGGLE
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const stage = document.querySelector('#hero-lens-stage');
  const gimbal = document.querySelector('#lens-gimbal');
  const azEl = document.querySelector('#az-el-readout');
  const toggleBtn = document.querySelector('#ai-night-toggle');
  if (!stage || !gimbal || !azEl) return;

  const updateLens = (clientX, clientY) => {
    const rect = stage.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));
    gimbal.style.transform = `translate(${(nx * 10).toFixed(1)}px, ${(ny * 10).toFixed(1)}px)`;
    azEl.innerHTML = `AZ: ${(nx * 45).toFixed(1)}&deg; | EL: ${(-ny * 35).toFixed(1)}&deg;`;
  };

  stage.addEventListener('pointermove', e => updateLens(e.clientX, e.clientY));
  stage.addEventListener('pointerleave', () => {
    gimbal.style.transform = 'translate(0px, 0px)';
    azEl.innerHTML = 'AZ: 0.0&deg; | EL: 0.0&deg;';
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const active = stage.classList.toggle('night-mode');
      const lockText = document.querySelector('#obj-lock-text');
      if (lockText) lockText.textContent = active ? 'OBJ_LOCK: COLORVU AI' : 'OBJ_LOCK: ACTIVE';
      if (typeof toast === 'function') toast(active ? 'AI Night Vision simulation ON' : 'Standard Optical mode ON');
    });
  }
});
