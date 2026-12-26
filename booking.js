// ============================================================
// SITE-VISIT BOOKING FORM (Netlify + Optional Google Form + WA)
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#booking-form');
  const confirmCard = document.querySelector('#booking-confirm');
  const resetBtn = document.querySelector('#conf-reset-btn');
  if (!form || !confirmCard) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = document.querySelector('#bf-error');
    if (err) err.classList.add('hidden');
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    if (!data.name.trim() || !/^[6-9]\d{9}$/.test(data.mobile) || !data.property || !data.service || !data.address.trim()) {
      if (err) {
        err.textContent = 'Please complete all required fields (*) with a valid 10-digit Indian mobile number.';
        err.classList.remove('hidden');
      }
      return;
    }

    const ref = `RC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const hiddenRef = document.querySelector('#bf-ref-hidden');
    if (hiddenRef) hiddenRef.value = ref;
    formData.set('reference_id', ref);

    try {
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData).toString(),
      });
    } catch (_) { /* Graceful offline/local fallback */ }

    if (RC_CONFIG.googleFormUrl) {
      try {
        await fetch(RC_CONFIG.googleFormUrl, { method: 'POST', mode: 'no-cors', body: formData });
      } catch (_) { /* Ignore CORS opaque response errors */ }
    }

    const confRef = document.querySelector('#conf-ref');
    if (confRef) confRef.textContent = ref;
    const msg = `*RC Site-Visit Request*\nRef: ${ref}\nStatus: Pending Team Confirmation\nName: ${data.name}\nMobile: ${data.mobile}\nProperty: ${data.property}\nService: ${data.service}\nDate/Time: ${data.preferred_date || 'Flexible'} (${data.preferred_time})\nAddress: ${data.address}${data.notes ? '\nNotes: ' + data.notes : ''}`;
    const waLink = document.querySelector('#conf-wa-link');
    if (waLink) waLink.href = waUrl(msg);
    form.classList.add('hidden');
    confirmCard.classList.remove('hidden');
    if (typeof toast === 'function') toast(`Reference ${ref} generated.`);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      confirmCard.classList.add('hidden');
      form.classList.remove('hidden');
    });
  }
});
