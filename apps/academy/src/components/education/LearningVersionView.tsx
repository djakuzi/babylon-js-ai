import Link from '@docusaurus/Link';

type VersionViewProps = {
  technology: string; version: string; language: string; languageVersion: string;
  href: string; verified: boolean; legacyAttributes?: Record<`data-${string}`, string>;
};

export function LearningVersionView({ technology, version, language, languageVersion, href, verified, legacyAttributes }: VersionViewProps) {
  return (
    <div className="academy-learning-version" aria-label="Версия обучения" {...legacyAttributes}>
      <Link to={href} className="academy-version-link">{technology} {version}</Link>
      <span>{language} {languageVersion}</span>
      <span>{verified ? 'Проверенная основа курса' : 'Целевая версия — проверка не завершена'}</span>
    </div>
  );
}
