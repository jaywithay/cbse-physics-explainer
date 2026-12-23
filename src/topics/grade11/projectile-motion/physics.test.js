import { describe, it, expect } from 'vitest';
import {
  G,
  range,
  maxHeight,
  timeOfFlight,
  positionAtTime,
  velocityAtTime,
  speedAtTime,
  timeToMaxHeight,
  optimalAngle,
  trajectory,
} from './physics.js';

// Reference launch used in several tests: 20 m/s at 30° from the ground.
//   T = 2·u·sinθ / g = 20 / 9.8            = 2.0408 s
//   R = u²·sin2θ / g = 400·0.8660254 / 9.8 = 35.348 m
//   H = (u·sinθ)² / 2g = 100 / 19.6        = 5.102 m
const ref = { speed: 20, angle: 30 };

describe('constants', () => {
  it('uses g = 9.8 m/s² by default', () => {
    expect(G).toBe(9.8);
  });
});

describe('flat-ground launch (h = 0)', () => {
  it('time of flight = 2u sinθ / g', () => {
    expect(timeOfFlight(ref)).toBeCloseTo(2.0408, 3);
  });

  it('range = u² sin2θ / g', () => {
    expect(range(ref)).toBeCloseTo(35.348, 2);
    expect(range({ speed: 20, angle: 45 })).toBeCloseTo(400 / 9.8, 6);
  });

  it('max height = (u sinθ)² / 2g', () => {
    expect(maxHeight(ref)).toBeCloseTo(5.102, 3);
  });

  it('45° gives the longest range', () => {
    let best = 0;
    let bestAngle = -1;
    for (let angle = 0; angle <= 90; angle += 1) {
      const r = range({ speed: 20, angle });
      if (r > best) {
        best = r;
        bestAngle = angle;
      }
    }
    expect(bestAngle).toBe(45);
  });

  it('complementary angles give the same range', () => {
    expect(range({ speed: 20, angle: 30 })).toBeCloseTo(range({ speed: 20, angle: 60 }), 9);
    expect(range({ speed: 20, angle: 15 })).toBeCloseTo(range({ speed: 20, angle: 75 }), 9);
  });

  it('straight up: no range, H = u²/2g, T = 2u/g', () => {
    const up = { speed: 20, angle: 90 };
    expect(range(up)).toBe(0);
    expect(maxHeight(up)).toBeCloseTo(400 / 19.6, 6);
    expect(timeOfFlight(up)).toBeCloseTo(40 / 9.8, 6);
  });

  it('horizontal launch from the ground goes nowhere', () => {
    const flat = { speed: 20, angle: 0 };
    expect(timeOfFlight(flat)).toBe(0);
    expect(range(flat)).toBe(0);
    expect(maxHeight(flat)).toBe(0);
  });
});

describe('launch from a height', () => {
  it('horizontal launch from h: T = √(2h/g), R = u·T', () => {
    // h = 19.6 m -> T = √(2·19.6/9.8) = 2 s exactly
    const p = { speed: 10, angle: 0, height: 19.6 };
    expect(timeOfFlight(p)).toBeCloseTo(2, 9);
    expect(range(p)).toBeCloseTo(20, 9);
    expect(maxHeight(p)).toBeCloseTo(19.6, 9);
  });

  it('adds to max height and lengthens the flight', () => {
    const ground = { speed: 20, angle: 45 };
    const raised = { speed: 20, angle: 45, height: 10 };
    expect(maxHeight(raised)).toBeCloseTo(maxHeight(ground) + 10, 9);
    expect(timeOfFlight(raised)).toBeGreaterThan(timeOfFlight(ground));
    expect(range(raised)).toBeGreaterThan(range(ground));
  });

  it('best angle is below 45° when launching from a height', () => {
    let bestAngle = -1;
    let best = 0;
    for (let angle = 0; angle <= 90; angle += 0.5) {
      const r = range({ speed: 20, angle, height: 10 });
      if (r > best) {
        best = r;
        bestAngle = angle;
      }
    }
    expect(bestAngle).toBeLessThan(45);
  });
});

describe('positionAtTime', () => {
  it('starts at the launch point', () => {
    expect(positionAtTime(ref, 0)).toEqual({ x: 0, y: 0 });
    expect(positionAtTime({ ...ref, height: 5 }, 0)).toEqual({ x: 0, y: 5 });
  });

  it('matches x = u cosθ·t and y = u sinθ·t − ½gt² part-way through', () => {
    const { x, y } = positionAtTime(ref, 1);
    expect(x).toBeCloseTo(20 * Math.cos(Math.PI / 6), 9); // 17.3205
    expect(y).toBeCloseTo(10 - 4.9, 9); // 5.1
  });

  it('lands at the range with y = 0', () => {
    const T = timeOfFlight(ref);
    const { x, y } = positionAtTime(ref, T);
    expect(x).toBeCloseTo(range(ref), 9);
    expect(y).toBe(0);
  });

  it('lands at exactly y = 0 whatever the launch (no rounding crumbs)', () => {
    for (const p of [
      { speed: 20, angle: 0, height: 20 },
      { speed: 17, angle: 33, height: 7.3 },
      { speed: 40, angle: 12, height: 50 },
    ]) {
      expect(positionAtTime(p, timeOfFlight(p)).y).toBe(0);
      expect(trajectory(p, 37).at(-1).y).toBe(0);
    }
  });

  it('clamps time to the flight', () => {
    expect(positionAtTime(ref, -3)).toEqual({ x: 0, y: 0 });
    const after = positionAtTime(ref, 100);
    expect(after.x).toBeCloseTo(range(ref), 9);
    expect(after.y).toBe(0);
  });
});

describe('speedAtTime', () => {
  it('equals the launch speed at t = 0', () => {
    expect(speedAtTime(ref, 0)).toBeCloseTo(20, 9);
  });

  it('is lowest at the top, where only u cosθ is left', () => {
    const tTop = (20 * Math.sin(Math.PI / 6)) / G;
    expect(speedAtTime(ref, tTop)).toBeCloseTo(20 * Math.cos(Math.PI / 6), 9);
  });

  it('returns to the launch speed when landing at the launch height', () => {
    expect(speedAtTime(ref, timeOfFlight(ref))).toBeCloseTo(20, 9);
  });

  it('landing speed from height h is √(u² + 2gh)', () => {
    const p = { speed: 10, angle: 30, height: 15 };
    expect(speedAtTime(p, timeOfFlight(p))).toBeCloseTo(Math.sqrt(100 + 2 * G * 15), 9);
  });
});

describe('independence of horizontal and vertical motion', () => {
  it('same vertical launch speed means same flight time, whatever the horizontal speed', () => {
    // Both launches have uy = 10 m/s; ux is 17.32 m/s in one and 5 m/s in the other.
    const a = { speed: 20, angle: 30 };
    const b = {
      speed: Math.hypot(10, 5),
      angle: (Math.atan2(10, 5) * 180) / Math.PI,
    };
    expect(timeOfFlight(b)).toBeCloseTo(timeOfFlight(a), 9);
    expect(maxHeight(b)).toBeCloseTo(maxHeight(a), 9);
    expect(range(b)).not.toBeCloseTo(range(a), 1);
  });
});

describe('trajectory', () => {
  const path = trajectory(ref, 200);

  it('returns steps + 1 points', () => {
    expect(path).toHaveLength(201);
  });

  it('starts at the launch and ends at the landing', () => {
    expect(path[0]).toEqual({ t: 0, x: 0, y: 0 });
    const last = path[path.length - 1];
    expect(last.t).toBeCloseTo(timeOfFlight(ref), 9);
    expect(last.x).toBeCloseTo(range(ref), 9);
    expect(last.y).toBe(0);
  });

  it('never goes below the ground and always moves forward', () => {
    for (let i = 0; i < path.length; i += 1) {
      expect(path[i].y).toBeGreaterThanOrEqual(0);
      if (i > 0) expect(path[i].x).toBeGreaterThanOrEqual(path[i - 1].x);
    }
  });

  it('peaks at the max height', () => {
    const peak = Math.max(...path.map((p) => p.y));
    expect(peak).toBeCloseTo(maxHeight(ref), 3);
  });

  it('conserves energy: ½v² + g·y is constant along the path', () => {
    const p = { speed: 15, angle: 50, height: 8 };
    const expected = 0.5 * 15 * 15 + G * 8;
    for (const point of trajectory(p, 50)) {
      const v = speedAtTime(p, point.t);
      expect(0.5 * v * v + G * point.y).toBeCloseTo(expected, 6);
    }
  });

  it('handles a zero-length flight', () => {
    const flat = trajectory({ speed: 20, angle: 0 }, 4);
    expect(flat).toHaveLength(5);
    expect(flat.every((pt) => pt.x === 0 && pt.y === 0)).toBe(true);
  });
});

describe('velocityAtTime', () => {
  it('starts as (u cosθ, u sinθ)', () => {
    const { vx, vy } = velocityAtTime(ref, 0);
    expect(vx).toBeCloseTo(20 * Math.cos(Math.PI / 6), 9);
    expect(vy).toBeCloseTo(10, 9);
  });

  it('keeps vx constant while vy falls by g every second', () => {
    const a = velocityAtTime(ref, 0.5);
    const b = velocityAtTime(ref, 1.5);
    expect(b.vx).toBe(a.vx);
    expect(a.vy - b.vy).toBeCloseTo(G * 1.0, 9);
  });

  it('has vy = 0 at the top and vy = −u sinθ on landing (flat ground)', () => {
    expect(velocityAtTime(ref, timeToMaxHeight(ref)).vy).toBeCloseTo(0, 9);
    expect(velocityAtTime(ref, timeOfFlight(ref)).vy).toBeCloseTo(-10, 9);
  });

  it('agrees with speedAtTime', () => {
    const { vx, vy } = velocityAtTime(ref, 0.7);
    expect(Math.hypot(vx, vy)).toBeCloseTo(speedAtTime(ref, 0.7), 12);
  });
});

describe('timeToMaxHeight', () => {
  it('is u sinθ / g, and half the flight time from the ground', () => {
    expect(timeToMaxHeight(ref)).toBeCloseTo(10 / 9.8, 9);
    expect(timeToMaxHeight(ref)).toBeCloseTo(timeOfFlight(ref) / 2, 9);
  });

  it('is 0 when launched level', () => {
    expect(timeToMaxHeight({ speed: 10, angle: 0, height: 5 })).toBe(0);
  });
});

describe('optimalAngle', () => {
  it('is 45° from the ground', () => {
    expect(optimalAngle({ speed: 20 })).toBeCloseTo(45, 9);
    expect(optimalAngle({ speed: 5 })).toBeCloseTo(45, 9);
  });

  it('gets smaller as the launch height grows', () => {
    const low = optimalAngle({ speed: 20, height: 5 });
    const high = optimalAngle({ speed: 20, height: 40 });
    expect(low).toBeLessThan(45);
    expect(high).toBeLessThan(low);
  });

  it('matches a brute-force search for the longest range', () => {
    for (const p of [
      { speed: 20, height: 10 },
      { speed: 12, height: 30 },
      { speed: 35, height: 2 },
    ]) {
      let bestAngle = 0;
      let best = -1;
      for (let angle = 0; angle <= 90; angle += 0.01) {
        const r = range({ ...p, angle });
        if (r > best) {
          best = r;
          bestAngle = angle;
        }
      }
      expect(optimalAngle(p)).toBeCloseTo(bestAngle, 1);
    }
  });
});

describe('input checks', () => {
  it('rejects bad speed, angle, height and g', () => {
    expect(() => range({ speed: -1, angle: 45 })).toThrow(RangeError);
    expect(() => range({ speed: 10, angle: 91 })).toThrow(RangeError);
    expect(() => range({ speed: 10, angle: -5 })).toThrow(RangeError);
    expect(() => range({ speed: 10, angle: 45, height: -1 })).toThrow(RangeError);
    expect(() => range({ speed: 10, angle: 45, g: 0 })).toThrow(RangeError);
    expect(() => range({ speed: NaN, angle: 45 })).toThrow(RangeError);
    expect(() => range()).toThrow(RangeError);
  });

  it('accepts drag = 0 but refuses any real drag for now', () => {
    expect(() => range({ speed: 10, angle: 45, drag: 0 })).not.toThrow();
    expect(() => range({ speed: 10, angle: 45, drag: 0.1 })).toThrow(/not implemented/);
  });

  it('rejects bad time and step counts', () => {
    expect(() => positionAtTime(ref, NaN)).toThrow(RangeError);
    expect(() => trajectory(ref, 0)).toThrow(RangeError);
    expect(() => trajectory(ref, 2.5)).toThrow(RangeError);
  });
});
