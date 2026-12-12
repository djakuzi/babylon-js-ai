import { useEffect } from 'react';
import Head from '@docusaurus/Head';
import useBaseUrl from '@docusaurus/useBaseUrl';

export default function LegacyRedirect({ to }: { to: string }) {
  const href = useBaseUrl(to);
  useEffect(() => {
    window.location.replace(href + window.location.search + window.location.hash);
  }, [href]);
  return (
    <>
      <Head>
        <title>Страница перемещена</title>
        <meta name="robots" content="noindex,follow" />
      </Head>
      <main data-legacy-redirect={to}>
        <h1>Страница перемещена</h1>
        <p><a href={href}>Открыть новый адрес</a></p>
      </main>
    </>
  );
}
