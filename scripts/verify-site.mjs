import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const base = new URL('https://cheatenginenet.github.io/docs/');
const failures = new Set();
const documents = new Map();
const linkedPages = new Set();

function indexDirectory(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) indexDirectory(file);
    if (entry.isFile() && entry.name.endsWith('.html')) {
      const html = readFileSync(file, 'utf8');
      documents.set(file, {
        html,
        ids: new Set([...html.matchAll(/\sid="([^"]*)"/g)].map((match) => match[1])),
      });
    }
  }
}

function fileFor(url) {
  const local = resolve(dist, decodeURIComponent(url.pathname.slice(base.pathname.length)));
  if (local !== resolve(dist) && !local.startsWith(resolve(dist) + sep)) return;
  if (existsSync(local) && !statSync(local).isDirectory()) return local;
  const index = join(local, 'index.html');
  if (documents.has(index)) return index;
}

indexDirectory(dist);
for (const path of [
  '', 'learn/', 'compatibility/', 'releases/', 'sdk/', 'sdk/getting-started/', 'sdk/reference/',
  ...['sdk', 'client', 'mcp'].flatMap((key) => [key + '/tutorials/', key + '/source/']),
  'client/', 'client/getting-started/', 'client/reference/', 'mcp/', 'mcp/getting-started/',
  'mcp/reference/tools/', 'mcp/reference/resources/', 'mcp/reference/prompts/', 'pagefind/pagefind.js',
]) {
  if (!fileFor(new URL(path, base))) failures.add('Missing publication file: ' + base.pathname + path);
}

for (const [file, { html }] of documents) {
  const label = relative(dist, file).split(sep).join('/');
  const documentUrl = new URL(label.replace(/(^|\/)index\.html$/, '$1'), base);
  for (const [table] of html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/g)) {
    if (!table.includes('data-layout=') || /<td\b(?![^>]*data-label=)/.test(table)) {
      failures.add(label + ': missing responsive table labels');
    }
  }
  for (const match of html.matchAll(/<(?:a|link|script|img|source)\b[^>]*?\s(?:href|src)="([^"]*)"[^>]*>/g)) {
    // Pages serves 404.html as a fallback at the original request URL.
    if (label === '404.html' && /\srel="canonical"/.test(match[0])) continue;
    const href = match[1].replaceAll('&amp;', '&');
    if (!href || href === '#') continue;
    const url = new URL(href, documentUrl);
    if (url.origin !== base.origin) continue;
    if (!url.pathname.startsWith(base.pathname)) {
      failures.add(label + ': link escaped the Pages base path: ' + href);
      continue;
    }
    const target = fileFor(url);
    if (match[0].startsWith('<a ') && target && target !== file && documents.has(target)) {
      linkedPages.add(target);
    }
    if (!target) {
      failures.add(label + ': missing URL: ' + href);
    } else if (url.hash && documents.has(target) && !documents.get(target).ids.has(decodeURIComponent(url.hash.slice(1)))) {
      failures.add(label + ': missing anchor: ' + href);
    }
  }
}

for (const file of documents.keys()) {
  const label = relative(dist, file).split(sep).join('/');
  if (label !== '404.html' && label !== 'index.html' && !linkedPages.has(file)) {
    failures.add(label + ': no incoming link from another page');
  }
}

if (failures.size) {
  console.error([...failures].join('\n'));
  process.exitCode = 1;
} else {
  console.log('Verified ' + documents.size + ' HTML pages, incoming links, internal anchors, assets, and the search bundle under ' + base.pathname);
}
