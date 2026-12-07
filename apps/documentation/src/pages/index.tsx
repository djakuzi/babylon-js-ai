import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

export default function Home() {
  return (
    <Layout title="Академия 3D-графики" description="Изучайте компьютерную графику через Babylon.js">
      <main className="academy-shell">
        <p className="academy-kicker">3D ENGINEERING / LEARNING LAB</p>
        <h1>Понимать 3D.<br />Не просто использовать API.</h1>
        <p className="academy-intro">Интерактивная академия для веб-разработчиков: от первой сцены до графического конвейера и устройства GPU.</p>
        <div className="academy-actions">
          <Link className="button button--primary button--lg" to="/learn/">Начать обучение</Link>
          <Link className="button button--outline button--secondary button--lg" to="/roadmap/">Дорожная карта</Link>
        </div>
        <p className="academy-note">Первый уровень Beginner находится в разработке. Это технический каркас, не готовый курс.</p>
      </main>
    </Layout>
  );
}
