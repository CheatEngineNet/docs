# CheatEngineNet Docs

Documentation for [CheatEngine.SDK](https://github.com/CheatEngineNet/CheatEngine.SDK), [CheatEngine.Client](https://github.com/CheatEngineNet/CheatEngine.Client), and [CheatEngine.Mcp](https://github.com/CheatEngineNet/CheatEngine.Mcp). The published site is served at [cheatenginenet.github.io/docs/](https://cheatenginenet.github.io/docs/).

The site uses the [CheatEngineNet organization icon](https://github.com/CheatEngineNet/.github/blob/main/profile/assets/CheatEngineNet.png) in its header, home page, and favicon.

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

## Update for a release

1. Update the version and release commit in `upstream.json`. Fetch the tag in the corresponding upstream checkout.
2. Restore the exact published SDK and Client NuGet packages with a .NET 10 project that references both package versions. The Client umbrella package restores the component packages. The SDK umbrella package contains its component assemblies.
3. Generate the references. With the three upstream repositories and this project checked out side by side, use `npm run sync:reference`. Pass `-- --sources C:/Coding --packages path/to/nuget/packages` to select another parent directory or NuGet cache.
4. Review the reference diff and version labels. Update the guides, compatibility table, and release notes links. Verify the setup examples against the new packages, then run the checks above.

The generator checks the release tags against the pinned commits. It pairs public .NET signatures with shipped XML summaries, and it builds the MCP catalogs from the gateway contract snapshots. The reference pages are checked into Git so the site can build without separate source checkouts or NuGet credentials.

GitHub Actions runs the checks on pull requests and publishes successful builds from `main` to GitHub Pages.

## License

The site and its upstream reference material are available under the [MIT License](LICENSE).
