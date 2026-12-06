(() => {
  'use strict';
  const root = document.querySelector('#irhis-listing-search');
  const input = document.querySelector('#irhis-property-query');
  const status = document.querySelector('#irhis-property-results');
  const clear = document.querySelector('#irhis-property-clear');
  if (!root || !input || !status || !clear) return;
  const cards = Array.from(document.querySelectorAll('.prop-card, .coming__card')).filter(card => !card.hidden);
  if (!cards.length) return;
  const normalize = value => String(value).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const index = cards.map(card => ({card, words: normalize(card.innerText || card.textContent).split(/\s+/).filter(Boolean)}));
  function update() {
    const terms = normalize(input.value).split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const {card, words} of index) {
      const matches = terms.every(term => words.some(word => /^\d+$/.test(term) ? word === term : word.startsWith(term)));
      card.toggleAttribute('data-irhis-filter-hidden', !matches);
      if (matches) visible++;
    }
    status.textContent = visible === 0 ? 'No matching properties. Try a different search.' : 'Showing ' + visible + ' of ' + cards.length + ' properties.';
    clear.disabled = input.value.length === 0;
  }
  root.addEventListener('submit', event => { event.preventDefault(); update(); });
  input.addEventListener('input', update);
  input.addEventListener('search', update);
  clear.addEventListener('click', () => { input.value = ''; update(); input.focus(); });
  root.hidden = false;
  update();
})();
