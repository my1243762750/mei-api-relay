import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.PUBLIC_ORIGIN || 'https://meiyang886.top',
  build: { assets: '_relay-site' },
  integrations: [
    starlight({
      title: 'MEI 中转',
      locales: { root: { label: '简体中文', lang: 'zh-CN' } },
      pagefind: false,
      components: { Header: './src/components/RelayHeader.astro' },
      favicon: '/_relay-site/relay-logo-v1.svg',
      head: [
        { tag: 'link', attrs: { rel: 'stylesheet', href: '/_relay-site/mei-tokens-v1.css?v=2' } },
        { tag: 'link', attrs: { rel: 'stylesheet', href: '/_relay-site/relay-header-v1.css' } },
        { tag: 'link', attrs: { rel: 'stylesheet', href: '/_relay-site/relay-toolbar-v1.css?v=2' } },
        { tag: 'script', attrs: { src: '/_relay-site/portal-navigation-v1.js' } },
        { tag: 'script', attrs: { src: '/_relay-site/relay-toolbar-v1.js?v=3', defer: true } },
      ],
      customCss: ['./src/styles/portal-mei.css', './src/styles/landing.css'],
      sidebar: [{ label: '快速开始', items: [{ slug: 'guide' }] }],
    }),
  ],
});
