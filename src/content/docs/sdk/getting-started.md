---
title: "Build your first SDK plugin"
description: "Create a .NET 10 plugin for Cheat Engine and call a small C# greeting from Lua."
---

Build a plugin that answers `docs_greet("world")` from Cheat Engine's Lua Engine. The function only formats a string, so you can test the plugin without selecting a target process.

## Requirements

| Requirement | What to use |
| --- | --- |
| Host | Cheat Engine 7.7 for Windows x64 with the managed `hostfxr` loader |
| Build SDK | .NET SDK 10.0.401 or later with support for the `net10.0` target |
| Host runtimes | x64 .NET 10 `Microsoft.NETCore.App`, `Microsoft.WindowsDesktop.App`, and `Microsoft.AspNetCore.App` |
| NuGet package | `CheatEngine.SDK` 2.0.2 |

Use `dotnet --list-sdks` and `dotnet --list-runtimes` to check your environment. The SDK's own source build pins .NET SDK 10.0.405. The supported plugin shape is a framework-dependent managed class library loaded in the host process. Check the host's existing runtime configuration as part of setup. It controls managed plugin loading for the entire Cheat Engine installation. [Package requirements and load profiles](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/src/CheatEngine.SDK/README.md#load-profiles-and-limits)

## Create the class library

Use the built-in .NET class library template. The SDK ships its generators in the NuGet package.

```powershell
dotnet new classlib --name GreetingPlugin --framework net10.0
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
            _ = registration.Lease?.ReleaseWithOutcome(operation.State);
            throw new InvalidOperationException($"Registering docs_greet failed ({registration.Kind}).");
        }

        _commands = registration.Lease;
    }

    protected override void OnDisable()
    {
        LuaRegistrationLease? commands = _commands;
        _commands = null;
        commands?.Dispose();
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
2. Keep the whole `bin/Release/net10.0/` directory together. It contains the plugin, SDK assemblies, dependency and runtime configuration files, and `cheatengine-sdk-lua-bridge.dll`.
3. In a controlled Cheat Engine installation, open its plugin settings, add `GreetingPlugin.dll` from that directory, then enable it. [Live plugin instructions](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/tests/CheatEngine.SDK.LivePlugin/README.md#run-it-in-cheat-engine)
4. Open Cheat Engine's Lua Engine and run `print(docs_greet("world"))`. Expect `Hello, world!`. Disable the plugin in its settings when you're done.

See [troubleshooting](/docs/sdk/guides/#troubleshooting) if the build reports a diagnostic or the plugin fails to load. [SDK 2.0.2 release notes](https://github.com/CheatEngineNet/CheatEngine.SDK/releases/tag/v2.0.2)