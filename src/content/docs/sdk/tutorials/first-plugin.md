---
title: "Build and test a greeting"
description: "Create a small SDK plugin and own its Lua registration for one enable."
sidebar:
  order: 2
---

This lesson creates `docs_greet`, a pure string function. No process attachment or memory access is needed. You need Windows x64, a controlled Cheat Engine 7.7 managed-host setup, SDK 11.0.101 and the .NET 11 x64 runtime frameworks described in [Build your first SDK plugin](/docs/sdk/getting-started/).

For a .NET 10 host, use `net10.0` in both the project command and output path.

## Create the project

In PowerShell, choose a working directory and run the following commands. These create a new folder and add the pinned package.

```powershell
dotnet new classlib --name GreetingPlugin --framework net11.0
Set-Location GreetingPlugin
dotnet add package CheatEngine.SDK --version 3.0.0
```

Set `PlatformTarget` to `x64` and `AllowUnsafeBlocks` to `true` in the project property group. Unsafe compilation allows the generated Lua callback thunk. Delete the template's `Class1.cs` and save this as `Plugin.cs`.

```csharp
// File: Plugin.cs
using CheatEngine.SDK.Annotations.Lua;
using CheatEngine.SDK.Annotations.Plugin;
using CheatEngine.SDK.Hosting.Context;
using CheatEngine.SDK.Hosting.Plugin;
using CheatEngine.SDK.Lua.Registration;
using CheatEngine.SDK.Lua.Runtime;

namespace GreetingPlugin;

[CheatEnginePlugin("Greeting Plugin")]
public sealed class GreetingPlugin : CheatEnginePlugin
{
    private LuaRegistrationLease? _commands;

    protected override void OnEnable(PluginContext context)
    {
        using var operation = LuaRuntime.AcquireOperation();
        var registration = DocCommands.TryRegisterLuaFunctions(operation.State);
        if (!registration.IsSuccess)
        {
            var cleanup = registration.Lease?.ReleaseWithOutcome(operation.State);
            throw new InvalidOperationException(
                $"Cannot register docs_greet ({registration.Kind}, {registration.Failure}). " +
                $"Rollback {registration.Rollback.Kind}, cleanup {cleanup?.Kind}, " +
                $"unconfirmed entries {cleanup?.RemainingCount ?? 0}.");
        }

        _commands = registration.Lease;
    }

    protected override void OnDisable(PluginContext context)
    {
        var cleanup = _commands?.ReleaseWithOutcome();
        _commands = null;
        if (cleanup is { RemainingCount: > 0 } or { IsComplete: false })
        {
            System.Diagnostics.Trace.TraceWarning($"Cleanup of docs_greet was incomplete ({cleanup.Value.Kind}).");
        }
    }
}

internal static partial class DocCommands
{
    [LuaFunction("docs_greet")]
    public static string Greet(string name) => $"Hello, {name}!";
}
```

The marked class is the plugin. The partial static class gives the generator a place to add registration code. Registration rejects an existing global by default. Even a failed registration can return a lease that needs releasing, so the failure path checks it while the operation is active. The successful lease belongs to this enable and is released during disable. A failed cleanup consumes the lease. Inspect the reported outcome before trying to register the same name again.

## Build and run

```powershell
dotnet build -c Release
dotnet --list-runtimes
```

Keep the complete `bin/Release/net11.0/` output together. In the controlled host, open **Edit > Settings > Plugins**, add `GreetingPlugin.dll`, and enable it. Run the following line in the Lua Engine.

```lua
print(docs_greet("world"))
```

Expect `Hello, world!`. Disable the plugin and check `print(docs_greet)` again. If no other code replaced the global, the result is `nil`. If a global already uses the name, registration fails and leaves that global intact. Select a distinct name, rebuild, and try again. Review the [load checklist](/docs/sdk/guides/#troubleshooting) if the plugin does not load.

Next, explore [lifecycle and dispatch](/docs/sdk/tutorials/lifecycle/).
