---
title: Compatibility
description: Supported Windows, Cheat Engine, .NET, and package combinations across the three projects.
---

**SDK, Client and MCP now build with .NET 11 by default.** Each repository pins .NET SDK `11.0.101` on its `main` branch. Use Windows x64 and a managed Cheat Engine 7.7 x64 host. If you already have a plugin or downloaded a ZIP, check which build you have before changing the host.

## Choose a build

| Project | .NET 11 default | Staying on .NET 10 |
| --- | --- | --- |
| [SDK](/docs/sdk/getting-started/) | Create a `net11.0` class library. The source-built package contains both sets of assemblies. | Keep `net10.0`. NuGet selects the matching assemblies. |
| [Client](/docs/client/getting-started/) | The template built from source creates a `net11.0` plugin. | Pass `--framework net10.0` to the new template, or use the published 1.2.0 template. |
| [MCP](/docs/mcp/getting-started/) | The plugin, libraries and standalone gateway target .NET 11, including the Release ZIP. | Build the [compatibility bundle](/docs/mcp/getting-started/#build-from-source) or use the published 2.0.0 ZIP. |

The SDK compiles a project. Its target framework determines which assemblies NuGet selects. Cheat Engine chooses the runtime for every managed plugin it loads. Installing a newer SDK alone leaves that selection unchanged.

## Check the host

Run these commands in PowerShell from the project folder. The first shows the selected build SDK. The second lists the installed runtimes.

```powershell
dotnet --version
dotnet --list-runtimes
```

For a .NET 11 plugin, look for **11.0.1 or a newer 11.0.x patch** in the x64 entries for `Microsoft.NETCore.App`, `Microsoft.WindowsDesktop.App` and `Microsoft.AspNetCore.App`. Check that `ce.runtimeconfig.json` beside Cheat Engine selects `net11.0` and version `11.0.0` for all three frameworks. With `LatestMinor`, the host can select the installed 11.0.1 patch from that baseline. For a .NET 10 host use `net10.0`, `10.0.0` and the 10.0.x runtimes together.

[See the complete runtime configuration](/docs/mcp/getting-started/#prepare-the-host). Close Cheat Engine before editing it. Review other managed plugins first because the change affects the whole installation. The self-contained MCP gateway runs separately.

## Upgrade an existing plugin

1. Keep the current target while updating packages. Build with `dotnet build -c Release -warnaserror` to catch new warnings, then run your tests. Keep all Client packages on the same version.
2. Check the XML documentation in IntelliSense. The SDK and Client libraries built from source include documentation for both targets. The .NET 11 change adds no deprecations. Existing SDK diagnostic [CESDK7001](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/main/analyzers/docs/CESDK7001.md) flags `PointerSize.FromArchitecture`. Use `TargetArchitectureObservation.ConfiguredPointerSize` for the configured width or `TargetArchitectureObservation.Bitness` for target bitness. Client's [experimental APIs](https://github.com/CheatEngineNet/CheatEngine.Client/blob/main/README.md#versioning-and-compatibility) require a separate opt-in.
3. When you are ready to move the host, change the project target to `net11.0`, restore again and review any lock file changes. Build and test the complete output in a separate host installation first. Keep the working .NET 10 output and its matching host settings available until all plugins load and disable cleanly.

## Published releases

The versions below predate the change on `main`. The reference pages describe these exact packages and ZIP.

| Project | Version | Requirements |
| --- | --- | --- |
| SDK | **2.0.2** | Cheat Engine 7.7 x64 with the managed host, the .NET 10 x64 runtime frameworks, and .NET SDK 10.0.401 or later to build a plugin. |
| Client | **1.2.0** | The same managed host and runtimes. Use .NET SDK 10.0.402 or later for the Client generator. Keep Client packages on one version. Client 1.2.x requires SDK 2.0.2 or newer in the 2.x line. |
| MCP | **2.0.0** | Cheat Engine 7.7 x64 and the .NET 10 x64 runtime frameworks for the plugin. Install the plugin and standalone gateway from the same ZIP. |

[SDK requirements](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/README.md#requirements) · [Client requirements](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/README.md#requirements) · [MCP host requirements](/docs/mcp/getting-started/)

## What MCP bundles

The [MCP submodules](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/main/externals) pin exact commits. The .NET 11 migration uses [SDK `5eaa825`](https://github.com/CheatEngineNet/CheatEngine.SDK/commit/5eaa825132fdaece6290af5461eb8a9675300b82) and [Client `98debba`](https://github.com/CheatEngineNet/CheatEngine.Client/commit/98debbaf7a2209cd1f9baf15459fb4932ca44b20). Client points to the same SDK commit. Clone recursively to use the revisions recorded by your checkout.

MCP 2.0.0 builds against these exact source revisions. Use the versions in the table above when you consume SDK or Client as a separate NuGet package.

| Dependency | Revision used by MCP 2.0.0 |
| --- | --- |
| CheatEngine.SDK | [`7eafbda`](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/7eafbdaed74cad7fc6520ca3c1dd67c9a25bd68b) |
| CheatEngine.Client | [`22def3c`](https://github.com/CheatEngineNet/CheatEngine.Client/tree/22def3cae2e1324d3b8818ec7601aecd5a552556) |

## Host evidence

The [MCP .NET 11 build](https://github.com/CheatEngineNet/CheatEngine.Mcp/pull/62) passed a startup test on **Cheat Engine 7.7.3.10978 x64** with .NET **11.0.1**. The test loaded the Release plugin in two isolated instances and checked that the gateway kept serving the remaining instance after one closed. The older **7.7.0.10621** build was unavailable for this test.

Declared requirements describe the intended platform. Exact-host evidence applies to the host build and scenarios recorded in each project's release.

- SDK 2.0.2 reports live rehearsal checks on Cheat Engine **7.7.3.10978** x64 and a release waiver for the minimum **7.7.0.10621** profile. [SDK release notes](https://github.com/CheatEngineNet/CheatEngine.SDK/releases/tag/v2.0.2)
- Client 1.2.0 records release-only waivers for specific checks. Its full Client sessions and the minimum **7.7.0.10621** profile remain unqualified for the published combination. Check capabilities inside the host before relying on them. [Client release notes](https://github.com/CheatEngineNet/CheatEngine.Client/releases/tag/v1.2.0)
- MCP 2.0.0 documents the qualification scope per feature. Native qualification of six optional kernel operations was deferred for 2.0. [MCP qualification report](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/docs/qualification/all-tools/README.md#accepted-20-qualification-limit)
