import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const docs = join(root, 'src', 'content', 'docs');
const build = join(root, '.cache', 'tutorials');
const pins = JSON.parse(readFileSync(join(root, 'upstream.json'), 'utf8'));
const clientFeed = process.env.CHEATENGINE_CLIENT_PACKAGE_SOURCE;
let clientVersion = pins.client.version;
if (clientFeed) {
  const packages = globSync('CheatEngine.Client.[0-9]*.nupkg', { cwd: clientFeed });
  assert.equal(packages.length, 1, 'Expected one source-built Client umbrella package');
  clientVersion = packages[0].slice('CheatEngine.Client.'.length, -'.nupkg'.length);
}
const projects = [];
for (const key of ['sdk', 'client']) {
  for (const page of ['getting-started.md', ...globSync('tutorials/*.md', { cwd: join(docs, key) })]) {
    const markdown = readFileSync(join(docs, key, page), 'utf8');
    let index = 0;
    const blocks = Array.from(markdown.matchAll(/^\x60{3}csharp[^\n]*\n([\s\S]*?)^\x60{3}/gm), ([, source]) => source);
    const helpers = blocks.filter((source) => /^\/\/ File: \w+\.cs\r?\n/.test(source) && !source.includes('[CheatEnginePlugin('));
    assert.ok(helpers.length <= 1, 'Expected at most one companion file in ' + page);
    for (const source of blocks) {
      if (!source.includes('[CheatEnginePlugin(')) continue;
      const name = key + '-' + basename(page, '.md') + '-' + ++index;
      const directory = join(build, name);
      mkdirSync(directory, { recursive: true });
      const project = name + '.csproj';
      writeFileSync(join(directory, 'Plugin.cs'), source);
      writeFileSync(join(directory, 'Companion.cs'), helpers[0] ?? '');
      writeFileSync(join(directory, project), [
        '<Project Sdk="Microsoft.NET.Sdk">',
        '  <PropertyGroup>',
        '    <TargetFrameworks>net11.0;net10.0</TargetFrameworks>',
        '    <LangVersion Condition="\'$(TargetFramework)\' == \'net10.0\'">14.0</LangVersion>',
        '    <Nullable>enable</Nullable>',
        '    <ImplicitUsings>enable</ImplicitUsings>',
        '    <PlatformTarget>x64</PlatformTarget>',
        '    <AllowUnsafeBlocks>true</AllowUnsafeBlocks>',
        key === 'client' && '    <CheatEngineClientPluginProject>true</CheatEngineClientPluginProject>',
        '  </PropertyGroup>',
        '  <ItemGroup>',
        '    <PackageReference Include="CheatEngine.SDK" Version="[' + pins.sdk.version + ']" />',
        key === 'client' && '    <PackageReference Include="CheatEngine.Client" Version="[' + clientVersion + ']" />',
        key === 'client' && '    <PackageReference Include="Microsoft.Extensions.Configuration.Json" Version="11.0.1" />',
        key === 'client' && '    <PackageReference Update="Microsoft.Extensions.Configuration.Json" Version="10.0.16" Condition="\'$(TargetFramework)\' == \'net10.0\'" />',
        '  </ItemGroup>',
        '</Project>',
      ].filter(Boolean).join('\n'));
      projects.push('  <Project Path="' + name + '/' + project + '" />');
    }
    if (helpers.length && !index) throw new Error('Missing plugin for companion file in ' + page);
    if (!index && page === 'getting-started.md') throw new Error('Missing ' + key + ' quickstart plugin');
  }
}
const counter = join(build, 'MyDemo');
mkdirSync(counter, { recursive: true });
const program = readFileSync(join(docs, 'learn.md'), 'utf8').match(/^\x60{3}csharp\r?\n([\s\S]*?)^\x60{3}/m);
assert.ok(program, 'Missing practice counter');
writeFileSync(join(counter, 'Program.cs'), program[1]);
writeFileSync(join(counter, 'MyDemo.csproj'), [
  '<Project Sdk="Microsoft.NET.Sdk">',
  '  <PropertyGroup>',
  '    <OutputType>Exe</OutputType>',
  '    <TargetFramework>net11.0</TargetFramework>',
  '    <ImplicitUsings>enable</ImplicitUsings>',
  '    <Nullable>enable</Nullable>',
  '  </PropertyGroup>',
  '</Project>',
].join('\n'));
writeFileSync(join(build, 'Tutorials.slnx'), ['<Solution>', ...projects, '  <Project Path="MyDemo/MyDemo.csproj" />', '</Solution>'].join('\n'));
execFileSync('dotnet', [
  'build', 'Tutorials.slnx', '-c', 'Release', '--nologo', '-warnaserror',
  ...(clientFeed ? ['-p:RestoreAdditionalProjectSources=' + resolve(clientFeed)] : []),
], {
  cwd: build, stdio: 'inherit',
});
const output = execFileSync('dotnet', [join(counter, 'bin', 'Release', 'net11.0', 'MyDemo.dll')], {
  input: '\nq\n', timeout: 10000, encoding: 'utf8',
});
assert.deepEqual(output.match(/Counter = \d+/g), ['Counter = 100', 'Counter = 101']);
console.log('Compiled ' + projects.length + ' plugins and ran the counter from 100 to 101. No Cheat Engine host was started.');
