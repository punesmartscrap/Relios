// ============================================================
// AMC & SERVICE HEALTH REMINDER (localStorage)
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const dateInput = document.querySelector('#amc-date-input');
  const saveBtn = document.querySelector('#amc-save-btn');
  const waBtn = document.querySelector('#amc-wa-btn');
  const nextDateEl = document.querySelector('#amc-next-date');
  const statusNoteEl = document.querySelector('#amc-status-note');
  if (!dateInput || !saveBtn || !nextDateEl || !statusNoteEl) return;

  const renderAmc = (dateStr) => {
    if (!dateStr) return;
    const d = new Date(dateStr + 'T00:00:00');
    d.setMonth(d.getMonth() + 6);
    nextDateEl.textContent = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const daysLeft = Math.ceil((d - new Date()) / 86400000);
    statusNoteEl.textContent = daysLeft > 0 ? `Due in ~${daysLeft} days (saved locally).` : 'Service check is due now!';
    statusNoteEl.classList.toggle('text-emeraldHud', daysLeft > 14);
    statusNoteEl.classList.toggle('text-champagne', daysLeft <= 14);
  };

  const savedAmc = localStorage.getItem('rc_install_date');
  if (savedAmc) {
    dateInput.value = savedAmc;
    renderAmc(savedAmc);
  }

  saveBtn.addEventListener('click', () => {
    const val = dateInput.value;
    if (!val) {
      if (typeof toast === 'function') toast('Please select your installation date.');
      return;
    }
    localStorage.setItem('rc_install_date', val);
    renderAmc(val);
    if (typeof toast === 'function') toast('AMC reminder saved locally on your device.');
  });

  if (waBtn) {
    waBtn.addEventListener('click', () => {
      const saved = localStorage.getItem('rc_install_date') || 'Not specified';
      window.open(
        waUrl(`Hello RC, I would like to book a CCTV maintenance/AMC check. Last installation date: ${saved}.`),
        '_blank',
        'noopener,noreferrer'
      );
    });
  }
});
