const paint = (size: number, draw: (c: CanvasRenderingContext2D, half: number) => void) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d');
  if (c) {
    c.translate(size / 2, size / 2);
    draw(c, size / 2);
  }
  return canvas;
};

/** The four-point star cut out of the LUFI mark. Drawn once, then stamped. */
export const star = (colour: string, size = 48) => paint(size, (c, half) => {
  const tip = half - 1;
  const waist = half * 0.2;
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(0, -tip);
  c.quadraticCurveTo(waist * 0.55, -waist * 0.55, tip, 0);
  c.quadraticCurveTo(waist * 0.55, waist * 0.55, 0, tip);
  c.quadraticCurveTo(-waist * 0.55, waist * 0.55, -tip, 0);
  c.quadraticCurveTo(-waist * 0.55, -waist * 0.55, 0, -tip);
  c.fill();
});

/** A soft round light. `rgb` is "217,96,95". */
export const glow = (rgb: string, strength = 0.34, size = 128) => paint(size, (c, half) => {
  const light = c.createRadialGradient(0, 0, 0, 0, 0, half);
  light.addColorStop(0, `rgba(${rgb},${strength})`);
  light.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = light;
  c.fillRect(-half, -half, size, size);
});
