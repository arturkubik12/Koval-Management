let items = document.querySelectorAll('.stack > section, .stack > article');

// tall sections stick once their last line is visible, short ones just under the menu
function placeItems() {
  for (let item of items) {
    item.style.top = `${Math.min(80, window.innerHeight - item.offsetHeight)}px`;
  }
}

// tabbing can land on a link the next section already covers
function uncoverFocus(e) {
  let item = e.target.closest('section, article');
  let anchor = item.nextElementSibling;
  let next = anchor?.nextElementSibling;
  if (next && next.getBoundingClientRect().top < e.target.getBoundingClientRect().bottom) {
    anchor.scrollIntoView({ block: 'end' });
  }
}

export function setupStack() {
  if (!items.length) return;

  document.querySelectorAll('.stack').forEach((stack) => stack.addEventListener('focusin', uncoverFocus));

  placeItems();
  document.fonts.ready.then(placeItems);
  window.addEventListener('load', placeItems);
  window.addEventListener('resize', placeItems);
}
