import DoodleStar from './DoodleStar.jsx';
import './PresetButtons.css';

/**
 * PresetButtons - a list of one-click parameter presets.
 *
 * The topic decides what each preset *does*; this component only renders the
 * buttons and reports clicks. The active preset gets a doodle star.
 *
 * Props
 *   presets  - array of { id, label, hint? }   (hint = small note, e.g. "45°")
 *   activeId - id of the currently active preset, or null for none
 *   onSelect - called with the preset id when a button is clicked
 */
export default function PresetButtons({ presets = [], activeId = null, onSelect }) {
  return (
    <div className="preset-buttons" role="group" aria-label="Presets">
      {presets.map(({ id, label, hint }) => {
        const active = id === activeId;
        return (
          <button
            key={id}
            type="button"
            className={`preset-button${active ? ' is-active' : ''}`}
            aria-pressed={active}
            onClick={() => onSelect(id)}
          >
            <DoodleStar className="preset-button__star" />
            <span className="preset-button__label">{label}</span>
            {hint && <span className="preset-button__hint annotation">{hint}</span>}
          </button>
        );
      })}
    </div>
  );
}
