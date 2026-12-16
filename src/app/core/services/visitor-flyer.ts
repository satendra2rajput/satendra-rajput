/**
 * After the visitor says "Yes" and types their name, the name takes off: a small chip with a paper plane flies
 * across the whole screen along a wavy path, trailing a few dots. Hovering it (or tapping / focusing it) freezes it
 * and shows "We are happy that you viewed our portfolio." After ~18 s it glides down and lands bottom-centre, where
 * hover still shows the message. The name is only used for this chip — it is never stored or sent anywhere.
 */
const MESSAGE = 'We are happy that you viewed our portfolio.';
const FLY_MS = 18000;
const ENTER_MS = 2600;
const LAND_MS = 2400;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (k: number) => k * k * (3 - 2 * k);

const PLANE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5L21 3l-6.5 18-3.2-7.3z"/><path d="M11.3 13.7L21 3"/></svg>';

export class VisitorFlyer {
  private root: HTMLElement | null = null;
  private raf = 0;

  constructor(private readonly doc: Document) {}

  /** Starts the flight (a moment after the splash has gone). Does nothing without a name. */
  fly(raw: string): void {
    const name = raw.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!name || this.root) return;
    this.doc.defaultView?.setTimeout(() => this.start(name), 900);
  }

  private start(name: string): void {
    const win = this.doc.defaultView as Window;
    const calm = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const make = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) => {
      const e = this.doc.createElement(tag);
      e.className = cls;
      if (text) e.textContent = text; // names are always inserted as text, never as HTML
      return e;
    };

    const root = make('div', 'vf');
    root.setAttribute('role', 'status');
    root.append(make('span', 'sr-only', `Welcome, ${name}! ${MESSAGE}`));

    const chip = make('button', 'vf__chip');
    chip.type = 'button';
    chip.insertAdjacentHTML('afterbegin', PLANE);
    chip.append(make('span', 'vf__name', name));
    const plane = chip.querySelector('svg') as SVGElement;

    const bubble = make('div', 'vf__bubble');
    bubble.append(make('strong', '', `Hi ${name}!`), make('span', '', MESSAGE));
    const bye = make('button', 'vf__x', 'Dismiss');
    bye.type = 'button';
    bubble.append(bye);
    root.append(chip, bubble);

    const trail = make('div', 'vf-trail');
    trail.setAttribute('aria-hidden', 'true');
    const dots = Array.from({ length: 7 }, () => trail.appendChild(make('i', 'vf-dot')));
    this.doc.body.append(trail, root);
    this.root = root;

    let hover = false;
    let touchTimer = 0;
    const setOpen = (on: boolean) => {
      root.classList.toggle('vf--open', on);
      hover = on;
    };
    root.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && (hover = true));
    root.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && (hover = false));
    chip.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      const on = !root.classList.contains('vf--open');
      setOpen(on);
      win.clearTimeout(touchTimer);
      if (on) touchTimer = win.setTimeout(() => setOpen(false), 4500);
    });
    chip.addEventListener('focus', () => (hover = true));
    chip.addEventListener('blur', () => (hover = root.matches(':hover')));
    bye.addEventListener('click', () => {
      cancelAnimationFrame(this.raf);
      root.classList.add('vf--bye');
      trail.remove();
      win.setTimeout(() => root.remove(), 500);
    });

    const land = () => {
      root.style.transform = '';
      root.classList.add('vf--landed');
      plane.style.transform = 'rotate(-35deg)';
      trail.remove();
      bubble.style.setProperty('--shift', '0px');
    };
    if (calm) {
      land();
      return;
    }

    let flight = 0;
    let prev = performance.now();
    let sampled = 0;
    let heading = 0;
    let last = { x: -200, y: win.innerHeight * 0.85 };
    const pts: { x: number; y: number }[] = [];

    const tick = (now: number) => {
      const dt = Math.min(64, now - prev);
      prev = now;
      if (!hover) flight += dt;
      const w = win.innerWidth;
      const h = win.innerHeight;
      const rw = root.offsetWidth || 150;
      const rh = root.offsetHeight || 44;

      // a wavy, never-repeating-looking path across the whole screen
      const px = w * (0.5 + 0.4 * Math.sin(flight * 0.00042 + 0.9));
      const py = h * (0.46 + 0.3 * Math.sin(flight * 0.00071) + 0.05 * Math.sin(flight * 0.0021));
      const enter = smooth(clamp(flight / ENTER_MS, 0, 1));
      let x = lerp(-rw - 40, px - rw / 2, enter);
      let y = lerp(h * 0.85, py - rh / 2, enter);
      const down = smooth(clamp((flight - FLY_MS) / LAND_MS, 0, 1));
      x = lerp(x, w / 2 - rw / 2, down);
      // phones: rest a little higher so the chip sits clear of the bottom row (Ask button, Skip intro) and next to the dock
      y = lerp(y, h - (w <= 520 ? 76 : 18) - rh, down);
      if (enter >= 1) {
        x = clamp(x, 6, w - rw - 6);
        y = clamp(y, 64, h - rh - 6);
      }

      // the plane turns towards where it is going
      const vx = x - last.x;
      const vy = y - last.y;
      if (Math.hypot(vx, vy) > 0.3) {
        let d = Math.atan2(vy, vx) - heading;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        heading += d * 0.1;
      }
      last = { x, y };
      plane.style.transform = `rotate(${heading}rad)`;
      root.style.transform = `translate3d(${x}px,${y}px,0)`;

      // keep the speech bubble on screen, above the chip unless it is near the top
      root.classList.toggle('vf--below', y < 150);
      const cx = x + rw / 2;
      const left = cx - 130;
      bubble.style.setProperty('--shift', `${left < 8 ? 8 - left : left + 260 > w - 8 ? w - 8 - (left + 260) : 0}px`);

      // trail
      if (!hover && now - sampled > 55) {
        sampled = now;
        pts.push({ x: x + rw / 2, y: y + rh / 2 });
        if (pts.length > 8) pts.shift();
      }
      dots.forEach((d, i) => {
        const p = pts[pts.length - 2 - i];
        d.style.opacity = p ? String(0.55 - i * 0.07) : '0';
        if (p) d.style.transform = `translate3d(${p.x - 4}px,${p.y - 4}px,0) scale(${1 - i * 0.1})`;
      });

      if (down >= 1) {
        land();
        return;
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
}
