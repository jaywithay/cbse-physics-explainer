import { formatNumber as fmt } from '../../../utils/format.js';
import { G, range, timeOfFlight, timeToMaxHeight, speedAtTime, optimalAngle } from './physics.js';

/*
 * The explainer text for the Projectile Motion page. It is written as a
 * function of the current settings, so the numbers in the sentences are always
 * the numbers on screen. Returns the `sections` array that <ExplainerPanel> wants.
 *
 * strobeInterval = seconds between the small dots on the path.
 */

function Live({ children }) {
  return <strong className="live-value">{children}</strong>;
}

export function buildExplainerSections(params, strobeInterval) {
  const { speed, angle, height } = params;
  const rad = (angle * Math.PI) / 180;
  const ux = angle === 90 ? 0 : speed * Math.cos(rad);
  const uy = speed * Math.sin(rad);
  const T = timeOfFlight(params);
  const grounded = { ...params, height: 0 };

  // 1. Horizontal and vertical motion are independent -------------------------
  let independence;
  if (T === 0) {
    independence = (
      <p>
        The ball is launched level from the ground, so there is no flight at all. Raise the angle or the launch height
        to set it going.
      </p>
    );
  } else {
    independence = (
      <>
        <p>
          {ux > 0 ? (
            <>
              Sideways, nothing pushes or slows the ball, so it keeps moving at <Live>{fmt(ux)} m/s</Live> for the whole
              flight. That is why the small dots, <Live>{fmt(strobeInterval, 2)} s</Live> apart, are evenly spaced from
              left to right.
            </>
          ) : (
            <>With θ = 90° there is no sideways motion at all, so the ball goes straight up and comes straight back down.</>
          )}
        </p>
        <p>
          {uy > 0 ? (
            <>
              Up and down, gravity changes the vertical speed by <Live>{G} m/s</Live> every second. The ball leaves going
              up at <Live>{fmt(uy)} m/s</Live>, slows to zero at the top after{' '}
              <Live>{fmt(timeToMaxHeight(params), 2)} s</Live>, and then speeds up downward.
            </>
          ) : (
            <>
              Up and down, the ball starts with no upward speed, so gravity pulls it down from the very first moment,
              speeding it up by <Live>{G} m/s</Live> every second.
            </>
          )}{' '}
          The two motions happen at the same time, but neither one affects the other.
        </p>
      </>
    );
  }

  // 2. Why 45 degrees gives the longest range --------------------------------
  const R = range(params);
  let bestAngle;
  if (height === 0) {
    const R45 = range({ ...params, angle: 45 });
    bestAngle = (
      <>
        <p>
          On level ground the range is R = u² sin 2θ / g. The biggest value sin 2θ can have is 1, and that happens when
          2θ = 90°, so θ = 45°.
        </p>
        <p>
          At your angle of <Live>{angle}°</Live>, sin 2θ = <Live>{fmt(Math.sin(2 * rad), 2)}</Live>, so the ball lands{' '}
          <Live>{fmt(R)} m</Live> away. At 45° the same speed would reach <Live>{fmt(R45)} m</Live>. Angles that add up
          to 90°, like 30° and 60°, have the same sin 2θ, so they land in the same place.
        </p>
      </>
    );
  } else {
    const best = optimalAngle(params);
    bestAngle = (
      <p>
        From level ground 45° is best, but not from a height. The ball gets extra time in the air for free, so it pays
        to put a bit more of the speed into going sideways. For this speed and launch height the longest range is at
        about <Live>{fmt(best)}°</Live> (<Live>{fmt(range({ ...params, angle: best }))} m</Live>). Your angle of{' '}
        <Live>{angle}°</Live> gives <Live>{fmt(R)} m</Live>.
      </p>
    );
  }

  // 3. What changes with launch height ----------------------------------------
  let launchHeight;
  if (height === 0) {
    launchHeight = (
      <p>
        Right now the ball starts on the ground. Try raising the launch height: the ball then has farther to fall, so
        it stays in the air longer and travels farther. It also lands faster than it was launched, because gravity keeps
        speeding it up during the extra fall.
      </p>
    );
  } else {
    const T0 = timeOfFlight(grounded);
    const landing = speedAtTime(params, T);
    launchHeight = (
      <>
        <p>
          Starting <Live>{height} m</Live> up, the flight lasts <Live>{fmt(T, 2)} s</Live>
          {T0 > 0 && (
            <>
              {' '}
              instead of <Live>{fmt(T0, 2)} s</Live> from the ground
            </>
          )}
          , so the ball travels <Live>{fmt(R)} m</Live>
          {T0 > 0 && (
            <>
              {' '}
              instead of <Live>{fmt(range(grounded))} m</Live>
            </>
          )}
          . It lands at <Live>{fmt(landing)} m/s</Live>, faster than its <Live>{speed} m/s</Live> launch speed, because
          gravity keeps speeding it up during the extra fall.
        </p>
        {angle === 0 && (
          <p>
            Thrown exactly sideways, it falls in the same time as a ball simply dropped from {height} m:{' '}
            <Live>{fmt(T, 2)} s</Live>. The sideways speed does not change how long the fall takes.
          </p>
        )}
      </>
    );
  }

  return [
    { id: 'independence', heading: 'Two motions, one flight', body: independence },
    { id: 'best-angle', heading: 'Why 45° gives the longest range', body: bestAngle },
    { id: 'launch-height', heading: "What changes when the launch height isn't zero", body: launchHeight },
  ];
}
