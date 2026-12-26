---
title: Verify an activation-owned timer
description: Inject a Client 2 event service, count notifications and inspect the release outcome on disable.
sidebar:
  order: 14
---

Build this lab in a fresh [Client 2 template project](/docs/client/getting-started/). It works without selecting a process. Use a disposable practice session and replace `Plugin.cs` with the following code.

## Subscribe once per activation

Client injects `IPluginEventsClient` through the module constructor. Keep the lease on that module so each activation starts with its own timer and counter. A refused start leaves this optional feature inactive.

```csharp
using System.Threading;
using CheatEngine.Client;
using CheatEngine.Client.Events;
using CheatEngine.Client.Hosting;
using CheatEngine.Client.Modules;
using CheatEngine.SDK.Annotations.Plugin;
using Microsoft.Extensions.Logging;

namespace WorkshopPlugin;

[CheatEnginePlugin("Client timer lab")]
public sealed class Plugin : CheatEngineClientPlugin
{
    protected override void Configure(CheatEnginePluginBuilder builder)
    {
        builder.Logging.AddCheatEngineHostLog();
        builder.Client.AddModule<TimerModule>();
    }
}

public sealed class TimerModule(IPluginEventsClient events, ILogger<TimerModule> log)
    : ICheatEngineClientModule
{
    private IPluginSubscription? _timer;
    private int _ticks;

    public void OnEnabled(ICheatEngineClient client)
    {
        if (!events.TryStartTimer(1000, Tick, out _timer, out var failure))
            log.LogWarning("Timer unavailable. Failure kind {Kind}", failure.Kind);
    }

    private void Tick() => Interlocked.Increment(ref _ticks);

    public void OnDisabling(ICheatEngineClient client)
    {
        var timer = _timer;
        if (timer is null) return;

        var outcome = timer.Release();
        if (!outcome.IsComplete)
        {
            log.LogWarning("Timer cleanup needs attention. Outcome {Kind}", outcome.Kind);
            return;
        }

        _timer = null;
        if (timer.LastCallbackException is not null)
            log.LogWarning("A timer callback failed.");

        log.LogInformation("Received {Ticks} timer notifications.", Volatile.Read(ref _ticks));
    }
}
```

## Verify the result

1. Build in Release and load the output in Cheat Engine. Check the host log for a refusal before waiting for a tick.
2. Wait several seconds and disable. Inspect Windows debug output for the completion message. A busy host may delay ticks. If structured fields are hidden by log redaction, inspect the counter in a debugger on your own test build.
3. Enable and disable again. A new module starts at zero. If release was incomplete, inspect the host and cleanup outcome before repeating the test.

The activation also tracks the lease. Explicit release lets the module see incomplete cleanup while its services are still available. Avoid scheduling work, creating another subscription or retaining the old client during shutdown.

## Adapt the callback

| Need | API | What to check |
| --- | --- | --- |
| React to a shortcut | `TryRegisterHotkey` | Use an agreed unused chord on the practice machine. Check registration, then verify the handler stops after release. |
| React to a record edit | `TryWatchRecord` | Use a current record ID and select user edits only if appropriate. Copy a fresh observation later. Release before removing the record. |

Keep handlers synchronous and short. For the concrete key and record parameter contracts see [Client events](/docs/client/reference/cheatengine-client-abstractions-events/) and [subscription examples](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/DEVELOPMENT-TOOLS.md#receive-events-without-blocking-the-host).
