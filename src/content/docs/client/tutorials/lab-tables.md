---
title: Inspect a practice Address List
description: Copy a bounded list, inspect record IDs, and handle an oversized or changing list.
sidebar:
  order: 8
---

Start with a fresh Cheat Engine session and an empty Address List. Use the `WorkshopPlugin` template project from [Create an activation](/docs/client/tutorials/activation/). Replace `Plugin.cs` with this complete plugin and build it while disabled.

```csharp
// File: Plugin.cs
using CheatEngine.Client;
using CheatEngine.Client.Hosting;
using CheatEngine.Client.Modules;
using CheatEngine.Client.Tables;
using CheatEngine.SDK.Annotations.Plugin;
using Microsoft.Extensions.Logging;

namespace WorkshopPlugin;

[CheatEnginePlugin("Workshop Table Lab")]
public sealed class Plugin : CheatEngineClientPlugin
{
    protected override void Configure(CheatEnginePluginBuilder builder)
    {
        builder.Logging.AddCheatEngineHostLog();
        builder.Client.AddModule<TableLab>();
    }
}

public sealed class TableLab(ITableDetailsClient details, ILogger<TableLab> logger) : ICheatEngineClientModule
{
    public void OnEnabled(ICheatEngineClient client)
    {
        if (!client.Tables.TryGetSnapshot(new MemoryRecordCollectionRequest(32),
                out var table, out var failure))
        {
            logger.LogWarning("Table snapshot was unavailable or exceeded its limit.");
            _ = failure.Kind;
            return;
        }

        if (table.RecordCount == 0)
        {
            logger.LogInformation("The practice Address List is empty.");
            return;
        }

        foreach (var record in table.Records)
        {
            // These are copied values. Keep private details out of the default log.
            _ = record.Id;
            _ = record.Index;
            _ = record.Content.Description;
        }

        var firstId = table.Records[0].Id;
        if (client.Tables.TryGetRecord(firstId, out var current, out var lookupFailure))
        {
            logger.LogInformation("Looked up the first record by ID.");
            _ = current.Index;
            if (details.TryGetDiagnostics(firstId, out var status, out var readFailure))
            {
                logger.LogInformation("Cached readability known: {Known}. Timing available: {Timed}.",
                    status.CachedReadability.HasValue, status.ProcessingMilliseconds.HasValue);
            }
            else
            {
                logger.LogWarning("Record diagnostics unavailable. Failure kind {Kind}", readFailure.Kind);
            }
        }
        else
        {
            logger.LogWarning("The first record could not be looked up.");
            _ = lookupFailure.Kind;
        }
    }

    public void OnDisabling(ICheatEngineClient client) { }
}
```

## Interpret the record diagnostics

`ITableDetailsClient` is injected separately. `TryGetDiagnostics` returns one `MemoryRecordDiagnostics` snapshot without fetching the record value. A null `CachedReadability` means the cached observation is missing. A null `ProcessingMilliseconds` means activation timing is unavailable. Neither value should be converted to zero or false just to fill a display. The record may have disappeared between calls, so inspect the failure before using either field. [Table details](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.0.0/TABLE-DETAILS.md)

```powershell
dotnet build .\WorkshopPlugin.csproj --configuration Release --no-restore
```

Enable the plugin and observe `The practice Address List is empty.` in Windows debug output. Disable it. To explore nonempty data, add a harmless manual record to the practice list using the host UI, then re-enable. The plugin copies up to the requested limit and looks up the first copied record by ID. It never activates, edits, or deletes the record.

The snapshot operation copies the complete top-level list or fails when it exceeds the limit. It does not silently return a page. For a UI that needs small pages, use `TryGetRecordCount` and `TryGetRecordAt` with bounded index ranges, handle a failure at every index, and refresh after edits. Separate calls are not an atomic page snapshot, so concurrent list changes can shift indexes or remove records. An ID is useful for lookup in the current host list, while the copied snapshot remains a historical value. A stale ID can fail. Do not treat it as a persistent identifier across sessions or unrelated tables. Descriptions, expressions, and values are user data and should only be displayed with the user's intent.
