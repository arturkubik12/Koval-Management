let callbacks = new WeakMap();

let observer = new IntersectionObserver((entries) => {
  for (let { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    observer.unobserve(target);
    callbacks.get(target)(target);
  }
}, { rootMargin: '0px 0px -12% 0px' });

export function onReveal(el, callback) {
  callbacks.set(el, callback);
  observer.observe(el);
}

function countUp(el) {
  let [, total, suffix] = el.textContent.match(/^(\d+)(.*)$/);
  let start;

  requestAnimationFrame(function step(now) {
    start ??= now;
    let t = Math.min((now - start) / 1100, 1);
    el.textContent = Math.round(total * (1 - (1 - t) ** 3)) + suffix;
    if (t < 1) requestAnimationFrame(step);
  });
}

function setupStats() {
  for (let stat of document.querySelectorAll('.stat strong')) {
    let number = document.createElement('span');
    number.textContent = stat.textContent;
    number.setAttribute('aria-hidden', 'true');

    let spoken = document.createElement('span');
    spoken.className = 'sr';
    spoken.textContent = stat.textContent;

    stat.replaceChildren(number, spoken);
    onReveal(number, countUp);
  }
}

// paragraphs that darken word by word as they scroll up
function setupScrub() {
  let words = [];

  for (let block of document.querySelectorAll('.scrub')) {
    let parts = block.textContent.split(' ');
    block.textContent = '';
    parts.forEach((part, i) => {
      let el = document.createElement('span');
      el.textContent = part;
      block.append(i ? ' ' : '', el);
      words.push({ el, block, at: i / parts.length });
    });
  }

  if (!words.length) return;

  let queued = false;

  let update = () => {
    let height = window.innerHeight;
    for (let { el, block, at } of words) {
      let progress = (height * 0.92 - block.getBoundingClientRect().top) / (height * 0.45);
      el.classList.toggle('read', progress > at);
    }
    queued = false;
  };

  let queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
}

export function setupReveals() {
  document
    .querySelectorAll('.ruled .photo, .still, .tile .photo, .sector-top .photo, .clocks')
    .forEach((el) => onReveal(el, () => el.classList.add('in')));

  setupStats();
  setupScrub();
}
