import { loadAnalytics } from './analytics.js';

// TODO: swap in the final cookie text
let message = 'This website uses cookies. By continuing to use this website you are giving consent to cookies being used.';

let key = 'cookie-choice';
let root = document.documentElement;

// storage throws when the browser blocks it
function readChoice() {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function saveChoice(choice) {
  try {
    localStorage.setItem(key, choice);
  } catch {}
}

function clockIcon() {
  let ticks = '';
  for (let hour = 3; hour <= 12; hour++) {
    let height = hour % 3 ? 4 : 7;
    ticks += `<rect x="30.5" y="9" width="3" height="${height}" rx="1.5" transform="rotate(${hour * 30} 32 32)" />`;
  }

  return `
    <svg class="cookie-icon" viewBox="0 0 64 64" aria-hidden="true">
      <mask id="bite">
        <rect width="64" height="64" fill="#fff" />
        <circle cx="54" cy="11" r="11" /><circle cx="61" cy="25" r="6" /><circle cx="41" cy="3" r="6" />
      </mask>
      <circle class="dough" cx="32" cy="32" r="28" mask="url(#bite)" />
      <g>${ticks}</g>
      <path class="cookie-hands" d="M32 32V18M32 32l11 7" />
      <circle class="dough" cx="52" cy="10" r="3" />
      <circle class="dough" cx="59" cy="17" r="1.75" />
      <circle class="dough" cx="58" cy="5" r="1.25" />
    </svg>`;
}

function buildCard() {
  let card = document.createElement('section');
  card.className = 'cookies';
  card.setAttribute('aria-label', 'Cookies');
  card.innerHTML = `
    ${clockIcon()}
    <p class="cookie-text"></p>
    <div class="cookie-buttons">
      <button class="btn" type="button" data-choice="accept"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" /><path d="M6.5 10.5l2.5 2.5 4.5-5.5" /></svg>Accept</button>
      <button class="btn" type="button" data-choice="decline"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2a8 8 0 1 0 8 8 3 3 0 0 1-3.5-3.5A3.5 3.5 0 0 1 10 2z" /><path d="M7 9.5v.01M10.5 13.5v.01M7 13.5v.01" /></svg>Decline</button>
    </div>`;
  card.querySelector('.cookie-text').textContent = message;
  return card;
}

function askForChoice() {
  let card = buildCard();
  document.body.prepend(card);
  root.classList.add('cookies-open');

  // on phones the footer grows by this much so the card never covers it
  let makeRoom = () => root.style.setProperty('--cookie-room', `${card.offsetHeight + 24}px`);
  makeRoom();
  window.addEventListener('resize', makeRoom);

  card.addEventListener('click', (e) => {
    let choice = e.target.closest('[data-choice]')?.dataset.choice;
    if (!choice) return;

    saveChoice(choice);
    if (choice === 'accept') loadAnalytics();

    window.removeEventListener('resize', makeRoom);
    root.classList.remove('cookies-open');
    card.remove();
  });
}

export function setupCookies() {
  let choice = readChoice();
  if (choice === 'accept') {
    loadAnalytics();
  } else if (choice !== 'decline') {
    askForChoice();
  }
}
