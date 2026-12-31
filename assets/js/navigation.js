let root = document.documentElement;
let nav = document.querySelector('.nav');
let button = document.querySelector('.menu-btn');
let desktop = window.matchMedia('(min-width: 1024px)');

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  root.classList.toggle('menu-open', open);
  button.setAttribute('aria-expanded', open);
}

function showPhoto(box, name) {
  let src = `/assets/images/${name}.jpg`;
  let img = box.querySelector(`img[src="${src}"]`);

  if (!img) {
    img = new Image();
    img.alt = '';
    img.src = src;
    box.append(img);
    img.offsetWidth; // reflow, otherwise the first fade is skipped
  }

  for (let other of box.children) {
    other.classList.toggle('on', other === img);
  }
}

function setupDropdown(item) {
  let box = item.querySelector('.photo');

  let open = () => {
    nav.classList.remove('dismissed');
    if (box && !box.children.length && desktop.matches) {
      showPhoto(box, item.querySelector('[data-photo]').dataset.photo);
    }
  };

  let preview = (e) => {
    let { photo } = e.target.dataset;
    if (photo && desktop.matches) showPhoto(box, photo);
  };

  item.addEventListener('mouseenter', open);
  item.addEventListener('focusin', open);
  item.addEventListener('mouseover', preview);
  item.addEventListener('focusin', preview);
}

export function setupNavigation() {
  document.querySelectorAll('.nav > ul > li').forEach(setupDropdown);

  button.addEventListener('click', () => {
    toggleMenu(!nav.classList.contains('open'));
    showPhoto(nav.querySelector('.nav-photo'), 'clock');
  });

  nav.addEventListener('click', (e) => {
    if (!e.target.closest('a')) return;
    toggleMenu(false);
    nav.classList.add('dismissed');
    e.target.blur();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    nav.classList.add('dismissed');
    if (nav.classList.contains('open')) {
      toggleMenu(false);
      button.focus();
    }
  });

  desktop.addEventListener('change', () => toggleMenu(false));

  let shrinkLogo = () => root.classList.toggle('scrolled', window.scrollY > 120);
  window.addEventListener('scroll', shrinkLogo, { passive: true });
  shrinkLogo();
}
