import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

const levels = [
  ['Beginner', 'Основы сцены, пространства и материалов'],
  ['Junior', 'Интерактивные системы'],
  ['Middle', 'Архитектура 3D-приложений'],
  ['Senior', 'Графический конвейер и шейдеры'],
  ['Expert', 'Измерение и оптимизация'],
  ['Boss', 'Внутреннее устройство движка'],
] as const;

export default function Roadmap() {
  return (
    <Layout title="Дорожная карта">
      <main className="academy-shell">
        <p className="academy-kicker">CURRICULUM / 06 LEVELS</p>
        <h1>Дорожная карта</h1>
        <p>Уровни определяют владение 3D-графикой, а не должностной грейд.</p>
        <ol className="academy-levels">
          {levels.map(([name, description], index) => (
            <li key={name}>
              <span className="academy-kicker">LEVEL {String(index + 1).padStart(2, '0')}</span>
              <h2>{name}</h2><p>{description}</p>
              {index === 0 ? <Link to="/learn/">В разработке — открыть программу</Link> : <small>Запланирован</small>}
            </li>
          ))}
        </ol>
      </main>
    </Layout>
  );
}
