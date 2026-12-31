import { setupNavigation } from './navigation.js';
import { setupCookies } from './cookies.js';
import { splitHeadings, spreadHeadings } from './headings.js';
import { startClock } from './clock.js';
import { setupReveals } from './reveal.js';
import { setupStack } from './stack.js';

let calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

splitHeadings();
setupNavigation();
setupCookies();
startClock(document.querySelector('.hands'), calm);

if (!calm) {
  document.documentElement.classList.add('motion');
  setupReveals();
  setupStack();
  // letter widths are only right once Aldrich has loaded
  document.fonts.ready.then(spreadHeadings);
}
