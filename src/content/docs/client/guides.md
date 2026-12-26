---
title: Client guides
description: Work with activation modules, runtime capabilities, typed failures, diagnostic events, and generated Lua bindings.
---

## Compose the plugin

Derive the attributed plugin class from `CheatEngineClientPlugin` and keep a public parameterless constructor. In `Configure`, use `builder.Services` for application dependencies, `builder.Client` for Client modules and options, `builder.Logging` for providers, and `builder.Configuration` for settings. Resolve any configuration files shipped with the plugin against `builder.PluginDirectory` and set `reloadOnChange: false`. Hosting validates the configuration on each enable. [Hosting composition](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Hosting/README.md#composition-lifetime-and-di-ownership) · [Client options](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Extensions.DependencyInjection/README.md#provider-and-scope-contract)

Register modules with `builder.Client.AddModule<T>()`. Each enable creates a provider, its activation scope, and an `ICheatEngineClient`. Modules receive that client in `OnEnabled` and run in registration order. `OnClientEnabled` runs after the modules have started. Leave calls to Cheat Engine until these callbacks, when the SDK context is available. [Plugin lifecycle](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/README.md#the-plugin-lifecycle)

## Work inside the activation

Use the client from the current `Epoch`. `Stopping` signals when that activation begins to end. Discard client services, requests bound to a target, and leases when the activation ends, then obtain fresh ones on the next enable. Calls are synchronous. Client-managed calls dispatch host work to the Cheat Engine thread, so keep work on that thread short and avoid waiting there for a worker that needs to call back into the Client. [Plugin lifecycle](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/README.md#the-plugin-lifecycle)

On disable, Hosting stops ordinary admission, calls `OnClientDisabling`, then calls the modules’ `OnDisabling` methods in reverse order. A module can implement `ICheatEngineClientModuleDeactivationNotification.OnDeactivated` to finalize its existing state and `ICheatEngineClientResourceCleanup.OnReleasingResources` to release resources before Hosting drains Client-owned resources. Hosting then disposes the scope, provider, and configuration. Let DI dispose dependencies it created. [Hosting cleanup stages](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Hosting/README.md#cleanup-diagnostics-and-redaction)

For resources you finish using during an active session, inspect `ICheatEngineLease.Release()` when the outcome matters. It returns a `LeaseReleaseOutcome` with completion, retry, or manual recovery information. `Dispose()` attempts release and discards the outcome. A lease tied to one target stays tied to that target. [Lease outcomes](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Abstractions/README.md#leases-and-release-outcomes)

## Use runtime facts and capabilities

| Need | Entry point |
| --- | --- |
| Read runtime version and platform facts | `client.Runtime.TryGetSnapshot(out snapshot, out failure)`. Missing facts remain unknown in the snapshot. |
| Inspect capability evidence | `client.Runtime.TryGetClientCapability(id, out availability, out failure)`. Inspect `availability.State` and `availability.Evidence`. |
| Work with Cheat Engine’s current process selection | `client.Processes`. Treat the selection as shared state and reacquire facts after a target change. |
| Query the local OS process catalog | `client.Processes.TryGetLocalProcesses`. It reads the local OS catalog independently of activation and Cheat Engine’s selected target. |
| Work with typed requests, read-only inspection, and Address List snapshots | Find contracts for `Memory`, `Inspection`, and `Tables` in the [API reference](/docs/client/reference/). |
| Observe a record's cached readability and activation time | Inject `ITableDetailsClient` and [read a diagnostics snapshot](/docs/client/tutorials/lab-tables/#interpret-the-record-diagnostics). |
| Receive timers, hotkeys or record events | Inject `IPluginEventsClient` and [own each subscription in the activation](/docs/client/tutorials/lab-events/). |
| Inspect symbols, instructions and current debugger state | Use [`IInspectionDetailsClient`](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/INSPECTION-DETAILS.md) for status or [`IInstructionDetailsClient`](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/INSTRUCTION-DETAILS.md) for copied instruction fields. |
| Read host diagnostics or disassembler annotations | Resolve `IHostDiagnosticsClient` or `IAssemblyCommentClient` through constructor injection. [Service examples](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/CLIENT-GUIDE.md#edit-a-disassembler-comment) |
| Track progress on a value scan | Read [`IValueScanDetailsSession`](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/VALUE-SCAN-RESULTS.md) on an owned session. This API remains experimental. |

The capability result accounts for implementation, SDK package, host, qualification, policy, and activation lifetime evidence. For an optional feature, use its observation to decide whether to offer it in the current activation. A released API can be present while its running-host qualification is still `Unknown`. Ordinary operations also return their own failure when their current preconditions are unmet. [Capability boundary](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Abstractions/README.md#capability-boundary)

`ICheatEngineClient`, `ICheatEngineRuntime`, and `ICheatEngineLease` are call-only interfaces. Call them in production and use implementations you supply only as test doubles. Plugin extension points such as `ICheatEngineClientModule`, `ILuaModule`, and `IMemoryCodec<T>` are implementable interfaces whose signatures are frozen for the 2.x line. APIs marked experimental may change in a minor release. [Public API charter](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Abstractions/README.md#public-api-charter)

## Handle failures and diagnostic events

Use `Try` methods for expected operational failures. Branch on `CheatEngineFailure.Kind` and `HostEffect`. For example, `NotStarted` indicates the host operation never began, and `CleanupUnconfirmed` means the outcome requires inspection. Keep diagnostic messages for humans and use the typed values in control flow. [Failure kinds and host effects](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Abstractions/README.md#failure-kinds-and-host-effects)

Argument and activation errors can still throw from a `Try` call. Invalid arguments are checked first. Calls on an ended activation throw `CheatEngineActivationExpiredException`, and ordinary calls during shutdown throw `CheatEngineInvalidStateException`. Expected cancellation is returned by a `Try` method and represented by `CheatEngineOperationCanceledException` in the throwing form. Cancellation can prevent dispatch or stop work between Client-managed steps. A host primitive already running can finish. [Failure and cancellation contract](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Abstractions/README.md#failure-exception-and-cancellation-contract)

| Event | Diagnostic use |
| --- | --- |
| `20` `ActivationIdentified` | Inspect which Client, SDK identity, and host profile the activation reports. |
| `6`, `7`, `5` | Trace failed cleanup stages and their aggregate result. |
| `8` `ExternalLuaStateResetDetected` | Identify an external Lua state reset that interrupted the activation’s Lua access. |
| `1000` `RuntimeSnapshotCaptured` and `1001` `CapabilityRefused` | Inspect runtime observations and a capability evidence gate in `CheatEngine.Client.Runtime`. |
| `1100` `TargetSelectionAdvanced` and `1701` `LeaseReleased` | Track selection changes or a resource release using typed reasons and outcomes. |

Add a logging provider in `Configure` to receive events. Core uses the standard `Logging:LogLevel` filters. The SDK host log provider writes to Windows debug output by default, with category, event ID, and the message template at Information or higher. Preserve structured templates and keep target data, file paths, and Lua text out of diagnostic messages. [Hosting diagnostics](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Hosting/README.md#cleanup-diagnostics-and-redaction) · [Core event catalog](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Core/README.md#diagnostics-events)

## Use generated bindings and the template

The `ceplugin` template installs the SDK and Client generators through the plugin’s package references. It shows a generated Lua module declaration, module registration, explicitly loaded configuration, and the managed deployment layout. The status global name is derived from the project name. Choose a unique ASCII Lua identifier for each global your plugin exports. [Client template](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.Templates/README.md#create-a-plugin)

`[CheatEngineLuaModule]` generates an `ILuaModule` around SDK `[LuaFunction]` exports. Register it with `AddLuaModule<T>()`. Generated registration rejects an occupied name and tracks ownership for cleanup. `[CheatEngineLuaOperation]` generates typed operations for supported scalar SDK `[LuaGlobal]` bindings. Optional arguments and results can represent omission, explicit `nil`, or a value. The generated adapters keep Lua state inside the SDK boundary. [Lua generator contract](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/src/CheatEngine.Client.SourceGenerators.Lua/README.md)

For plugins that use table files, keep `AllowedTableRoots` empty until the application has a trusted import and export location. Loading a table can execute Lua. Client policy keeps advanced execution features disabled by default, with separate runtime capability evidence. [Client security and scope](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/README.md#security-and-scope)
