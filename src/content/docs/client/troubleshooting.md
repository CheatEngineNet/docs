---
title: Client troubleshooting
description: Diagnose Client package and build failures, plugin activation errors, and changes between Client releases.
---

## Restore and build

| Symptom | What to check |
| --- | --- |
| `CECLIENT001` or `CECLIENT002` | Add direct references to `CheatEngine.SDK` and `CheatEngine.Client` in the plugin project. |
| `CECLIENT003` or `CECLIENT004` | Keep one `[CheatEnginePlugin]` class derived from `CheatEngineClientPlugin` in the assembly. |
| `CECLIENT005`, `CECLIENT006`, or `CECLIENT007` | Use `net11.0` with C# 15 or `net10.0` with C# 14. Set `PlatformTarget` to `x64` or `AnyCPU`. |
| `CECLIENT008` | Keep SDK entry-point generation enabled for the template’s normal managed bootstrap. |
| `CECLIENT017` or `NU1605` | Client 2.0.0 requires `CheatEngine.SDK` in `[3.0.0, 4.0.0)`. Keep all explicit Client references on one Client version. |
| `CS9057` or missing Client Lua generated code | Use SDK 11.0.101 for `net11.0` or 10.0.405 or later in the 10.x line for `net10.0`. |
| `NU1004` after a .NET SDK update | Check `dotnet --version` and your `global.json`. The template lock file also records the SDK-supplied ILLink task version. |

For an intended SDK or package update, restore with `dotnet restore --force-evaluate`, review the changed `packages.lock.json`, and use `dotnet restore --locked-mode` for subsequent builds. See [Compatibility](/docs/compatibility/) for the difference between the plugin compiler requirement and the exact SDK pin for upstream builds. [Build diagnostics](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Hosting/README.md#build-diagnostics) · [Template restore guidance](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Templates/README.md#create-a-plugin)

For a published project, check `dotnet nuget list source` and confirm that NuGet.org is available. If you rehearsed local packages, remove the temporary source from your project and use a fresh package cache before validating the published versions.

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

For a case involving ambiguous or partial host effects, keep the `Kind` and `HostEffect` along with the activation epoch. Inspect the state before deciding to repeat the operation. [Hosting diagnostics](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Hosting/README.md#cleanup-diagnostics-and-redaction) · [Failure and cancellation contract](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Abstractions/README.md#failure-exception-and-cancellation-contract)

## Upgrading

**Rebuild the plugin and its modules together.** Client 2 uses SDK 3. The old binary cannot satisfy the new SDK lifecycle contract. Back up the entire working deployment before changing it.

1. Update every explicit Client package to `2.0.0`. Keep the two direct references shown below in your plugin project. SDK supplies the generated entry point and Lua bridge.
2. Keep `Configure`, `OnClientEnabled`, `OnClientDisabling` and module signatures. Client Hosting handles the new SDK overrides. If you also ship a raw SDK plugin, [update its lifecycle callbacks](/docs/sdk/guides/#upgrading-an-existing-plugin).
3. Match explicit Microsoft.Extensions references to your target. The published template uses version 11.0.1 on `net11.0` and 10.0.16 on `net10.0`.
4. Restore the intended graph, review the lock-file diff and rebuild into a clean output folder. During a controlled test, confirm that enable and disable each run once, then re-enable and check that services are fresh.

```xml
<ItemGroup>
  <PackageReference Include="CheatEngine.Client" Version="2.0.0" />
  <PackageReference Include="CheatEngine.SDK" Version="3.0.0" />
</ItemGroup>
```

```powershell
dotnet restore --force-evaluate
dotnet restore --locked-mode
dotnet build -c Release --no-restore
```

Keep the complete output folder together. Disable the old plugin and close the host before deploying. A managed assembly can remain loaded until Cheat Engine exits. [Client migration guide](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/MIGRATION.md) · [Host evidence](/docs/compatibility/#host-evidence)
