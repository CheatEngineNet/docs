---
title: Share settings between modules
description: Use configuration, dependency injection and two modules to verify activation order and service lifetimes.
sidebar:
  order: 12
---

Build two modules that share one observation. The first module reports whether a runtime snapshot succeeded. The second reads that result from the same object. Disable and re-enable the plugin to check that both modules get a fresh object.

## Set a local preference

Start with the [WorkshopPlugin template](/docs/client/tutorials/activation/). In the new practice project, use this `appsettings.json`. The template copies it to the output folder. Keep the table roots empty for the exercise.

```json
{
  "Workshop": { "ShowStatus": true },
  "CheatEngineClient": {
    "AllowedTableRoots": [],
    "MemoryResourceLimits": { "MaximumReadBytes": 4096 }
  }
}
```

`Workshop` belongs to your application. `CheatEngineClient` is the section the Client options binder consumes. Setting the read budget demonstrates configuration without requesting any memory access.

## Compose two modules

Replace `Plugin.cs` with this file. The same activation scope supplies `Observation` to both constructors.

```csharp
// File: Plugin.cs
using CheatEngine.Client;
using CheatEngine.Client.Hosting;
using CheatEngine.Client.Modules;
using CheatEngine.SDK.Annotations.Plugin;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace WorkshopPlugin;

[CheatEnginePlugin("Shared status")]
public sealed class Plugin : CheatEngineClientPlugin
{
    protected override void Configure(CheatEnginePluginBuilder builder)
    {
        builder.Configuration.SetBasePath(builder.PluginDirectory)
            .AddJsonFile("appsettings.json", optional: false, reloadOnChange: false);
        builder.Logging.AddCheatEngineHostLog();
        builder.Client.BindConfiguration(builder.Configuration);
        builder.Services.AddScoped<Observation>();
        builder.Client.AddModule<Capture>();
        builder.Client.AddModule<Report>();
    }
}

public sealed class Observation
{
    public bool? Success { get; set; }
}

public sealed class Capture(Observation state, ILogger<Capture> log)
    : ICheatEngineClientModule
{
    public void OnEnabled(ICheatEngineClient client)
    {
        if (state.Success.HasValue)
            throw new InvalidOperationException("Unexpected previous result.");
        state.Success = client.Runtime.TryGetSnapshot(out _, out _);
        log.LogInformation("Capture finished.");
    }

    public void OnDisabling(ICheatEngineClient client)
    {
        log.LogInformation("Capture stopping.");
    }
}

public sealed class Report(Observation state, IConfiguration configuration,
    ILogger<Report> log) : ICheatEngineClientModule
{
    public void OnEnabled(ICheatEngineClient client)
    {
        if (!state.Success.HasValue)
            throw new InvalidOperationException("Capture must run first.");
        if (!bool.TryParse(configuration["Workshop:ShowStatus"], out bool show) || !show)
            return;

        if (state.Success.Value)
            log.LogInformation("Snapshot available.");
        else
            log.LogWarning("Snapshot unavailable.");
    }

    public void OnDisabling(ICheatEngineClient client)
    {
        log.LogInformation("Report stopping.");
    }
}
```

## Verify the sequence

Run `dotnet build -c Release --no-restore` from the template project. Confirm `appsettings.json` is next to the DLL you enable. In Windows debug output, look for these messages from your modules among the Hosting events.

1. `Capture finished.` means the query returned. A failure is still a result.
2. `Snapshot available.` or `Snapshot unavailable.` shows the second module received the same scoped object.
3. Disable the plugin. `Report stopping.` comes before `Capture stopping.` because shutdown unwinds module order.
4. Set `ShowStatus` to `false` in the source file, rebuild while disabled and enable again. Expect the capture message without a report message. The two stopping messages still appear on disable.

The three possible values are deliberate. `null` means no observation yet, `false` means the query failed and `true` means a snapshot is available. If you invert the two registration lines in a practice build, the report module should reject the missing observation. Restore the order and rebuild. This check also catches accidental registration of the state as a transient service, which would give each module its own instance.

## Diagnose an early failure

With `optional: false` a missing configuration file can fail setup before either module starts. A malformed setting or invalid Client limit can also fail activation. Check the deployed copy, fix the value and re-enable. Reload is disabled so editing the file alone cannot change an active scope. Leave disposal of container-created services to the provider.

See [DI registrations](/docs/client/reference/cheatengine-client-extensions-dependencyinjection/), [module contracts](/docs/client/reference/cheatengine-client-abstractions-modules/) and [Hosting diagnostics](/docs/client/reference/diagnostics/).
