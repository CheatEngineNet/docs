---
title: Check a copied module list
description: Use a fixed destination, handle a capacity failure and find the practice executable in an SDK observation.
sidebar:
  order: 14
---

Run the [practice counter](/docs/learn/#build-a-practice-counter-for-the-mcp-lessons) and select its printed PID in a clean Cheat Engine practice session. Leave that selection unchanged during this exercise. This optional lab reads the module names for your own program without copying paths or addresses to a log.

## Supply a destination

Replace `Plugin.cs` in a [fresh SDK project](/docs/sdk/tutorials/first-plugin/). The array sets an upper bound on the number of records this plugin will accept.

```csharp
// File: Plugin.cs
using CheatEngine.SDK.Annotations.Plugin;
using CheatEngine.SDK.Engine.Inspection;
using CheatEngine.SDK.Hosting.Diagnostics;
using CheatEngine.SDK.Hosting.Context;
using CheatEngine.SDK.Hosting.Plugin;

namespace ModuleLab;

[CheatEnginePlugin("SDK module check")]
public sealed class Plugin : CheatEnginePlugin
{
    protected override void OnEnable(PluginContext context)
    {
        ModuleInfo[] buffer = new ModuleInfo[256];
        var status = EngineInspection.EnumerateModules(buffer, out int written);
        if (status != InspectionStatus.Success)
        {
            HostLog.Write(HostLogLevel.Warning, $"Module inspection stopped ({status}).");
            return;
        }

        foreach (ModuleInfo module in buffer.AsSpan(0, written))
        {
            if (string.Equals(module.Name, "MyDemo.exe", StringComparison.OrdinalIgnoreCase))
            {
                HostLog.Write(HostLogLevel.Information, "Found the counter module.");
                return;
            }
        }

        HostLog.Write(HostLogLevel.Information, "No matching module name was reported.");
    }

    protected override void OnDisable(PluginContext context) { }
}
```

Build with `dotnet build -c Release` and enable the plugin. When you launched `MyDemo.exe` directly, look for `Found the counter module.` Launching with `dotnet MyDemo.dll` uses a different executable. Check your launch command and selection if the name is absent. Matching a name is a useful observation but cannot prove process identity.

## Test the bound

1. Disable the plugin and change the array length from 256 to 1.
2. Rebuild and re-enable with the same demo selected. When the host has more than one module, expect `DestinationTooSmall`. This differs from a successful empty collection.
3. Restore the original limit. Never process the unused tail of the buffer or assume a capacity failure gave you the first page.

The array contains managed copies. No host list owner survives the call. A new selection requires a new observation. Compare the [Client version](/docs/client/tutorials/lab-inspection/) and [MCP runtime exercise](/docs/mcp/tutorials/lab-runtime/). Consult [Engine inspection](/docs/sdk/reference/cheatengine-sdk-engine-inspection/) for the explicit process overload, section lists, regions and symbol status codes.
