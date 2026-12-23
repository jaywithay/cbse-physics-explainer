import './ExplainerPanel.css';

/**
 * ExplainerPanel - plain-language explanation that goes with the simulation.
 *
 * All wording comes from the topic through props, so it can mention the live
 * values (the topic builds the sections from its current state). Never put
 * topic-specific text in this shared component.
 *
 * Props
 *   title    - panel heading
 *   sections - array of { id, heading, body }
 *              body is a string, or React elements (paragraphs, <strong className="live-value">, ...)
 */
export default function ExplainerPanel({ title, sections = [] }) {
  return (
    <section className="explainer-panel">
      {title && <h2>{title}</h2>}
      {sections.map(({ id, heading, body }) => (
        <article key={id ?? heading}>
          <h3>{heading}</h3>
          {typeof body === 'string' ? <p>{body}</p> : body}
        </article>
      ))}
    </section>
  );
}
