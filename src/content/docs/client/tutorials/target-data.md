---
title: Explore target data
description: Read process and table facts, understand bounded memory and scans, and navigate Client domain services.
sidebar:
  order: 4
---

Choose a process you authored and are authorized to inspect. Select it in Cheat Engine before enabling the plugin. The Client observes the current selection. A selection change can invalidate target-bound resources, so release them before changing the target. For a first exercise, no target selection is needed to read the current Address List count.

Replace `Plugin.cs` in the project from [Create an activation](/docs/client/tutorials/activation/). This file includes the module registration. It reports only whether each observation succeeded. A debug-output viewer sees the constant templates when the corresponding host log level is enabled.

```csharp
// File: Plugin.cs
using CheatEngine.Client;
using CheatEngine.Client.Hosting;
using CheatEngine.Client.Modules;
using CheatEngine.SDK.Annotations.Plugin;
using Microsoft.Extensions.Logging;

namespace WorkshopPlugin;

[CheatEnginePlugin("Workshop Inventory")]
public sealed class Plugin : CheatEngineClientPlugin
{
    protected override void Configure(CheatEnginePluginBuilder builder)
    {
        builder.Logging.AddCheatEngineHostLog();
        builder.Client.AddModule<InventoryModule>();
    }
}

public sealed class InventoryModule(ILogger<InventoryModule> logger) : ICheatEngineClientModule
{
    public void OnEnabled(ICheatEngineClient client)
    {
        if (client.Processes.TryGetCurrentProcess(out var process, out var processFailure))
        {
            logger.LogInformation("Observed a selected process.");
            _ = process;
        }
        else
        {
            logger.LogInformation("No process observation was available.");
            _ = processFailure.Kind;
        }

        if (client.Tables.TryGetRecordCount(out int count, out var tableFailure))
        {
            logger.LogInformation("Read the Address List count.");
            _ = count;
        }
        else
        {
            logger.LogWarning("Address List count was unavailable.");
            _ = tableFailure.Kind;
        }
    }

    public void OnDisabling(ICheatEngineClient client) { }
}
```

Build using the command in the first lesson, enable the plugin, observe the messages, and disable it. With no selected process, the process observation can be refused. That does not prevent trying the Address List count. Avoid logging process names, addresses, record contents, or failure messages unless your application explicitly asks the user to disclose them.

## Map the data services

| Service | Purpose and practical boundary |
| --- | --- |
| `Processes` | Observe or select a process. Select only your own local test target and treat a changed selection as a new target lifetime. |
| `Inspection` | Copy bounded module, section, region, and symbol data. Resolve names or expressions and use a symbol registration lease when an application owns a registration. Release the lease while its activation and target are valid. |
| `Memory` | Read or write supported primitive values, bytes, bounded strings, pointer chains, homogeneous batches, or a custom value through an explicitly supplied codec. Use a known address in your own test fixture and establish its type and lifetime first. |
| `Patterns` | Scan for an AOB pattern and copy a bounded result set. A result limit bounds the copy, not the host scan. |
| `ValueScans` | Create an experimental scan session, run first and subsequent scans, and copy pages. Dispose or release the session before changing selection. `CECLIENT5001` marks this API experimental. |
| `Tables` | Read copied Address List records and hierarchy, search, or make explicit record changes. Trusted table file operations need configured allowed roots. The default root list denies file access. |

A snapshot is a copy and remains usable as data after the activation. It does not keep its source record or process alive. For collection requests, choose a bound appropriate to your display and check the returned completeness information before claiming the collection is exhaustive. A loaded table can have effects beyond a passive data read, so accept only files you trust and understand.

## Continue a value scan

Start with a completed `IValueScanSession` you own for your practice program. Value scans remain experimental (`CECLIENT5001`). Add this helper as `ScanPreview.cs` in the plugin project. Its caller supplies the completed session and remains responsible for releasing it. The helper counts at most eight pages and reports whether the preview is complete.

```csharp
// File: ScanPreview.cs
using CheatEngine.Client.Scanning;

namespace WorkshopPlugin;

#pragma warning disable CECLIENT5001
internal static class ScanPreview
{
    public static (int Count, bool Complete) CountMatches(
        IValueScanSession session, CancellationToken cancellationToken)
    {
        ValueScanReadRequest request = new(0, 128);
        int total = 0;
        for (int i = 0; i < 8; i++)
        {
            ValueScanPage page = session.Read(request, cancellationToken);
            total += page.Matches.Length;
            if (page.GetNextRequest(128) is not { } next)
                return (total, !page.HasMore);

            request = next;
        }

        return (total, false);
    }
}
#pragma warning restore CECLIENT5001
```

Call `ScanPreview.CountMatches(session, client.Stopping)` from the same activation. If `Complete` is false, report the count as a preview. Refine the scan if you can no longer read the next index.

A short page can still have more results. `GetNextRequest` advances by the number copied and returns `null` at the end, on an empty page or when the next index exceeds Cheat Engine’s signed 32-bit limit. After a new or refined scan, start at zero. Dispose the session when you finish. See the [scanning reference](/docs/client/reference/cheatengine-client-abstractions-scanning/).

## Fluent requests

The Fluent package contributes `client.Memory.At(address)` and `client.Memory.Batch<T>()`, plus `client.Patterns.Aob(pattern)`. Builders are immutable and tied to the service used to create them. For an AOB request, choose `InModule` or `InRange`, a protection or alignment filter as needed, and `Take`, `FirstOrNone`, or `RequireSingle` to express the required cardinality. `Take` bounds the copied addresses. Inspect `IsTruncated` before claiming the result is complete. `FirstOrNone` follows the host's unspecified result order. `RequireSingle` refuses ambiguous or indeterminate uniqueness.

A local scoped scan may block the main thread until the host finishes. On some target types the host performs a global scan and the Client filters its copied results afterward. Cancellation cannot interrupt a scan already started. A missing global result list can be indeterminate rather than proof of zero matches. For concrete request types, limits, codecs, and failure semantics see the [Client guides](/docs/client/guides/) and [Fluent README](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Fluent/README.md).
