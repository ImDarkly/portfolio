const clamp = (amount) => Math.min(.5, Math.max(-.5, amount));
const angleDelta = (value, base) => ((value-base+540)%360)-180;

export function connectMobileTilt({ coarse, motion, signal, onTilt }) {
  const orientationEvent = window.DeviceOrientationEvent;
  if (!window.isSecureContext || !orientationEvent) return;
  let origin;
  let lastX = 0, lastY = 0;

  const reset = () => {
    origin = undefined;
    lastX = 0;
    lastY = 0;
    onTilt(0, 0);
  };
  // Use only events the browser already allows; never request permission here.
  window.addEventListener('deviceorientation', ({ beta, gamma }) => {
    if (!coarse.matches || motion.matches || document.hidden
      || !Number.isFinite(beta) || !Number.isFinite(gamma)) return;
    const degrees = screen.orientation?.angle ?? window.orientation ?? 0;
    if (origin?.degrees !== degrees) {
      reset();
      origin = { beta, gamma, degrees };
    }
    const a = degrees * Math.PI / 180;
    const side = angleDelta(gamma, origin.gamma), pitch = angleDelta(beta, origin.beta);
    const x = clamp((side*Math.cos(a) + pitch*Math.sin(a))/45);
    const y = clamp((side*Math.sin(a) - pitch*Math.cos(a))/48);
    if (Math.abs(x-lastX) + Math.abs(y-lastY) < .008) return;
    lastX = x;
    lastY = y;
    onTilt(x, y);
  }, { passive: true, signal });

  for (const media of [coarse, motion]) media.addEventListener('change', reset, { signal });
  screen.orientation?.addEventListener('change', reset, { signal });
  document.addEventListener('visibilitychange', reset, { signal });
}
