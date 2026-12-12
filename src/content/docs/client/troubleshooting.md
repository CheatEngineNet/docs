---
title: Client troubleshooting
description: Diagnose Client package and build failures, plugin activation errors, and changes between Client releases.
---

## Restore and build

| Symptom | What to check |
| --- | --- |
| `CECLIENT001` or `CECLIENT002` | Add direct references to `CheatEngine.SDK` and `CheatEngine.Client` in the plugin project. |
| `CECLIENT003` or `CECLIENT004` | Keep one `[CheatEnginePlugin]` class derived from `CheatEngineClientPlugin` in the assembly. |
| `CECLIENT005`, `CECLIENT006`, or `CECLIENT007` | Set `TargetFramework` to `net11.0` with the source packages or `net10.0` with either package set, `LangVersion` to `14.0`, and `PlatformTarget` to `x64` or `AnyCPU`. |
| `CECLIENT008` | Keep SDK entry-point generation enabled for the template’s normal managed bootstrap. |
| `CECLIENT017` or `NU1605` | Client 1.2.x requires `CheatEngine.SDK` in `[2.0.2, 3.0.0)`. Keep all explicit Client references on one Client version. |
| `CS9057` or missing Client Lua generated code | Use SDK 11.0.101 for `net11.0` or 10.0.402 or later in the 10.x line for `net10.0`. |
| `NU1004` after a .NET SDK update | Check `dotnet --version` and your `global.json`. The template lock file also records the SDK-supplied ILLink task version. |

For an intended SDK or package update, restore with `dotnet restore --force-evaluate`, review the changed `packages.lock.json`, and use `dotnet restore --locked-mode` for subsequent builds. See [Compatibility](/docs/compatibility/) for the difference between the plugin compiler requirement and the exact SDK pin for upstream builds. [Build diagnostics](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/libs/CheatEngine.Client.Hosting/README.md#build-diagnostics) · [Template restore guidance](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/templates/CheatEngine.Client.Templates/README.md#create-a-plugin)

If NuGet cannot find a source-built version, restore from both [your local feed](/docs/client/getting-started/#build-the-net-11-template) and NuGet.org. Check that the generated project references the version you packed.

## Load and activate

| Symptom | What to check |
| --- | --- |
| Cheat Engine cannot load the plugin | Check the x64 managed .NET host and keep the complete managed output together, including the plugin’s two manifests and `cheatengine-sdk-lua-bridge.dll`. |
| No messages reach the log | Register a provider through `builder.Logging`. For the SDK host log provider, watch the Cheat Engine process’s Windows debug output and check the log level. |
| An option fails during enable | Check the option names and values. Load optional files relative to `builder.PluginDirectory`, then disable and enable to apply changes. |
| A generated Lua global is already defined | Give the export a unique name. Generated registration preserves the existing owner. |
| An operation reports an expired activation | Resolve the Client again on the next `OnEnabled`. Discard data and leases bound to the stopped activation. |
| A capability reports `Unknown` or a refusal | Inspect `ClientCapabilityAvailability.Evidence` and log event `1001` at Debug for the refusing gate. Host facts, release qualification, and app policy contribute separate evidence. |
| Event `8` reports an external Lua state reset | On your test host, disable and re-enable to acquire a fresh activation. Inspect release outcomes if the previous activation reported incomplete cleanup. |

For a case involving ambiguous or partial host effects, keep the `Kind` and `HostEffect` along with the activation epoch. Inspect the state before deciding to repeat the operation. [Hosting diagnostics](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/libs/CheatEngine.Client.Hosting/README.md#cleanup-diagnostics-and-redaction) · [Failure and cancellation contract](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/libs/CheatEngine.Client.Abstractions/README.md#failure-exception-and-cancellation-contract)

## Upgrading

**From 1.1.x to 1.2.0.** Update Client packages together, keep a direct SDK reference of at least `2.0.2` and below `3.0.0`, and review the 10.0.16 floors for Microsoft.Extensions dependencies. Check any locked restore. Plugin modules can opt in to `ICheatEngineClientResourceCleanup` or `ICheatEngineClientModuleDeactivationNotification`. `CheatEngineRuntimeVersionInfo.MatchesQualifiedCheatEngineBaseline` checks all four host version components. Match the rest of the qualification evidence to the exact host and package tuple. [Client 1.2.0 changes](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/CHANGELOG.md#120---2026-12-10)

**From 1.0.x.** Include the 1.1 changes in the upgrade review. If you use generated Lua operations, 1.1 introduced `LuaOptional<T>` for supported optional inputs and one supported trailing optional output. Review omitted, explicit `nil`, and present values as separate cases when adopting these overloads. [Client 1.1.0 changes](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/CHANGELOG.md#110---2026-10-16)

**From a pre-release source build.** Start from the maintained `ceplugin` template. The first public NuGet release, 1.0.0, introduced the supported package graph and activation-scoped contracts. Review the 1.0.0 migration notes for renamed and removed surfaces before porting application code. [Client 1.0.0 changes](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/CHANGELOG.md#100---2026-09-25)

When upgrading an upstream source checkout, initialize its SDK submodule and use its pinned `global.json` and source lock files. The release packaging workflow uses the separately published SDK dependency. [Maintainer SDK dependency workflow](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/CONTRIBUTING.md#updating-the-sdk-dependency)
