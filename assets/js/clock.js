// The hands are drawn over a rendered photo of the dial, so every point goes
// through the same camera (and the same lamp, for the shadows) as the render.
let camera = [
  [1.62603, -0.13512, -0.33994, -2.27736],
  [0.63804, 1.58018, 2.42386, -4.8133],
  [-0.04246, 0.84203, -0.53776, 12.17965],
];
let lamp = [-15, 5, 4.5];
let dialHeight = 0.2;

let hourHand = { from: -1, to: 5.6, width: 0.5, base: 0.69, top: 0.81 };
let minuteHand = { from: -1.7, to: 8.5, width: 0.24, base: 0.95, top: 1.05 };

function project([x, y, z]) {
  let [u, v, depth] = camera.map((row) => row[0] * x + row[1] * y + row[2] * z + row[3]);
  return [(u / depth + 1) * 1000, (1 - v / depth) * 562.5];
}

function castShadow([x, y, z]) {
  let t = (lamp[2] - dialHeight) / (lamp[2] - z);
  return [lamp[0] + (x - lamp[0]) * t, lamp[1] + (y - lamp[1]) * t, dialHeight];
}

function corners(angle, { from, to, width }, z) {
  let sin = Math.sin(angle);
  let cos = Math.cos(angle);
  let half = width / 2;
  return [[-half, from], [half, from], [half, to], [-half, to]].map(([x, y]) => [
    x * cos + y * sin,
    y * cos - x * sin,
    z,
  ]);
}

function toPath(points) {
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}

function pragueMinutes() {
  let [hours, minutes, seconds] = new Date()
    .toLocaleTimeString('en-GB', {
      timeZone: 'Europe/Prague',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    .split(':')
    .map(Number);
  return (hours % 12) * 60 + minutes + seconds / 60;
}

export function startClock(svg, calm) {
  if (!svg) return;

  let drawHand = (name, turns, hand) => {
    let angle = turns * Math.PI * 2;
    let top = corners(angle, hand, hand.top);
    let base = corners(angle, hand, hand.base);
    let sides = top.map((point, i) => {
      let next = (i + 1) % 4;
      return toPath([point, top[next], base[next], base[i]].map(project));
    });

    svg.querySelector(`.${name}-shadow`).setAttribute('d', toPath(top.map(castShadow).map(project)));
    svg.querySelector(`.${name}-side`).setAttribute('d', sides.join(''));
    svg.querySelector(`.${name}-top`).setAttribute('d', toPath(top.map(project)));
  };

  let show = (minutes) => {
    drawHand('hour', minutes / 720, hourHand);
    drawHand('minute', minutes / 60, minuteHand);
  };

  // shadows are clipped to the edge of the dial
  let rim = Array.from({ length: 60 }, (_, i) => {
    let angle = (i / 30) * Math.PI;
    return project([9.95 * Math.cos(angle), 9.95 * Math.sin(angle), dialHeight]);
  });
  svg.querySelector('#face path').setAttribute('d', toPath(rim));

  if (calm) {
    show(pragueMinutes());
  } else {
    let start;
    show(pragueMinutes() - 75);
    requestAnimationFrame(function sweep(now) {
      start ??= now;
      let t = Math.min((now - start) / 2200, 1);
      show(pragueMinutes() - 75 * (1 - t) ** 4);
      if (t < 1) requestAnimationFrame(sweep);
    });
  }

  setInterval(() => show(pragueMinutes()), 5000);
}
