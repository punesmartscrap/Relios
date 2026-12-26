// ============================================================
// STORAGE & CAMERA ESTIMATOR + PRESETS
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const camsInput = document.querySelector('#est-cams');
  const resSelect = document.querySelector('#est-res');
  const daysSelect = document.querySelector('#est-days');
  const propSelect = document.querySelector('#est-property');
  const waBtn = document.querySelector('#est-wa-btn');
  if (!camsInput || !resSelect || !daysSelect || !propSelect) return;

  const updateEstimator = () => {
    const cams = Number(camsInput.value);
    const res = Number(resSelect.value);
    const days = Number(daysSelect.value);
    const camVal = document.querySelector('#est-cam-val');
    if (camVal) camVal.textContent = `${cams} Camera${cams > 1 ? 's' : ''}`;
    const mbps = res === 2 ? 1.2 : (res === 4 ? 2.0 : 4.0);
    const tb = ((cams * mbps * 86400 * days) / 8 / 1000000).toFixed(1);
    const resultEl = document.querySelector('#est-result');
    if (resultEl) resultEl.textContent = `${tb} TB`;
    const recDrive = tb <= 1 ? 1 : (tb <= 2 ? 2 : (tb <= 4 ? 4 : (tb <= 6 ? 6 : (tb <= 8 ? 8 : Math.ceil(tb / 4) * 4))));
    const recEl = document.querySelector('#est-rec-drive');
    if (recEl) recEl.textContent = `Recommended: ${recDrive} TB Surveillance HDD`;
    return { cams, resText: resSelect.options[resSelect.selectedIndex].text, days, tb, recDrive, prop: propSelect.value };
  };

  [camsInput, resSelect, daysSelect, propSelect].forEach(el => el.addEventListener('input', updateEstimator));
  document.querySelectorAll('.est-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      propSelect.value = btn.dataset.prop;
      camsInput.value = btn.dataset.cams;
      resSelect.value = btn.dataset.res;
      daysSelect.value = btn.dataset.days;
      updateEstimator();
      if (typeof toast === 'function') toast(`Preset loaded: ${btn.textContent}`);
    });
  });

  updateEstimator();

  if (waBtn) {
    waBtn.addEventListener('click', () => {
      const e = updateEstimator();
      window.open(
        waUrl(`*RC Storage Estimate*\nProperty: ${e.prop}\nCameras: ${e.cams} x ${e.resText}\nRetention: ${e.days} days\nApprox Storage: ${e.tb} TB (Rec. ${e.recDrive} TB HDD)\nPlease share a site-survey quote.`),
        '_blank',
        'noopener,noreferrer'
      );
    });
  }
});
