---
title: Build a request and a read-only codec
description: Validate a Fluent scan plan and decode a small managed fixture without touching target memory.
sidebar:
  order: 10
---

This lab constructs a Fluent request without executing it. It also implements a codec for a four-byte little-endian fixture and checks its decoding against local bytes. It makes no scan or target-memory call. Replace `Plugin.cs` in the project from [Create an activation](/docs/client/tutorials/activation/) and build while disabled.

```csharp
// File: Plugin.cs
using System.Buffers.Binary;
using CheatEngine.Client;
using CheatEngine.Client.Hosting;
using CheatEngine.Client.Memory;
using CheatEngine.Client.Modules;
using CheatEngine.Client.Results;
using CheatEngine.Client.Scanning;
using CheatEngine.SDK.Annotations.Plugin;
using CheatEngine.SDK.Engine.Values;
using Microsoft.Extensions.Logging;

namespace WorkshopPlugin;

[CheatEnginePlugin("Workshop Request Lab")]
public sealed class Plugin : CheatEngineClientPlugin
{
    protected override void Configure(CheatEnginePluginBuilder builder)
    {
        builder.Logging.AddCheatEngineHostLog();
        builder.Client.AddModule<RequestLab>();
    }
}

public readonly record struct FixtureValue(int Number);

public sealed class FixtureCodec : IMemoryCodec<FixtureValue>
{
    public static FixtureValue Decode(ReadOnlySpan<byte> bytes) =>
        new(BinaryPrimitives.ReadInt32LittleEndian(bytes));

    public bool TryRead(IMemoryReadContext context, Address address,
        out FixtureValue value, out CheatEngineFailure failure)
    {
        Span<byte> bytes = stackalloc byte[sizeof(int)];
        if (!context.TryReadBytes(address, bytes, out failure))
        {
            value = default;
            return false;
        }
        value = Decode(bytes);
        return true;
    }

    public bool TryWrite(IMemoryWriteContext context, Address address,
        in FixtureValue value, out CheatEngineFailure failure)
    {
        failure = default;
        return false;
    }
}

public sealed class RequestLab(ILogger<RequestLab> logger) : ICheatEngineClientModule
{
    public void OnEnabled(ICheatEngineClient client)
    {
        try
        {
            var basePlan = client.Patterns.Aob("48 8B ?? ??");
            var scopedPlan = basePlan.InModule("workshop-fixture.exe").Executable();
            var terminal = scopedPlan.Take(8);
            _ = terminal;
            if (basePlan.Module is null && scopedPlan.Module is not null)
                logger.LogInformation("Immutable scan plan was constructed.");
        }
        catch (ArgumentException)
        {
            logger.LogWarning("Scan plan validation failed.");
        }

        byte[] fixture = [42, 0, 0, 0];
        FixtureValue decoded = FixtureCodec.Decode(fixture);
        if (decoded.Number == 42)
            logger.LogInformation("Local codec fixture decoded correctly.");
        else
            logger.LogWarning("Local codec fixture did not decode correctly.");
    }

    public void OnDisabling(ICheatEngineClient client) { }
}
```

```powershell
dotnet build .\WorkshopPlugin.csproj --configuration Release --no-restore
```

Enable and check Windows debug output for both success messages. Disable after the check. The module name is a plan input and need not exist because the terminal is never executed. Change the local fixture's first byte and rebuild to observe the decoding check fail. Restore it afterward.

`Aob`, `InModule`, and `Take` validate input as the plan is constructed. A builder is an immutable value. The original plan has no module, while the scoped one does. `Take(8)` selects a maximum copied count, and executing it would perform a host scan. A read codec receives a temporary bounded context and must not retain it. `TryReadBytes` fills the entire four-byte buffer or reports failure, which the codec passes on unchanged. The write member deliberately returns failure without writing. A default failure asks the Client to classify it from observed context, so callers should not infer a specific refusal kind from this example. For a real fixture read, first establish a valid address and ownership in your own process and pass the codec explicitly in a `MemoryReadRequest<FixtureValue>`. This lab leaves that target-dependent operation out.
