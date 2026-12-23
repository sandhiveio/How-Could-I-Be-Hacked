(() => {
  // Temporarily disabled. Set to true to restore page views and click events.
  const analyticsEnabled = false;
  if (!analyticsEnabled) return;

  const origin = 'https://hci.sandhive.io';
  const measurementId = 'G-C0ZH1M1KK4';

  // Keep the Google tag away from URLs and referrers that could contain input.
  const safeAnchor = /#(?:plans|monitor|free-review|main|install|cases|example|reviewed-projects)$/;
  if (location.origin !== origin || /[?#]/.test(location.href.replace(safeAnchor, '')) || /[?#]/.test(document.referrer)) return;

  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical || !canonical.href.startsWith(origin + '/') || /[?#]/.test(canonical.href)) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }

  const page = { page_location: canonical.href, page_referrer: '' };
  gtag('js', new Date());
  gtag('config', measurementId, {
    ...page,
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  gtag('event', 'page_view', { ...page, send_to: measurementId });

  // One event per activation. Only controlled labels, never link URLs or message bodies.
  function track(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const el = event.target.closest?.('a,button,summary');
    if (!el || el.disabled || el.matches('.skip')) return;
    const href = el.getAttribute('href') || '';
    const area = el.closest('section,header,footer,#free-review');
    const section = area?.id || area?.tagName.toLowerCase() || 'content';
    let action;
    if (el.closest('.access-options')) {
      if (href.startsWith('https://t.me/')) action = 'early_access_telegram';
      else if (href.startsWith('mailto:')) action = 'early_access_email';
      else if (/^https:\/\/(?:x|twitter)\.com\//.test(href)) action = 'early_access_x';
      else action = 'early_access';
    } else if (href.startsWith('mailto:')) action = 'review_email';
    else if (section === 'free-review') action = 'review_request';
    else if (el.dataset.copy === 'clone') action = 'copy_clone';
    else if (el.dataset.copy === 'prompt') action = 'copy_prompt';
    else if (el.matches('[data-review-next]')) action = 'projects_next';
    else if (el.matches('[data-review-toggle]')) action = 'projects_toggle';
    else if (el.matches('summary')) action = 'review_details';
    else if (section === 'reviewed-projects') action = 'reviewed_project';
    else if (href === '#install') action = section === 'header' ? 'nav_install' : 'install_skill';
    else if (href === '#cases') action = 'explore_cases';
    else if (href.endsWith('#plans')) action = 'nav_plans';
    else if (href.endsWith('#getting-started')) action = 'quickstart';
    else if (href.includes('/cases/case-') || href.includes('trajectories/')) action = 'case';
    else if (href.includes('example-pr-report')) action = 'example_report';
    else if (href.includes('/pull/')) action = 'example_pr';
    else if (href.startsWith('https://github.com/')) action = 'github';
    else if (href.includes('skills/how-could-i-be-hacked/')) action = 'case_library';
    else action = 'navigation';
    gtag('event', action + '_click', { ...page, send_to: measurementId, page_section: section });
  }
  document.addEventListener('click', track, true);
  document.addEventListener('auxclick', track, true);

  const tag = document.createElement('script');
  tag.async = true;
  tag.referrerPolicy = 'no-referrer';
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(tag);
})();
