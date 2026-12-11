---
title: Getting started with Client
description: Install the Client template, build a managed plugin, and observe runtime facts from a local activation.
---

Use Windows x64, Cheat Engine 7.7 x64 with its managed .NET 10 host configured, and .NET SDK **10.0.402 or later**. The plugin targets `net10.0` and uses C# 14. See the [compatibility matrix](/docs/compatibility/) for runtime requirements and the release’s qualification evidence. [Client requirements](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/README.md#requirements)

## Create the project

From the folder where you want the new project, install the 1.2.0 template and create `ClientStatus`. The generated project references `CheatEngine.Client` 1.2.0 and `CheatEngine.SDK` 2.0.2 directly. It also writes `packages.lock.json` on restore. [Client template](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/templates/CheatEngine.Client.Templates/README.md#create-a-plugin) · [.NET template installation](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-new-install#examples)

```powershell
dotnet new install CheatEngine.Client.Templates@1.2.0
dotnet new ceplugin --name ClientStatus
Set-Location ClientStatus
```

Keep `<CheatEngineClientPluginProject>true</CheatEngineClientPluginProject>` and both direct package references. Hosting uses the marker to check your build profile, and the SDK reference provides the entry-point generator and the native Lua bridge. [Build profile](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/libs/CheatEngine.Client.Hosting/README.md#build-diagnostics)

## Add a read-only activation check

Replace the generated `Plugin.cs` with this example. The module receives the current `ICheatEngineClient` when Cheat Engine enables the plugin. It asks for a runtime snapshot and reports whether the capture succeeded. The example can run with no process selected. [Module interface](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/libs/CheatEngine.Client.Abstractions/Modules/ICheatEngineClientModule.cs) · [Runtime interface](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/libs/CheatEngine.Client.Abstractions/Runtime/ICheatEngineRuntime.cs)

```csharp
using CheatEngine.Client;
using CheatEngine.Client.Hosting;
using CheatEngine.Client.Modules;
using CheatEngine.SDK.Annotations.Plugin;
using Microsoft.Extensions.Logging;

namespace ClientStatus;

[CheatEnginePlugin("Client Status")]
public sealed class Plugin : CheatEngineClientPlugin
{
    protected override void Configure(CheatEnginePluginBuilder builder)
    {
        builder.Logging.AddCheatEngineHostLog();
        builder.Client.AddModule<HostStatusModule>();
    }
}

public sealed class HostStatusModule(ILogger<HostStatusModule> logger) : ICheatEngineClientModule
{
    public void OnEnabled(ICheatEngineClient client)
    {
        if (client.Runtime.TryGetSnapshot(out _, out _))
        {
            logger.LogInformation("Client captured a runtime snapshot.");
            return;
        }

        logger.LogWarning("Client could not capture a runtime snapshot.");
    }

    public void OnDisabling(ICheatEngineClient client)
    {
    }
}
```

## Build and enable the plugin

```powershell
dotnet build .\ClientStatus.csproj --configuration Release --no-restore
```

1. Keep the complete `bin\Release\net10.0` output together. It contains the plugin DLL, dependency and runtime configuration manifests, Client and SDK assemblies, and the native Lua bridge. [Managed deployment](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/libs/CheatEngine.Client.Hosting/README.md#managed-deployment-folder)
2. In Cheat Engine’s plugin settings, add and enable `ClientStatus.dll` from that output folder. Activation inside Cheat Engine is how the plugin obtains the Client instance. [SDK plugin loading guide](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/tests/CheatEngine.SDK.LivePlugin/README.md#run-it-in-cheat-engine)
3. Check the Cheat Engine process’s Windows debug output for `Client captured a runtime snapshot.` The example enables the SDK host log provider, which sends constant message templates to that output by default. [Host log provider](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/libs/CheatEngine.Client.Hosting/README.md#cheat-engine-host-log-opt-in)

Build and deploy while the plugin is disabled. For connection and credential setup from a separate MCP application, see [CheatEngine.Mcp](/docs/mcp/). [Deployment lifecycle](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/templates/CheatEngine.Client.Templates/content/CheatEngine.Plugin/README.md#build)
