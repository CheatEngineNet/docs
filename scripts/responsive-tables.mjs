// Prefer natural breaks in qualified names, paths and identifiers. <wbr> leaves
// the text intact for copying, searching and the reference filters.
function markBreaks(node, ctx) {
  if (node.type !== 'text') {
    for (const child of node.children ?? []) markBreaks(child, ctx);
    return;
  }
  if (!/\S{12}/.test(node.value)) return;
  const parts = node.value.split(/(?<=\w[._:/\\=])(?=[a-zA-Z])|(?<=[a-z])(?=[A-Z][a-z])/);
  if (parts.length === 1) return;
  const content = [];
  for (const value of parts) {
    if (content.length) content.push({ type: 'element', tagName: 'wbr', properties: {}, children: [] });
    content.push({ type: 'text', value });
  }
  ctx.replaceNode(node, content);
}

// Keep the original headings and cells. Narrow layouts can repeat their labels
// without relying on client-side scripting or hand-written copies of each heading.
const labels = {
  name: 'table-labels',
  element: {
    filter: ['table'],
    visit(table, ctx) {
      const head = table.children.find(node => node.tagName === 'thead');
      const body = table.children.find(node => node.tagName === 'tbody');
      const headers = head?.children.find(node => node.tagName === 'tr')?.children.filter(node => node.tagName === 'th');
      if (!headers?.length || !body) return;

      const titles = headers.map(cell => ctx.textContent(cell).trim());
      const rows = body.children.filter(node => node.tagName === 'tr')
        .map(row => row.children.filter(node => node.tagName === 'td'));

      // Short counts and revision IDs fit alongside their labels even on a phone.
      let layout = 'columns';
      if (titles[0] === 'Project') layout = titles[1] === 'Version' ? 'project' : 'comparison';
      else if (titles.length === 2) {
        layout = rows.every(([, value]) => value && /^\S{1,10}$/.test(ctx.textContent(value).trim())) ? 'compact' : 'pair';
      }
      ctx.setProperty(table, 'data-layout', layout);
      for (const header of headers) ctx.setProperty(header, 'scope', 'col');
      for (const cells of rows) {
        cells.forEach((cell, index) => {
          if (titles[index]) ctx.setProperty(cell, 'data-label', titles[index]);
          markBreaks(cell, ctx);
        });
      }
    },
  },
};

export const responsiveTables = {
  name: 'responsive-tables',
  hooks: {
    'astro:config:setup'({ config }) {
      config.markdown.processor.options.hastPlugins.push(labels);
    },
  },
};
