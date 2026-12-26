---
title: Observe the host and handle failures
description: Interpret capabilities, failure effects, cancellation, dispatch, and activation lifetime.
sidebar:
  order: 3
---

The Client API is synchronous. Its calls dispatch Cheat Engine work to the main thread and wait for it. Avoid a dependency cycle where the main thread waits for a worker that is calling the Client. Do not retain runtime state across an `await`. `Dispatcher` exists for an explicit main-thread callback when application work needs that affinity.

`Runtime.TryGetSnapshot` is a read-only starting point and needs no selected target. A snapshot can succeed while an individual capability remains unknown. `TryGetClientCapability` reports separate implementation, package, host, qualification, policy, and lifetime evidence. Read the typed effective reason code and relevant gate instead of parsing text. Availability is not inferred from a version string. For example, [Q57 passed](/docs/compatibility/#client-rehearsal) for structure inspection on the recorded host, but the runtime snapshot does not probe that host function. A capability can still report `Unknown` on an unprobed host. Check the result of the operation itself. See the [capability table](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Abstractions/README.md#capability-boundary).

Use a `Try` method when a missing process, rejected operation, or unavailable host is an ordinary outcome. This fragment can replace the body of the module's `OnEnabled` from the previous lesson.

```csharp
if (client.Tables.TryGetRecordCount(out int count, out var failure))
{
    logger.LogInformation("Read the Address List count.");
    // Use count locally when the application needs it.
}
else
{
    // Kind and HostEffect are stable classification fields.
    logger.LogWarning("Could not read the Address List count.");
    _ = failure.Kind;
    _ = failure.HostEffect;
}
```

An empty Address List normally produces a count of zero. A failed operation does not establish a zero. The throwing counterpart represents the same expected failure with a classified exception. `Try` can still throw for invalid arguments, an expired or stopping activation, or an exception from application callbacks. Use `Kind` and `HostEffect` for control flow. Failure messages and exceptions can contain user data.

Cancellation is checked before dispatch and between Client-managed steps. It cannot interrupt a Cheat Engine call already running or undo its effects. Read the host effect before deciding what recovery is appropriate. `ICheatEngineLease.Release()` reports cleanup through its return value. Inspect it, especially when cleanup is refused or unconfirmed, and do not assume repeating the release repairs the situation. Hosting attempts its own resource drain at disable.

Abstractions supplies these contracts and copied values. Core implements them and translates SDK outcomes. Both share the activation and target rules. An interface can exist even when host support remains unknown. Read [target data](/docs/client/tutorials/target-data/) next.
