import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { tickLabel, tickStep, tickValues } from '../../utils/niceNumbers.js';
import './PhysicsCanvas.css';

/*
 * PhysicsCanvas - the shared SVG renderer every topic draws on.
 *
 * It draws the axes and provides a world-to-screen transform to the layers you
 * put inside it (see canvasLayers.jsx). World units are metres, +y is up, and
 * the origin is at the bottom-left of the plot.
 *
 * The scale is the SAME on both axes, so angles look like real angles (45°
 * really looks like 45°). `worldWidth` and `worldHeight` are the least amount
 * of world that must be visible; the shorter axis grows to fill the frame.
 *
 * The SVG is measured and drawn in real CSS pixels (1 SVG unit = 1 px), so a
 * 6px dot is 6px at every screen size.
 *
 * Props
 *   worldWidth, worldHeight - minimum visible world size in metres
 *   xLabel, yLabel          - axis titles
 *   ariaLabel               - a sentence describing the scene for screen readers
 *   children                - layers (PathLayer, DotLayer, ...)
 */

const CanvasContext = createContext(null);

/** Layers call this to convert world metres to screen pixels. */
export function useCanvas() {
  const value = useContext(CanvasContext);
  if (!value) throw new Error('useCanvas() must be used inside <PhysicsCanvas>');
  return value;
}

const MARGIN = { left: 76, right: 28, top: 30, bottom: 46 };

function AxisLines() {
  const { left, right, top, ground, visibleWidth, visibleHeight, toX, toY } = useCanvas();
  const xStep = tickStep(visibleWidth, 7);
  const yStep = tickStep(visibleHeight, 5);
  return (
    <g className="canvas-axes">
      <line x1={left} y1={ground} x2={right} y2={ground} />
      <line x1={left} y1={ground} x2={left} y2={top} />
      {tickValues(visibleWidth, xStep).map((v) => (
        <line key={`x${v}`} className="canvas-tick" x1={toX(v)} y1={ground} x2={toX(v)} y2={ground + 6} />
      ))}
      {tickValues(visibleHeight, yStep).map((v) => (
        <line key={`y${v}`} className="canvas-tick" x1={left - 6} y1={toY(v)} x2={left} y2={toY(v)} />
      ))}
    </g>
  );
}

// Drawn after the layers so the numbers stay readable on top of anything.
function AxisLabels({ xLabel, yLabel }) {
  const { left, right, top, ground, visibleWidth, visibleHeight, toX, toY } = useCanvas();
  const xStep = tickStep(visibleWidth, 7);
  const yStep = tickStep(visibleHeight, 5);
  return (
    <g className="canvas-axis-labels">
      {tickValues(visibleWidth, xStep).map((v) => (
        <text key={`x${v}`} className="canvas-text canvas-text--soft" x={toX(v)} y={ground + 24} textAnchor="middle">
          {tickLabel(v, xStep)}
        </text>
      ))}
      {tickValues(visibleHeight, yStep)
        .filter((v) => v > 0)
        .map((v) => (
          <text key={`y${v}`} className="canvas-text canvas-text--soft" x={left - 12} y={toY(v) + 5} textAnchor="end">
            {tickLabel(v, yStep)}
          </text>
        ))}
      <text className="canvas-text" x={right} y={ground + 42} textAnchor="end">
        {xLabel}
      </text>
      <text className="canvas-text" x={left + 10} y={top - 10}>
        {yLabel}
      </text>
    </g>
  );
}

export default function PhysicsCanvas({
  worldWidth = 100,
  worldHeight = 50,
  xLabel = 'distance (m)',
  yLabel = 'height (m)',
  ariaLabel = 'Physics simulation',
  children,
}) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(720);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const measure = () => setWidth(Math.max(300, Math.round(el.clientWidth)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const height = Math.round(Math.min(Math.max(width * 0.52, 290), 480));

  const view = useMemo(() => {
    const plotWidth = width - MARGIN.left - MARGIN.right;
    const plotHeight = height - MARGIN.top - MARGIN.bottom;
    const scale = Math.min(plotWidth / worldWidth, plotHeight / worldHeight);
    const left = MARGIN.left;
    const top = MARGIN.top;
    const ground = top + plotHeight;
    return {
      width,
      height,
      scale,
      left,
      right: left + plotWidth,
      top,
      ground,
      visibleWidth: plotWidth / scale,
      visibleHeight: plotHeight / scale,
      toX: (x) => left + x * scale,
      toY: (y) => ground - y * scale,
    };
  }, [width, height, worldWidth, worldHeight]);

  return (
    <div ref={wrapRef} className="physics-canvas">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={ariaLabel}>
        <CanvasContext.Provider value={view}>
          <AxisLines />
          {children}
          <AxisLabels xLabel={xLabel} yLabel={yLabel} />
        </CanvasContext.Provider>
      </svg>
    </div>
  );
}
