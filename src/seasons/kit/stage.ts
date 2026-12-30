export interface Stage {
  c: CanvasRenderingContext2D;
  width: number;
  height: number;
}

interface Options {
  canvas: HTMLCanvasElement;
  /** The element the canvas fills. */
  host: HTMLElement;
  /** Runs once, after the entry loader has left. */
  open: (stage: Stage) => void;
  /**
   * Draws one frame. Return 0 to keep drawing, or a number of seconds to rest for. While resting
   * nothing runs at all.
   */
  paint: (stage: Stage, delta: number) => number;
  resized?: (stage: Stage) => void;
}

/**
 * The shared stage every season draws on. It waits for the loader, stops off screen and in
 * background tabs, sleeps when there is nothing to draw, and lowers its own sharpness if a
 * device falls behind.
 */
export const createStage = ({ canvas, host, open, paint, resized }: Options) => {
  const c = canvas.getContext('2d');
  if (!c) return null;
  const root = document.documentElement;
  const stage: Stage = { c, width: 0, height: 0 };
  let sharpness = Math.min(devicePixelRatio || 1, 1.5);
  let opened = false;
  let visible = true;
  let frame = 0;
  let nap = 0;
  let last = 0;
  let beat = 1 / 60;
  let slow = 0;

  const measure = () => {
    stage.width = host.clientWidth;
    stage.height = host.clientHeight;
    canvas.width = Math.round(stage.width * sharpness);
    canvas.height = Math.round(stage.height * sharpness);
  };

  const tick = (now: number) => {
    const gap = now - last;
    last = now;
    slow = gap > 24 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 24 && sharpness > 1) {
      sharpness = 1;
      slow = 0;
      measure();
    }
    // Averaging the frame length hides small timing jitter.
    beat += (Math.min(gap / 1000, 0.034) - beat) * 0.3;
    c.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    c.globalAlpha = 1;
    c.clearRect(0, 0, stage.width, stage.height);
    const rest = paint(stage, beat);
    frame = 0;
    if (rest > 0) nap = window.setTimeout(() => { nap = 0; wake(); }, rest * 1000);
    else frame = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (!opened || !visible || document.hidden) return;
    window.clearTimeout(nap);
    nap = 0;
    if (frame) return;
    last = performance.now() - 1000 / 60;
    frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    if (visible && !document.hidden) {
      wake();
      return;
    }
    cancelAnimationFrame(frame);
    window.clearTimeout(nap);
    frame = nap = 0;
  };

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(host);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', () => {
    if (!opened || (host.clientWidth === stage.width && host.clientHeight === stage.height)) return;
    measure();
    resized?.(stage);
    wake();
  });

  const begin = () => {
    opened = true;
    measure();
    open(stage);
    wake();
  };
  if (root.classList.contains('entry-active')) window.addEventListener('lufi-entry-done', begin, { once: true });
  else begin();

  return { wake };
};

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
