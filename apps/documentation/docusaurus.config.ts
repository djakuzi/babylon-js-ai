import type { Config } from '@docusaurus/types';
import type { Options, ThemeConfig } from '@docusaurus/preset-classic';
import { themes } from 'prism-react-renderer';
import versions from './release/learning-versions.json';

const config: Config = {
  title: 'Babylon.js AI',
  tagline: 'Компьютерная графика — от первого объекта до устройства GPU',
  url: 'https://djakuzi.github.io',
  baseUrl: '/babylon-js-ai/',
  organizationName: 'djakuzi',
  projectName: 'babylon-js-ai',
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
    ...(process.env.RELEASE_GRAPH_DIR ? ['./scripts/selector-dependency-triage.cjs'] : []),
    ['@docusaurus/plugin-content-docs', {
      id: 'project',
      path: '../../docs',
      routeBasePath: 'docs',
      include: ['**/*.md'],
      exclude: ['**/AGENTS.md'],
      sidebarPath: './sidebars.project.cjs',
      sidebarCollapsible: true,
      sidebarCollapsed: true,
      editUrl: ({docPath}: {docPath: string}) => `https://github.com/djakuzi/babylon-js-ai/edit/main/docs/${docPath}`,
    }],
  ],
  presets: [
    [
      'classic',
      {
        docs: {
          path: '../../curriculum',
          routeBasePath: 'learn',
          exclude: ['**/AGENTS.md'],
          sidebarPath: './sidebars.ts',
          sidebarCollapsible: true,
          sidebarCollapsed: true,
          // Docs live outside the Docusaurus app; the edit link must be rooted at the repository.
          editUrl: ({docPath}) => `https://github.com/djakuzi/babylon-js-ai/edit/main/curriculum/${docPath}`,
        },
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
        { to: '/beginner/', label: 'Beginner', position: 'left' },
        { to: '/learn/', label: 'Уроки', position: 'left' },
        { to: '/roadmap/', label: 'Дорожная карта', position: 'left' },
        { type: 'dropdown', label: 'Документация проекта', position: 'left', items: [
          { to: '/docs/', label: 'Обзор проекта' },
          { to: '/docs/search/', label: 'Поиск по документации' },
        ] },
        { to: '/versions/', label: 'Babylon.js ' + versions.babylon, position: 'right', className: 'academy-navbar-version' },
        { href: 'https://github.com/djakuzi/babylon-js-ai', label: 'GitHub', position: 'right' },
      ],
    },
    footer: { style: 'dark', copyright: 'Babylon.js AI · Независимый образовательный проект' },
    prism: { theme: themes.github, darkTheme: themes.dracula, additionalLanguages: ['bash'] },
  } satisfies ThemeConfig,
};

export default config;
