import { useEffect, useMemo, useState } from 'react';
import {
  PhysicsCanvas,
  useCanvas,
  PathLayer,
  DotLayer,
  ArrowLayer,
  GuideLine,
  TextLayer,
  PlatformLayer,
  AngleArc,
  ParameterSlider,
  PresetButtons,
  ExplainerPanel,
  EquationDisplay,
  TopicLayout,
  StatReadout,
  StickyNote,
  PlaybackControls,
} from '../../../components/shared';
import useSimulationClock from '../../../hooks/useSimulationClock.js';
import { formatNumber as fmt } from '../../../utils/format.js';
import { niceCeil } from '../../../utils/niceNumbers.js';
import {
  range,
  maxHeight,
  timeOfFlight,
  timeToMaxHeight,
  positionAtTime,
  velocityAtTime,
  trajectory,
} from './physics.js';
import { presets, customNote, findActivePreset } from './presets.js';
import { getEquations, equationLegend } from './equations.js';
import { buildExplainerSections } from './explainer.jsx';
import './ProjectileMotion.css';

/**
 * Projectile Motion page (CBSE Grade 11, Motion in a Plane).
 *
 * This file only assembles things: physics.js does the maths, the shared
 * components draw and control, presets.js / equations.js / explainer.jsx hold
 * the words. The page keeps one piece of state: the launch settings.
 */

const DEFAULTS = { speed: 20, angle: 45, height: 0 };
const ARROW_PX_PER_MS = 3; // length of velocity arrows: pixels per m/s
const STROBE_STEPS = [0.1, 0.2, 0.25, 0.5, 1, 2]; // seconds between the small dots

/**
 * Label by the landing point. The path arrives from the upper left, so the label
 * always goes on the right: beside the dot when there is room. On a narrow screen
 * it goes just above the dot and drops the unit (the axis already says metres).
 */
function LandingLabel({ x, value }) {
  const { toX, width } = useCanvas();
  const fitsBeside = toX(x) + 100 < width;
  return fitsBeside ? (
    <TextLayer x={x} y={0} dx={14} dy={-10} anchor="start">
      R = {value} m
    </TextLayer>
  ) : (
    <TextLayer x={x} y={0} dx={-4} dy={-24} anchor="start">
      R = {value}
    </TextLayer>
  );
}

/** Label for the highest point: above it, or to its right when it sits against the y-axis. */
function ApexLabel({ x, y, children }) {
  const { toX, left } = useCanvas();
  return toX(x) - left < 56 ? (
    <TextLayer x={x} y={y} dx={16} dy={5} anchor="start">
      {children}
    </TextLayer>
  ) : (
    <TextLayer x={x} y={y} dy={-20}>
      {children}
    </TextLayer>
  );
}

const sub = (text) => (
  <tspan dy="3" fontSize="11">
    {text}
  </tspan>
);

export default function ProjectileMotion() {
  const [params, setParams] = useState(DEFAULTS);
  const [showArrows, setShowArrows] = useState(true);
  const [reducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const { speed, angle, height } = params;
  const setParam = (key) => (value) => setParams((current) => ({ ...current, [key]: value }));

  // Everything below is worked out from the three launch settings --------------
  const results = useMemo(
    () => ({
      range: range(params),
      maxHeight: maxHeight(params),
      timeOfFlight: timeOfFlight(params),
      timeToTop: timeToMaxHeight(params),
    }),
    [params],
  );
  const path = useMemo(() => trajectory(params, 240), [params]);

  const strobeInterval = STROBE_STEPS.find((step) => results.timeOfFlight / step <= 12) ?? 2;
  const strobeDots = useMemo(() => {
    const dots = [];
    for (let k = 1; k * strobeInterval < results.timeOfFlight - 1e-9; k += 1) {
      dots.push({ t: k * strobeInterval, ...positionAtTime(params, k * strobeInterval) });
    }
    return dots;
  }, [params, strobeInterval, results.timeOfFlight]);

  // Animation: restart whenever the settings change (calm start for reduced motion)
  const clock = useSimulationClock({ duration: results.timeOfFlight });
  const { restart, seek } = clock;
  useEffect(() => {
    if (reducedMotion) seek(0);
    else restart();
  }, [params, reducedMotion, restart, seek]);

  // The ball right now -------------------------------------------------------
  const now = clock.time;
  const pos = positionAtTime(params, now);
  const vel = velocityAtTime(params, now);
  const traveled = path.filter((point) => point.t <= now).concat({ x: pos.x, y: pos.y });
  const apex = positionAtTime(params, results.timeToTop);
  const landed = results.timeOfFlight > 0 && now >= results.timeOfFlight;

  // Presets, highlighter and sticky note all follow the active preset ----------
  const activePreset = findActivePreset(params);
  const highlight = activePreset?.highlight ?? [];
  const applyPreset = (id) => {
    const preset = presets.find((item) => item.id === id);
    if (preset) setParams(preset.apply(params));
  };

  const worldWidth = niceCeil(Math.max(results.range * 1.18, 6));
  const worldHeight = niceCeil(Math.max(results.maxHeight * 1.25, 6));
  const arrowX = vel.vx * ARROW_PX_PER_MS;
  const arrowY = vel.vy * ARROW_PX_PER_MS;

  return (
    <TopicLayout title="Projectile Motion" subtitle="Grade 11 · Motion in a Plane">
      <div className="pm-layout">
        <div className="pm-canvas-block">
          <PhysicsCanvas
            worldWidth={worldWidth}
            worldHeight={worldHeight}
            ariaLabel={`A ball launched at ${speed} metres per second and ${angle} degrees from a height of ${height} metres. It travels ${fmt(results.range)} metres and rises to ${fmt(results.maxHeight)} metres.`}
          >
            {height > 0 && <PlatformLayer height={height} />}
            <PathLayer points={path} variant="planned" />
            <PathLayer points={traveled} variant="traveled" />
            {strobeDots.map((dot) => (
              <DotLayer key={dot.t} x={dot.x} y={dot.y} radius={3} ring={0} tone="ink" />
            ))}
            {results.timeToTop > 0 && (
              <>
                <GuideLine from={apex} to={{ x: apex.x, y: 0 }} />
                <ApexLabel x={apex.x} y={apex.y}>
                  H = {fmt(results.maxHeight)} m
                </ApexLabel>
              </>
            )}
            {results.range > 0 && <LandingLabel x={results.range} value={fmt(results.range)} />}
            <AngleArc x={0} y={height} angle={angle} label={`θ = ${angle}°`} />
            {showArrows && !landed && (
              <>
                <ArrowLayer x={pos.x} y={pos.y} dx={arrowX} dy={arrowY} tone="ink" dashed />
                <ArrowLayer x={pos.x} y={pos.y} dx={arrowX} dy={0} tone="accent" label={<>v{sub('x')}</>} />
                <ArrowLayer x={pos.x} y={pos.y} dx={0} dy={arrowY} tone="ink" label={<>v{sub('y')}</>} />
              </>
            )}
            <DotLayer x={pos.x} y={pos.y} />
          </PhysicsCanvas>

          <p className="pm-caption annotation">The small dots are {fmt(strobeInterval, 2)} s apart in time.</p>

          <PlaybackControls clock={clock} duration={results.timeOfFlight} startLabel="Launch" />

          <label className="pm-toggle annotation">
            <input type="checkbox" checked={showArrows} onChange={(event) => setShowArrows(event.target.checked)} />
            Show velocity arrows
          </label>
        </div>

        <aside className="pm-controls">
          <section className="pm-sliders" aria-label="Launch settings">
            <h2 className="pm-section-title">Set up the shot</h2>
            <ParameterSlider
              label="Launch angle"
              unit="°"
              min={0}
              max={90}
              value={angle}
              onChange={setParam('angle')}
            />
            <ParameterSlider
              label="Launch speed"
              unit=" m/s"
              min={1}
              max={40}
              value={speed}
              onChange={setParam('speed')}
            />
            <ParameterSlider
              label="Launch height"
              unit=" m"
              min={0}
              max={50}
              value={height}
              onChange={setParam('height')}
            />
          </section>

          <section aria-label="Presets">
            <h2 className="pm-section-title">Presets</h2>
            <PresetButtons presets={presets} activeId={activePreset?.id ?? null} onSelect={applyPreset} />
          </section>

          <StickyNote key={activePreset?.id ?? 'custom'}>{activePreset?.note ?? customNote}</StickyNote>
        </aside>

        <div className="pm-stats-block">
          <section aria-label="Right now">
            <h2 className="pm-section-title">Right now</h2>
            <div className="pm-stats-row">
              <StatReadout label="Time" value={fmt(now, 2)} unit="s" />
              <StatReadout label="Distance" value={fmt(pos.x)} unit="m" />
              <StatReadout label="Height" value={fmt(pos.y)} unit="m" />
              <StatReadout label="Speed" value={fmt(Math.hypot(vel.vx, vel.vy))} unit="m/s" />
            </div>
          </section>

          <section aria-label="This shot">
            <h2 className="pm-section-title">This shot</h2>
            <div className="pm-stats-row">
              <StatReadout
                label="Range"
                value={fmt(results.range)}
                unit="m"
                highlighted={highlight.includes('range')}
              />
              <StatReadout
                label="Max height"
                value={fmt(results.maxHeight)}
                unit="m"
                highlighted={highlight.includes('maxHeight')}
              />
              <StatReadout
                label="Time in air"
                value={fmt(results.timeOfFlight, 2)}
                unit="s"
                highlighted={highlight.includes('timeOfFlight')}
              />
            </div>
          </section>
        </div>
      </div>

      <div className="pm-explain">
        <ExplainerPanel title="Why does it work?" sections={buildExplainerSections(params, strobeInterval)} />
        <EquationDisplay
          title="Equations"
          equations={getEquations(height)}
          highlighted={highlight}
          legend={equationLegend}
        />
      </div>
    </TopicLayout>
  );
}
