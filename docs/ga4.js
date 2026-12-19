(() => {
  const origin = 'https://hci.sandhive.io';
  const measurementId = 'G-C0ZH1M1KK4';

  // Keep the Google tag away from URLs and referrers that could contain input.
  if (location.origin !== origin || /[?#]/.test(location.href) || /[?#]/.test(document.referrer)) return;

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

  const tag = document.createElement('script');
  tag.async = true;
  tag.referrerPolicy = 'no-referrer';
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(tag);
})();
