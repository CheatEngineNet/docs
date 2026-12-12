---
title: Create a Client activation
description: Generate a plugin and understand the lifetime of its Client and modules.
sidebar:
  order: 2
---

On Windows x64, follow [Getting started with Client](/docs/client/getting-started/) and use `WorkshopPlugin` in place of `ClientStatus`. Choose the .NET 11 source template for the new default or the published 1.2.0 template for .NET 10. Stop after the restore and check [host compatibility](/docs/compatibility/).

The restore creates a lock file. The project directly references Client and SDK. Keep both references and the `CheatEngineClientPluginProject` marker. The SDK supplies entry-point generation and native bridge assets. The Client umbrella package supplies Hosting, Core, DI, Fluent, Abstractions, and the Lua generator.

Replace `Plugin.cs` with the following and remove the template's existing module registrations from that file. The generated `Modules` directory can remain in the project.

```csharp
// File: Plugin.cs
using CheatEngine.Client;
using CheatEngine.Client.Hosting;
using CheatEngine.Client.Modules;
using CheatEngine.SDK.Annotations.Plugin;
using Microsoft.Extensions.Logging;

namespace WorkshopPlugin;

[CheatEnginePlugin("Workshop Plugin")]
public sealed class Plugin : CheatEngineClientPlugin
{
    protected override void Configure(CheatEnginePluginBuilder builder)
    {
        builder.Logging.AddCheatEngineHostLog();
        builder.Client.AddModule<WorkshopModule>();
    }
}

public sealed class WorkshopModule(ILogger<WorkshopModule> logger) : ICheatEngineClientModule
{
    public void OnEnabled(ICheatEngineClient client)
    {
        if (client.Runtime.TryGetSnapshot(out _, out _))
        {
            logger.LogInformation("Workshop captured a runtime snapshot.");
        }
        else
        {
            logger.LogWarning("Workshop could not capture a runtime snapshot.");
        }
    }

    public void OnDisabling(ICheatEngineClient client)
    {
        logger.LogInformation("Workshop activation is stopping.");
    }
}
```

```powershell
dotnet build .\WorkshopPlugin.csproj --configuration Release --no-restore
```

Add the generated `bin\Release\net11.0\WorkshopPlugin.dll` (or `bin\Release\net10.0\WorkshopPlugin.dll` for .NET 10) in Cheat Engine's plugin settings and enable it. Keep the complete output directory together. An attached debugger or debug-output viewer can show the constant host-log templates. Expect a snapshot success or a warning. A successful build alone does not establish a successful host activation. Disable the plugin before the next build.

Hosting creates a fresh configuration, provider, scope, Client, and epoch for each enable. Modules start in registration order. On disable, callbacks run in reverse order, then Hosting drains Client resources before disposing the scope, provider, and configuration. Store copied data when useful, but do not reuse the Client, a session, or a lease after its activation. `Stopping` signals the beginning of shutdown. The host can report multiple cleanup failures after attempting each stage.

If activation fails, check the plugin profile diagnostics and the complete deployment output first. See [troubleshooting](/docs/client/troubleshooting/) and [Hosting lifecycle](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/libs/CheatEngine.Client.Hosting/README.md). Continue with [runtime and results](/docs/client/tutorials/results/).
