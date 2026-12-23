import './StatReadout.css';

/**
 * StatReadout - one number with a handwritten label. No border or card:
 * just text on the page, with an optional highlighter swipe behind the value.
 *
 * Props
 *   label       - e.g. "Range"
 *   value       - already-formatted text, e.g. "35.3"
 *   unit        - e.g. "m"
 *   highlighted - true to draw the highlighter behind the value
 */
export default function StatReadout({ label, value, unit = '', highlighted = false }) {
  return (
    <div className="stat">
      <span className="stat__label annotation">{label}</span>
      <span className={`stat__value highlighter${highlighted ? ' is-on' : ''}`}>
        {value}
        {unit && <span className="stat__unit"> {unit}</span>}
      </span>
    </div>
  );
}
