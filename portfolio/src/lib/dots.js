// Pure helpers for the drifting dot background. No DOM access, so they are unit-testable.

export function createDots(count, width, height, random = Math.random) {
  return Array.from({ length: count }, () => ({
    x: random() * width,
    y: random() * height,
    vx: (random() - 0.5) * 0.4,
    vy: (random() - 0.5) * 0.4,
    r: 1.5 + random() * 2,
  }));
}

// Moves every dot one step and bounces it off the edges. Mutates `dots`.
export function stepDots(dots, width, height) {
  for (const d of dots) {
    d.x += d.vx;
    d.y += d.vy;
    if (d.x < 0) { d.x = 0; d.vx = Math.abs(d.vx); }
    else if (d.x > width) { d.x = width; d.vx = -Math.abs(d.vx); }
    if (d.y < 0) { d.y = 0; d.vy = Math.abs(d.vy); }
    else if (d.y > height) { d.y = height; d.vy = -Math.abs(d.vy); }
  }
}

// Index pairs [i, j] (i < j) of dots closer than maxDist.
export function linkPairs(dots, maxDist) {
  const pairs = [];
  for (let i = 0; i < dots.length; i++) {
    for (let j = i + 1; j < dots.length; j++) {
      if (Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y) < maxDist) pairs.push([i, j]);
    }
  }
  return pairs;
}
