---
title: "Generated bindings and Lua"
description: "Export managed functions, call host globals, and manage Lua runtime ownership."
sidebar:
  order: 4
---

The greeting in [lesson one](/docs/sdk/tutorials/first-plugin/) exports a C# method to Lua. The generator can also create the opposite direction. Save this fragment in a separate `HostFunctions.cs` file next to the plugin.

```csharp
using CheatEngine.SDK.Annotations.Lua;

namespace GreetingPlugin;

internal static partial class HostFunctions
{
    [LuaGlobal("getCEVersion")]
    public static partial double GetVersion();
}
```

Call `HostFunctions.GetVersion()` from an enabled plugin on an appropriate thread. It returns the host's numeric version value. Check the file version and any required capabilities separately. A missing global, Lua error, or incompatible value can make the throwing form fail. A `bool` return with `out` result parameters selects a generated Try form, which reports failure as `false`.

## Choose the direction

| Attribute | Purpose | Declaration |
| --- | --- | --- |
| `LuaFunction` | Export a C# method as a Lua global | Static method in a partial type |
| `LuaGlobal` | Import a Lua function | Static partial method |
| `LuaClass` | Model a borrowed host userdata | Readonly partial struct |
| `LuaProperty`, `LuaMethod` | Bind members of that class | Partial properties and methods |
| `LuaMarshaller` | Select conversion for a value | Parameter or return annotation |

Generated bindings support common integer, number, boolean, string, and byte-span forms. Consult the [binding reference](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/exemples/api/README.md#generated-lua-bindings) for supported shapes and marshaller rules. A custom marshaller implements `ILuaMarshaller<T>` with static conversion members. Validate data at the boundary, including missing values and unexpected kinds. Do not construct Lua source by interpolating user input.

The legacy registration methods return a `LuaStatus`. For new ownership-sensitive code use `TryRegisterLuaFunctions` and its lease as in the greeting. Registration is scoped to the current runtime identity. A stale lease refuses to modify a replacement runtime. Inspect a structured release outcome when a caller must distinguish release from refusal or uncertainty.

## When a generated binding is not enough

`LuaRuntime.AcquireOperation()` admits a short unit of work and provides a borrowed `LuaState`. Dispose the operation promptly. A `LuaFrame` scopes stack changes and restores the stack on exit. Protected calls distinguish Lua status from managed exceptions. `LuaRef` represents a reference owned by the originating runtime identity, so release it while that runtime is attached. Callbacks also require explicit lifetime management and must not outlive the enable that owns them.

`CheatEngine.SDK.Lua.Interop` exposes the low-level Lua 5.3 native boundary. It is intended for code that understands stack indices, native lifetime, and the protected bridge. Prefer the managed runtime and binding layers for ordinary plugins. An unmanaged Lua error must not cross managed frames. The native bridge provides the protected boundary and must accompany the plugin output. See the [Lua library guide](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/libs/CheatEngine.SDK.Lua/README.md) for stack, references, callbacks, marshalling, and precise contracts.

To check your understanding, rebuild the greeting and call it with a string. Then call it with an incompatible argument in your controlled Lua Engine and observe the reported failure. Disable and re-enable to verify the registration remains scoped to each enable.
