(() => {
  'use strict';
  const labels = new Map([
    ["1337-abbott-ave", "1337 Abbott Ave"],
    ["1343-corry-ave", "1343 Corry Ave"],
    ["1429-bensch-dr", "1429 Bensch Dr"],
    ["1531-wilmore-dr", "1531 Wilmore Dr"],
    ["1876-wildwood-rd", "1876 Wildwood Rd"],
    ["1880-wildwood-rd", "1880 Wildwood Rd"],
    ["3110-strathmoor-ave", "3110 Strathmoor Ave"],
    ["332-lacombe-dr", "332 Lacombe Dr"],
    ["3718-kershaw-ave", "3718 Kershaw Ave"],
    ["5468-fern-dr", "5468 Fern Dr"],
    ["5524-glenridge-dr", "5524 Glenridge Dr"]
  ]);
  // Only the verified spelling alias is accepted. No street-number guesses.
  const aliases = new Map([["3110-stratmoor-ave", "3110-strathmoor-ave"]]);
  const values = new URLSearchParams(window.location.search).getAll('property_of_interest');
  const candidate = values.length === 1 ? values[0].trim().toLowerCase().replace(/\s+/g, '-') : '';
  const canonical = aliases.get(candidate) || candidate;
  const property = labels.has(canonical) ? canonical : '';
  for (const frame of document.querySelectorAll('iframe[data-irhis-widget-src]')) {
    const raw = frame.getAttribute('data-irhis-widget-src');
    let target;
    try { target = new URL(raw); } catch { continue; }
    if (target.origin !== 'https://api.leadconnectorhq.com' || !/^\/widget\/(form|booking)\/[A-Za-z0-9]+$/.test(target.pathname)) continue;
    target.searchParams.delete('property_of_interest');
    if (property) target.searchParams.set('property_of_interest', property);
    frame.src = target.href;
  }
  for (const note of document.querySelectorAll('[data-irhis-property-context]')) {
    if (property) {
      note.textContent = 'Property from your selected link: ' + labels.get(property) + '. Please confirm the same property when completing the form.';
      note.hidden = false;
    } else if (values.length) {
      note.textContent = 'The property in this link could not be confirmed. Please select the intended property or contact the owner before continuing.';
      note.hidden = false;
    } else {
      note.textContent = '';
      note.hidden = true;
    }
  }
})();
