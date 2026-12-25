---
title: Own a timer for one enable
description: Register a timer in SDK 3, keep host work short and verify cleanup across a second enable.
sidebar:
  order: 15
---

This exercise needs a managed plugin host and **no selected process**. Start from the [SDK greeting project](/docs/sdk/tutorials/first-plugin/) and replace `Plugin.cs`. Run it in an isolated practice session. If your plugin already uses Client, follow the [Client timer lab](/docs/client/tutorials/lab-events/) instead.

## Count callbacks

`HostSubscription.TryStartTimer` asks Cheat Engine to schedule repeated callbacks. Keep the returned owner in the plugin. The callback below only increments a counter. It leaves diagnostics and disposal to the lifecycle thread.

```csharp
using System;
using System.Threading;
using CheatEngine.SDK.Annotations.Plugin;
using CheatEngine.SDK.Engine.Events;
using CheatEngine.SDK.Hosting.Context;
using CheatEngine.SDK.Hosting.Diagnostics;
using CheatEngine.SDK.Hosting.Plugin;

namespace TimerLab;

[CheatEnginePlugin("SDK timer lab")]
public sealed class Plugin : CheatEnginePlugin
{
    private HostSubscription? _timer;
    private int _ticks;

    protected override void OnEnable(PluginContext context)
    {
        Interlocked.Exchange(ref _ticks, 0);
        if (!HostSubscription.TryStartTimer(1000, OnTick, out _timer))
            throw new InvalidOperationException("The host could not start the timer.");
    }

    private void OnTick() => Interlocked.Increment(ref _ticks);

    protected override void OnDisable(PluginContext context)
    {
        HostSubscription? timer = _timer;
        _timer = null;
        if (timer is null) return;

        timer.Dispose();
        if (!timer.IsDisposed || timer.LastCleanupException is not null)
        {
            HostLog.Write(HostLogLevel.Warning, "Timer cleanup needs attention.");
            return;
        }

        if (timer.LastCallbackException is not null)
            HostLog.Write(HostLogLevel.Warning, "A timer callback failed.");

        HostLog.Write(HostLogLevel.Information, $"Timer callbacks: {Volatile.Read(ref _ticks)}");
    }
}
```

## Check shutdown and restart

1. Build the project in Release and enable the complete output using the [SDK loading instructions](/docs/sdk/getting-started/).
2. Leave the host responsive for several seconds, then disable the plugin and inspect Windows debug output. A nonzero count means the callback ran. A busy host can delay delivery, so the count is not a clock.
3. Enable again, wait briefly and disable. Each enable resets its own counter. If cleanup failed, investigate before retrying.

In a larger plugin, each successful registration needs a cleanup path even if a later step throws. Follow the [failed-enable lab](/docs/sdk/tutorials/lab-rollback/) and dispose acquired subscriptions before rethrowing. Keep disposal outside the handler.

## Other subscriptions

[HostSubscription](/docs/sdk/reference/cheatengine-sdk-engine-events/) also supports shortcuts and record changes. A record notification means the record may have changed. Reacquire the current record by ID before using it. Release the subscription before replacing the record or changing the table. For a shortcut, agree on an unused key combination with the operator and test that disabling the plugin releases it.
