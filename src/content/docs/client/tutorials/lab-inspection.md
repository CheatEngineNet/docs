---
title: Check modules with the Client
description: Request a bounded collection for a local practice program and interpret a failed copy without guessing.
sidebar:
  order: 13
---

Run [MyDemo.exe](/docs/learn/#build-a-practice-counter-for-the-mcp-lessons) and select its printed PID in your clean Cheat Engine practice session. The [SDK exercise](/docs/sdk/tutorials/lab-inspection/) supplied an array. This version supplies a copy budget and receives an immutable result from the scoped Client.

## Request one observation

Replace `Plugin.cs` in the [WorkshopPlugin template](/docs/client/tutorials/activation/) with this file. Passing `null` as the process ID selects the current target. The last argument observes the activation's cancellation token.

```csharp
// File: Plugin.cs
using CheatEngine.Client;
using CheatEngine.Client.Hosting;
using CheatEngine.Client.Inspection;
using CheatEngine.Client.Modules;
using CheatEngine.Client.Results;
using CheatEngine.SDK.Annotations.Plugin;
using Microsoft.Extensions.Logging;

namespace WorkshopPlugin;

[CheatEnginePlugin("Client module check")]
public sealed class Plugin : CheatEngineClientPlugin
{
    protected override void Configure(CheatEnginePluginBuilder builder)
    {
        builder.Logging.AddCheatEngineHostLog();
        builder.Client.AddModule<ModuleCheck>();
    }
}

public sealed class ModuleCheck(ILogger<ModuleCheck> log) : ICheatEngineClientModule
{
    public void OnEnabled(ICheatEngineClient client)
    {
        var request = new InspectionCollectionRequest(256);
        if (!client.Inspection.TryGetModules(request, null, out var modules,
                out var failure, client.Stopping))
        {
            if (failure.Kind == CheatEngineFailureKind.Cancelled)
                log.LogInformation("The module check was cancelled.");
            else
                log.LogWarning("No complete module observation is available.");
            return;
        }

        bool found = modules.Any(m =>
            string.Equals(m.Name, "MyDemo.exe", StringComparison.OrdinalIgnoreCase));
        if (found)
            log.LogInformation("The counter module was present.");
        else
            log.LogInformation("The module list had no matching name.");
    }

    public void OnDisabling(ICheatEngineClient client) { }
}
```

Run `dotnet build -c Release --no-restore`. Enable the plugin and inspect Windows debug output. A matching module name, a successful list without the name and a failed query have three distinct messages. Only the first two outcomes describe the list contents.

## Change one variable

Disable the plugin and close Cheat Engine, reduce the budget to 1 and rebuild. Restart the practice session and select your program again. With a normal .NET process the module list is larger than one item. The Client must report that the collection could not be copied within the limit. The limit is a maximum for the whole result. By contrast, the [MCP module list](/docs/mcp/reference/tools-module/#module_list) exposes explicit paging.

A limit of zero is a programming error and the request constructor throws before any host call. Restore 256, disable the plugin and close the counter when finished. The copied records can outlive the activation, although the loaded modules may have changed by then. See the [inspection contract](/docs/client/reference/cheatengine-client-abstractions-inspection/) and [failure kinds](/docs/client/reference/cheatengine-client-abstractions-results/).
