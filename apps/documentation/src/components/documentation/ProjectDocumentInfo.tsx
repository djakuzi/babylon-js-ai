import { useState } from 'react';
import { useLocation } from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import metadata from '../../generated/project-docs/metadata.json';
import styles from './ProjectDocumentInfo.module.css';

type DocumentSource = {
  path: string;
  rawPath: string;
  revision: string | null;
  lastChanged: string | null;
};

const documents: Record<string, DocumentSource> = metadata;
const repository = 'https://github.com/djakuzi/babylon-js-ai';

export default function ProjectDocumentInfo() {
  const { pathname } = useLocation();
  const { siteConfig: { baseUrl } } = useDocusaurusContext();
  const route = (pathname.startsWith(baseUrl) ? pathname.slice(baseUrl.length) : pathname.replace(/^\//, '')).replace(/\/?$/, '/');
  const source = documents[route];
  if (!source) return null;
  return <DocumentInfo key={route} source={source} baseUrl={baseUrl} />;
}

function DocumentInfo({ source, baseUrl }: { source: DocumentSource; baseUrl: string }) {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const encoded = (path: string) => path.split('/').map(encodeURIComponent).join('/');
  const rawUrl = baseUrl + encoded(source.rawPath);
  const sourceUrl = source.revision ? repository + '/blob/' + source.revision + '/' + encoded(source.path) : null;

  async function copyMarkdown() {
    setBusy(true);
    setStatus('');
    try {
      if (!navigator.clipboard?.writeText) throw Error('Clipboard unavailable');
      const response = await fetch(rawUrl);
      if (!response.ok) throw Error('Source unavailable');
      await navigator.clipboard.writeText(await response.text());
      setStatus('Markdown скопирован.');
    } catch {
      setStatus('Не удалось скопировать. Откройте исходный Markdown и скопируйте вручную.');
    } finally {
      setBusy(false);
    }
  }

  return <section className={styles.panel} aria-label="Исходный документ">
    <h2 className={styles.heading}>Исходный документ</h2>
    <code className={styles.path}>{source.path}</code>
    <p className={styles.details}>
      {source.lastChanged ? <>Изменён: <time dateTime={source.lastChanged}>{source.lastChanged}</time></> : 'Дата Git недоступна'}
      {' · '}
      {source.revision ? <>Версия: <code>{source.revision.slice(0, 7)}</code></> : 'Локальный снимок'}
    </p>
    <div className={styles.actions}>
      {sourceUrl && <a href={sourceUrl}>Исходник на GitHub</a>}
      <a href={baseUrl + "docs/search/"}>Поиск по документации</a>
      <a href={rawUrl} download>Скачать Markdown</a>
      <button type="button" className="button button--secondary button--sm" disabled={busy} onClick={copyMarkdown}>Копировать Markdown</button>
    </div>
    <p className={styles.status} role="status">{status}</p>
  </section>;
}
