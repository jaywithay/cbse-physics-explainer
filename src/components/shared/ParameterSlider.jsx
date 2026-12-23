import { useId } from 'react';
import './ParameterSlider.css';

/**
 * ParameterSlider - one labelled range input for a physics parameter.
 *
 * Props
 *   label    - text shown above the slider, e.g. "Launch angle"
 *   unit     - appended to the value, e.g. "°" or " m/s" (include any space)
 *   min, max, step - range settings                      step default 1
 *   value    - current number (controlled)
 *   onChange - called with the new value as a Number
 *   format   - optional function turning the value into display text
 *   disabled - greys the slider out
 */
export default function ParameterSlider({
  label,
  unit = '',
  min,
  max,
  step = 1,
  value,
  onChange,
  format = String,
  disabled = false,
}) {
  const id = useId();
  const span = max - min;
  const fill = span > 0 ? ((value - min) / span) * 100 : 0;

  return (
    <div className="parameter-slider">
      <div className="parameter-slider__head">
        <label htmlFor={id} className="annotation">
          {label}
        </label>
        <output htmlFor={id} className="parameter-slider__value">
          {format(value)}
          <span className="parameter-slider__unit">{unit}</span>
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        style={{ '--fill': `${fill}%` }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}
