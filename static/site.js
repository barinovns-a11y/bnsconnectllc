(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Mobile menu
  const menu = $('.menu');
  if (menu) {
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
    document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
  }

  // Hero slider: about one photo per second until the visitor takes over
  const show = $('[data-slides]');
  if (show) {
    const STEP = 1200, items = $$('.slide', show), nav = $('.slide-nav', show), play = $('[data-play]', show);
    let at = 0, timer = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, held = false, seen = true, ready = false;
    const go = (n) => {
      const to = (n + items.length) % items.length; if (to === at) return;
      items.forEach((s, i) => { s.classList.toggle('was', i === at); s.classList.toggle('on', i === to); i === to ? s.removeAttribute('aria-hidden') : s.setAttribute('aria-hidden', 'true'); });
      at = to;
    };
    const sync = () => {
      clearInterval(timer); timer = 0;
      if (playing && ready && seen && !held && !document.hidden) timer = setInterval(() => go(at + 1), STEP);
      show.classList.toggle('paused', !playing);
      play.setAttribute('aria-label', playing ? 'Pause photos' : 'Play photos');
      show.setAttribute('aria-live', playing ? 'off' : 'polite');
    };
    const take = (n) => { playing = false; sync(); go(n); };
    $('[data-prev]', show).addEventListener('click', () => take(at - 1));
    $('[data-next]', show).addEventListener('click', () => take(at + 1));
    play.addEventListener('click', () => { playing = !playing; sync(); });
    show.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') take(at - 1); else if (e.key === 'ArrowRight') take(at + 1); else return; e.preventDefault(); });
    if (matchMedia('(hover: hover)').matches) {
      show.addEventListener('pointerenter', () => { held = true; sync(); });
      show.addEventListener('pointerleave', () => { held = false; sync(); });
    }
    let x0 = null, y0 = 0;
    show.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
    show.addEventListener('touchend', (e) => {
      if (x0 === null) return; const t = e.changedTouches[0], dx = t.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(t.clientY - y0) * 1.5) take(at + (dx < 0 ? 1 : -1));
    }, { passive: true });
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver((e) => { seen = e[0].isIntersecting; sync(); }, { threshold: 0.2 }).observe(show);
    nav.hidden = false; sync();
    // The other photos load after the page itself, then the rotation starts
    const load = () => Promise.all($$('img[data-src]', show).map((im) => { if (im.dataset.srcset) im.srcset = im.dataset.srcset; im.src = im.dataset.src; return im.decode().catch(() => {}); })).then(() => { ready = true; sync(); });
    document.readyState === 'complete' ? load() : addEventListener('load', load);
  }

  // License enlargement
  const lic = $('[data-lic]'), box = $('.licbox');
  if (lic && box) {
    lic.addEventListener('click', () => box.showModal());
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  }

  // Sample drawings
  const dbox = $('.dwgbox');
  if (dbox) {
    $$('[data-dwg]').forEach((b) => b.addEventListener('click', () => { $('.scroll', dbox).replaceChildren($('svg', b).cloneNode(true)); dbox.showModal(); }));
    dbox.addEventListener('click', (e) => { if (e.target === dbox) dbox.close(); });
  }

  // Explore the installation
  const plan = $('.plan');
  if (plan) {
    const items = $$('.devs details');
    const show = (k) => $$('[data-for],[data-dev]', plan).forEach((el) => el.classList.toggle('on', (el.dataset.for || el.dataset.dev) === k));
    items.forEach((d) => d.addEventListener('toggle', () => {
      if (d.open) { items.forEach((o) => { if (o !== d) o.open = false; }); show(d.dataset.dev); }
      else if (!items.some((o) => o.open)) show('');
    }));
    $$('.fp-dev', plan).forEach((g) => g.addEventListener('click', () => { const d = items.find((x) => x.dataset.dev === g.dataset.dev); if (d) d.open = true; }));
    show('rack');
  }

  // Camera angle and distance
  const fov = $('[data-fov]');
  if (fov) {
    const names = { 100: 'A wide lens', 60: 'A medium lens', 30: 'A narrow lens' };
    const cv = $('.fov canvas'), ctx = cv.getContext('2d'), small = document.createElement('canvas'), sx = small.getContext('2d');
    const draw = () => {
      const a = +$('input:checked', fov).value, ft = +$('#dist').value, half = a * Math.PI / 360;
      const ppf = 2688 / (2 * ft * Math.tan(half));
      const x = 26 + ft * 5.7, dy = (x - 26) * Math.tan(half);
      $('[data-wedge]').setAttribute('d', `M26 190L${x} ${190 - dy}V${190 + dy}z`);
      $('[data-edge]').setAttribute('d', `M26 190L${x} ${190 - dy}M26 190L${x} ${190 + dy}`);
      $('[data-who]').setAttribute('transform', `translate(${x} 190) rotate(90)`);
      $('[data-dist]').textContent = ft + ' ft';
      // IEC 62676-4 guide levels: 250, 125 and 25 pixels per meter
      const t = ppf >= 76 ? 'gives enough detail to identify a person' : ppf >= 38 ? 'lets you recognize someone you know' : ppf >= 8 ? 'lets you see that someone is there, but not who it is' : 'shows very little at this distance';
      $('[data-verdict]').textContent = `${names[a]} at ${ft} feet ${t}.`;
      const px = Math.max(5, Math.min(240, Math.round(ppf * 1.7)));
      small.width = small.height = px; const k = px / 240;
      sx.setTransform(k, 0, 0, k, 0, 0);
      sx.fillStyle = '#b9cbd1'; sx.fillRect(0, 0, 240, 240);
      const el = (c, cx, cy, rx, ry) => { sx.fillStyle = c; sx.beginPath(); sx.ellipse(cx, cy, rx, ry, 0, 0, 7); sx.fill(); };
      el('#0b6478', 120, 250, 96, 66); el('#c98f6b', 120, 185, 25, 32); el('#dba985', 120, 112, 48, 62);
      el('#2b2320', 120, 68, 53, 33); el('#dba985', 120, 96, 40, 24);
      el('#fff', 101, 108, 9, 5); el('#fff', 139, 108, 9, 5); el('#1b2a33', 101, 108, 4.5, 4.5); el('#1b2a33', 139, 108, 4.5, 4.5);
      sx.strokeStyle = '#2b2320'; sx.lineWidth = 4; sx.beginPath(); sx.moveTo(90, 95); sx.lineTo(111, 93); sx.moveTo(129, 93); sx.lineTo(150, 95); sx.stroke();
      sx.strokeStyle = '#a86a4b'; sx.lineWidth = 3; sx.beginPath(); sx.moveTo(120, 110); sx.lineTo(115, 128); sx.lineTo(123, 129); sx.stroke();
      sx.strokeStyle = '#8e3f36'; sx.lineWidth = 5; sx.beginPath(); sx.moveTo(105, 147); sx.quadraticCurveTo(120, 155, 135, 147); sx.stroke();
      ctx.imageSmoothingEnabled = false; ctx.drawImage(small, 0, 0, px, px, 0, 0, 240, 240);
    };
    fov.addEventListener('input', draw); fov.addEventListener('submit', (e) => e.preventDefault()); draw();
  }

  // Wi-Fi layouts
  const cov = $('[data-cov]');
  if (cov) {
    const set = () => {
      const v = $('input:checked', cov).value;
      $('[data-cov-view]').dataset.covView = v;
      $('[data-covtext]').textContent = v === 'before' ? 'One access point in the office corner. The living room, most of the kitchen and the patio fall below the target.' : 'Three wired access points: bedroom, living room and patio. Every room and the whole patio meet the target.';
    };
    cov.addEventListener('change', set); set();
  }

  // Before and after
  $$('.ba input').forEach((r) => { const set = () => r.parentNode.style.setProperty('--p', r.value + '%'); r.addEventListener('input', set); set(); });

  // Sent page reference
  const ref = $('[data-ref]'), q = new URLSearchParams(location.search);
  if (ref) ref.textContent = (q.get('ref') || '').replace(/[^A-Z0-9-]/g, '');

  // Inquiry forms
  const track = (name, data) => {
    try { if (window.gtag) window.gtag('event', name, data); if (window.va) window.va('event', { name, data }); } catch (e) { /* analytics must never block a form */ }
  };
  const MAX = 4 * 1024 * 1024;
  const shrink = async (file) => {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.78));
      return b && b.size < file.size ? new File([b], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
    } catch (e) { return file; }
  };
  $$('[data-inquiry]').forEach((form) => {
    const kind = form.dataset.inquiry, msg = $('.form-msg', form), btn = $('[type=submit]', form), label = btn.textContent;
    const pre = q.get('service'), sel = form.elements.service;
    if (pre && sel && [...sel.options].some((o) => o.value === pre)) sel.value = pre;
    const text = {
      name: 'Enter your name.', company: 'Enter your company name.', email: 'Enter an email address like name@example.com.', location: 'Enter a city or ZIP code.',
      service: 'Choose a service, or “Not sure.”', message: kind === 'bid' ? 'Describe the scope in a line or two.' : 'Tell us what you need in a line or two.', planlink: 'Enter the full link, starting with https://'
    };
    const mark = (el, m) => {
      const e = $('#' + el.id + '-e'); if (!e) return;
      e.textContent = m; e.hidden = !m;
      const ids = [$('#' + el.id + '-h') && el.id + '-h', m && el.id + '-e'].filter(Boolean).join(' ');
      ids ? el.setAttribute('aria-describedby', ids) : el.removeAttribute('aria-describedby');
      m ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
    };
    const check = (el) => {
      if (!el.id || el.type === 'file') return true;
      const bad = !el.checkValidity() || (el.required && !el.value.trim());
      mark(el, bad ? text[el.name] || 'Check this field.' : ''); return !bad;
    };
    form.addEventListener('focusout', (e) => { if (e.target.getAttribute('aria-invalid')) check(e.target); });
    const fail = (html) => { msg.innerHTML = html; msg.hidden = false; msg.focus(); };
    let busy = false;
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); if (busy) return; msg.hidden = true;
      const bad = [...form.elements].filter((el) => el.willValidate && !check(el));
      if (bad.length) { bad[0].focus(); return; }
      busy = true; btn.setAttribute('aria-disabled', 'true'); btn.textContent = 'Sending…';
      const done = () => { busy = false; btn.removeAttribute('aria-disabled'); btn.textContent = label; };
      const fd = new FormData(form), input = $('input[type=file]', form), key = input.name;
      let files = [...input.files]; mark(input, '');
      if (key === 'photos') {
        if (files.length > 5) { mark(input, 'Choose up to 5 photos.'); input.focus(); return done(); }
        files = await Promise.all(files.map(shrink));
      }
      if (files.reduce((n, f) => n + f.size, 0) > MAX) {
        mark(input, key === 'plans' ? 'These files are over 4 MB. Paste a link to them instead, or remove some.' : 'These photos are too large. Remove one or two.'); input.focus(); return done();
      }
      fd.delete(key); files.forEach((f) => fd.append(key, f, f.name));
      try {
        const r = await fetch(form.action, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ref) throw Object.assign(new Error('send'), { fields: j.fields });
        track(kind === 'bid' ? 'bid_submission' : 'quote_request', { service: fd.get('service') || fd.get('pricing') });
        location.assign(`${kind === 'bid' ? '/send-plans/' : '/request-a-quote/'}sent/?ref=${encodeURIComponent(j.ref)}`);
      } catch (err) {
        done();
        const f = err.fields && Object.keys(err.fields);
        if (f && f.length) { f.forEach((k) => { const el = form.elements[k]; if (el && el.id) mark(el, err.fields[k]); }); const el = form.elements[f[0]]; if (el && el.focus) el.focus(); return; }
        const tel = $('.call').getAttribute('href'), mail = $('.foot a[href^=mailto]').textContent;
        fail(`<b>Your request wasn’t sent.</b> Everything you typed is still here. Try again, or <a href="${tel}">call us</a> or email <a href="mailto:${mail}">${mail}</a>.`);
      }
    });
  });
})();
