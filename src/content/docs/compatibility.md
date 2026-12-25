---
title: Compatibility
description: Choose a plugin target, match the Cheat Engine host and understand which combinations have live evidence.
---

**Choose the .NET version your copy of Cheat Engine loads.** SDK 3 and Client 2 include both `net11.0` and `net10.0`. New Client projects default to .NET 11. The MCP 2.1.0 download requires a .NET 11 host.

## Choose a build

| Project | .NET 11 default | Staying on .NET 10 |
| --- | --- | --- |
| [SDK](/docs/sdk/getting-started/) | Target `net11.0` with SDK 11.0.101. | Use the same NuGet package, `net10.0` and SDK 10.0.401 or later in the 10.x line. |
| [Client](/docs/client/getting-started/) | Run `dotnet new ceplugin` with SDK 11.0.101. | Add `--framework net10.0`. Use C# 14 and SDK 10.0.405 for the tested .NET 10 toolchain. |
| [MCP](/docs/mcp/getting-started/) | Install the DLL and gateway together from the 2.1.0 ZIP. | [Build the .NET 10 pair from the 2.1.0 tag](/docs/mcp/getting-started/#build-from-source) with SDK 10.0.405. |

## Check the host

Use Cheat Engine 7.7 x64 on Windows with the managed `hostfxr` loader. Check the x64 .NET installation from PowerShell.

```powershell
dotnet --list-sdks
dotnet --list-runtimes
```

1. Open `ce.runtimeconfig.json` beside Cheat Engine's executable. Read `runtimeOptions.tfm` and the framework versions. This selection applies to **all managed plugins in that installation**. Installing another SDK leaves it unchanged.
2. Check for `Microsoft.NETCore.App`, `Microsoft.WindowsDesktop.App` and `Microsoft.AspNetCore.App`. All three must be installed for x64. For .NET 11 use **11.0.1 or a newer 11.0.x patch**. For .NET 10 use 10.0.x.
3. Match your plugin's target to the runtime. If the host must change, check your other plugins first, close Cheat Engine and preserve custom settings. Follow the [host configuration example](/docs/mcp/getting-started/#prepare-the-host), then restart.

The MCP gateway runs separately and includes its own runtime. Replacing the gateway alone cannot fix a plugin runtime mismatch.

## Upgrade an existing plugin

The package major and the runtime major can change independently. For a .NET 10 plugin, first keep `net10.0` and upgrade the packages. Update both [SDK lifecycle methods](/docs/sdk/guides/#upgrading-an-existing-plugin) if you derive from `CheatEnginePlugin`. Client plugin authors can keep their [Client hooks and module signatures](/docs/client/troubleshooting/#upgrading).

Build and test the complete output in a fresh directory, then try enable, disable and re-enable on an isolated host. Move to `net11.0` when the target installation is ready. Restore and review your lock file after each change.

## Published releases

| Project | Version | What to install or build against |
| --- | --- | --- |
| SDK | **3.0.0** | Reference [CheatEngine.SDK](https://www.nuget.org/packages/CheatEngine.SDK/3.0.0) directly to include generators and the native Lua bridge. |
| Client | **2.0.0** | Keep the seven [Client packages](/docs/client/packages/) on one version. A plugin needs direct Client and SDK references. The SDK range is `[3.0.0, 4.0.0)`. |
| MCP | **2.1.0** | Use the [Windows x64 ZIP and checksum](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.1.0) together. No separate Client or SDK installation is required. |

## What MCP bundles

MCP builds the SDK and Client from [pinned submodules](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.1.0/externals). The Client submodule points to the same SDK revision.

| Dependency | Revision used by MCP 2.1.0 |
| --- | --- |
| CheatEngine.SDK | [`4210547`](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/421054787390d54c710e0c12c16eb5252bad44ac) |
| CheatEngine.Client | [`1312d6a`](https://github.com/CheatEngineNet/CheatEngine.Client/tree/1312d6a2ddeb662176a0effabd1d682461084a2b) |

## Host evidence

The declared minimum is **7.7.0.10621 x64**. That build was unavailable for this release. Observations on **7.7.3.10978 x64** apply only to the combinations and scenarios tested. Treat an unrecorded host build as unverified, even if its version is newer.

- [SDK 3.0.0](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.0.0/CHANGELOG.md#qualification-waivers) records managed plugin loading, lifecycle and recovery checks on 7.7.3.10978. See the release-specific limits for native coverage.
- [Client 2.0.0](https://github.com/CheatEngineNet/CheatEngine.Client/tree/v2.0.0/tests/CheatEngine.Client.Tests/LiveQualification/Evidence) records 174 passing checks with SDK 3 and the .NET 11 plugin. The test could not force Windows to reuse a process ID. The .NET 10 build has separate compilation coverage. Check capabilities at runtime for your host.
- [MCP 2.1.0](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.1.0) passed an isolated two-instance smoke test on .NET 11. Listing 213 tools confirms discovery only. External symbol-source activation and six kernel or DBVM operations remain outside the verified live coverage.
