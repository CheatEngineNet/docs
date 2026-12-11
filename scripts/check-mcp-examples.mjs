import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Check the schema vocabulary used by the pinned tools, without running a gateway or host.
function checkValue(value, schema, at) {
  if (schema.enum) assert.ok(schema.enum.includes(value), at + ' is outside the advertised choices');
  if (schema.type === 'array') {
    assert.ok(Array.isArray(value), at + ' must be an array');
    value.forEach((item, index) => checkValue(item, schema.items, at + '[' + index + ']'));
  } else if (schema.type === 'object') {
    assert.ok(value && typeof value === 'object' && !Array.isArray(value), at + ' must be an object');
    for (const key of schema.required ?? []) assert.ok(Object.hasOwn(value, key), at + ' needs ' + key);
    for (const [key, item] of Object.entries(value)) {
      assert.ok(Object.hasOwn(schema.properties, key), at + ' has unknown field ' + key);
      checkValue(item, schema.properties[key], at + '.' + key);
    }
  } else if (schema.type === 'integer') {
    assert.ok(Number.isInteger(value), at + ' must be an integer');
  } else {
    assert.equal(typeof value, schema.type, at);
  }
}

function matchesTemplate(uri, template, prompts) {
  const [path, query] = template.split('{?');
  const [actual, params] = uri.split('?');
  const parts = path.split('/');
  const supplied = actual.split('/');
  if (parts.length !== supplied.length || (params && !query)) return false;
  if (params && [...new URLSearchParams(params).keys()].some((key) => !query.slice(0, -1).split(',').includes(key))) return false;
  return parts.every((part, i) => {
    if (part === '{workflow}') return prompts.some((p) => p.name.replaceAll('_', '-') === supplied[i]);
    return part.startsWith('{') ? !!supplied[i] : part === supplied[i];
  });
}

export function checkMcpExamples(directory, tools, prompts, resources, templates) {
  let total = 0;
  for (const file of ['source.md', ...globSync('tutorials/*.md', { cwd: directory })]) {
    const markdown = readFileSync(join(directory, file), 'utf8');
    for (const block of markdown.matchAll(/^\x60{3}json[^\n]*\n([\s\S]*?)^\x60{3}/gm)) {
      const at = file + ':' + markdown.slice(0, block.index).split('\n').length;
      const { name, arguments: args, uri } = JSON.parse(block[1]);
      if (uri) {
        assert.ok(resources.some((item) => item.uri === uri) ||
          templates.some((item) => matchesTemplate(uri, item.uriTemplate, prompts)), at + ' unknown resource ' + uri);
      } else {
        const tool = tools.find((item) => item.name === name);
        const prompt = prompts.find((item) => item.name === name);
        assert.ok(tool || prompt, at + ' unknown name ' + name);
        const fields = prompt?.arguments ?? [];
        checkValue(args, tool?.inputSchema ?? {
          type: 'object',
          required: fields.filter((arg) => arg.required).map((arg) => arg.name),
          properties: Object.fromEntries(fields.map((arg) => [arg.name, { type: 'string' }])),
        }, at + ' ' + name);
      }
      total++;
    }
  }
  assert.ok(total, 'No MCP examples found');
  console.log('Checked ' + total + ' MCP JSON examples against the gateway catalog.');
}
