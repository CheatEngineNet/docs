---
title: Create a Client activation
description: Generate a plugin and understand the lifetime of its Client and modules.
sidebar:
  order: 2
---

Use Windows x64, .NET SDK 10.0.402 or later, and Cheat Engine 7.7 x64 with its managed .NET 10 host already configured. See [compatibility](/docs/compatibility/) for the supported host profile and qualification limits. Create a fresh project in a working folder.

```powershell
dotnet new install CheatEngine.Client.Templates@1.2.0
dotnet new ceplugin --name WorkshopPlugin
Set-Location .\WorkshopPlugin
```

The template restores packages and creates a lock file. Its project directly references Client 1.2.0 and SDK 2.0.2. Keep both references and the `CheatEngineClientPluginProject` marker. The SDK supplies entry-point generation and native bridge assets. The Client umbrella package supplies Hosting, Core, DI, Fluent, Abstractions, and the Lua generator.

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

Add the generated `bin\Release\net10.0\WorkshopPlugin.dll` in Cheat Engine's plugin settings and enable it. Keep the complete output directory together. An attached debugger or debug-output viewer can show the constant host-log templates. Expect a snapshot success or a warning. A successful build alone does not establish a successful host activation. Disable the plugin before the next build.

Hosting creates a fresh configuration, provider, scope, Client, and epoch for each enable. Modules start in registration order. On disable, callbacks run in reverse order, then Hosting drains Client resources before disposing the scope, provider, and configuration. Store copied data when useful, but do not reuse the Client, a session, or a lease after its activation. `Stopping` signals the beginning of shutdown. The host can report multiple cleanup failures after attempting each stage.

If activation fails, check the plugin profile diagnostics and the complete deployment output first. See [troubleshooting](/docs/client/troubleshooting/) and [Hosting lifecycle](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/libs/CheatEngine.Client.Hosting/README.md). Continue with [runtime and results](/docs/client/tutorials/results/).
