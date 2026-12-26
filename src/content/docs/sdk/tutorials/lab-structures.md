---
title: Preview a structure with the SDK
description: Copy a bounded list of global definitions, read one page of field offsets and handle host edits.
sidebar:
  order: 16
---

A saved structure describes how fields are arranged. For example, a four-byte field can begin at offset 8. This plugin reads that layout without selecting a process, reading values or modifying the definition.

Use a clean Cheat Engine session. An empty list is a valid first result. To see fields, open a trusted practice table of your own that contains a global structure. Avoid loading tables from unknown sources.

The [SDK 3.1 rehearsal](/docs/compatibility/#sdk-rehearsal) verified field paging and cleanup on Cheat Engine 7.7.3.10978 x64 with both .NET 11 and .NET 10. Check the actual return status on your host.

## List definitions and copy the first page

Replace `Plugin.cs` in a [fresh SDK project](/docs/sdk/tutorials/first-plugin/). The host runs `OnEnable` on the main thread. Both `StructureCatalog` calls must run there.

```csharp
using CheatEngine.SDK.Annotations.Plugin;
using CheatEngine.SDK.Engine.Inspection;
using CheatEngine.SDK.Hosting.Context;
using CheatEngine.SDK.Hosting.Diagnostics;
using CheatEngine.SDK.Hosting.Plugin;

namespace StructureLab;

[CheatEnginePlugin("SDK structure preview")]
public sealed class Plugin : CheatEnginePlugin
{
    protected override void OnEnable(PluginContext context)
    {
        StructureInfo[] definitions = new StructureInfo[128];
        var status = StructureCatalog.TryGetStructures(definitions, out int count);
        if (status != InspectionStatus.Success)
        {
            HostLog.Write(HostLogLevel.Warning, $"Structure list unavailable ({status}).");
            return;
        }

        if (count == 0)
        {
            HostLog.Write(HostLogLevel.Information, "No global structures.");
            return;
        }

        StructureElementInfo[] fields = new StructureElementInfo[16];
        status = StructureCatalog.TryReadElements(0, 0, fields, out var header, out int copied);
        if (status != InspectionStatus.Success || header != definitions[0])
        {
            HostLog.Write(HostLogLevel.Warning, "Refresh the structure list.");
            return;
        }

        HostLog.Write(HostLogLevel.Information, $"Copied {copied} of {header.ElementCount} fields.");
        foreach (var field in fields.AsSpan(0, copied))
            HostLog.Write(HostLogLevel.Information, $"Offset {field.Offset}, size {field.ByteSize}.");
    }

    protected override void OnDisable(PluginContext context) { }
}
```

Run `dotnet build -c Release`, enable the plugin and check the Windows debug output. A structure with 20 fields should produce `Copied 16 of 20 fields.` and 16 offset and size pairs. An empty definition produces zero pairs.

## Read the result correctly

- **Definitions.** The list must fit. `DestinationTooSmall` reports the required count and leaves the destination unchanged. Keep a maximum budget and treat failure as an unavailable list.
- **Fields.** The first two arguments are the zero-based structure index and starting field index. To preview the next page, keep the same structure index and advance by `copied`. Stop at `header.ElementCount`, on failure or if the read makes no progress.
- **Edits.** Names can repeat and indices can move. A changed header is a reason to refresh. Equal headers cannot prove that fields stayed unchanged between reads. Preserve the order and original type codes when displaying a page.

Compare the [Client version](/docs/client/tutorials/lab-structures/) or look up [StructureCatalog](/docs/sdk/reference/cheatengine-sdk-engine-inspection/).
