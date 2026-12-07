(() => {
  'use strict';
  const allowed = new Set(["1337-abbott-ave","1343-corry-ave","1429-bensch-dr","1531-wilmore-dr","1876-wildwood-rd","1880-wildwood-rd","3110-strathmoor-ave","332-lacombe-dr","3718-kershaw-ave","5468-fern-dr","5524-glenridge-dr"]);
  const values = new URLSearchParams(window.location.search).getAll('property_of_interest');
  const candidate = values.length === 1 ? values[0].trim().toLowerCase().replace(/\s+/g, '-') : '';
  const property = allowed.has(candidate) ? candidate : '';
  for (const frame of document.querySelectorAll('iframe[data-irhis-widget-src]')) {
    const raw = frame.getAttribute('data-irhis-widget-src');
    const target = new URL(raw);
    if (target.origin !== 'https://api.leadconnectorhq.com' || !/^\/widget\/(form|booking)\/[A-Za-z0-9]+$/.test(target.pathname)) continue;
    target.searchParams.delete('property_of_interest');
    if (property) target.searchParams.set('property_of_interest', property);
    frame.src = target.href;
  }
})();
