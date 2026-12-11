import type { Config } from '@docusaurus/types';
import type { Options, ThemeConfig } from '@docusaurus/preset-classic';
import { themes } from 'prism-react-renderer';

const config: Config = {
  title: 'Babylon.js AI — Документация проекта',
  tagline: 'Архитектура, разработка и сопровождение',
  url: 'https://djakuzi.github.io',
  baseUrl: '/babylon-js-ai/docs/',
  organizationName: 'djakuzi',
  projectName: 'babylon-js-ai',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  i18n: { defaultLocale: 'ru', locales: ['ru'] },
  markdown: {format: 'detect', mermaid: true, hooks: {onBrokenMarkdownLinks: 'throw'}},
  themes: ['@docusaurus/theme-mermaid'],
  plugins: process.env.DOCS_GRAPH_DIR ? ['./scripts/client-graph.cjs'] : [],
  presets: [['classic', {
    docs: {
      path: '../../docs',
      routeBasePath: '/',
      include: ['**/*.md'],
      exclude: ['**/AGENTS.md', 'project/workflow/product-finalization.md'],
      sidebarPath: './sidebars.cjs',
      sidebarCollapsible: true,
      sidebarCollapsed: true,
      editUrl: ({docPath}) => `https://github.com/djakuzi/babylon-js-ai/edit/main/docs/${docPath}`,
    },
    blog: false,
    theme: {customCss: './src/styles/custom.css'},
  } satisfies Options]],
  themeConfig: {
    colorMode: {defaultMode: 'dark', respectPrefersColorScheme: true},
    navbar: {
      title: 'Babylon.js AI · Документация',
      items: [
        {to: '/', label: 'Обзор', position: 'left'},
        {to: '/search/', label: 'Поиск', position: 'left'},
        {href: 'https://github.com/djakuzi/babylon-js-ai', label: 'GitHub', position: 'right'},
        {href: 'https://djakuzi.github.io/babylon-js-ai/', label: 'Академия', position: 'right'},
      ],
    },
    footer: {style: 'dark', copyright: 'Babylon.js AI · Техническая документация'},
    prism: {theme: themes.github, darkTheme: themes.dracula, additionalLanguages: ['bash']},
  } satisfies ThemeConfig,
};
export default config;
