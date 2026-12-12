import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import TransformLab from '../../../../generated/babylon-runtime/demonstrations/transform/TransformLab';

export default function TransformLabPage() {
  return (
    <Layout title="Transform Studio" description="Эксперимент с трансформациями объектов Babylon.js">
      <main className="academy-shell">
        <p className="academy-kicker">BEGINNER / TRANSFORM LAB</p>
        <h1>Transform Studio</h1>
        <p className="academy-intro">Исследуйте Position, Rotation и Scaling на настоящей сцене Babylon.js. Для отдельных компетенций используйте уроки Position, Rotation, Scaling и неравномерного масштаба. Здесь доступна общая задача на комбинирование параметров.</p>
        <TransformLab />
        <p><Link to="/courses/babylon/beginner/">Вернуться к программе Beginner</Link></p>
      </main>
    </Layout>
  );
}
