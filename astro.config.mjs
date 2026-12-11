import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://cheatenginenet.github.io',
  base: '/docs',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'CheatEngineNet Docs',
      description: 'Guides and reference for CheatEngine.SDK, CheatEngine.Client, and CheatEngine.Mcp.',
      favicon: '/favicon.png',
      logo: { src: './src/assets/cheatenginenet-mark.png', alt: '' },
      customCss: ['./src/styles/docs.css'],
      social: [{ icon: 'github', label: 'GitHub organization', href: 'https://github.com/CheatEngineNet' }],
      editLink: { baseUrl: 'https://github.com/CheatEngineNet/docs/edit/main/' },
      sidebar: [
        { label: 'Overview', items: [{ label: 'Choose a project', slug: '' }, 'compatibility', 'releases'] },
        { label: 'SDK', items: ['sdk', 'sdk/getting-started', 'sdk/packages', 'sdk/guides', 'sdk/reference', 'sdk/reference/diagnostics'] },
        { label: 'Client', items: ['client', 'client/getting-started', 'client/packages', 'client/guides', 'client/troubleshooting', 'client/reference', 'client/reference/diagnostics'] },
        { label: 'MCP', items: ['mcp', 'mcp/getting-started', 'mcp/architecture', 'mcp/troubleshooting', 'mcp/migration', 'mcp/reference', 'mcp/reference/tools', 'mcp/reference/resources', 'mcp/reference/prompts'] },
      ],
    }),
  ],
});
