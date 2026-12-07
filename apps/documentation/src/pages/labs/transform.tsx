import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import TransformLab from '../../demonstrations/transform/TransformLab';

export default function TransformLabPage() {
  return (
    <Layout title="Transform Studio" description="Эксперимент с трансформациями объектов Babylon.js">
      <main className="academy-shell">
        <p className="academy-kicker">BEGINNER / LAB PREVIEW</p>
        <h1>Transform Studio</h1>
        <p className="academy-intro">Исследуйте Position, Rotation и Scaling на настоящей сцене Babylon.js. Это предварительная лаборатория; полноценные уроки и проверка браузеров ещё впереди.</p>
        <TransformLab />
        <p><Link to="/beginner/">Вернуться к программе Beginner</Link></p>
      </main>
    </Layout>
  );
}
