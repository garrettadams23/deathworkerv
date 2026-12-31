{
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const EMAIL = 'workwithv579@proton.me';

  const composer = $('#composer');
  const item = $('#item');
  const note = $('#note');
  const message = $('#message');
  const status = $('#status');
  const sendDm = $('#send-dm');
  const sendEmail = $('#send-email');

  // The special removes itself once its end date has passed.
  // While it runs, its options are added to the booking form.
  const special = $('#special');
  if (special) {
    if (Date.now() > Date.parse(special.dataset.ends)) {
      special.remove();
    } else {
      const group = document.createElement('optgroup');
      group.label = $('h2', special).textContent;
      for (const link of $$('[data-item]', special)) {
        const label = `${$('b', link).textContent}: ${$('span', link).textContent}`;
        group.append(new Option(label, link.dataset.item));
      }
      item.append(group);
    }
  }

  // Booking message
  const buildMessage = () => {
    const workings = $$('[name=working]:checked').map((box) => box.value);
    const lines = [`Hi Victoria! I’d like to book ${item.value}.`];
    if (workings.length) lines.push(`Workings I’m interested in: ${workings.join(', ')}.`);
    if (note.value.trim()) lines.push(note.value.trim());
    return lines.join('\n\n');
  };

  const update = () => {
    const text = buildMessage();
    message.textContent = text;
    status.textContent = '';
    sendEmail.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Booking request')}&body=${encodeURIComponent(text)}`;
  };

  // Tapping a price or a working on the page fills in the form.
  for (const link of $$('a[data-item]')) {
    link.addEventListener('click', () => { item.value = link.dataset.item; update(); });
  }
  for (const link of $$('a[data-working]')) {
    link.addEventListener('click', () => {
      $(`[name=working][value="${link.dataset.working}"]`).checked = true;
      update();
    });
  }

  // Copies before the new tab opens, because the page loses focus after that.
  const copyNow = (text) => {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.readOnly = true;
    helper.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(helper);
    helper.select();
    helper.setSelectionRange(0, text.length);
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { /* handled below */ }
    helper.remove();
    return copied;
  };

  const copied = () => { status.textContent = 'Copied. Paste it into the chat on Instagram.'; };
  const notCopied = () => { status.textContent = 'Your browser blocked the copy. Select the message above and copy it, then paste it into the chat.'; };

  sendDm.addEventListener('click', () => {
    const text = buildMessage();
    const done = copyNow(text);
    sendDm.focus({ preventScroll: true });
    if (done) copied();
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(copied, notCopied);
    else notCopied();
  });

  composer.addEventListener('input', update);
  composer.addEventListener('submit', (event) => event.preventDefault());
  composer.hidden = false;
  update();

  // Dark and light mode. A visitor's choice is remembered on their device. Until they
  // choose, the page follows their browser's setting. (index.html picks the first one.)
  const root = document.documentElement;
  const themeButton = $('#theme');
  const browserDark = matchMedia('(prefers-color-scheme: dark)');
  let chosen = false;
  try { chosen = localStorage.getItem('theme') !== null; } catch { /* storage is blocked */ }

  const setTheme = (theme) => {
    root.dataset.theme = theme;
    themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  };
  themeButton.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(theme);
    chosen = true;
    try { localStorage.setItem('theme', theme); } catch { /* storage is blocked, so it lasts for this visit */ }
  });
  browserDark.addEventListener('change', () => {
    if (!chosen) setTheme(browserDark.matches ? 'dark' : 'light');
  });
  setTheme(root.dataset.theme);
  themeButton.hidden = false;

  $('#year').textContent = new Date().getFullYear();

  // The headline melts a little when the page opens, then more as you scroll past it.
  const title = $('#title');
  const hero = $('.hero');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!calm.matches) {
    const opened = performance.now();
    let queued = false;
    const paint = (now) => {
      queued = false;
      const warm = Math.min(1, Math.max(0, (now - opened) / 3500));
      const gone = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.8)));
      const year = 1979 + 33 * (1 - (1 - warm) ** 3) + 32 * gone;
      title.style.setProperty('--year', year.toFixed(1));
      if (warm < 1) queue();
    };
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(paint);
    };
    addEventListener('scroll', queue, { passive: true });
    queue();
  }
}
