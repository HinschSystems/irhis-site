(() => {
  'use strict';
  const labels = new Map([
    ['1337-abbott-ave', '1337 Abbott Ave'],
    ['1343-corry-ave', '1343 Corry Ave'],
    ['1429-bensch-dr', '1429 Bensch Dr'],
    ['1531-wilmore-dr', '1531 Wilmore Dr'],
    ['1876-wildwood-rd', '1876 Wildwood Rd'],
    ['1880-wildwood-rd', '1880 Wildwood Rd'],
    ['3110-strathmoor-ave', '3110 Strathmoor Ave'],
    ['332-lacombe-dr', '332 Lacombe Dr'],
    ['3718-kershaw-ave', '3718 Kershaw Ave'],
    ['5468-fern-dr', '5468 Fern Dr'],
    ['5524-glenridge-dr', '5524 Glenridge Dr']
  ]);
  // Only a verified spelling alias. Never infer a different street number.
  const aliases = new Map([['3110-stratmoor-ave', '3110-strathmoor-ave']]);
  const param = 'property_of_interest';
  const templates = document.querySelectorAll('template[data-irhis-widget-template]');
  const note = document.querySelector('[data-irhis-property-context]');
  const fixedNote = document.querySelector('p[data-irhis-fixed-property]');
  const showBlocked = (message) => {
    const target = fixedNote || note;
    if (!target) return;
    target.textContent = message + ' ';
    const link = document.createElement('a');
    link.href = '/portfolio/';
    link.textContent = 'Choose the correct property';
    target.appendChild(link);
    target.hidden = false;
  };
  // Keep the iframe inert until context has been validated and the parent URL
  // normalized. The provider's embed code must never see the raw conflicting slug.
  if (templates.length !== 1) {
    showBlocked('The form could not be prepared safely.');
    return;
  }
  const template = templates[0];
  const frame = template.content.querySelector('iframe[data-irhis-widget-src]');
  const fixed = template.getAttribute('data-irhis-fixed-slug') || '';
  const fixedLabel = fixedNote ? fixedNote.getAttribute('data-irhis-fixed-property') : '';
  if (!frame || fixed !== fixedLabel || (fixed && !labels.has(fixed))) {
    showBlocked('The property context could not be verified. No form was loaded.');
    return;
  }
  let page, target;
  try {
    page = new URL(window.location.href);
    target = new URL(frame.getAttribute('data-irhis-widget-src'));
  } catch {
    showBlocked('The form address could not be verified.');
    return;
  }
  if (target.origin !== 'https://api.leadconnectorhq.com' || !/^\/widget\/(form|booking)\/[A-Za-z0-9]+$/.test(target.pathname)) {
    showBlocked('The form address could not be verified.');
    return;
  }
  const values = page.searchParams.getAll(param);
  const candidate = values.length === 1 ? values[0].trim().toLowerCase().replace(/\s+/g, '-') : '';
  const canonical = aliases.get(candidate) || candidate;
  const requested = labels.has(canonical) ? canonical : '';
  if (fixed && values.length && requested !== fixed) {
    showBlocked('The property in this link does not match this listing. No form was loaded.');
    return;
  }
  const property = fixed || requested;
  // A fixed page with no query still needs its canonical property in the
  // initial document URL. A validated alias must navigate, not just rewrite
  // history: provider code can consult the original navigation URL.
  const needsCanonicalNavigation = property && (values.length !== 1 || values[0] !== property);
  page.searchParams.delete(param);
  if (property) page.searchParams.set(param, property);
  if (needsCanonicalNavigation) {
    // Do not expose an iframe in the departing document. Avoid forwarding
    // the old spelling in the referrer of the canonical navigation.
    try {
      const policy = document.createElement('meta');
      policy.name = 'referrer';
      policy.content = 'no-referrer';
      document.head.appendChild(policy);
      showBlocked('Opening the confirmed property link.');
      window.location.replace(page.href);
    } catch {
      showBlocked('The property link could not be normalized safely. No form was loaded.');
    }
    return;
  }
  try {
    if (page.href !== window.location.href) {
      window.history.replaceState(window.history.state, '', page.href);
    }
  } catch {
    showBlocked('The property link could not be normalized safely. No form was loaded.');
    return;
  }
  // Validate the actual parent query after replacement, before exposing an iframe.
  const actual = new URL(window.location.href).searchParams.getAll(param);
  if (property ? actual.length !== 1 || actual[0] !== property : actual.length !== 0) {
    showBlocked('The property link could not be normalized safely. No form was loaded.');
    return;
  }
  target.searchParams.delete(param);
  if (property) target.searchParams.set(param, property);
  if (note) {
    note.textContent = property
      ? 'Property from your selected link: ' + labels.get(property) + '. Please confirm the same property when completing the form.'
      : values.length ? 'The property in this link could not be confirmed. Please select the intended property or contact the owner before continuing.' : '';
    note.hidden = !note.textContent;
  }
  frame.src = target.href;
  template.replaceWith(frame);
  const provider = document.createElement('script');
  provider.src = 'https://link.msgsndr.com/js/form_embed.js';
  document.head.appendChild(provider);
})();
