import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  Signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { animationFrames, map, of, switchMap } from 'rxjs';
import { elementSize } from '../../../utilities/dom/element-size';

export type MdProgressIndicatorType = 'circular' | 'linear';

const TAU = 2 * Math.PI;

// M3 Expressive linear progress tokens. Stroke widths, gap, stop size, and
// the container heights are CSS-driven (see progress-indicator.css).
const LINEAR_INSET = 4;
const LINEAR_TRAILING_MARGIN = 4;
const LINEAR_WAVE_AMPLITUDE = 3;
const LINEAR_DETERMINATE_WAVELENGTH = 40;
const LINEAR_INDETERMINATE_WAVELENGTH = 20;
const LINEAR_CYCLE_MS = 1750;

// M3 Expressive circular progress tokens. Default diameters (2.5rem flat /
// 3rem wavy) live in CSS via --progress-indicator-circular-size.
const CIRCULAR_WAVE_AMPLITUDE = 1.6;
const CIRCULAR_WAVELENGTH = 15;
const GLOBAL_ROTATION_MS = 6000;
const GLOBAL_ROTATION_DEG = 1080;
const ADDITIONAL_ROTATION_MS = 4500;
const ADDITIONAL_ROTATION_DEG = 360;
const SWEEP_MS = 1300;
const MIN_SWEEP = 0.1;
const MAX_SWEEP = 0.87;

type Stop = {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
};

type ViewModel = {
  readonly viewBox: string;
  readonly trackPaths: readonly string[];
  readonly activePaths: readonly string[];
  readonly stop: Stop | undefined;
};

type LinearSegments = {
  readonly firstHead: number;
  readonly firstTail: number;
  readonly secondHead: number;
  readonly secondTail: number;
};

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function fmt(value: number) {
  return Math.round(value * 100) / 100;
}

/** y(x) of a CSS-style cubic bezier easing (both coordinate pairs in 0..1). */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const sample = (t: number, a: number, b: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  return (x: number) => {
    let low = 0;
    let high = 1;
    let t = x;
    for (let i = 0; i < 24; i++) {
      if (sample(t, x1, x2) < x) {
        low = t;
      } else {
        high = t;
      }
      t = (low + high) / 2;
    }
    return sample(t, y1, y2);
  };
}

const LINE_EASING = cubicBezier(0.3, 0, 0.8, 0.15);

/** Evaluates one timed segment of the 1750ms linear indeterminate cycle. */
function linearSegment(t: number, delayMs: number, durationMs: number) {
  const start = delayMs / LINEAR_CYCLE_MS;
  const end = (delayMs + durationMs) / LINEAR_CYCLE_MS;
  if (t < start) {
    return 0;
  }
  if (t > end) {
    return 1;
  }
  return LINE_EASING((t - start) / (end - start));
}

function linePath(x0: number, x1: number, cy: number) {
  return `M ${fmt(x0)} ${fmt(cy)} L ${fmt(x1)} ${fmt(cy)}`;
}

/** Sine wave sampled every 1.5px, anchored at the segment start. */
function wavePath(
  x0: number,
  x1: number,
  cy: number,
  amplitude: number,
  wavelength: number,
  phase: number,
) {
  if (amplitude === 0) {
    return linePath(x0, x1, cy);
  }
  const k = TAU / Math.max(wavelength, 1);
  const y = (x: number) => cy + amplitude * Math.sin(phase + (x - x0) * k);
  const parts = [`M ${fmt(x0)} ${fmt(y(x0))}`];
  for (let x = x0 + 1.5; x < x1; x += 1.5) {
    parts.push(`L ${fmt(x)} ${fmt(y(x))}`);
  }
  parts.push(`L ${fmt(x1)} ${fmt(y(x1))}`);
  return parts.join(' ');
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, sweep: number) {
  const point = (angle: number) =>
    `${fmt(cx + r * Math.cos(angle))} ${fmt(cy + r * Math.sin(angle))}`;
  if (sweep >= TAU - 1e-6) {
    const mid = startAngle + Math.PI;
    return `M ${point(startAngle)} A ${fmt(r)} ${fmt(r)} 0 1 1 ${point(mid)} A ${fmt(r)} ${fmt(r)} 0 1 1 ${point(startAngle)}`;
  }
  const largeArc = sweep > Math.PI ? 1 : 0;
  return `M ${point(startAngle)} A ${fmt(r)} ${fmt(r)} 0 ${largeArc} 1 ${point(startAngle + sweep)}`;
}

/** Radially displaced sine arc, anchored at the arc head. */
function wavyArcPath(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  sweep: number,
  amplitude: number,
  waveK: number,
  phase: number,
) {
  if (amplitude === 0) {
    return arcPath(cx, cy, radius, startAngle, sweep);
  }
  const parts: string[] = [];
  const steps = 120;
  for (let i = 0; i <= steps; i++) {
    const angle = startAngle + sweep * (i / steps);
    const arcLength = radius * Math.abs(angle - startAngle);
    const r = radius + amplitude * Math.sin(phase + arcLength * waveK);
    const x = fmt(cx + r * Math.cos(angle));
    const y = fmt(cy + r * Math.sin(angle));
    parts.push(i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`);
  }
  return parts.join(' ');
}

/** Stop dot sized to fit inside the track stroke, flush with the content end. */
function stopPlacement(
  contentRight: number,
  cy: number,
  trackStroke: number,
  stopSize: number,
): Stop {
  const pad = Math.max(1, trackStroke / 4);
  const maxDiameter = Math.max(1, trackStroke - 2 * pad);
  const diameter = Math.min(stopSize, maxDiameter);
  return { cx: fmt(contentRight - diameter / 2), cy: fmt(cy), r: fmt(diameter / 2) };
}

@Component({
  selector: 'md-progress-indicator',
  templateUrl: 'progress-indicator.html',
  styleUrl: 'progress-indicator.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'progressbar',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    '[attr.aria-valuenow]': '_ariaValueNow()',
    'aria-label': 'progress',
    '[attr.type]': 'type()',
    '[attr.wavy]': 'wavy() ? "" : null',
  },
})
export class MdProgressIndicator {
  readonly type = input<MdProgressIndicatorType>('circular');
  readonly value = input<number>();
  readonly wavy = input(false);
  readonly showTrack = input(true);
  readonly amplitude = input<number>();
  readonly wavelength = input<number>();
  readonly waveSpeed = input<number>();

  private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly _hostSize = elementSize();

  // All lengths are CSS custom properties. Each is rendered onto a hidden
  // probe element whose measured width turns the CSS value into a reactive
  // px signal.
  private readonly _strokeProbe = viewChild<ElementRef<HTMLElement>>('strokeProbe');
  private readonly _trackStrokeProbe = viewChild<ElementRef<HTMLElement>>('trackStrokeProbe');
  private readonly _gapProbe = viewChild<ElementRef<HTMLElement>>('gapProbe');
  private readonly _stopSizeProbe = viewChild<ElementRef<HTMLElement>>('stopSizeProbe');

  protected readonly _strokePx = this._probeWidth(this._strokeProbe);
  protected readonly _trackStrokePx = this._probeWidth(this._trackStrokeProbe);
  private readonly _gapPx = this._probeWidth(this._gapProbe);
  private readonly _stopSizePx = this._probeWidth(this._stopSizeProbe);

  /**
   * Circular diameter in px, measured from the CSS-sized host
   * (`--progress-indicator-circular-size`, default 2.5rem / 3rem wavy).
   */
  private readonly _sizePx = computed(() => {
    const { width, height } = this._hostSize();
    return Math.min(width, height);
  });

  private readonly _value = computed(() => {
    const value = this.value();
    return value === undefined || value === null ? undefined : clamp01(value);
  });

  protected readonly _ariaValueNow = computed(() => {
    const value = this._value();
    return value === undefined ? null : Math.round(value * 100);
  });

  private readonly _indeterminate = computed(() => this._value() === undefined);

  /** Spec amplitude ramp: zero near both ends, full mid-progress. */
  private readonly _amplitudeFactor = computed(() => {
    const amplitude = this.amplitude();
    if (amplitude !== undefined) {
      return clamp01(amplitude);
    }
    const value = this._value();
    if (value === undefined) {
      return 1;
    }
    return value <= 0.1 || value >= 0.95 ? 0 : 1;
  });

  private readonly _animated = computed(
    () => this._indeterminate() || (this.wavy() && this._amplitudeFactor() > 0),
  );

  /** Milliseconds since the animation became active; 0 when idle. */
  private readonly _elapsedMs = toSignal(
    toObservable(this._animated).pipe(
      switchMap((animated) =>
        animated && this._isBrowser ? animationFrames().pipe(map(({ elapsed }) => elapsed)) : of(0),
      ),
    ),
    { initialValue: 0 },
  );

  private readonly _wavelength = computed(() => {
    const wavelength = this.wavelength();
    if (wavelength !== undefined) {
      return wavelength;
    }
    if (this.type() === 'circular') {
      return CIRCULAR_WAVELENGTH;
    }
    return this._indeterminate() ? LINEAR_INDETERMINATE_WAVELENGTH : LINEAR_DETERMINATE_WAVELENGTH;
  });

  private readonly _phase = computed(() => {
    if (!this.wavy()) {
      return 0;
    }
    const wavelength = this._wavelength();
    if (wavelength <= 0) {
      return 0;
    }
    const speed = this.waveSpeed() ?? wavelength;
    return ((this._elapsedMs() / 1000) * speed * TAU) / wavelength;
  });

  protected readonly _vm = computed<ViewModel>(() =>
    this.type() === 'circular' ? this._buildCircular() : this._buildLinear(),
  );

  /** Measured width of a CSS-length probe element, in px. */
  private _probeWidth(probe: Signal<ElementRef<HTMLElement> | undefined>) {
    const size = elementSize(computed(() => probe()?.nativeElement));
    return computed(() => size().width);
  }

  private _buildLinear(): ViewModel {
    const wavy = this.wavy();
    const stroke = this._strokePx();
    const trackStroke = this._trackStrokePx();
    const amplitudeFactor = this._amplitudeFactor();
    const amplitude = wavy ? LINEAR_WAVE_AMPLITUDE * amplitudeFactor : 0;
    // The host height is CSS-driven; the geometry follows the measurement.
    const { width, height } = this._hostSize();
    const cy = height / 2;
    const left = LINEAR_INSET;
    const contentRight = width - LINEAR_TRAILING_MARGIN;
    const w = Math.max(0, contentRight - left);
    const visualGap = this._gapPx() + stroke;
    const wavelength = this._wavelength();
    const phase = this._phase();
    const value = this._value();
    const trackPaths: string[] = [];
    const activePaths: string[] = [];
    let stop: Stop | undefined;

    const active = (x0: number, x1: number) =>
      activePaths.push(wavePath(x0, x1, cy, amplitude, wavelength, phase));

    if (width > 0) {
      if (value === undefined) {
        const segments = this._linearSegments();
        if (wavy) {
          this._buildLinearWavyIndeterminate(segments, {
            left,
            contentRight,
            w,
            cy,
            visualGap,
            stroke,
            trackStroke,
            trackPaths,
            active,
          });
        } else {
          this._buildLinearFlatIndeterminate(segments, {
            left,
            w,
            cy,
            visualGap,
            trackPaths,
            active,
          });
        }
      } else {
        stop = stopPlacement(contentRight, cy, trackStroke, this._stopSizePx());
        if (value >= 1) {
          active(left, contentRight);
        } else {
          const activeEndX = left + w * value;
          const trackStartX = Math.min(contentRight, activeEndX + visualGap);
          if (this.showTrack() && trackStartX < contentRight) {
            trackPaths.push(linePath(trackStartX, contentRight, cy));
          }
          if (activeEndX > left) {
            active(left, activeEndX);
          }
        }
      }
    }

    return {
      viewBox: `0 0 ${fmt(width)} ${fmt(height)}`,
      trackPaths,
      activePaths,
      stop,
    };
  }

  private _linearSegments(): LinearSegments {
    const t = (this._elapsedMs() % LINEAR_CYCLE_MS) / LINEAR_CYCLE_MS;
    return {
      firstHead: linearSegment(t, 0, 1000),
      firstTail: linearSegment(t, 250, 1000),
      secondHead: linearSegment(t, 650, 850),
      secondTail: linearSegment(t, 900, 850),
    };
  }

  private _buildLinearFlatIndeterminate(
    segments: LinearSegments,
    options: {
      left: number;
      w: number;
      cy: number;
      visualGap: number;
      trackPaths: string[];
      active: (x0: number, x1: number) => void;
    },
  ) {
    const { left, w, cy, visualGap, trackPaths, active } = options;
    const { firstHead, firstTail, secondHead, secondTail } = segments;
    const showTrack = this.showTrack();
    const gapFrac = w > 0 ? visualGap / w : 0;
    const x = (fraction: number) => left + w * clamp01(fraction);

    const track = (startF: number, endF: number) => {
      const x0 = x(startF);
      const x1 = x(endF);
      if (endF - startF > 0 && x1 > x0) {
        trackPaths.push(linePath(x0, x1, cy));
      }
    };

    if (showTrack && firstHead < 1 - gapFrac) {
      track(firstHead > 0 ? firstHead + gapFrac : 0, 1);
    }
    if (firstHead - firstTail > 0) {
      active(x(firstTail), x(firstHead));
    }
    if (showTrack && firstTail > gapFrac) {
      const start = secondHead > 0 ? secondHead + gapFrac : 0;
      const end = firstTail < 1 ? firstTail - gapFrac : 1;
      if (start < end) {
        track(start, end);
      }
    }
    if (secondHead - secondTail > 0) {
      active(x(secondTail), x(secondHead));
    }
    if (showTrack && secondTail > gapFrac) {
      track(0, secondTail < 1 ? secondTail - gapFrac : 1);
    }
  }

  private _buildLinearWavyIndeterminate(
    segments: LinearSegments,
    options: {
      left: number;
      contentRight: number;
      w: number;
      cy: number;
      visualGap: number;
      stroke: number;
      trackStroke: number;
      trackPaths: string[];
      active: (x0: number, x1: number) => void;
    },
  ) {
    const { left, contentRight, w, cy, visualGap, stroke, trackStroke, trackPaths, active } =
      options;
    const { firstHead, firstTail, secondHead, secondTail } = segments;
    const showTrack = this.showTrack();
    const strokeCap = Math.max(stroke, trackStroke) / 2;
    const adjustedGap = visualGap + strokeCap;
    const x = (fraction: number) => left + w * clamp01(fraction);

    const track = (x0: number, x1: number) => {
      if (showTrack && x1 > x0) {
        trackPaths.push(linePath(x0, x1, cy));
      }
    };
    const wave = (startF: number, endF: number) => {
      if (endF - startF > 0) {
        active(x(startF), x(endF));
      }
    };

    const firstTrackEnd = secondTail * w + left - adjustedGap;
    if (firstTrackEnd > left + strokeCap) {
      track(left + strokeCap, firstTrackEnd);
    }
    wave(secondTail, secondHead);
    const secondTrackStart = secondHead * w + left + adjustedGap;
    const secondTrackEnd = firstTail * w + left - adjustedGap;
    if (secondTrackStart < secondTrackEnd) {
      track(secondTrackStart, secondTrackEnd);
    }
    wave(firstTail, firstHead);
    const thirdTrackStart = firstHead * w + left + adjustedGap;
    if (thirdTrackStart < contentRight - strokeCap) {
      track(thirdTrackStart, contentRight - strokeCap);
    }
  }

  private _buildCircular(): ViewModel {
    const wavy = this.wavy();
    const stroke = this._strokePx();
    const trackStroke = this._trackStrokePx();
    const size = this._sizePx();
    const maxStroke = Math.max(stroke, trackStroke);
    const amplitude = wavy ? CIRCULAR_WAVE_AMPLITUDE * this._amplitudeFactor() : 0;
    const radius = (size - maxStroke) / 2 - amplitude;
    const c = size / 2;
    const trackPaths: string[] = [];
    const activePaths: string[] = [];

    if (radius > 0) {
      const gapAngle = (this._gapPx() + (stroke + trackStroke) / 2) / radius;
      // Integer number of waves around the circumference.
      const waveK =
        (Math.max(1, Math.round((TAU * radius) / this._wavelength())) * TAU) / (TAU * radius);
      const phase = this._phase();
      const value = this._value();
      const startAngle = -Math.PI / 2 + (value === undefined ? this._circularRotation() : 0);
      const activeSweep = value === undefined ? this._circularSweepFraction() * TAU : value * TAU;

      const active = (start: number, sweep: number) =>
        activePaths.push(wavyArcPath(c, c, radius, start, sweep, amplitude, waveK, phase));

      if (value !== undefined && value >= 1) {
        active(startAngle, TAU);
      } else {
        const appliedGap = Math.min(activeSweep, gapAngle);
        const trackSweep = TAU - activeSweep - appliedGap * 2;
        if (this.showTrack() && trackSweep > 0) {
          trackPaths.push(arcPath(c, c, radius, startAngle + activeSweep + appliedGap, trackSweep));
        }
        if (activeSweep > 0) {
          active(startAngle, activeSweep);
        }
      }
    }

    return {
      viewBox: `0 0 ${fmt(size)} ${fmt(size)}`,
      trackPaths,
      activePaths,
      stop: undefined,
    };
  }

  /** Indeterminate rotation: 1080°/6s plus 360°/4.5s, in radians. */
  private _circularRotation() {
    const elapsed = this._elapsedMs();
    const globalRotation = (elapsed % GLOBAL_ROTATION_MS) / GLOBAL_ROTATION_MS;
    const additionalRotation = (elapsed % ADDITIONAL_ROTATION_MS) / ADDITIONAL_ROTATION_MS;
    const totalDeg =
      globalRotation * GLOBAL_ROTATION_DEG + additionalRotation * ADDITIONAL_ROTATION_DEG;
    return (totalDeg * Math.PI) / 180;
  }

  /** Indeterminate sweep: 1300ms ping-pong between the min and max sweep. */
  private _circularSweepFraction() {
    const cycle = (this._elapsedMs() % (2 * SWEEP_MS)) / SWEEP_MS;
    const t = cycle < 1 ? cycle : 2 - cycle;
    return MIN_SWEEP + (MAX_SWEEP - MIN_SWEEP) * t;
  }
}
