# CheatEngineNet Docs

Documentation for [CheatEngine.SDK](https://github.com/CheatEngineNet/CheatEngine.SDK), [CheatEngine.Client](https://github.com/CheatEngineNet/CheatEngine.Client), and [CheatEngine.Mcp](https://github.com/CheatEngineNet/CheatEngine.Mcp). The published site is served at [cheatenginenet.github.io/docs/](https://cheatenginenet.github.io/docs/).

The site uses the [official transparent CheatEngineNet logo](https://github.com/CheatEngineNet/.github/blob/ed80529c92565b7c2a1cdd7a502ed3a42f3ab953/profile/assets/CheatEngineNet-Transparent.png), with smaller copies for the header and favicon. The light and dark themes use the new logo’s blue palette. Join the [C#eatEngine Discord](https://discord.gg/2xRrEEW7H) for project discussion.

The [learning paths](src/content/docs/learn.md) connect three courses. Start in [SDK](src/content/docs/sdk/tutorials/index.md), [Client](src/content/docs/client/tutorials/index.md) or [MCP](src/content/docs/mcp/tutorials/index.md). Each project also has a source tour explaining how to follow a call through the implementation and tests.

## Local development

Use the Node version in `.node-version`. The site uses Astro 7.5 and Starlight.

```powershell
$env:ASTRO_TELEMETRY_DISABLED = '1'
npm ci
npm run dev
```

Open the displayed local URL with `/docs/`. To validate the publication build and try search locally:

```powershell
npm run check
npm run build
npm run verify:site
npm run preview
```

## Add or check a lesson

1. Put the Markdown file in the project’s `tutorials/` directory, give it a title, description and `sidebar.order`, then link it from the course index. Use site paths under `/docs/`. The sidebar picks up the file automatically.
2. Keep complete plugin examples in `csharp` fences with one attributed plugin per block. A lesson can add one C# helper block starting with `// File: HelperName.cs`. The checker compiles that file alongside each plugin on the page. In a trusted checkout on Windows x64, run `npm run check:examples` with .NET SDK 11.0.101. This tests both published packages on .NET 11 and .NET 10. Optionally rerun it with `CHEATENGINE_CLIENT_PACKAGE_SOURCE` set to the absolute path of a fresh local Client feed to test the source-built Client libraries on both targets. It creates separate projects under `.cache/tutorials/`, compiles the quickstarts and lessons with warnings as errors, and runs the standalone practice counter with test input. It never loads a plugin or starts Cheat Engine.
3. Use `json` fences for MCP request parameters in the course and source tour. The reference sync checks tool names, required fields, parameter types, enum values, prompt arguments and resource paths against the pinned gateway catalogs. Runtime limits, host effects, actual values and live responses still need separate testing.
4. Run the normal site checks. The production build and link verifier need only the checked-in pages and Node dependencies. Example compilation and upstream synchronization are separate local checks.

## Track source changes

For work available only in source, add a separate section to [Releases](src/content/docs/releases.md). Link the relevant pull requests and name the required dependency revisions or submodules. Leave `upstream.json`, generated references and package-based examples on published versions. When a release ships, move the applicable instructions into its guides and remove the corresponding source note. If you remove the section, update the links on the SDK and Client landing pages.

## Update for a release

1. Update the version and release commit in `upstream.json`. Fetch the tag in the corresponding upstream checkout.
2. Restore the exact published SDK and Client NuGet packages with a .NET 11 project that references both package versions. The Client umbrella package restores the component packages. The SDK umbrella package contains its component assemblies.
3. Generate the references. With the three upstream repositories and this project checked out side by side, use `npm run sync:reference`. Pass `-- --sources C:/Coding --packages path/to/nuget/packages` to select another parent directory or NuGet cache.
4. Review the reference diff and version labels. Update the guides, compatibility table and release links. Check the MCP tag’s SDK and Client submodule commits against each other and the bundled revision table. Attribute live results and waivers to the exact releases that recorded them. Verify the setup examples against the new packages, then run the checks above.

The generator checks release tags and restored NuGet manifest identities against the pinned commits. Use a fresh cache if a local rehearsal package shares a release version. The identity check detects source mismatches. Verify trusted package signatures separately when preparing a release. For each .NET library it combines the tagged `PublicAPI.Shipped.txt` and `PublicAPI.Unshipped.txt` files, applies removal records, groups the result by namespace and type, and pairs the public surface with the package’s .NET 11 XML. Client diagnostic CECLIENT017 uses the major-version guard in the tagged Hosting targets. Check both API lists even for a stable release.

Edit namespace introductions in `scripts/namespace-guides.mjs` and MCP family guidance in `scripts/tool-guides.mjs`. Review new families, capability checks and effect notes alongside the gateway snapshots. Pages under each project’s `reference/` directory are regenerated and checked into Git so the site builds without separate source checkouts or NuGet credentials.

GitHub Actions runs the checks on pull requests and publishes successful builds from `main` to GitHub Pages.

## License

The site and its upstream reference material are available under the [MIT License](LICENSE).
