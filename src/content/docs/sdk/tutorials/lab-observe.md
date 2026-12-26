---
title: Observe the host
description: "Log typed runtime observations and call a generated host binding."
sidebar:
  order: 8
---

Build a plugin that logs the host version and current runtime snapshot as it enables. This lab needs no selected process. Use the project setup from [the first lesson](/docs/sdk/tutorials/first-plugin/), replacing its `Plugin.cs` with this complete file.

```csharp
// File: Plugin.cs
using CheatEngine.SDK.Annotations.Lua;
using CheatEngine.SDK.Annotations.Plugin;
using CheatEngine.SDK.Engine.Processes;
using CheatEngine.SDK.Hosting.Diagnostics;
using CheatEngine.SDK.Hosting.Context;
using CheatEngine.SDK.Hosting.Plugin;
using CheatEngine.SDK.Hosting.Threading;

namespace ObserveLab;

[CheatEnginePlugin("Observation Lab")]
public sealed class ObservationPlugin : CheatEnginePlugin
{
    protected override void OnEnable(PluginContext context)
    {
        MainThread.Invoke(static _ => Observe(), 0);
    }

    private static void Observe()
    {
        try
        {
            double version = HostFunctions.GetVersion();
            var status = RuntimeObservations.TryObserveRuntimeInfo(out var info);
            HostLog.Write(HostLogLevel.Information, $"Numeric host version: {version}");
            if (!status.IsSuccess || info is null)
            {
                HostLog.Write(HostLogLevel.Warning, $"Observation failed: {status.Kind}");
                return;
            }

            HostLog.Write(HostLogLevel.Information, $"Host version relation: {info.HostVersionRelation}");
            HostLog.Write(HostLogLevel.Information,
                $"Host architecture: {info.SystemArchitecture}, target: {info.TargetArchitecture}, pointer size: {info.PointerSize}");
        }
        catch (Exception exception)
        {
            HostLog.Write(HostLogLevel.Error, "Observation failed.", exception);
        }
    }

    protected override void OnDisable(PluginContext context) { }
}

internal static partial class HostFunctions
{
    [LuaGlobal("getCEVersion")]
    public static partial double GetVersion();
}
```

Build with `dotnet build -c Release`, load the output in the controlled host, and enable the plugin. Open a debugger-output viewer and look for the numeric version and observation status or architecture line. With no target selected, unknown target facts are expected. `info.HostVersionRelation` compares the complete file version with the minimum reference (7.7.0.10621) and newest observed reference (7.7.3.10978). A numeric Lua version alone cannot distinguish builds. If you already have the full `CheatEngineVersion`, call `CheatEngineVersion.ClassifyHostVersion`. Treat the comparison as context and check [host evidence](/docs/compatibility/#host-evidence) separately. A failed global or observation is logged and the plugin still enables.

`OnEnable` runs on the captured thread, so `MainThread.Invoke` takes its inline path here. It illustrates the dispatch boundary without starting a worker or promising host scheduling behavior. If using a worker in a larger plugin, coordinate shutdown and avoid waiting on that worker while it waits on the lifecycle thread. Disable after the test. See the [Engine reference](/docs/sdk/reference/cheatengine-sdk-engine/) and [Hosting reference](/docs/sdk/reference/cheatengine-sdk-hosting/).
