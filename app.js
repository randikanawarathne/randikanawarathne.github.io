(() => {
  const canTilt = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 3D stack ---------- */
  const root = document.querySelector('[data-st-root]');
  if (root) {
    const START = 12, PRICE = 8500, FEE = 170;
    const rs = n => 'Rs ' + n.toLocaleString('en-US');
    const row = name => root.querySelector(`[data-st="${name}"]`);
    const mark = root.querySelector('.st-mark');
    const status = root.querySelector('.st-status');
    const [sellBtn, returnBtn] = ['sell', 'return'].map(a => root.querySelector(`[data-st-act="${a}"]`));

    // Stock and commission are always derived from the open invoices, so they cannot drift.
    const open = [];
    let nextNo = 2041;
    let queue = [], timer = 0, message = '', travel;

    // Row changes in the order they happen: counter, API rules, tables. [row, value, label?]
    function plan(selling, inv) {
      const stock = START - open.length;
      const before = selling ? stock + 1 : stock - 1;
      return [
        ['invoice', selling ? inv : inv + ' returned'],
        ['check', selling ? before + ' on hand' : inv, selling ? 'Check stock' : 'Check invoice'],
        ['write', selling ? inv : rs(PRICE), selling ? 'Write invoice' : 'Refund invoice'],
        ['pay', rs(FEE), selling ? 'Add commission' : 'Reverse commission'],
        ['stock', stock + ' on hand'],
        ['invoices', inv + (selling ? ' paid' : ' returned')],
        ['commissions', rs(FEE * open.length)],
      ];
    }
    const TIMES = [0, 520, 750, 980, 1500, 1730, 1960], END = 2300;

    function unlight() {
      root.querySelectorAll('.st-lit').forEach(el => el.classList.remove('st-lit'));
    }
    function apply([name, value, label], light) {
      const el = row(name);
      el.querySelector('dd').textContent = value;
      if (label) el.querySelector('dt').textContent = label;
      if (light) { unlight(); el.classList.add('st-lit'); }
    }
    // Write whatever the current run has not shown yet.
    function flush() {
      clearTimeout(timer);
      queue.forEach(step => apply(step));
      queue = [];
      travel?.cancel();
      unlight();
    }
    function tick(i) {
      if (!queue.length) { unlight(); status.textContent = message; return; }
      apply(queue.shift(), true);
      timer = setTimeout(tick, (TIMES[i + 1] ?? END) - TIMES[i], i + 1);
    }

    function act(selling) {
      if (selling ? open.length === START : !open.length) return;
      flush();
      const inv = selling ? 'INV-' + nextNo++ : open.pop();
      if (selling) open.push(inv);
      queue = plan(selling, inv);
      const stock = START - open.length;
      message = selling
        ? `Sold. Stock is ${stock}, ${inv} is paid and ${rs(FEE)} commission is recorded.`
        : `Returned. Stock is ${stock}, ${inv} is refunded and ${rs(FEE)} commission is reversed.`;
      // aria-disabled, not disabled: a disabled button would drop keyboard focus mid-use.
      sellBtn.setAttribute('aria-disabled', open.length === START);
      returnBtn.setAttribute('aria-disabled', !open.length);

      if (still.matches) { flush(); status.textContent = message; return; }
      const at = (ms, z, size = 1) =>
        ({ offset: ms / END, transform: `translateZ(calc(var(--st-d) * ${z})) scale(${size})`, easing: 'ease-in-out' });
      travel = mark.animate([
        at(0, 1), at(160, 1), at(520, 0), at(1140, 0), at(1500, -1), at(2100, -1), at(END, -1, 0),
      ], END);
      tick(0);
    }
    sellBtn.addEventListener('click', () => act(true));
    returnBtn.addEventListener('click', () => act(false));
  }

  /* ---------- Scene tilt: eases toward the pointer, then the frame loop stops itself ---------- */
  document.querySelectorAll('[data-scene]').forEach(scene => {
    const body = scene.querySelector('[data-scene-body]');
    const goal = [0, 0], now = [0, 0];
    let frame = 0;
    function ease() {
      let moving = false;
      for (const i of [0, 1]) {
        const gap = goal[i] - now[i];
        if (Math.abs(gap) > .01) { now[i] += gap * .12; moving = true; } else now[i] = goal[i];
      }
      body.style.setProperty('--st-tx', now[0].toFixed(3));
      body.style.setProperty('--st-ty', now[1].toFixed(3));
      frame = moving ? requestAnimationFrame(ease) : 0;
    }
    function aim(x, y) {
      goal[0] = x; goal[1] = y;
      frame ||= requestAnimationFrame(ease);
    }
    function onMove(e) {
      if (!canTilt.matches || e.pointerType === 'touch') return;
      const r = scene.getBoundingClientRect();
      aim(-((e.clientY - r.top) / r.height - .5) * 6, -((e.clientX - r.left) / r.width - .5) * 10);
    }
    const onLeave = () => aim(0, 0);
    new IntersectionObserver(([entry]) => {
      const set = entry.isIntersecting ? 'addEventListener' : 'removeEventListener';
      scene[set]('pointermove', onMove);
      scene[set]('pointerleave', onLeave);
      if (!entry.isIntersecting) {
        cancelAnimationFrame(frame);
        frame = 0;
        goal.fill(0); now.fill(0);
        body.style.removeProperty('--st-tx');
        body.style.removeProperty('--st-ty');
      }
    }).observe(scene);
  });

  /* ---------- Card tilt, any [data-tilt] element ---------- */
  const MAX = 4;
  let card = null;
  function tilt(e) {
    const next = canTilt.matches && e.type === 'pointermove' ? e.target.closest('[data-tilt]') : null;
    if (card && card !== next) {
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    }
    card = next;
    if (!card) return;
    const r = card.getBoundingClientRect();
    const part = (v, from, size) => Math.max(-.5, Math.min(.5, (v - from) / size - .5)) * 2 * MAX;
    card.style.setProperty('--tilt-x', (-part(e.clientY, r.top, r.height)).toFixed(2));
    card.style.setProperty('--tilt-y', part(e.clientX, r.left, r.width).toFixed(2));
  }
  document.addEventListener('pointermove', tilt, { passive: true });
  document.documentElement.addEventListener('pointerleave', tilt);
})();

/* ---------- Page ---------- */
(() => {
  const $ = id => document.getElementById(id);
  const EMAIL = 'randikasl1234@gmail.com';

  $('theme').addEventListener('click', () => {
    const root = document.documentElement;
    const now = root.style.colorScheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = now === 'dark' ? 'light' : 'dark';
    root.style.colorScheme = next;
    try { localStorage.setItem('theme', next); } catch { /* storage blocked: lasts for this visit */ }
  });

  // Browsers without the HTML command attribute still need a click handler.
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.addEventListener('click', e => {
      const button = e.target.closest('[commandfor]');
      if (button) $(button.getAttribute('commandfor')).showModal();
    });
  }
  document.querySelectorAll('dialog').forEach(dialog => {
    // The dialog has side padding, so check the pointer is outside the box and not only the target.
    dialog.addEventListener('click', e => {
      const r = dialog.getBoundingClientRect();
      const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (e.target === dialog && outside) dialog.close();
    });
  });

  const filters = document.querySelectorAll('[data-filter]');
  const cards = document.querySelectorAll('[data-category]');
  filters.forEach(button => button.addEventListener('click', () => {
    const want = button.dataset.filter;
    let shown = 0;
    cards.forEach(card => {
      card.hidden = want !== 'all' && !card.dataset.category.split(' ').includes(want);
      if (!card.hidden) shown++;
    });
    filters.forEach(b => b.setAttribute('aria-pressed', b === button));
    $('filter-status').textContent = `${shown} projects shown`;
  }));

  $('copy-email').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      $('copy-status').textContent = 'Email address copied';
    } catch {
      $('copy-status').textContent = `Could not copy. The address is ${EMAIL}`;
    }
  });

  // Without JavaScript the form posts to Formspree directly.
  $('contact-form').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target, button = form.querySelector('button'), status = $('form-status');
    button.disabled = true;
    status.textContent = 'Sending';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = 'Message sent. I will reply to the email address you gave';
    } catch {
      const mail = document.createElement('a');
      mail.className = 'link';
      mail.href = `mailto:${EMAIL}?body=${encodeURIComponent(form.message.value)}`;
      mail.textContent = 'send it from your email app';
      status.replaceChildren('The message did not send. Your text is still here, so try again or ', mail);
    }
    button.disabled = false;
  });
})();
