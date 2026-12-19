/** Small motion helpers shared by the interactive parts. A few lines each, so no library is needed. */

export const wantsLessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Where the pointer is: -1 is the left or top edge, 0 the middle, 1 the right or bottom edge. */
export type Pointer = { x: number; y: number };

/** How quickly things catch up with the pointer. Smaller is faster. */
const CATCH_UP_MS = 90;

const clamp = (n: number) => Math.max(-1, Math.min(1, n));

/**
 * Follows the pointer over `area` and calls `draw` with a smoothed position, once per frame
 * and only while something moves. With `phoneTilt` it also follows the tilt of the phone,
 * on devices that share it without asking. Returns a function that stops everything.
 */
export function followPointer(area: HTMLElement, draw: (p: Pointer) => void, { phoneTilt = false } = {}): () => void {
  if (wantsLessMotion()) return () => {};
  const target: Pointer = { x: 0, y: 0 };
  const now: Pointer = { x: 0, y: 0 };
  let frame = 0;
  let last = 0;

  const step = (time: number) => {
    // Based on time, not on frames, so it feels the same on a 60 Hz and a 120 Hz screen.
    const k = 1 - Math.exp(-Math.min(time - last, 50) / CATCH_UP_MS);
    last = time;
    now.x += (target.x - now.x) * k;
    now.y += (target.y - now.y) * k;
    draw(now);
    const moving = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.002;
    frame = moving ? requestAnimationFrame(step) : 0;
  };
  const aim = (x: number, y: number) => {
    target.x = clamp(x);
    target.y = clamp(y);
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  const onMove = (e: PointerEvent) => {
    const r = area.getBoundingClientRect();
    aim(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => aim(0, 0);
  // People hold a phone at about 45 degrees, so that counts as the middle.
  const onPhoneTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma !== null && e.beta !== null) aim(e.gamma / 35, (e.beta - 45) / 35);
  };

  area.addEventListener("pointermove", onMove, { passive: true });
  area.addEventListener("pointerleave", onLeave);
  if (phoneTilt) window.addEventListener("deviceorientation", onPhoneTilt);
  return () => {
    cancelAnimationFrame(frame);
    area.removeEventListener("pointermove", onMove);
    area.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("deviceorientation", onPhoneTilt);
  };
}

/** Calls `onChange` when the element comes on screen or leaves it. Returns a function that stops. */
export function watchVisible(el: Element, onChange: (visible: boolean) => void, threshold = 0): () => void {
  const observer = new IntersectionObserver(([entry]) => entry && onChange(entry.isIntersecting), { threshold });
  observer.observe(el);
  return () => observer.disconnect();
}
