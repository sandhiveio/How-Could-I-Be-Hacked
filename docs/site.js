const feedback = document.querySelector('#copy-feedback');

for (const button of document.querySelectorAll('[data-copy]')) {
  const code = document.getElementById(button.dataset.copy);
  let reset;
  button.addEventListener('click', async () => {
    clearTimeout(reset);
    feedback.textContent = '';
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Copied';
      feedback.textContent = `${button.getAttribute('aria-label').replace('Copy ', '')} copied.`;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Selected';
      feedback.textContent = 'Text selected. Use your keyboard or device menu to copy it.';
    }
    reset = setTimeout(() => { button.textContent = 'Copy'; }, 2200);
  });
}

const projectUtm = {
  utm_source: 'hci.sandhive.io',
  utm_medium: 'referral',
  utm_campaign: 'security_reviews',
};

function withProjectUtm(href) {
  const fragmentStart = href.indexOf('#');
  const address = fragmentStart === -1 ? href : href.slice(0, fragmentStart);
  const fragment = fragmentStart === -1 ? '' : href.slice(fragmentStart);
  const queryStart = address.indexOf('?');
  const query = queryStart === -1 ? '' : address.slice(queryStart + 1);
  const existing = new URLSearchParams(query);
  const additions = new URLSearchParams();

  for (const [key, value] of Object.entries(projectUtm)) {
    if (!existing.has(key)) additions.set(key, value);
  }
  if (!additions.size) return href;

  const separator = queryStart === -1 ? '?' : query ? '&' : '';
  return address + separator + additions + fragment;
}

for (const link of document.querySelectorAll('.report-heading a[href="https://github.com/pallets/itsdangerous/pull/442"]')) {
  link.href = withProjectUtm(link.href);
}

const reviewed = document.querySelector('#reviewed-projects');
if (reviewed) {
  const grid = reviewed.querySelector('.reviewed-grid');
  const toggle = reviewed.querySelector('[data-review-toggle]');
  const next = reviewed.querySelector('[data-review-next]');
  const groups = [
    { list: reviewed.querySelector('[data-review-websites]'), file: 'reviewed-websites.txt', repo: false },
    { list: reviewed.querySelector('[data-review-repositories]'), file: 'reviewed-repositories.txt', repo: true },
  ];
  for (const { list } of groups) {
    for (const link of list.querySelectorAll('a')) link.href = withProjectUtm(link.href);
  }
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false;
  let hovering = false;
  let timer;
  let initialized = false;
  function syncToggle() { toggle.textContent = paused ? 'Resume' : 'Pause'; }
  syncToggle();

  function advance() {
    for (const group of groups) {
      if (!group.items?.length) continue;
      const links = Array.from(group.list.querySelectorAll('a'));
      for (const link of links) {
        const item = group.items[group.position];
        group.position = (group.position + 1) % group.items.length;
        const label = group.repo ? item : item.replace(/^https?:\/\//, '').replace(/\/$/, '');
        link.href = withProjectUtm(group.repo ? 'https://github.com/' + item : item);
        const arrow = document.createElement('span');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '↗';
        link.replaceChildren(label + ' ', arrow);
      }
    }
  }

  function schedule() {
    clearInterval(timer);
    if (!paused && visible && !document.hidden) {
      timer = setInterval(() => {
        if (!hovering && !grid.contains(document.activeElement)) advance();
      }, 5000);
    }
  }

  async function initialize() {
    if (initialized) return;
    initialized = true;
    await Promise.all(groups.map(async group => {
      try {
        const response = await fetch(group.file);
        if (!response.ok) throw new Error('Project list unavailable');
        const lines = (await response.text()).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        group.items = lines.filter(line => {
          if (group.repo) return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(line);
          try {
            const url = new URL(line);
            return url.protocol === 'https:' && !url.username && !url.password;
          } catch { return false; }
        });
        group.position = Math.floor(Math.random() * group.items.length);
      } catch {
        // Keep the initial links usable when a list cannot be loaded.
      }
    }));
    if (groups.some(group => group.items?.length)) {
      toggle.disabled = false;
      next.disabled = false;
      schedule();
    }
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    syncToggle();
    schedule();
  });
  next.addEventListener('click', () => { advance(); schedule(); });
  grid.addEventListener('pointerenter', () => { hovering = true; });
  grid.addEventListener('pointerleave', () => { hovering = false; });
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
      if (visible) initialize();
      schedule();
    }, { rootMargin: '0px', threshold: 0 });
    observer.observe(reviewed);
  } else {
    visible = true;
    initialize();
  }
}
