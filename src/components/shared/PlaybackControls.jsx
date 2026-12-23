import ParameterSlider from './ParameterSlider.jsx';
import { formatNumber } from '../../utils/format.js';
import './PlaybackControls.css';

/**
 * PlaybackControls - a play/pause/replay button plus a time slider.
 * Works with the useSimulationClock hook:
 *
 *   const clock = useSimulationClock({ duration });
 *   <PlaybackControls clock={clock} duration={duration} startLabel="Launch" />
 *
 * Props
 *   clock      - the object returned by useSimulationClock
 *   duration   - total length in seconds
 *   startLabel - text on the button before it has been started (default "Play")
 */
export default function PlaybackControls({ clock, duration, startLabel = 'Play' }) {
  const { time, playing } = clock;
  const finished = duration > 0 && time >= duration;

  let label = startLabel;
  if (playing) label = 'Pause';
  else if (finished) label = 'Replay';
  else if (time > 0) label = 'Resume';

  const handleClick = () => {
    if (playing) clock.pause();
    else clock.play();
  };

  return (
    <div className="playback">
      <button type="button" className="playback__button" onClick={handleClick} disabled={duration <= 0}>
        {label}
      </button>
      <ParameterSlider
        label="Time"
        unit=" s"
        min={0}
        max={duration}
        step={0.01}
        value={Math.min(time, duration)}
        format={(v) => formatNumber(v, 2)}
        onChange={clock.seek}
        disabled={duration <= 0}
      />
    </div>
  );
}
