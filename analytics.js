(function () {
  'use strict';
  const ID = 'G-47DX354Q5T';
  const storageKey = 'blue4k_analytics_choice_v1';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const disableKey = 'ga-disable-' + ID;
  let started = false;
  let allowed = false;
  window[disableKey] = true;
  const banner = document.getElementById('analytics-consent');
  const accept = document.getElementById('analytics-accept');
  const decline = document.getElementById('analytics-decline');
  const settings = document.querySelectorAll('[data-analytics-settings]');
  if (!banner || !accept || !decline) return;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved && (saved.choice === 'yes' || saved.choice === 'no') && saved.expires > Date.now()) return saved.choice;
      localStorage.removeItem(storageKey);
    } catch (_) {}
    return null;
  }
  function remember(choice) {
    try { localStorage.setItem(storageKey, JSON.stringify({choice:choice,expires:Date.now()+lifetime})); } catch (_) {}
  }
  function safeLocation() {
    const canonical = document.querySelector('link[rel="canonical"]');
    return canonical ? canonical.href : location.origin + location.pathname;
  }
  function safeReferrer() {
    if (!document.referrer) return '';
    try { return new URL(document.referrer).origin + '/'; } catch (_) { return ''; }
  }

  function startAnalytics() {
    if (started) return;
    started = true;
    allowed = true;
    window[disableKey] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'
    });
    window.gtag('consent', 'update', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    window.gtag('js', new Date());
    window.gtag('config', ID, {
      send_page_view:true, page_location:safeLocation(), page_referrer:safeReferrer(),
      allow_google_signals:false, allow_ad_personalization_signals:false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    tag.referrerPolicy = 'strict-origin';
    document.head.appendChild(tag);
  }

  function clearAnalyticsCookies() {
    document.cookie.split(';').map(s => s.trim().split('=')[0]).filter(n => /^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(n)).forEach(n => {
      document.cookie = n + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
      document.cookie = n + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; SameSite=Lax; Secure';
    });
  }

  accept.addEventListener('click', () => {
    remember('yes');
    banner.hidden = true;
    startAnalytics();
  });
  decline.addEventListener('click', () => {
    remember('no');
    allowed = false;
    window[disableKey] = true;
    banner.hidden = true;
    clearAnalyticsCookies();
    if (started) {
      // Disable collection before navigating; the next page will not load Google Analytics.
      location.reload();
    }
  });
  settings.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      banner.hidden = false;
      banner.scrollIntoView({block:'start',behavior:'auto'});
      accept.focus({preventScroll:true});
    });
  });
  document.addEventListener('click', event => {
    if (!allowed || !started || typeof window.gtag !== 'function') return;
    const link = event.target instanceof Element ? event.target.closest('a[data-analytics-event]') : null;
    if (!link) return;
    const kind = link.getAttribute('data-analytics-event');
    if (kind === 'whatsapp_click' || kind === 'instagram_click') {
      window.gtag('event', kind, {page_location:safeLocation(),transport_type:'beacon'});
    }
  });
  const choice = readChoice();
  if (choice === 'yes') startAnalytics();
  else if (choice === 'no') clearAnalyticsCookies();
  else banner.hidden = false;
}());
