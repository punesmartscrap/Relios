// ============================================================
// CORE HELPERS, NAV DRAWER, FOOTER, ACCORDION & RC AI WIDGET
// ============================================================
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

function toast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('opacity-0', 'pointer-events-none');
  el.classList.add('opacity-100');
  clearTimeout(window.__toastT);
  window.__toastT = setTimeout(() => {
    el.classList.add('opacity-0', 'pointer-events-none');
    el.classList.remove('opacity-100');
  }, 3000);
}

function waUrl(msg) {
  return `https://wa.me/${RC_CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
}

document.addEventListener('DOMContentLoaded', () => {
  // Populate live config
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const defaultWa = waUrl('Hello RC Pune, I would like to enquire about CCTV installation.');
  const mobWa = $('#mob-wa-link');
  const mobCall = $('#mob-call-link');
  if (mobWa) mobWa.href = defaultWa;
  if (mobCall) mobCall.href = `tel:${RC_CONFIG.phoneHref}`;

  if ($('#footer-address')) $('#footer-address').textContent = RC_CONFIG.address;
  if ($('#footer-hours')) $('#footer-hours').textContent = `Hours: ${RC_CONFIG.hours}`;
  if ($('#footer-phone')) {
    $('#footer-phone').textContent = RC_CONFIG.phone;
    $('#footer-phone').href = `tel:${RC_CONFIG.phoneHref}`;
  }
  if ($('#footer-email')) {
    $('#footer-email').textContent = RC_CONFIG.email;
    $('#footer-email').href = `mailto:${RC_CONFIG.email}`;
  }
  if ($('#footer-maps')) $('#footer-maps').href = RC_CONFIG.mapsUrl;
  if ($('#footer-brands')) $('#footer-brands').textContent = RC_CONFIG.brands.join(' • ');

  // Build Brand Marquee (duplicated for seamless loop)
  const marqueeTrack = $('#brand-marquee-track');
  if (marqueeTrack) {
    const colors = ['text-cyanHud', 'text-warmwhite', 'text-champagne', 'text-emeraldHud'];
    const buildBrandItems = () => RC_CONFIG.brands.map((b, i) =>
      `<span class="px-6">// <span class="${colors[i % colors.length]} font-semibold">${b.toUpperCase()}</span></span>`
    ).join('');
    marqueeTrack.innerHTML = buildBrandItems() + buildBrandItems();
  }

  // Mobile Drawer
  const drawer = $('#mobile-drawer');
  const menuBtn = $('#menu-btn');
  if (drawer && menuBtn) {
    const openDrawer = () => { drawer.classList.remove('hidden'); menuBtn.setAttribute('aria-expanded', 'true'); };
    const closeDrawer = () => { drawer.classList.add('hidden'); menuBtn.setAttribute('aria-expanded', 'false'); };
    menuBtn.addEventListener('click', openDrawer);
    if ($('#close-drawer')) $('#close-drawer').addEventListener('click', closeDrawer);
    if ($('#drawer-backdrop')) $('#drawer-backdrop').addEventListener('click', closeDrawer);
    $$('.drawer-link').forEach(a => a.addEventListener('click', closeDrawer));
  }

  // Troubleshooting Accordion
  $$('.faq-toggle').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('.faq-item').classList.toggle('open'));
  });

  // ============================================================
  // RC AI ASSISTANT (Safe Local Engine + Optional Server Hook)
  // ============================================================
  const aiFab = $('#ai-fab');
  const aiPanel = $('#ai-panel');
  const aiMessages = $('#ai-messages');
  const aiInput = $('#ai-input');
  const aiForm = $('#ai-form');

  if (aiFab && aiPanel && aiMessages && aiInput && aiForm) {
    const escapeHtml = (str) => String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

    const appendMsg = (role, text, showWa = false) => {
      const wrap = document.createElement('div');
      wrap.className = role === 'user' ? 'flex justify-end' : 'flex justify-start';
      const bubble = document.createElement('div');
      bubble.className = role === 'user'
        ? 'max-w-[85%] rounded-2xl rounded-br-sm bg-champagne text-obsidian px-3.5 py-2.5 font-medium whitespace-pre-wrap'
        : 'max-w-[90%] rounded-2xl rounded-bl-sm bg-obsidian border border-white/10 text-warmwhite px-3.5 py-2.5 whitespace-pre-wrap';
      bubble.innerHTML = escapeHtml(text);

      if (role === 'bot' && showWa) {
        const wa = document.createElement('a');
        wa.href = waUrl(`Hello RC, I asked the AI Assistant: "${text.slice(0, 120)}" — please advise.`);
        wa.target = '_blank';
        wa.rel = 'noopener noreferrer';
        wa.className = 'mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emeraldHud/15 border border-emeraldHud/40 text-emeraldHud text-[10px] font-mono hover:bg-emeraldHud/25';
        wa.textContent = 'Escalate to RC Team on WhatsApp →';
        bubble.appendChild(document.createElement('br'));
        bubble.appendChild(wa);
      }

      wrap.appendChild(bubble);
      aiMessages.appendChild(wrap);
      aiMessages.scrollTop = aiMessages.scrollHeight;
    };

    const initWelcome = () => {
      aiMessages.innerHTML = '';
      appendMsg(
        'bot',
        'Hi! I am the RC AI Assistant for Reliable CCTV & Networks.\n\nAsk me anything about ColorVu AI, NVR/DVR storage, PoE networking, troubleshooting, AMC plans, or site surveys in Pimpri Chinchwad, Pune.'
      );
    };

    const localAiReply = (rawQ) => {
      const q = rawQ.toLowerCase();
      const camMatch = q.match(/(\d{1,2})\s*(cam|camera|ch|channel)/);
      if (camMatch || q.includes('hdd') || q.includes('storage') || q.includes('tb') || q.includes('hard disk')) {
        const cams = camMatch ? Math.min(32, Math.max(1, Number(camMatch[1]))) : 4;
        const days = q.includes('30') ? 30 : (q.includes('7') ? 7 : 15);
        const mbps = q.includes('4k') || q.includes('8mp') ? 4.0 : (q.includes('2mp') ? 1.2 : 2.0);
        const tb = ((cams * mbps * 86400 * days) / 8 / 1000000).toFixed(1);
        const rec = tb <= 1 ? 1 : (tb <= 2 ? 2 : (tb <= 4 ? 4 : (tb <= 6 ? 6 : (tb <= 8 ? 8 : Math.ceil(tb / 4) * 4))));
        return `For ~${cams} cameras (H.265, ${days} days retention), estimated storage is ~${tb} TB.\n\nRecommended drive: ${rec} TB Surveillance HDD (Seagate SkyHawk or WD Purple).\n\nYou can also fine-tune this in our Storage & Camera Estimator section above.`;
      }
      if (q.includes('colorvu') || q.includes('night') || q.includes('ir')) {
        return 'Standard IR switches to black & white in darkness using infrared LEDs. 4K ColorVu AI uses an F1.0 large aperture + warm supplemental light to record 24/7 full color, making clothing colors and number plates far clearer at night.';
      }
      if (q.includes('poe') || q.includes('ip') || q.includes('coax') || q.includes('hd') || q.includes('cat6')) {
        return 'IP (PoE) vs Coaxial (HD):\n• IP/PoE carries power + 4K data over a single Cat6 cable, supports smarter AI detection, and scales cleanly up to 100m.\n• Coaxial HD (TVI/CVI) is budget-friendly for upgrading existing RG59 wiring without re-cabling.';
      }
      if (q.includes('beep') || q.includes('hdd error') || q.includes('hard disk')) {
        return 'Continuous NVR/DVR beeping usually means:\n1. HDD not detected / SMART failure\n2. Disk uninitialized or full\n3. Video loss / IP conflict\n\nCheck Recorder Menu → Storage → HDD Status. If it shows Abnormal/Error, avoid formatting until we inspect it.';
      }
      if (q.includes('offline') || q.includes('app') || q.includes('hik-connect') || q.includes('mobile') || q.includes('phone')) {
        return 'If your mobile app shows Offline:\n1. Verify router internet is working.\n2. Confirm the LAN cable from router to NVR/DVR has blinking port lights.\n3. Restart the router once and wait 2 minutes.\n4. Check Network → Platform Access status is "Online".';
      }
      if (q.includes('no video') || q.includes('black screen') || q.includes('blank')) {
        return 'For "No Video" on a camera:\n1. Check SMPS power adapter LED.\n2. Inspect BNC/RJ45 connectors for loose pin or moisture.\n3. Swap the channel port on the DVR/NVR to isolate whether the issue is the cable or camera.';
      }
      if (q.includes('price') || q.includes('cost') || q.includes('quote') || q.includes('rate')) {
        return 'Exact pricing depends on camera count, cable routing distance, brand (Hikvision, CP-Plus, Prama, Dahua, HiFocus), and HDD size. We always do a quick site survey first so you get an accurate quote with zero hidden charges.';
      }
      if (q.includes('amc') || q.includes('service') || q.includes('maintenance')) {
        return 'Our AMC covers periodic lens cleaning, connector/SMPS checks, HDD health verification, firmware updates, and priority troubleshooting visits in Pimpri Chinchwad, Pune.';
      }
      if (q.includes('address') || q.includes('location') || q.includes('where') || q.includes('hours') || q.includes('time') || q.includes('contact')) {
        return `${RC_CONFIG.businessName}\n${RC_CONFIG.address}\nHours: ${RC_CONFIG.hours}\nCall/WhatsApp: ${RC_CONFIG.phone}`;
      }
      return 'Great question! For an exact technical recommendation tailored to your site layout, brand setup, or custom networking requirement, tap below to share it directly with our RC engineering team on WhatsApp.';
    };

    const toggleAi = (force) => {
      const isOpen = typeof force === 'boolean' ? force : aiPanel.classList.contains('hidden');
      aiPanel.classList.toggle('hidden', !isOpen);
      aiPanel.classList.toggle('flex', isOpen);
      aiFab.setAttribute('aria-expanded', String(isOpen));
      if (isOpen && !aiMessages.children.length) initWelcome();
      if (isOpen) setTimeout(() => aiInput.focus(), 80);
    };

    aiFab.addEventListener('click', () => toggleAi());
    if ($('#ai-close-btn')) $('#ai-close-btn').addEventListener('click', () => toggleAi(false));
    if ($('#ai-clear-btn')) $('#ai-clear-btn').addEventListener('click', initWelcome);

    $$('.ai-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        aiInput.value = chip.textContent;
        aiForm.dispatchEvent(new Event('submit'));
      });
    });

    aiForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const q = aiInput.value.trim();
      if (!q) return;
      aiInput.value = '';
      appendMsg('user', q);

      if (RC_CONFIG.aiEndpoint) {
        try {
          const res = await fetch(RC_CONFIG.aiEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: q }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data && data.reply) {
              appendMsg('bot', data.reply, true);
              return;
            }
          }
        } catch (_) { /* Fallback safely to built-in engine */ }
      }

      const reply = localAiReply(q);
      setTimeout(() => appendMsg('bot', reply, true), 260);
    });
  }
});
