---
title: Call a generated Lua operation
description: Register a harmless local export and call it through a generated typed Client operation.
sidebar:
  order: 11
---

This lab owns both sides of a tiny Lua call. The generated module publishes a uniquely named status function and the generated operation calls that function through `ILuaClient`. Replace `Plugin.cs` in the project from [Create an activation](/docs/client/tutorials/activation/).

```csharp
// File: Plugin.cs
using CheatEngine.Client;
using CheatEngine.Client.Hosting;
using CheatEngine.Client.Lua;
using CheatEngine.Client.Modules;
using CheatEngine.SDK.Annotations.Lua;
using CheatEngine.SDK.Annotations.Plugin;
using Microsoft.Extensions.Logging;

namespace WorkshopPlugin;

[CheatEnginePlugin("Workshop Lua Operation Lab")]
public sealed class Plugin : CheatEngineClientPlugin
{
    protected override void Configure(CheatEnginePluginBuilder builder)
    {
        builder.Logging.AddCheatEngineHostLog();
        builder.Client.AddLuaModule<WorkshopExport>();
        builder.Client.AddModule<LuaLab>();
    }
}

[CheatEngineLuaModule(typeof(WorkshopFunctions), "workshop-operation")]
public sealed partial class WorkshopExport : ILuaModule;

public static partial class WorkshopFunctions
{
    [LuaFunction("workshop_operation_status")]
    public static string Status() => "ready";
}

public static partial class WorkshopGlobals
{
    [CheatEngineLuaOperation]
    [LuaGlobal("workshop_operation_status")]
    public static partial string ReadStatus();
}

public sealed class LuaLab(ILogger<LuaLab> logger) : ICheatEngineClientModule
{
    public void OnEnabled(ICheatEngineClient client)
    {
        var operation = WorkshopGlobals.CreateReadStatusLuaOperation();
        if (client.Lua.TryExecute(in operation, out var status, out var failure))
        {
            if (status == "ready")
                logger.LogInformation("Generated Lua operation returned the expected status.");
            else
                logger.LogWarning("Generated Lua operation returned another status.");
        }
        else
        {
            logger.LogWarning("Generated Lua operation failed.");
            _ = failure.Kind;
        }
    }

    public void OnDisabling(ICheatEngineClient client)
    {
        logger.LogInformation("Lua lab module is stopping.");
    }
}
```

```powershell
dotnet build .\WorkshopPlugin.csproj --configuration Release --no-restore
```

Enable the plugin and check Windows debug output for the expected status message. Disable it and observe the stopping message. Hosting releases the registered Lua module as part of activation cleanup. Its generated registration refuses an existing global with the same name. If enable fails because of a collision, choose another unique name in both attributes and rebuild while disabled.

The operation is a generated value carrying a declared binding. The protected call returns a classified failure when the global cannot be called. It does not expose a Lua state or require interpolated source text. The generated registration lease only removes globals it still owns, so a third-party replacement is preserved. If the Lua state changes or cleanup is unconfirmed, inspect the host's cleanup diagnostics and treat the old registration as potentially requiring manual recovery. See [Add a generated Lua module](/docs/client/tutorials/lua/) for optional arguments and generator diagnostics.
