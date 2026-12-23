import { Link } from 'react-router-dom';
import './TopicLayout.css';

/**
 * TopicLayout - the frame every topic page sits in: back link, the single
 * washi-tape strip, the title and the subtitle. Using it keeps every topic
 * looking the same (and guarantees there is only ever ONE tape strip).
 *
 * Props
 *   title    - topic name
 *   subtitle - e.g. "Grade 11 · Motion in a Plane"
 *   children - the page content
 */
export default function TopicLayout({ title, subtitle, children }) {
  return (
    <main className="topic-layout">
      <p className="topic-layout__back annotation">
        <Link to="/">&larr; All topics</Link>
      </p>
      <header className="topic-layout__header">
        <span className="washi-tape" aria-hidden="true" />
        <h1>{title}</h1>
        {subtitle && <p className="topic-layout__subtitle annotation">{subtitle}</p>}
      </header>
      {children}
    </main>
  );
}
