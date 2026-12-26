---
title: A protected Lua calculation
description: "Use a stack frame and a short-lived reference for a benign calculation."
sidebar:
  order: 10
---

This plugin creates a Lua function from a constant script, stores it briefly as a `LuaRef`, calls it with an integer, and logs the result. It never accepts script text from a caller. Create a fresh project as in [the first lesson](/docs/sdk/tutorials/first-plugin/) and replace its `Plugin.cs`.

```csharp
// File: Plugin.cs
using CheatEngine.SDK.Annotations.Plugin;
using CheatEngine.SDK.Hosting.Diagnostics;
using CheatEngine.SDK.Hosting.Context;
using CheatEngine.SDK.Hosting.Plugin;
using CheatEngine.SDK.Lua.References;
using CheatEngine.SDK.Lua.Runtime;
using CheatEngine.SDK.Lua.State;

namespace StackLab;

[CheatEnginePlugin("Lua Stack Lab")]
public sealed class StackPlugin : CheatEnginePlugin
{
    protected override void OnEnable(PluginContext context)
    {
        using var operation = LuaRuntime.AcquireOperation();
        var check = operation.TryExecuteChunk("assert(2 + 2 == 4)"u8, "=self-check"u8, out var error);
        if (!check.IsOk)
            throw new InvalidOperationException(error ?? "The self-check failed.");

        var state = operation.State;
        using LuaFrame frame = new(state);

        if (!state.TryExecute("return function(x) return x * 2 end"u8, 1, "=stack-lab"u8).IsOk
            || !state.IsFunction(-1))
        {
            throw new InvalidOperationException("Could not create the calculation function.");
        }

        LuaRef function = state.CreateRef();
        try
        {
            if (!state.TryPushRef(function))
                throw new InvalidOperationException("The calculation reference is unavailable.");

            state.PushInteger(21);
            if (!state.TryCall(1, 1).IsOk || !state.TryReadInteger(-1, out long result))
                throw new InvalidOperationException("The protected calculation failed.");

            HostLog.Write(HostLogLevel.Information, $"Calculation result: {result}");
        }
        finally
        {
            function.Release(state);
        }
    }

    protected override void OnDisable(PluginContext context) { }
}
```

`TryExecuteChunk` runs a trusted text chunk on the thread that acquired the operation. It discards return values and restores the original stack, including on failure. The error message is a managed copy. To exercise that path in your isolated host, change `== 4` to `== 5` and rebuild. The assertion should fail during enable. Restore `== 4` and rebuild before continuing. Stack cleanup cannot undo script effects. The calculation itself uses `state.TryExecute` because it needs one return value.

Build and enable the plugin, then find `Calculation result: 42` in debugger output. The operation provides the current borrowed state. The frame restores the original stack on every exit. `CreateRef` consumes the function from the stack and keeps it in the runtime's reference table. `TryPushRef` pushes it again, `TryCall` performs a protected call, and `Release` frees the reference while the originating runtime is attached. The `finally` block also runs if the call fails.

If enable fails, inspect the host log and confirm that the native bridge sits beside the plugin output. Do not retain the state or reference across disables. This protected route does not make arbitrary raw Lua C calls safe. See the [Lua reference](/docs/sdk/reference/cheatengine-sdk-lua/) and [interop reference](/docs/sdk/reference/cheatengine-sdk-lua-interop/).
