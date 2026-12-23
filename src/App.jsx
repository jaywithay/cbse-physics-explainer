import { Suspense, lazy } from 'react';
import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import { topics, groupByGrade } from './topics';

// Generic shell: it knows nothing about any individual topic. Every route and
// home-page link is generated from the registry in src/topics/index.js.
// HashRouter keeps deep links working on static hosts (GitHub Pages etc.).

const topicRoutes = topics.map((topic) => ({
  ...topic,
  Page: lazy(topic.load),
}));

function Home() {
  return (
    <main className="page">
      <h1>CBSE Physics Explainer</h1>
      <p>Interactive physics for CBSE Grades 9-12.</p>
      {groupByGrade().map(([grade, gradeTopics]) => (
        <section key={grade}>
          <h2>Grade {grade}</h2>
          <ul>
            {gradeTopics.map((topic) => (
              <li key={topic.slug}>
                <Link to={topic.path}>{topic.title}</Link>
                <span className="annotation"> - {topic.chapter}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<p className="page">Loading...</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          {topicRoutes.map(({ slug, path, Page }) => (
            <Route key={slug} path={path} element={<Page />} />
          ))}
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
