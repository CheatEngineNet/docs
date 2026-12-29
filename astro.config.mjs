import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { responsiveTables } from './scripts/responsive-tables.mjs';

export default defineConfig({
  site: 'https://cheatenginenet.github.io',
  base: '/docs',
  trailingSlash: 'always',
  integrations: [
    responsiveTables,
    starlight({
      title: 'CheatEngineNet Docs',
      description: 'Guides and reference for CheatEngine.SDK, CheatEngine.Client, and CheatEngine.Mcp.',
      favicon: '/favicon.png',
      logo: { src: './src/assets/cheatenginenet-mark.png', alt: '' },
      customCss: ['./src/styles/docs.css'],
      expressiveCode: { defaultProps: { wrap: true } },
      routeMiddleware: './src/sidebar.ts',
      components: {
        SiteTitle: './src/components/SiteTitle.astro',
        PageTitle: './src/components/PageTitle.astro',
      },
      social: [
        { icon: 'github', label: 'GitHub organization', href: 'https://github.com/CheatEngineNet' },
        { icon: 'discord', label: 'C#eatEngine Discord', href: 'https://discord.gg/2xRrEEW7H' },
      ],
      editLink: { baseUrl: 'https://github.com/CheatEngineNet/docs/edit/main/' },
      sidebar: [
        { label: 'Overview', items: [{ label: 'Choose a project', slug: '' }, 'learn', 'compatibility', 'releases'] },
        {
          label: 'SDK', collapsed: true,
          items: [
            { slug: 'sdk', label: 'Introduction' }, { slug: 'sdk/getting-started', label: 'Quickstart' },
            { label: 'Tutorials', items: [{ autogenerate: { directory: 'sdk/tutorials' } }], collapsed: true },
            { slug: 'sdk/packages', label: 'Packages' }, { slug: 'sdk/guides', label: 'Plugin development' },
            { slug: 'sdk/source', label: 'Source tour' }, { slug: 'sdk/reference', label: 'API reference' },
            { slug: 'sdk/reference/diagnostics', label: 'Diagnostics' },
          ],
        },
        {
          label: 'Client', collapsed: true,
          items: [
            { slug: 'client', label: 'Introduction' }, { slug: 'client/getting-started', label: 'Quickstart' },
            { label: 'Tutorials', items: [{ autogenerate: { directory: 'client/tutorials' } }], collapsed: true },
            { slug: 'client/packages', label: 'Packages' }, { slug: 'client/guides', label: 'Guides' },
            { slug: 'client/source', label: 'Source tour' }, 'client/troubleshooting',
            { slug: 'client/reference', label: 'API reference' }, { slug: 'client/reference/diagnostics', label: 'Diagnostics' },
          ],
        },
        {
          label: 'MCP', collapsed: true,
          items: [
            { slug: 'mcp', label: 'Introduction' }, { slug: 'mcp/getting-started', label: 'Install and connect' },
            { label: 'Tutorials', items: [{ autogenerate: { directory: 'mcp/tutorials' } }], collapsed: true },
            { slug: 'mcp/architecture', label: 'Architecture' }, { slug: 'mcp/source', label: 'Source tour' },
            { slug: 'mcp/troubleshooting', label: 'Troubleshooting' }, { slug: 'mcp/migration', label: 'Migration' },
            { slug: 'mcp/reference', label: 'Gateway reference' }, { slug: 'mcp/reference/tools', label: 'Tools' },
            { slug: 'mcp/reference/resources', label: 'Resources' }, { slug: 'mcp/reference/prompts', label: 'Prompts' },
          ],
        },
      ],
    }),
  ],
});
