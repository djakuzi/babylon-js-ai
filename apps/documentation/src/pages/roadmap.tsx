import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

import curriculum from '../../../../curriculum/levels.json';

const { levels } = curriculum;

export default function Roadmap() {
  return (
    <Layout title="Дорожная карта">
      <main className="academy-shell">
        <p className="academy-kicker">CURRICULUM / {String(levels.length).padStart(2, '0')} LEVELS</p>
        <h1>Дорожная карта</h1>
        <p>Уровни определяют владение 3D-графикой, а не должностной грейд.</p>
        <ol className="academy-levels">
          {levels.map((level, index) => (
            <li key={level.id}>
              <span className="academy-kicker">LEVEL {String(index + 1).padStart(2, '0')}</span>
              <h2>{level.title}</h2><p>{level.description}</p>
              {level.status === 'available' ? <Link to={`/${level.id}/`}>Открыть программу</Link> : <small>Запланирован</small>}
            </li>
          ))}
        </ol>
      </main>
    </Layout>
  );
}
