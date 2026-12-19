const clamp = (amount) => Math.min(.5, Math.max(-.5, amount));
const angleDelta = (value, base) => ((value-base+540)%360)-180;

export function connectMobileTilt({ coarse, motion, control, signal, onTilt }) {
  const orientationEvent = window.DeviceOrientationEvent;
  if (!window.isSecureContext || !orientationEvent) return;
  const needsPermission = typeof orientationEvent.requestPermission === 'function';
  let allowed = !needsPermission;
  let tried = false;
  let origin;
  let lastX = 0, lastY = 0;

  const reset = () => {
    origin = undefined;
    lastX = 0;
    lastY = 0;
    onTilt(0, 0);
  };
  const sync = () => {
    if (control) control.hidden = !(coarse.matches && !motion.matches && needsPermission && !tried);
    reset();
  };

  control?.addEventListener('click', async () => {
    if (!needsPermission || tried || !coarse.matches || motion.matches) return;
    tried = true;
    control.disabled = true;
    try {
      allowed = await orientationEvent.requestPermission() === 'granted';
    } catch { allowed = false; }
    if (!signal.aborted) { control.disabled = false; sync(); }
  }, { signal });

  window.addEventListener('deviceorientation', ({ beta, gamma }) => {
    if (!allowed || !coarse.matches || motion.matches || document.hidden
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

  for (const media of [coarse, motion]) media.addEventListener('change', sync, { signal });
  screen.orientation?.addEventListener('change', reset, { signal });
  document.addEventListener('visibilitychange', reset, { signal });
  sync();
}
