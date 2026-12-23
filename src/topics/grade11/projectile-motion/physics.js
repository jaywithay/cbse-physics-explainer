/*
 * Projectile motion - pure physics functions (CBSE Grade 11, Motion in a Plane).
 *
 * No React, no DOM, no side effects: numbers in, numbers out. That makes every
 * function easy to test and safe to call from the UI on every slider move.
 *
 * Model: no air resistance, constant g, flat ground at y = 0.
 *   Launch from height h (default 0) with speed u at angle θ above horizontal.
 *
 *   ux = u cos θ                 (constant)
 *   uy = u sin θ
 *   x(t)  = ux · t
 *   y(t)  = h + uy · t − ½ g t²
 *   vy(t) = uy − g t
 *   speed = √(ux² + vy²)
 *
 *   Time of flight  T = (uy + √(uy² + 2 g h)) / g      (positive root of y(T) = 0)
 *   Range           R = ux · T
 *   Maximum height  H = h + uy² / (2 g)
 *
 * Every function takes ONE params object:
 *   { speed, angle, height = 0, g = G, drag = 0 }
 *     speed  - launch speed u in m/s (>= 0)
 *     angle  - launch angle θ in degrees, 0 to 90
 *     height - launch height h in metres (>= 0)
 *     g      - gravitational acceleration in m/s² (> 0)
 *     drag   - reserved for air resistance. Must be 0 for now; the parameter
 *              exists so drag can be added later without changing any caller.
 */

/** Gravitational acceleration used in CBSE textbooks, m/s². */
export const G = 9.8;

const DEG_TO_RAD = Math.PI / 180;

/** Validate params and break the launch velocity into components. */
function resolve(params) {
  const { speed, angle, height = 0, g = G, drag = 0 } = params ?? {};

  if (!Number.isFinite(speed) || speed < 0) {
    throw new RangeError('speed must be a number >= 0 (m/s)');
  }
  if (!Number.isFinite(angle) || angle < 0 || angle > 90) {
    throw new RangeError('angle must be a number between 0 and 90 (degrees)');
  }
  if (!Number.isFinite(height) || height < 0) {
    throw new RangeError('height must be a number >= 0 (m)');
  }
  if (!Number.isFinite(g) || g <= 0) {
    throw new RangeError('g must be a number > 0 (m/s²)');
  }
  if (drag !== 0) {
    throw new Error('Air resistance is not implemented yet: drag must be 0');
  }

  const theta = angle * DEG_TO_RAD;
  return {
    height,
    g,
    // cos(90°) is ~6e-17 in floating point, so pin straight-up launches to exactly 0.
    ux: angle === 90 ? 0 : speed * Math.cos(theta),
    uy: speed * Math.sin(theta),
  };
}

/** Time of flight from an already-resolved launch. */
function flightTime({ uy, g, height }) {
  return (uy + Math.sqrt(uy * uy + 2 * g * height)) / g;
}

/** Keep t inside the flight: before launch -> 0, after landing -> T. */
function clampTime(t, T) {
  if (!Number.isFinite(t)) throw new RangeError('t must be a finite number (s)');
  return Math.min(Math.max(t, 0), T);
}

/**
 * Position at an already-clamped time (T = time of flight). y is kept at or
 * above the ground, and the landing is pinned to exactly 0 so rounding never
 * leaves the ball a hair above the ground.
 */
function positionAt({ ux, uy, g, height }, t, T) {
  return {
    x: ux * t,
    y: t >= T ? 0 : Math.max(0, height + uy * t - 0.5 * g * t * t),
  };
}

/** Time from launch until the projectile reaches the ground, in seconds. */
export function timeOfFlight(params) {
  return flightTime(resolve(params));
}

/** Horizontal distance from the launch point to where it lands, in metres. */
export function range(params) {
  const launch = resolve(params);
  return launch.ux * flightTime(launch);
}

/** Highest point above the ground reached during the flight, in metres. */
export function maxHeight(params) {
  const { uy, g, height } = resolve(params);
  return height + (uy > 0 ? (uy * uy) / (2 * g) : 0);
}

/**
 * Where the projectile is at time t (seconds): { x, y } in metres.
 * t is clamped to the flight, so before launch it sits at the launch point and
 * after landing it rests on the ground at the landing point.
 */
export function positionAtTime(params, t) {
  const launch = resolve(params);
  const T = flightTime(launch);
  return positionAt(launch, clampTime(t, T), T);
}

/**
 * Velocity at time t as { vx, vy } in m/s. vy is positive upward, so it is
 * positive on the way up, zero at the top and negative on the way down.
 * t is clamped like positionAtTime (at t = T this is the landing velocity).
 */
export function velocityAtTime(params, t) {
  const launch = resolve(params);
  const tc = clampTime(t, flightTime(launch));
  return { vx: launch.ux, vy: launch.uy - launch.g * tc };
}

/** Speed (magnitude of velocity) at time t, in m/s. t is clamped like positionAtTime. */
export function speedAtTime(params, t) {
  const { vx, vy } = velocityAtTime(params, t);
  return Math.hypot(vx, vy);
}

/**
 * Time from launch until the highest point, in seconds: t = u sinθ / g.
 * Zero when the launch is level or downward (the launch point is the top).
 */
export function timeToMaxHeight(params) {
  const { uy, g } = resolve(params);
  return uy > 0 ? uy / g : 0;
}

/**
 * The launch angle (degrees) that gives the longest range for this speed and
 * launch height:  tan θ = u / √(u² + 2 g h).
 * From the ground (h = 0) this is exactly 45°; from a height it is lower.
 * `angle` in params is ignored.
 */
export function optimalAngle(params) {
  const { height, g } = resolve({ ...params, angle: 0 });
  const { speed } = params;
  return (Math.atan2(speed, Math.sqrt(speed * speed + 2 * g * height)) * 180) / Math.PI;
}

/**
 * The whole flight as `steps + 1` evenly spaced points in time:
 * [{ t, x, y }, ...]. The first point is the launch, the last is the landing
 * (x = range, y = 0). Use it to draw the path.
 */
export function trajectory(params, steps = 100) {
  if (!Number.isInteger(steps) || steps < 1) {
    throw new RangeError('steps must be a whole number >= 1');
  }
  const launch = resolve(params);
  const T = flightTime(launch);

  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = (T * i) / steps;
    points.push({ t, ...positionAt(launch, t, T) });
  }
  return points;
}
