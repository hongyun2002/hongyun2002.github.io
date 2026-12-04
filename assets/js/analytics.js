(() => {
  const privacy = document.querySelector('.site-privacy');
  if (!privacy || location.origin !== new URL(privacy.dataset.siteUrl).origin) return;

  const id = privacy.dataset.measurementId;
  const preferenceKey = 'homepage-analytics';
  const panel = privacy.querySelector('section');
  const settings = privacy.querySelector('.privacy-settings');
  let started = false;

  function setPanel(open) {
    panel.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  }

  function startAnalytics() {
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: location.hostname,
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : ''
    });

    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(tag);
  }

  function stopAnalytics() {
    window['ga-disable-' + id] = true;
    const names = ['_ga', '_ga_' + id.slice(2)];
    for (const name of names) {
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname;
    }
    if (started) location.reload();
  }

  privacy.hidden = false;
  let saved;
  try { saved = localStorage.getItem(preferenceKey); } catch (_) { /* Storage is optional. */ }
  setPanel(saved !== 'allow' && saved !== 'decline');
  if (saved === 'allow') startAnalytics();

  settings.addEventListener('click', () => {
    setPanel(panel.hidden);
    if (!panel.hidden) panel.querySelector('button').focus();
  });
  for (const button of panel.querySelectorAll('[data-choice]')) {
    button.addEventListener('click', () => {
      const choice = button.dataset.choice;
      try { localStorage.setItem(preferenceKey, choice); } catch (_) { /* Use this choice for this page. */ }
      setPanel(false);
      if (choice === 'allow') {
        window['ga-disable-' + id] = false;
        startAnalytics();
      } else {
        stopAnalytics();
      }
    });
  }
  window.addEventListener('storage', event => {
    if (event.key === preferenceKey) location.reload();
  });
})();
