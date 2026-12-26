---
title: Inspect the address list
description: "Read descriptions from the current host-owned list on the lifecycle thread."
sidebar:
  order: 9
---

This plugin reads the visible list and logs up to ten descriptions. It does not select a process, change records, or keep borrowed handles. Set up a fresh project as in [the first lesson](/docs/sdk/tutorials/first-plugin/) and replace its `Plugin.cs`.

```csharp
// File: Plugin.cs
using CheatEngine.SDK.Annotations.Plugin;
using CheatEngine.SDK.Engine.AddressList;
using CheatEngine.SDK.Hosting.Diagnostics;
using CheatEngine.SDK.Hosting.Context;
using CheatEngine.SDK.Hosting.Plugin;

namespace ListLab;

[CheatEnginePlugin("Address List Lab")]
public sealed class ListPlugin : CheatEnginePlugin
{
    protected override void OnEnable(PluginContext context)
    {
        if (!AddressListAccess.TryGetCurrent(out var list) || !list.TryGetCount(out int count))
        {
            HostLog.Write(HostLogLevel.Warning, "Address list is unavailable.");
            return;
        }

        HostLog.Write(HostLogLevel.Information, $"Address list records: {count}");
        for (int index = 0; index < Math.Min(count, 10); index++)
        {
            if (list.TryGetMemoryRecord(index, out var record) && record.TryGetDescription(out var description))
            {
                HostLog.Write(HostLogLevel.Information, $"Record {index}: {description}");
            }
            else
            {
                HostLog.Write(HostLogLevel.Warning, $"Could not read record {index}.");
            }
        }
    }

    protected override void OnDisable(PluginContext context) { }
}
```

Build and enable it with an empty list first. Expect a count of zero in debugger output. Add a benign record to your own test table through the normal Cheat Engine UI, then disable and re-enable the plugin. Its description appears at index zero. If a record disappears or changes while reading, a `Try` call can fail and the plugin logs that fact. The list and record are host-owned borrowed handles, so the plugin never disposes or stores them. The ten-record cap bounds logging, and indices are zero-based. Avoid putting private table descriptions in logs.

The host GUI thread relationship remains an inferred constraint in this SDK profile. This example performs the work synchronously in the lifecycle callback. See the [Engine reference](/docs/sdk/reference/cheatengine-sdk-engine/) for the typed domain.
