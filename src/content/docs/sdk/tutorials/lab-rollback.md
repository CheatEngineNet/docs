---
title: Roll back a failed enable
description: "Register two benign Lua functions and unwind a collision safely."
sidebar:
  order: 11
---

This lab makes two distinct registrations in order. If either fails, the catch block closes general dispatch admission and releases acquired leases in reverse order. Create a fresh project as in [the first lesson](/docs/sdk/tutorials/first-plugin/) and replace `Plugin.cs`.

```csharp
// File: Plugin.cs
using CheatEngine.SDK.Annotations.Lua;
using CheatEngine.SDK.Annotations.Plugin;
using CheatEngine.SDK.Hosting.Context;
using CheatEngine.SDK.Hosting.Plugin;
using CheatEngine.SDK.Lua.Registration;
using CheatEngine.SDK.Lua.Runtime;

namespace RollbackLab;

[CheatEnginePlugin("Rollback Lab")]
public sealed class RollbackPlugin : CheatEnginePlugin
{
    private LuaRegistrationLease? _first;
    private LuaRegistrationLease? _second;

    protected override void OnEnable(PluginContext context)
    {
        using var operation = LuaRuntime.AcquireOperation();
        try
        {
            var first = FirstCommands.TryRegisterLuaFunctions(operation.State);
            _first = first.Lease;
            if (!first.IsSuccess)
                throw new InvalidOperationException($"First registration failed: {first.Kind}");

            var second = SecondCommands.TryRegisterLuaFunctions(operation.State);
            _second = second.Lease;
            if (!second.IsSuccess)
                throw new InvalidOperationException($"Second registration failed: {second.Kind}");
        }
        catch
        {
            BeginFailedEnableRollback();
            _ = _second?.ReleaseWithOutcome(operation.State);
            _second = null;
            _ = _first?.ReleaseWithOutcome(operation.State);
            _first = null;
            throw;
        }
    }

    protected override void OnDisable(PluginContext context)
    {
        _second?.Dispose();
        _second = null;
        _first?.Dispose();
        _first = null;
    }
}

internal static partial class FirstCommands
{
    [LuaFunction("docs_lab_first")]
    public static string First() => "first";
}

internal static partial class SecondCommands
{
    [LuaFunction("docs_lab_second")]
    public static string Second() => "second";
}
```

Build and enable it, then run `print(docs_lab_first(), docs_lab_second())` in the Lua Engine. Expect `first` and `second`. Disable it and confirm both names are `nil` if nothing else replaced them.

To exercise the failure path, while the plugin is disabled create a temporary collision in your controlled Lua Engine with `docs_lab_second = function() return 'existing' end`. Enable the plugin. Registration of the second name should fail, and the first registration is released. Check that `docs_lab_first` is `nil` and `docs_lab_second()` still returns `existing`. Remove the temporary global with `docs_lab_second = nil`, then enable again. The host log provides the failure detail. This is a local test global you created, so remove only that known value.

The failure path preserves a lease even when registration itself reports failure. The rollback call occurs directly in the `OnEnable` catch, outside nested dispatch. Release outcomes can report refusal or uncertainty, so production code should record those outcomes when recovery depends on them. See the [Hosting reference](/docs/sdk/reference/cheatengine-sdk-hosting/) and [Lua reference](/docs/sdk/reference/cheatengine-sdk-lua/).
