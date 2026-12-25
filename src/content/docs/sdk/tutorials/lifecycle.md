---
title: "Lifecycle, dispatch, and logging"
description: "Keep per-enable work bounded and make failures observable."
sidebar:
  order: 3
---

The host constructs the marked plugin before attaching Lua. Initialize managed fields in the constructor, and make host calls in `OnEnable(PluginContext context)`. The matching `OnDisable(PluginContext context)` runs with shutdown already requested. [Update an SDK 2 plugin](/docs/sdk/guides/#upgrading-an-existing-plugin). The same instance can be enabled again, so reset every per-enable field during cleanup. `Context` describes one enable and must not become a cache for a later enable.

## Follow an enable

The normal states are `Uninitialized`, `Registered`, `Enabling`, `Enabled`, and `Disabling`. The generated entry point hands initialization to `PluginHost`. The host attaches Lua and invokes `OnEnable`. On success, it admits normal work. During disable it closes dispatch admission, signals shutdown, neutralizes callbacks, drains admitted work, calls cleanup and detaches. A nested or concurrent transition can be refused. A detach failure leaves the host in `Disabling`.

Create resources in order and release them in reverse order. The greeting lesson illustrates a registration with a partial-failure lease. For a larger enable with multiple resources, wrap creation in a `try` and perform synchronous cleanup in `catch`, then rethrow. If rollback must close general dispatch admission first, call `BeginFailedEnableRollback()` directly in the `OnEnable` failure handler, outside nested `MainThread.Invoke` work. Do not retain a Lua state, reference, callback, context, or owned engine resource across disable.

## Dispatch and shutdown

The captured lifecycle thread is the SDK's main-thread boundary. Some APIs explicitly require it. `MainThread.Invoke` executes inline there and uses a guarded synchronous `synchronize` route from another thread. Its callback verifies the captured thread. Host scheduling behavior is separately qualified, so treat a failed dispatch as a real failure. `PluginContext` exposes `Epoch`, `MainThreadId`, `IsMainThread`, `IsCurrent`, and a shutdown token for coordination.

For worker work, capture managed input, observe cancellation, and enter host APIs only through their documented thread and runtime boundaries. Avoid blocking the lifecycle thread waiting for a worker that is itself waiting for `Invoke`. The [main-thread example](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.0.0/samples/09-main-thread/README.md) discusses `CheckSynchronize` and shutdown. Pumping messages permits reentrancy, so design state transitions accordingly.

## Log an enable

Add this fragment inside an existing plugin's `OnEnable` after importing `CheatEngine.SDK.Hosting.Diagnostics`.

```csharp
HostLog.Write(HostLogLevel.Information, "Greeting plugin enabled.");
```

The default sink writes to the Windows debugger. A debugger output viewer can show the message and lifecycle errors. `HostLog.MinimumLevel` filters entries and `HostLog.Sink` selects a sink. Do not log secrets or private target data. Sink failures do not escape `HostLog`. See the [logging example](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.0.0/samples/10-logging-and-errors/README.md) for sink configuration and exception logging.

For a practical check, enable and disable the greeting twice. Verify each enable works and each disable removes its own registration. If enable fails, inspect the host log and check the registration result before attempting again.
