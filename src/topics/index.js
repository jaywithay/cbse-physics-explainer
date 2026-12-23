/*
 * TOPIC REGISTRY - the single list of every topic on the site.
 *
 * To add a topic: create its folder under src/topics/<grade>/<slug>/ and
 * append ONE entry to the array below. Navigation, routing and the home page
 * are all generated from this list, so nothing else needs editing.
 *
 * Entry fields:
 *   grade   - CBSE grade (9-12)
 *   chapter - NCERT chapter the topic belongs to
 *   title   - name shown on the home page and in the page heading
 *   slug    - kebab-case id, same as the folder name
 *   path    - URL route (matches the folder: /grade11/projectile-motion)
 *   load    - lazy import of the page component (keeps the first load small)
 */
export const topics = [
  {
    grade: 11,
    chapter: 'Motion in a Plane',
    title: 'Projectile Motion',
    slug: 'projectile-motion',
    path: '/grade11/projectile-motion',
    load: () => import('./grade11/projectile-motion/ProjectileMotion.jsx'),
  },
];

/** Group topics by grade for the home page: [[11, [topic, ...]], ...] sorted by grade. */
export function groupByGrade(list = topics) {
  const groups = new Map();
  for (const topic of list) {
    if (!groups.has(topic.grade)) groups.set(topic.grade, []);
    groups.get(topic.grade).push(topic);
  }
  return [...groups.entries()].sort((a, b) => a[0] - b[0]);
}
