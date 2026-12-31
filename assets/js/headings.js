import { onReveal } from './reveal.js';

let headings = document.querySelectorAll('.spread');

// one <i> per letter, with the plain words kept for screen readers
export function splitHeadings() {
  for (let heading of headings) {
    let rows = [...heading.querySelectorAll('.row')];

    let words = document.createElement('span');
    words.className = 'sr';
    words.textContent = rows.map((row) => row.textContent).join(' ');

    for (let row of rows) {
      let letters = [...row.textContent].map((letter) => {
        let el = document.createElement('i');
        el.textContent = letter.trim();
        return el;
      });
      row.setAttribute('aria-hidden', 'true');
      row.replaceChildren(...letters);
    }

    heading.prepend(words);
  }
}

function bunchUp(heading) {
  let gap = parseFloat(getComputedStyle(heading).fontSize) * 0.06;

  for (let row of heading.querySelectorAll('.row')) {
    let x = row.getBoundingClientRect().left;
    for (let letter of row.children) {
      let { left, width } = letter.getBoundingClientRect();
      letter.style.transform = `translateX(${Math.min(x - left, 0)}px)`;
      x += width + gap;
    }
  }
}

export function spreadHeadings() {
  for (let heading of headings) {
    bunchUp(heading);
    heading.offsetWidth;
    onReveal(heading, () => {
      heading.classList.add('in');
      heading.querySelectorAll('i').forEach((letter) => (letter.style.transform = ''));
    });
  }
}
