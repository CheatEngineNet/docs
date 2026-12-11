---
title: Runtime evidence and cancellation
description: Observe a capability, process selection, and a cancelled main-thread callback.
sidebar:
  order: 9
---

This lab runs without selecting a target. Replace `Plugin.cs` in the project from [Create an activation](/docs/client/tutorials/activation/) and build it while disabled.

```csharp
// File: Plugin.cs
using CheatEngine.Client;
using CheatEngine.Client.Hosting;
using CheatEngine.Client.Modules;
using CheatEngine.Client.Results;
using CheatEngine.Client.Runtime;
using CheatEngine.SDK.Annotations.Plugin;
using Microsoft.Extensions.Logging;

namespace WorkshopPlugin;

[CheatEnginePlugin("Workshop Runtime Lab")]
public sealed class Plugin : CheatEngineClientPlugin
{
    protected override void Configure(CheatEnginePluginBuilder builder)
    {
        builder.Logging.AddCheatEngineHostLog();
        builder.Client.AddModule<RuntimeLab>();
    }
}

public sealed class RuntimeLab(ILogger<RuntimeLab> logger) : ICheatEngineClientModule
{
    public void OnEnabled(ICheatEngineClient client)
    {
        if (client.Runtime.TryGetClientCapability(ClientCapabilityId.Tables,
                out var capability, out var capabilityFailure))
        {
            if (capability.IsAvailable)
                logger.LogInformation("Tables capability is available.");
            else if (capability.IsKnown)
                logger.LogInformation("Tables capability is unavailable.");
            else
                logger.LogInformation("Tables capability is unknown.");
            _ = capability.Evidence.EffectiveReasonCode;
        }
        else
        {
            logger.LogWarning("Capability observation failed.");
            _ = capabilityFailure.Kind;
        }

        if (client.Processes.TryGetCurrentProcess(out var process, out var processFailure))
        {
            logger.LogInformation("A current process was observed.");
            _ = process;
        }
        else
        {
            logger.LogInformation("A current process was not observed.");
            _ = processFailure.Kind;
        }

        using CancellationTokenSource cancellation = new();
        cancellation.Cancel();
        bool ran = false;
        if (!client.Dispatcher.TryInvoke(() => ran = true, out var dispatchFailure, cancellation.Token)
            && dispatchFailure.Kind == CheatEngineFailureKind.Cancelled && !ran)
        {
            logger.LogInformation("Cancelled callback did not run.");
        }
        else
        {
            logger.LogWarning("Dispatch returned another outcome.");
        }
    }

    public void OnDisabling(ICheatEngineClient client)
    {
        logger.LogInformation("Runtime lab is stopping.");
    }
}
```

```powershell
dotnet build .\WorkshopPlugin.csproj --configuration Release --no-restore
```

Enable the plugin and inspect Windows debug output. Expect one capability-state message, one process-observation message, and `Cancelled callback did not run.` Unknown is a meaningful capability state. An observed process can be absent, and a successful capability observation does not prove availability. Disable and re-enable to start a new activation.

The cancelled dispatch tests admission before the callback starts. It does not demonstrate interruption of a running callback. Exceptions thrown inside an admitted callback propagate unchanged. Avoid blocking the main thread waiting for a worker that needs this dispatcher. On disable the module logs its teardown before Hosting drains Client resources. It retains no Client or lease after that callback.
