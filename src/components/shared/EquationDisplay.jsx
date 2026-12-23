import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import './EquationDisplay.css';

/** Typeset one LaTeX string. The strings come from our own code, never from users. */
function Tex({ tex }) {
  const html = useMemo(() => katex.renderToString(tex, { throwOnError: false }), [tex]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * EquationDisplay - shows the equations a topic uses, typeset with KaTeX.
 *
 * Every equation shown must be correct at CBSE level for the grade.
 *
 * Props
 *   title       - heading (optional)
 *   equations   - array of { id, label, tex }   tex is LaTeX, e.g. 'R = \\dfrac{u^{2}\\sin 2\\theta}{g}'
 *   highlighted - ids of equations to draw the highlighter behind
 *   legend      - small note explaining the symbols (optional)
 */
export default function EquationDisplay({ title, equations = [], highlighted = [], legend }) {
  return (
    <section className="equation-display">
      {title && <h2>{title}</h2>}
      <ul>
        {equations.map(({ id, label, tex }) => (
          <li key={id}>
            <span className="equation-display__label annotation">{label}</span>
            <span className={`equation-display__tex highlighter${highlighted.includes(id) ? ' is-on' : ''}`}>
              <Tex tex={tex} />
            </span>
          </li>
        ))}
      </ul>
      {legend && <p className="equation-display__legend annotation">{legend}</p>}
    </section>
  );
}
