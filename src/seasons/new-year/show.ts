/*
 * One rocket climbs, bursts, and its sparks gather into the year. After that a few calm
 * fireworks go up beside it. Every spark is the four-point star cut out of the LUFI mark.
 */
import { between, clamp, ease, mix, pick, TAU } from '../kit/maths';
import { glow, star } from '../kit/sprites';
import { createStage, type Stage } from '../kit/stage';

// Index into `colours`. Cinnabar is listed twice so it leads.
const colours = ['#cd474c', '#d9605f', '#ebe7e0', '#d5c7b0'];
const palette = [0, 0, 1, 2, 3];
const RED = 0;

type Spark = { x: number; y: number; vx: number; vy: number; size: number; colour: number; age: number; life: number; phase: number };
type Rocket = { x: number; from: number; to: number; age: number; climb: number; lean: number; first: boolean };
type Mote = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; wait: number; size: number; colour: number };
type Flash = { x: number; y: number; r: number; age: number };

/** Updates every item and drops the finished ones without making a new list each frame. */
const advance = <T>(list: T[], step: (item: T) => boolean) => {
  let kept = 0;
  for (let i = 0; i < list.length; i++) if (step(list[i])) list[kept++] = list[i];
  list.length = kept;
};

export const play = (hero: HTMLElement, sky: HTMLCanvasElement, greeting: HTMLElement, yearLine: HTMLElement) => {
  const stars = colours.map((colour) => star(colour));
  const light = glow('217,96,95');
  const sparks: Spark[] = [];
  const rockets: Rocket[] = [];
  const flashes: Flash[] = [];
  let motes: Mote[] = [];
  let gather = -1;
  let cell = 4;
  let settled = false;
  let next = 0.7;
  let side = 0;

  const show = () => { greeting.dataset.lit = ''; };

  /** Points spread evenly inside the numerals, in hero coordinates. */
  const readYear = () => {
    const base = hero.getBoundingClientRect();
    const box = yearLine.getBoundingClientRect();
    const left = Math.floor(box.left - base.left);
    const top = Math.floor(box.top - base.top);
    const style = getComputedStyle(yearLine);
    const size = Number.parseFloat(style.fontSize);
    const points: [number, number][] = [];
    const page = document.createElement('canvas');
    page.width = Math.ceil(box.width);
    page.height = Math.ceil(box.height);
    const p = page.getContext('2d', { willReadFrequently: true });
    const text = yearLine.firstChild;
    if (!p || !text) return points;
    p.font = `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`;
    const { fontBoundingBoxAscent: rise, fontBoundingBoxDescent: drop } = p.measureText('0');
    const baseline = (box.height - rise - drop) / 2 + rise;
    const range = document.createRange();
    for (let i = 0; i < (text.textContent ?? '').length; i++) {
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      p.fillText(range.toString(), range.getBoundingClientRect().left - base.left - left, baseline);
    }
    const { data } = p.getImageData(0, 0, page.width, page.height);
    // Fine enough to hold the thin strokes, coarse enough to stay light.
    cell = Math.max(3, size / 62);
    for (let y = cell / 2; y < page.height; y += cell) {
      for (let x = cell / 2; x < page.width; x += cell) {
        if (data[(Math.floor(y) * page.width + Math.floor(x)) * 4 + 3] > 120) points.push([left + x, top + y]);
      }
    }
    return points;
  };

  const launch = (stage: Stage, x: number, y: number, first = false) => {
    if (rockets.length > 3) return;
    rockets.push({ x, from: stage.height + 20, to: y, age: 0, climb: first ? 0.85 : between(0.8, 1.05), lean: between(-26, 26), first });
  };

  // Uneven streaks, each its own length, so no two bursts look alike.
  const streaksFor = (count: number, shortest: number) =>
    Array.from({ length: count }, (_, i) => ({ angle: ((i + between(-0.33, 0.33)) / count) * TAU, length: between(shortest, 1.05) }));

  const burst = (stage: Stage, x: number, y: number) => {
    const reach = clamp(Math.min(stage.width, stage.height) / 800, 0.62, 1.15);
    const count = stage.width < 700 ? 32 : 48;
    const streaks = streaksFor(count / 4, 0.62);
    const lead = pick(palette);
    for (let i = 0; i < count; i++) {
      const streak = streaks[i % streaks.length];
      const inner = i >= streaks.length * 2;
      const angle = streak.angle + between(-0.06, 0.06);
      const speed = streak.length * between(inner ? 90 : 250, inner ? 250 : 400) * reach;
      sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        size: between(5, inner ? 9 : 13) * (0.75 + reach * 0.35),
        colour: Math.random() < 0.6 ? lead : pick(palette),
        age: 0,
        life: between(1.25, 2.1),
        phase: Math.random() * TAU,
      });
    }
    flashes.push({ x, y, r: 300 * reach, age: 0 });
  };

  const openYear = (stage: Stage, x: number, y: number) => {
    const points = readYear();
    if (!points.length) {
      show();
      settled = true;
      return;
    }
    const reach = clamp(Math.min(stage.width, stage.height) / 800, 0.7, 1.2);
    const streaks = streaksFor(27, 0.42);
    motes = points.map(([tx, ty]) => {
      const streak = pick(streaks);
      const angle = streak.angle + between(-0.05, 0.05);
      const speed = Math.pow(Math.random(), 0.75) * streak.length * 760 * reach * (Math.random() < 0.06 ? 1.35 : 1);
      return { x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40, tx, ty, wait: between(0, 0.34), size: between(3, 10) * (Math.random() < 0.08 ? 1.6 : 1), colour: Math.random() < 0.62 ? RED : pick(palette) };
    });
    // Drawn colour by colour, Cinnabar last so it leads. Saves switching back and forth.
    motes.sort((a, b) => b.colour - a.colour);
    gather = 0;
    flashes.push({ x, y, r: 420 * reach, age: 0 });
  };

  const paint = (stage: Stage, delta: number) => {
    const { c, width, height } = stage;
    const stamp = (colour: number, x: number, y: number, size: number) => c.drawImage(stars[colour], x - size, y - size, size * 2, size * 2);

    // Each burst lights the liquid behind it for a moment.
    advance(flashes, (flash) => {
      flash.age += delta;
      if (flash.age > 0.9) return false;
      c.globalAlpha = Math.pow(1 - flash.age / 0.9, 2);
      c.drawImage(light, flash.x - flash.r, flash.y - flash.r, flash.r * 2, flash.r * 2);
      return true;
    });

    advance(rockets, (rocket) => {
      rocket.age += delta;
      const t = clamp(rocket.age / rocket.climb);
      const rise = (k: number) => 1 - Math.pow(1 - clamp(k), 2.2);
      const up = rise(t);
      const x = rocket.x - rocket.lean * (1 - up);
      const y = mix(rocket.from, rocket.to, up);
      if (t >= 1) {
        if (rocket.first) openYear(stage, x, y);
        else burst(stage, x, y);
        return false;
      }
      c.lineCap = 'round';
      c.strokeStyle = colours[1];
      let ax = x;
      let ay = y;
      for (let i = 1; i <= 6; i++) {
        const back = rise(t - i * 0.022);
        const bx = rocket.x - rocket.lean * (1 - back);
        const by = mix(rocket.from, rocket.to, back);
        c.globalAlpha = 0.8 * (1 - (i - 1) / 6);
        c.lineWidth = 3 * (1 - (i - 1) / 7);
        c.beginPath();
        c.moveTo(ax, ay);
        c.lineTo(bx, by);
        c.stroke();
        ax = bx;
        ay = by;
      }
      c.globalAlpha = 1;
      stamp(2, x, y, 8);
      return true;
    });

    if (sparks.length) {
      const drag = Math.exp(-delta * 1.9);
      advance(sparks, (spark) => {
        spark.age += delta;
        spark.vx *= drag;
        spark.vy = spark.vy * drag + 120 * delta;
        spark.x += spark.vx * delta;
        spark.y += spark.vy * delta;
        return spark.age < spark.life;
      });
      // Every trail of one colour goes down in a single stroke.
      c.lineWidth = 1.4;
      c.globalAlpha = 0.34;
      for (let colour = 0; colour < colours.length; colour++) {
        let any = false;
        c.beginPath();
        for (const spark of sparks) {
          if (spark.colour !== colour || spark.age > 0.75) continue;
          const tail = 0.075 * (1 - spark.age / 0.75);
          c.moveTo(spark.x, spark.y);
          c.lineTo(spark.x - spark.vx * tail, spark.y - spark.vy * tail);
          any = true;
        }
        if (any) {
          c.strokeStyle = colours[colour];
          c.stroke();
        }
      }
      for (const spark of sparks) {
        const left = 1 - spark.age / spark.life;
        const twinkle = left < 0.55 ? 0.6 + 0.4 * Math.sin(spark.age * 17 + spark.phase) : 1;
        c.globalAlpha = Math.min(1, left * 2.2);
        stamp(spark.colour, spark.x, spark.y, spark.size * (0.45 + 0.55 * left) * twinkle);
      }
    }

    if (gather >= 0) {
      gather += delta;
      const slow = (1 - Math.exp(-gather * 2.4)) / 2.4;
      const fall = 60 * gather * gather;
      c.globalAlpha = Math.min(1, gather * 9) * (1 - clamp((gather - 2.05) / 0.45));
      for (const mote of motes) {
        const home = ease(clamp((gather - 0.5 - mote.wait) / 1.15));
        const x = mix(mote.x + mote.vx * slow, mote.tx, home);
        const y = mix(mote.y + mote.vy * slow + fall * (1 - home), mote.ty, home);
        stamp(home > 0.9 ? RED : mote.colour, x, y, mix(mote.size, cell * 1.25, home));
      }
      if (gather > 1.85) show();
      if (gather > 2.55) {
        gather = -1;
        motes = [];
        settled = true;
      }
    }

    if (rockets.length || sparks.length || flashes.length || gather >= 0) return 0;
    if (next > 0) {
      const rest = next;
      next = 0;
      return rest;
    }
    // Keeps to the open side of the hero, clear of the headline and the year.
    side = (side + between(0.28, 0.62)) % 1;
    const wide = width >= 700;
    launch(stage, width * (wide ? mix(0.56, 0.93, side) : mix(0.5, 0.9, side)), height * (wide ? between(0.2, 0.55) : between(0.42, 0.52)));
    next = between(0.9, 1.8);
    return 0;
  };

  let current: Stage | null = null;
  const stage = createStage({
    canvas: sky,
    host: hero,
    open: (ready) => {
      current = ready;
      const heroBox = hero.getBoundingClientRect();
      const box = yearLine.getBoundingClientRect();
      launch(ready, box.left - heroBox.left + box.width * 0.46, box.top - heroBox.top + box.height * 0.3, true);
    },
    paint,
    resized: () => {
      if (gather < 0) return;
      // The numerals moved while the sparks were travelling: show the real ones.
      show();
      gather = -1;
      motes = [];
      settled = true;
    },
  });
  if (!stage) {
    show();
    return;
  }

  // A tap on the hero sends one up to that spot.
  hero.addEventListener('click', (event) => {
    if (!settled || !current || (event.target as Element).closest('a, button')) return;
    const box = hero.getBoundingClientRect();
    launch(current, event.clientX - box.left, event.clientY - box.top);
    stage.wake();
  });
};
