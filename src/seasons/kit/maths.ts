export const TAU = Math.PI * 2;
export const clamp = (value: number, low = 0, high = 1) => Math.max(low, Math.min(high, value));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
export const between = (low: number, high: number) => low + Math.random() * (high - low);
export const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
/** Today in Colombo, whatever the visitor's own clock zone. */
export const colomboDate = () => new Date(Date.now() + 330 * 60000);
