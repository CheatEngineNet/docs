---
title: Preview a structure with Client
description: Inject a read-only service, request a page of field definitions and distinguish an empty list from a failed read.
sidebar:
  order: 15
---

Use `IStructureInspectionClient` to show a saved layout in a plugin. No process selection is required. The service copies global definitions and field metadata without reading field values or following pointers. If you have a trusted practice table with a structure, open it in your isolated host before enabling this plugin. An empty host is useful for testing the first branch too.

The [Client 2.1 rehearsal](/docs/compatibility/#client-rehearsal) passed Q57 on Cheat Engine 7.7.3.10978 x64 with SDK 3.1.0 and .NET 11. That covers one host configuration. The runtime snapshot does not probe the structure API, so an individual read can still fail.

## Inject the reader

Replace `Plugin.cs` in the [WorkshopPlugin template](/docs/client/tutorials/activation/). Client supplies the reader to the module constructor for this activation.

```csharp
using CheatEngine.Client;
using CheatEngine.Client.Hosting;
using CheatEngine.Client.Inspection;
using CheatEngine.Client.Modules;
using CheatEngine.SDK.Annotations.Plugin;
using Microsoft.Extensions.Logging;

namespace WorkshopPlugin;

[CheatEnginePlugin("Client structure preview")]
public sealed class Plugin : CheatEngineClientPlugin
{
    protected override void Configure(CheatEnginePluginBuilder builder)
    {
        builder.Logging.AddCheatEngineHostLog();
        builder.Client.AddModule<StructurePreview>();
    }
}

public sealed class StructurePreview(
    IStructureInspectionClient reader,
    ILogger<StructurePreview> log) : ICheatEngineClientModule
{
    public void OnEnabled(ICheatEngineClient client)
    {
        if (!reader.TryGetStructures(new InspectionCollectionRequest(128),
                out var definitions, out var failure, client.Stopping))
        {
            log.LogWarning("Cannot list structures ({Kind}).", failure.Kind);
            return;
        }

        if (definitions.IsEmpty)
        {
            log.LogInformation("No global structures.");
            return;
        }

        if (!reader.TryReadElements(0, 0, new InspectionCollectionRequest(16),
                out var page, out failure, client.Stopping))
        {
            log.LogWarning("Cannot read the first page ({Kind}).", failure.Kind);
            return;
        }

        if (page.Structure != definitions[0])
        {
            log.LogWarning("Refresh the structure list.");
            return;
        }

        log.LogInformation("Copied {Count} fields.", page.Elements.Length);
        if (page.HasMore)
            log.LogInformation("More fields are available.");
    }

    public void OnDisabling(ICheatEngineClient client) { }
}
```

Build with `dotnet build -c Release --no-restore` and enable the plugin. Check Windows debug output for the message templates. The default logger can redact arguments. To see actual field details, inspect `page.Elements` in your debugger.

## Try a shorter page

Change the second request limit from 16 to 1. Disable the plugin, close the host, rebuild and restart with the same practice table. For a definition with two or more fields, expect `More fields are available.`

- To request another page, keep the structure index and pass `page.NextStartIndex` as the second argument. Stop when `page.HasMore` is false. Read `Offset`, `ByteSize` and `VariableTypeCode` from each returned element.
- The list request must fit all definitions. A copy limit failure discards partial results. A missing definition or an index past the end returns `NotFound`. Refresh after an edit, even if a new header compares equal.
- The reader belongs to the activation. Resolve it again when the plugin is re-enabled. Compare the [SDK buffer example](/docs/sdk/tutorials/lab-structures/) or see the [Client inspection reference](/docs/client/reference/cheatengine-client-abstractions-inspection/).
