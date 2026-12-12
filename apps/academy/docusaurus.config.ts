import type { Config } from '@docusaurus/types';
import type { Options, ThemeConfig } from '@docusaurus/preset-classic';
import { themes } from 'prism-react-renderer';
import { deployment } from '../../scripts/platform/deployment.cjs';
import versions from '../../courses/babylon/learning-versions.json';
import course from '../../courses/babylon/course.json';
import { courseRegistrations, buildCourseDocsOptions } from './course-registration.mjs';

const registration=courseRegistrations.find(item=>item.courseId===course.id);
if(courseRegistrations.length!==1||!registration||registration.docsPluginId!=='default')throw Error('Missing or unsupported docs plugin registration');
const {id:defaultDocsId,...defaultDocs}=buildCourseDocsOptions(course,registration,deployment.repositoryUrl);
if(defaultDocsId!=='default')throw Error('Unexpected classic docs plugin identity');

const config: Config = {
  title: 'Babylon.js AI',
  tagline: 'Интерактивный курс Babylon.js для веб-разработчиков',
  url: deployment.origin,
  baseUrl: deployment.previewBasePath,
  organizationName: deployment.owner,
  projectName: deployment.repository,
  trailingSlash: true,
  onBrokenLinks: 'throw',
  i18n: { defaultLocale: 'ru', locales: ['ru'] },
  markdown: {
    format: 'detect',
    mermaid: true,
    hooks: { onBrokenMarkdownLinks: 'throw' },
  },
  themes: ['@docusaurus/theme-mermaid'],
  plugins: [
    './plugins/curriculum-routes.cjs',
    './plugins/lesson-legacy-routes.cjs',
    './plugins/platform-entry-routes.cjs',
    ['./plugins/academy-pwa.cjs', {materializeLegacyRedirects: true}],
    ...(process.env.RELEASE_GRAPH_DIR ? ['./scripts/selector-dependency-triage.cjs'] : []),
  ],
  presets: [
    [
      'classic',
      {
        docs: defaultDocs,
        blog: false,
        theme: { customCss: './src/styles/custom.css' },
      } satisfies Options,
    ],
  ],
  themeConfig: {
    colorMode: { defaultMode: 'dark', respectPrefersColorScheme: true },
    navbar: {
      title: 'Babylon.js AI',
      items: [
        { to: '/courses/babylon/beginner/', label: 'Beginner', position: 'left' },
        { to: '/courses/babylon/learn/', label: 'Уроки', position: 'left' },
        { to: '/courses/babylon/roadmap/', label: 'Дорожная карта', position: 'left' },
        { to: '/courses/babylon/versions/', label: 'Babylon.js ' + versions.babylon, position: 'right', className: 'academy-navbar-version' },
        { type: 'custom-pwaInstall', position: 'right' },
        { href: deployment.repositoryUrl, label: 'GitHub', position: 'right' },
      ],
    },
    footer: { style: 'dark', copyright: 'Babylon.js AI · Независимый образовательный проект' },
    prism: { theme: themes.github, darkTheme: themes.dracula, additionalLanguages: ['bash'] },
  } satisfies ThemeConfig,
};

export default config;
