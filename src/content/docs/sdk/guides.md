---
title: "SDK plugin development"
description: "Work with plugin lifecycle, typed host capabilities, Lua ownership, diagnostics, and upgrades."
---

## Plugin lifecycle

Declare one constructible class marked with `[CheatEnginePlugin]`. Use a plugin namespace such as `GreetingPlugin` because `CESDK.CESDK` belongs to the generated entry point. Keep host calls in the enable phase. Constructors and field initializers run before the host attaches the Lua runtime. [Plugin lifecycle source](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/src/CheatEngine.SDK.Hosting/Plugin/CheatEnginePlugin.cs)

| Phase | Plugin responsibility |
| --- | --- |
| `OnEnable` | Create the resources needed by this enable, register callbacks, and keep their leases or owners. |
| Normal operation | Use the current `PluginContext` and honor the shutdown token. Ask the host for fresh observations when context changes. |
| `OnDisable` | Release per-enable resources while the runtime is attached. Expect the same plugin instance to be reused while the hosting assembly stays loaded. |
| Failed enable | Do synchronous cleanup for resources already created, then propagate the exception to the SDK's failure handler. |

If failed-enable cleanup must first close general dispatch admission, SDK 3.1.0 provides `BeginFailedEnableRollback()`. Call it directly from the `OnEnable` failure handler, outside nested `MainThread.Invoke` work, and rethrow after cleanup. The lifecycle callback keeps its inline cleanup path until it returns. [Rollback API](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/src/CheatEngine.SDK.Hosting/Plugin/CheatEnginePlugin.cs)

## Typed host integration

Start with the typed Engine and Hosting API for the capability you need. `RuntimeInfo` and `RuntimeCapabilities` describe facts observed in the active host and target context. Keep the target's architecture and configured pointer width separate from the plugin process width. [Engine capability model](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/src/CheatEngine.SDK.Engine/README.md#runtime-facts-and-target-backends)

| Working with… | Start with… |
| --- | --- |
| The host product name, runtime, or a target's capabilities | `RuntimeHostOperations`, `RuntimeObservations`, `RuntimeInfo` |
| Copied module, region, or symbol information | `EngineInspection` and its operation status values |
| Addresses and numeric values | `Address`, `HostAddress`, and `PointerSize` for their respective domains |
| A tool you created in Cheat Engine | The factory's `Owned<T>` result and the resource's release contract |
| An existing Cheat Engine object | A borrowed `CEObject` or typed wrapper scoped to its current runtime |
| Work that requires the host thread | The matching API's thread contract and `MainThread.Invoke` |

A borrowed handle stays owned by the host. An owner returned by a factory belongs to the plugin and should be released in the same live runtime. When an API returns a structured cleanup outcome, use it to identify release, refusal, or uncertainty before acting again. [Engine object and resource contracts](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/src/CheatEngine.SDK.Engine/README.md) · [Main-thread guide](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/samples/09-main-thread/README.md)

## Call Lua and manage references

Use `[LuaGlobal]` on a static partial method to call a known Lua function with typed arguments. Use `[LuaClass]`, `[LuaProperty]`, and `[LuaMethod]` for borrowed typed host objects. Use `[LuaFunction]` on a static method to expose C# to Lua. [Lua annotations and generated bindings](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/samples/api/README.md#generated-lua-bindings)

For a lower-level operation, acquire a short-lived `LuaRuntimeOperation` on the allowed thread and scope stack changes with `LuaFrame`. The operation owns admission until disposal. A `LuaState` is a borrowed view of the current stack, and a `LuaRef` belongs to the runtime identity that created it. Acquire a fresh operation for each unit of work. [Lua runtime and references](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/src/CheatEngine.SDK.Lua/README.md)

Generated Lua registrations reject an existing global by default. Keep the lease returned by `TryRegisterLuaFunctions` and release it during the same enable. Check `IsSuccess` and release a non-null lease even when registration reports failure. A stale lease leaves the replacement runtime alone. [Lua registration contract](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/src/CheatEngine.SDK.Lua/README.md)

## Diagnostics and logging

Use the identifier in the build output to find its rule page. `CESDK0xxx` covers plugin shape, `CESDK1xxx` covers runtime usage, and `CESDK2xxx` covers Lua binding declarations. `CESDK5xxx` marks experimental APIs whose qualification is still limited. [SDK diagnostic catalog](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/analyzers/docs/README.md)

The default `HostLog` sink sends output to the Windows debugger. Read it with a debugger or a debugger-output viewer. Startup failures reported by Cheat Engine can have more detail in the host log. `HostLog.Sink` and `HostLog.MinimumLevel` let you route and filter messages inside your plugin. [Logging and errors guide](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/samples/10-logging-and-errors/README.md)

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Build reports `CS9057` or skips the generator | Check the selected .NET SDK with `dotnet --version` from the plugin project. Check any `global.json` in its parent directories. |
| Build reports `CESDK0001` or `CESDK0002` | Keep one marked plugin class with a public parameterless constructor. |
| Build reports `CESDK2001` | Enable `AllowUnsafeBlocks` if you export a `[LuaFunction]`. |
| Build reports `CESDK9101` | Use the Windows x64 host and an x64-compatible `PlatformTarget`. |
| Build reports `CESDK9102` | Build the plugin as a framework-dependent .NET library. |
| Plugin fails to load | Check for the complete build output, [x64 .NET frameworks matching the plugin target](/docs/compatibility/#check-the-host), and the managed Cheat Engine 7.7 loader. Review debugger output. |
| Lua function registration fails | Check the registration result and give the Lua export a distinct name if an existing global already uses it. |
| A handle fails after re-enable | Acquire a new view or owner under the current runtime. Release the old owner's resources before disable. |

[Build and load diagnostics](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/src/CheatEngine.SDK/README.md) · [Host compatibility](/docs/compatibility/)

## Upgrading an existing plugin

**From SDK 3.0**, update your direct reference to `3.1.0` and rebuild. Keep your existing lifecycle signatures. If you also use Client, [align the Client and SDK packages](/docs/client/troubleshooting/#upgrading). Review probes that supplied partial file-version data. A missing packed version with a second non-nil value now reports a malformed response. An unreadable version resource can still yield no value.

**From SDK 2**, change both abstract methods on `CheatEnginePlugin`. Update the direct package reference to `3.1.0`. Import `CheatEngine.SDK.Hosting.Context` and pass the supplied argument to your existing setup and teardown helpers.

```csharp
protected override void OnEnable(PluginContext context) => Start(context);
protected override void OnDisable(PluginContext context) => Stop(context);
```

Here `Start` and `Stop` are your own helpers. The host passes the same context to both callbacks for one successful activation. A failed enable has no matching disable callback, so undo partial work before rethrowing. [Lifecycle lab](/docs/sdk/tutorials/lab-rollback/)

Build a fresh output directory with the matching dependencies and Lua bridge. Keep `net10.0` for a .NET 10 host. A binary compiled with parameterless overrides must be rebuilt even when its target framework stays the same. [SDK 3 migration guide](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/MIGRATION.md)

Verify enable, disable and re-enable on a disposable host. Read the [release evidence](/docs/compatibility/#host-evidence) before relying on a host-specific feature.
