---
title: Convert a custom Lua value
description: Bind a percentage type, reject invalid values at the boundary and test the generated conversion from Lua.
sidebar:
  order: 13
---

Suppose your plugin displays progress. Lua supplies an integer, but your managed code should receive only a whole percentage from 0 to 100. Put the conversion rule in one `ILuaMarshaller<T>` and use it in both directions. No target is needed.

## Define the conversion once

Replace `Plugin.cs` in a [fresh SDK project](/docs/sdk/tutorials/first-plugin/). The example converts a percentage complete to a percentage remaining.

```csharp
// File: Plugin.cs
using CheatEngine.SDK.Annotations.Lua;
using CheatEngine.SDK.Annotations.Plugin;
using CheatEngine.SDK.Hosting.Context;
using CheatEngine.SDK.Hosting.Plugin;
using CheatEngine.SDK.Lua.Marshalling;
using CheatEngine.SDK.Lua.Registration;
using CheatEngine.SDK.Lua.Runtime;
using CheatEngine.SDK.Lua.State;

namespace ProgressLab;

public readonly record struct Percent(int Value);

public readonly struct PercentMarshaller : ILuaMarshaller<Percent>
{
    public static bool TryRead(LuaState state, int index, out Percent result)
    {
        if (state.IsInteger(index) && state.TryReadInteger(index, out long number)
            && number is >= 0 and <= 100)
        {
            result = new Percent((int)number);
            return true;
        }

        result = default;
        return false;
    }

    public static void Push(LuaState state, Percent value) =>
        state.PushInteger(value.Value);
}

public static partial class Progress
{
    [LuaFunction("docs_percent_left")]
    [return: LuaMarshaller(typeof(PercentMarshaller))]
    public static Percent Remaining(
        [LuaMarshaller(typeof(PercentMarshaller))] Percent done) =>
        new(100 - done.Value);
}

[CheatEnginePlugin("Progress lab")]
public sealed class Plugin : CheatEnginePlugin
{
    private LuaRegistrationLease? _lease;

    protected override void OnEnable(PluginContext context)
    {
        using var operation = LuaRuntime.AcquireOperation();
        var result = Progress.TryRegisterLuaFunctions(operation.State);
        if (!result.IsSuccess)
        {
            _ = result.Lease?.ReleaseWithOutcome(operation.State);
            throw new InvalidOperationException($"Registration failed ({result.Kind}).");
        }
        _lease = result.Lease;
    }

    protected override void OnDisable(PluginContext context)
    {
        _lease?.Dispose();
        _lease = null;
    }
}
```

`TryReadInteger` alone follows Lua conversion rules, which can accept a numeric string. Checking `IsInteger` first makes this binding stricter. `TryRead` leaves the stack height unchanged on both paths. The generated return path calls `Push` to add exactly one value. The managed method itself keeps the output in range because its input passed the check.

## Exercise both sides

Build with `dotnet build -c Release`, enable the plugin and try these lines in the Lua Engine.

```lua
print(docs_percent_left(0))
print(docs_percent_left(37))
print(docs_percent_left(100))
print(pcall(docs_percent_left, 101))
print(pcall(docs_percent_left, "37"))
print(docs_percent_left(37))
```

Expect 100, 63 and 0 for the first three calls. The next two cannot pass the marshaller. Inspect the protected call result and error information in your host. An invalid input must never be treated as zero percent complete. The last call should still give 63. Disable the plugin to release the registration.

If the generator rejects the declaration, compare the type in both attributes with `ILuaMarshaller<Percent>`. Check the static member names, the `out` parameter and the return attribute target. [Marshaller contracts](/docs/sdk/reference/cheatengine-sdk-lua-marshalling/), [stack reads](/docs/sdk/reference/cheatengine-sdk-lua-state/) and the [generator tests](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/tests/CheatEngine.SDK.SourceGenerators.LuaBindings.Tests/Generator/LuaMarshallerOutputTests.cs) show the boundary in more detail.
