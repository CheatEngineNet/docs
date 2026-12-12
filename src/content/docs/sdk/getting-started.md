---
title: "Build your first SDK plugin"
description: "Create a .NET 11 plugin for Cheat Engine and call a small C# greeting from Lua."
---

Build a plugin that answers `docs_greet("world")` from Cheat Engine's Lua Engine. The function only formats a string, so you can test the plugin without selecting a target process.

## Requirements

| Requirement | What to use |
| --- | --- |
| Host | Cheat Engine 7.7 for Windows x64 with the managed `hostfxr` loader |
| Build SDK | .NET SDK 11.0.101 for `net11.0` |
| Host runtimes | x64 .NET 11 `Microsoft.NETCore.App`, `Microsoft.WindowsDesktop.App`, and `Microsoft.AspNetCore.App` |
| NuGet package | `CheatEngine.SDK` 2.0.2 |

Use `dotnet --list-sdks` and `dotnet --list-runtimes` to check your environment. This example targets `net11.0` and uses the compatible `net10.0` assemblies in the published 2.0.2 package. Packages built from `main` include both targets. The supported plugin shape is a framework-dependent managed class library loaded in the host process. Check the host's existing runtime configuration as part of setup. It controls managed plugin loading for the entire Cheat Engine installation. [Package requirements and load profiles](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/src/CheatEngine.SDK/README.md#load-profiles-and-limits)

**Using a .NET 10 host?** Keep .NET SDK 10.0.401 or later in the 10.x line. Substitute `net10.0` in the project command and output path below, then check the [matching host runtimes](/docs/compatibility/#check-the-host). The C# example works on both targets.

## Create the class library

Use the built-in .NET class library template. The SDK ships its generators in the NuGet package.

```powershell
dotnet new classlib --name GreetingPlugin --framework net11.0
Set-Location GreetingPlugin
dotnet add package CheatEngine.SDK --version 2.0.2
```

Add these settings to the existing `PropertyGroup` in `GreetingPlugin.csproj`.

```xml
<PlatformTarget>x64</PlatformTarget>
<AllowUnsafeBlocks>true</AllowUnsafeBlocks>
```

A `[LuaFunction]` export needs the unsafe compilation opt-in for its generated thunk. The direct package reference enables dynamic loading and entry point generation by default. [SDK build settings](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/src/CheatEngine.SDK/build/CheatEngine.SDK.props)

## Add the plugin and its Lua function

Replace the contents of `Class1.cs` with the following code.

```csharp
using System;

using CheatEngine.SDK.Annotations.Lua;
using CheatEngine.SDK.Annotations.Plugin;
using CheatEngine.SDK.Hosting.Plugin;
using CheatEngine.SDK.Lua.Registration;
using CheatEngine.SDK.Lua.Runtime;

namespace GreetingPlugin;

[CheatEnginePlugin("Greeting Plugin")]
public sealed class GreetingPlugin : CheatEnginePlugin
{
    private LuaRegistrationLease? _commands;

    protected override void OnEnable()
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

    protected override void OnDisable()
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

The `partial` class lets the generator add `TryRegisterLuaFunctions`. On enable, the code keeps the returned registration lease for as long as it owns the Lua global. On disable, it releases that lease. If registration reports failure with a non-null lease, the code releases it while the Lua operation is still active. [SDK quick start](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/README.md#quick-start) · [Lua registration contracts](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/libs/CheatEngine.SDK.Lua/README.md)

## Build and try it

1. Run `dotnet build -c Release`.
2. Keep the whole `bin/Release/net11.0/` directory together. It contains the plugin, SDK assemblies, dependency and runtime configuration files, and `cheatengine-sdk-lua-bridge.dll`.
3. In a controlled Cheat Engine installation, open its plugin settings, add `GreetingPlugin.dll` from that directory, then enable it. [Live plugin instructions](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/tests/CheatEngine.SDK.LivePlugin/README.md#run-it-in-cheat-engine)
4. Open Cheat Engine's Lua Engine and run `print(docs_greet("world"))`. Expect `Hello, world!`. Disable the plugin in its settings when you're done.

See [troubleshooting](/docs/sdk/guides/#troubleshooting) if the build reports a diagnostic or the plugin fails to load. [SDK 2.0.2 release notes](https://github.com/CheatEngineNet/CheatEngine.SDK/releases/tag/v2.0.2)
