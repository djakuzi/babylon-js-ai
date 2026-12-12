import Link from '@docusaurus/Link';
import versions from '../../../../../courses/babylon/learning-versions.json';

export default function LearningVersion({ levelId }: { levelId?: string }) {
  const evidence = versions.history.find(entry => entry.babylon === versions.babylon && (!levelId || entry.levels.includes(levelId)));
  return (
    <div className="academy-learning-version" aria-label="Версия обучения" data-babylon-version={versions.babylon}>
      <Link to="/courses/babylon/versions/" className="academy-version-link">Babylon.js {versions.babylon}</Link>
      <span>TypeScript {versions.typescript}</span>
      <span>{evidence ? 'Проверенная основа курса' : 'Целевая версия — проверка не завершена'}</span>
    </div>
  );
}
