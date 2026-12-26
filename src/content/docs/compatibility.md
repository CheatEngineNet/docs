---
title: Compatibility
description: Choose a plugin target, match the Cheat Engine host and understand which combinations have live evidence.
---

**Choose the .NET version your copy of Cheat Engine loads.** SDK 3 and Client 2 include both `net11.0` and `net10.0`. New Client projects default to .NET 11. The MCP 2.2.0 download requires a .NET 11 host.

## Choose a build

| Project | .NET 11 default | Staying on .NET 10 |
| --- | --- | --- |
| [SDK](/docs/sdk/getting-started/) | Target `net11.0` with SDK 11.0.101. | Use the same NuGet package, `net10.0` and SDK 10.0.401 or later in the 10.x line. |
| [Client](/docs/client/getting-started/) | Run `dotnet new ceplugin` with SDK 11.0.101. | Add `--framework net10.0`. Use C# 14 and SDK 10.0.405 for the tested .NET 10 toolchain. |
| [MCP](/docs/mcp/getting-started/) | Install the DLL and gateway together from the 2.2.0 ZIP. | [Build the .NET 10 pair from the 2.2.0 tag](/docs/mcp/getting-started/#build-from-source) with SDK 10.0.405. |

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
| SDK | **3.1.0** | Reference [CheatEngine.SDK](https://www.nuget.org/packages/CheatEngine.SDK/3.1.0) directly to include generators and the native Lua bridge. |
| Client | **2.1.0** | Keep the seven [Client packages](/docs/client/packages/) on one version. A plugin needs direct Client and SDK references. The SDK range is `[3.1.0, 4.0.0)`. |
| MCP | **2.2.0** | Use the [Windows x64 ZIP and checksum](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.2.0) together. No separate Client or SDK installation is required. |

## What MCP bundles

MCP builds the SDK and Client from [pinned submodules](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.2.0/externals). The Client submodule points to the same SDK revision.

| Dependency | Revision used by MCP 2.2.0 |
| --- | --- |
| CheatEngine.SDK | [`897164b`](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/897164b293c135a57e315a42d0c6aa6d07d98cb9) |
| CheatEngine.Client | [`ba349fa`](https://github.com/CheatEngineNet/CheatEngine.Client/tree/ba349fa02fb4b3ab33953b9576d929fd11a0066e) |

## Host evidence

The declared minimum is **7.7.0.10621 x64**. Qualification depends on the exact build, runtime, plugin and scenario. Check the release notes for the versions you deploy. A version match alone cannot establish that a feature works.

### SDK rehearsal

The [SDK 3.1.0 rehearsal](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/CHANGELOG.md#qualification) passed 4,401 Release tests, including .NET 11 and .NET 10 consumers. On **7.7.3.10978 x64**, the [two-field fixture](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/tests/CheatEngine.SDK.LivePlugin/README.md#verify-structure-inspection) verified structure paging and cleanup in Windows Sandbox with .NET 11.0.1 and .NET 10.0.15.

Seven additional .NET 11 checks on private host copies covered lifecycle recovery, nested disable, names and plugin coexistence. The minimum host was unavailable. The [release waivers](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/CHANGELOG.md#qualification-waivers) identify unverified native behavior and the rollback case covered only by managed tests.

### Client rehearsal

[Client 2.1.0 with SDK 3.1.0](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/tests/CheatEngine.Client.Tests/LiveQualification/Evidence/summary.json) completed seven sessions on **7.7.3.10978 x64 with .NET 11**, including both S5 load orders. The [redacted results](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/tests/CheatEngine.Client.Tests/LiveQualification/Evidence/receipts.jsonl) record **179 passes, zero failures and one check that could not run**.

- Q57 qualified [structure inspection](/docs/client/tutorials/lab-structures/) for that combination. It covered the catalog, first and last field pages, an empty end page and cleanup.
- Q30.a passed. Q30.b could not run because Windows did not reuse a process ID on demand. The minimum host was unavailable.
- The [waivers and development checks](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/tests/CheatEngine.Client.Tests/LiveQualification/Evidence/WAIVERS.md) document separate structure and scan paging checks on .NET 11.0.1 and .NET 10.0.15. Those private builds do not qualify the .NET 10 release. Value scanning remains experimental.

### MCP coverage

The [MCP 2.2.0 release files](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.2.0) passed an offline smoke test on **7.7.3.10978 x64 with .NET 11.0.1**. The gateway discovered one instance, both components reported `2.2.0.0` and the tool index was readable.

The test did not exercise every tool. The [release notes](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/CHANGELOG.md#220) list the minimum host and full tool catalog as unverified. Check the [native checklist](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/TODO.md) for individual scenarios.

### Earlier release results

These observations concern prior releases on **7.7.3.10978 x64**. The minimum build was unavailable for those checks. They do not qualify the current packages.

- [SDK 3.0.0](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.0.0/CHANGELOG.md#qualification-waivers) records managed plugin loading, lifecycle and recovery checks on 7.7.3.10978. See the release-specific limits for native coverage.
- [Client 2.0.0](https://github.com/CheatEngineNet/CheatEngine.Client/tree/v2.0.0/tests/CheatEngine.Client.Tests/LiveQualification/Evidence) records 174 passing checks with SDK 3 and the .NET 11 plugin. The test could not force Windows to reuse a process ID. The .NET 10 build has separate compilation coverage. Check capabilities at runtime for your host.
- [MCP 2.1.0](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.1.0) passed an isolated two-instance smoke test on .NET 11. Listing 213 tools confirms discovery only. External symbol-source activation and six kernel or DBVM operations remain outside the verified live coverage.
