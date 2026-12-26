---
title: Add a generated Lua module
description: Export a small status function with generated bindings and activation-owned cleanup.
sidebar:
  order: 5
---

The Client Lua generator and SDK generator cooperate at compile time. The SDK generates bindings for declared exports. The Client generates the module descriptor and ownership-aware registration adapter. Use a unique global name so this plugin does not collide with another plugin.

Replace `Plugin.cs` in the project from the first lesson with this complete example.

```csharp
// File: Plugin.cs
using CheatEngine.Client.Hosting;
using CheatEngine.Client.Lua;
using CheatEngine.SDK.Annotations.Lua;
using CheatEngine.SDK.Annotations.Plugin;

namespace WorkshopPlugin;

[CheatEnginePlugin("Workshop Lua")]
public sealed class Plugin : CheatEngineClientPlugin
{
    protected override void Configure(CheatEnginePluginBuilder builder)
    {
        builder.Client.AddLuaModule<WorkshopLuaModule>();
    }
}

[CheatEngineLuaModule(typeof(WorkshopLuaFunctions), "workshop")]
public sealed partial class WorkshopLuaModule : ILuaModule;

public static partial class WorkshopLuaFunctions
{
    [LuaFunction("workshop_client_status")]
    public static string Status() => "Workshop plugin is enabled.";
}
```

Build and enable the plugin as in [Create an activation](/docs/client/tutorials/activation/). In Cheat Engine's Lua console, run the following local status check.

```lua
print(workshop_client_status())
```

Expect `Workshop plugin is enabled.` Disable the plugin to release its registration. If the name already exists, registration refuses the collision before replacing it. Choose a unique export and rebuild while disabled. A reference kept by other Lua code after deactivation fails closed. A stale or partially released registration may require manual recovery, and a release outcome does not guarantee retry is safe.

## Call a declared operation

`ILuaClient` provides typed protected operations. `[CheatEngineLuaOperation]` on a supported static partial `[LuaGlobal]` declaration generates an operation factory and execution helpers. Required scalar inputs precede optional inputs. `LuaOptional<T>` distinguishes omitted, explicit `nil`, and a present value. A mapper can project an SDK result into a copied Client-safe value. The generator rejects lifetime-bearing results and unsupported signatures at compile time.

Keep operations bounded and declare known functions. Never construct Lua source by interpolating user input. Arbitrary Lua execution is a separately registered unsafe service and is disabled by default. Client 2.1 keeps the same opt-in and failure contract. It now uses the SDK’s [protected chunk helper](/docs/sdk/tutorials/lab-lua-stack/) to restore the stack and copy errors. That cleanup cannot roll back changes made by a script. See the [generator guide and diagnostics](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.SourceGenerators.Lua/README.md) for supported shapes and examples. Continue with [configuration and deployment](/docs/client/tutorials/configuration/).
