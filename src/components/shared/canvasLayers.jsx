import { useId } from 'react';
import { useCanvas } from './PhysicsCanvas.jsx';

/*
 * Drawing layers for <PhysicsCanvas>. Each one takes WORLD coordinates
 * (metres, +y up) and converts them to screen pixels itself.
 * Sizes given in "px" (arrow lengths, dot radius, text offsets) stay the same
 * on screen no matter how far the scene is zoomed.
 */

/** A line through world points: [{ x, y }, ...]. variant: "planned" (faint dotted) or "traveled" (solid accent). */
export function PathLayer({ points, variant = 'planned' }) {
  const { toX, toY } = useCanvas();
  if (points.length < 2) return null;
  const d = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(p.x).toFixed(2)},${toY(p.y).toFixed(2)}`)
    .join('');
  return <path className={`canvas-path canvas-path--${variant}`} d={d} />;
}

/** A dot at a world position. `ring` adds a page-coloured halo. */
export function DotLayer({ x, y, radius = 6, ring = 3, tone = 'accent' }) {
  const { toX, toY } = useCanvas();
  const cx = toX(x);
  const cy = toY(y);
  return (
    <g className={`canvas-dot canvas-dot--${tone}`}>
      {ring > 0 && <circle className="canvas-dot__ring" cx={cx} cy={cy} r={radius + ring} />}
      <circle className="canvas-dot__core" cx={cx} cy={cy} r={radius} />
    </g>
  );
}

/**
 * A straight arrow starting at a world position.
 * dx, dy are the arrow's size in PIXELS (dy positive = up).
 */
export function ArrowLayer({ x, y, dx, dy, label, tone = 'ink', dashed = false }) {
  const { toX, toY } = useCanvas();
  const startX = toX(x);
  const startY = toY(y);
  const sx = dx;
  const sy = -dy;
  const length = Math.hypot(sx, sy);
  if (length < 3) return null;

  const ux = sx / length;
  const uy = sy / length;
  const head = Math.min(9, length * 0.6);
  const half = head * 0.45;
  const tipX = startX + sx;
  const tipY = startY + sy;
  const baseX = tipX - ux * head;
  const baseY = tipY - uy * head;
  const headPoints = `${tipX},${tipY} ${baseX - uy * half},${baseY + ux * half} ${baseX + uy * half},${baseY - ux * half}`;
  const anchor = ux > 0.35 ? 'start' : ux < -0.35 ? 'end' : 'middle';

  return (
    <g className={`canvas-arrow canvas-arrow--${tone}${dashed ? ' is-dashed' : ''}`}>
      <line x1={startX} y1={startY} x2={baseX} y2={baseY} />
      <polygon points={headPoints} />
      {label && (
        <text className="canvas-text" x={tipX + ux * 10} y={tipY + uy * 12 + 5} textAnchor={anchor}>
          {label}
        </text>
      )}
    </g>
  );
}

/** A dashed straight line between two world points. */
export function GuideLine({ from, to }) {
  const { toX, toY } = useCanvas();
  return <line className="canvas-guide" x1={toX(from.x)} y1={toY(from.y)} x2={toX(to.x)} y2={toY(to.y)} />;
}

/** Text at a world position. dx, dy shift it by pixels (dy positive = down). */
export function TextLayer({ x, y, dx = 0, dy = 0, anchor = 'middle', children }) {
  const { toX, toY } = useCanvas();
  return (
    <text className="canvas-text" x={toX(x) + dx} y={toY(y) + dy} textAnchor={anchor}>
      {children}
    </text>
  );
}

/** A hatched block standing left of the y-axis, from the ground up to `height` metres. */
export function PlatformLayer({ height, width = 28 }) {
  const { toY, left, ground } = useCanvas();
  const patternId = `hatch-${useId().replace(/:/g, '')}`;
  const top = toY(height);
  return (
    <g className="canvas-platform">
      <defs>
        <pattern id={patternId} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--color-ink-faint)" strokeWidth="1.5" />
        </pattern>
      </defs>
      <rect x={left - width} y={top} width={width} height={ground - top} fill={`url(#${patternId})`} />
    </g>
  );
}

/**
 * A small angle marker at a world point: a dashed baseline, an arc (no
 * arrowheads) from the baseline up to `angle` degrees, and a text label.
 */
export function AngleArc({ x, y, angle, label, radius = 38 }) {
  const { toX, toY } = useCanvas();
  const cx = toX(x);
  const cy = toY(y);
  const rad = (angle * Math.PI) / 180;
  const endX = cx + radius * Math.cos(rad);
  const endY = cy - radius * Math.sin(rad);
  const mid = rad / 2;
  const labelX = cx + (radius + 16) * Math.cos(mid);
  const labelY = angle < 12 ? cy - 9 : cy - (radius + 16) * Math.sin(mid) + 5;

  return (
    <g className="canvas-angle">
      <line className="canvas-guide" x1={cx} y1={cy} x2={cx + radius + 14} y2={cy} />
      {angle > 0.5 && (
        <path className="canvas-angle__arc" d={`M${cx + radius},${cy} A${radius},${radius} 0 0 0 ${endX},${endY}`} />
      )}
      {label && (
        <text className="canvas-text" x={labelX} y={labelY}>
          {label}
        </text>
      )}
    </g>
  );
}
