import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

// Namespace and tool-family pages share the navigation item for their index.
export const onRequest = defineRouteMiddleware(({ locals }) => {
  const { id, sidebar } = locals.starlightRoute;
  const [project, section, detail] = id.split('/');
  if (section !== 'reference' || !detail) return;
  const group = sidebar.find(entry => entry.type === 'group' && entry.label.toLowerCase() === project);
  if (group?.type !== 'group' || group.entries.some(item => item.type === 'link' && item.isCurrent)) return;
  const parent = detail.startsWith('tools-') ? 'tools/' : '';
  const href = `/docs/${project}/reference/${parent}`;
  const link = group.entries.find(item => item.type === 'link' && item.href === href);
  if (link?.type === 'link') {
    group.collapsed = false;
    link.attrs['aria-current'] = 'location';
  }
});
