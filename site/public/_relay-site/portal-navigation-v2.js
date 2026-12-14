(() => {
  const gateway = document.currentScript?.dataset.relayView === 'gateway';
  const relayHome = '/mei-relay/';
  const gatewayKey = 'newapi:theme:v1:mode';
  const portalKey = 'starlight-theme';

  const readTheme = (key) => {
    try {
      const value = localStorage.getItem(key);
      if (value === 'light' || value === 'dark') return value;
      if (value === 'system' || value === '') return 'system';
    } catch {
      return undefined;
    }
  };

  const syncTheme = (mode) => {
    try {
      if (localStorage.getItem(gatewayKey) !== mode) localStorage.setItem(gatewayKey, mode);
      const portalMode = mode === 'system' ? '' : mode;
      if (localStorage.getItem(portalKey) !== portalMode) localStorage.setItem(portalKey, portalMode);
    } catch {
      return;
    }
  };

  syncTheme(readTheme(gatewayKey) ?? readTheme(portalKey) ?? 'system');

  if (!gateway) {
    document.addEventListener('change', ({ target }) => {
      if (target instanceof HTMLSelectElement && target.matches('starlight-theme-select select')) {
        syncTheme(target.value === 'auto' ? 'system' : target.value);
      }
    }, true);
    return;
  }

  new MutationObserver(() => syncTheme(readTheme(gatewayKey) ?? 'system'))
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target instanceof Element && event.target.closest('a[href]');
    if (!link || link.hasAttribute('download')) return;
    const destination = new URL(link.href);
    if (destination.origin !== location.origin) return;
    const isGuide = destination.pathname === '/guide' || destination.pathname.startsWith('/guide/');
    const opensGuideInNewTab = isGuide && link.target === '_blank' && link.closest('#root header');
    const opensHome = (destination.pathname === '/' || destination.pathname === relayHome)
      && (!link.target || link.target === '_self');
    if (!opensGuideInNewTab && !opensHome) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (opensHome) destination.pathname = relayHome;
    location.assign(destination.href);
  }, true);

  const loadCanonicalHome = () => {
    if (location.pathname === '/') location.replace(relayHome);
  };

  window.addEventListener('popstate', loadCanonicalHome);
  if (window.navigation) {
    window.navigation.addEventListener('navigatesuccess', loadCanonicalHome);
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      const app = document.getElementById('root');
      if (app) new MutationObserver(loadCanonicalHome).observe(app, { childList: true, subtree: true });
    });
  }
})();
