---
title: Getting started with Client
description: Install the Client template, build a managed plugin, and observe runtime facts from a local activation.
---

Start in an empty folder on Windows x64 with .NET SDK 11.0.101. Use the same template package for either target. Select the framework that matches your [Cheat Engine 7.7 x64 managed host](/docs/compatibility/#check-the-host).

## Build the .NET 11 template

Install the [published template](https://www.nuget.org/packages/CheatEngine.Client.Templates/2.1.0) once. Run `dotnet new uninstall` to identify an older installation if the CLI reports a conflict.

```powershell
dotnet new install CheatEngine.Client.Templates@2.1.0
dotnet new ceplugin --name ClientStatus
Set-Location ClientStatus
```

The template defaults to `net11.0` with C# 15. Open `ClientStatus.csproj` and check the direct references to `CheatEngine.Client` 2.1.0 and `CheatEngine.SDK` 3.1.0. The template also references `Microsoft.Extensions.Configuration.Json` 11.0.1 for .NET 11 or 10.0.16 for .NET 10. The first restore writes `packages.lock.json`. Keep it with your project and run `dotnet restore --locked-mode` to check future builds against that graph.

## Use the published .NET 10 template

For a .NET 10 host, install the same 2.1.0 template with SDK 10.0.405 or SDK 11.0.101. Use the following creation command **instead of** the default above. The template selects C# 14 and the .NET 10 package assets.

```powershell
dotnet new ceplugin --name ClientStatus --framework net10.0
Set-Location ClientStatus
```

If you already maintain a Client 1.x project, follow the [upgrade steps](/docs/client/troubleshooting/#upgrading) before rebuilding. See the [tagged template source](https://github.com/CheatEngineNet/CheatEngine.Client/tree/v2.1.0/src/CheatEngine.Client.Templates/content/CheatEngine.Plugin) to compare project settings.

## Add a read-only activation check

Replace the generated `Plugin.cs` with this example. The module receives the current `ICheatEngineClient` when Cheat Engine enables the plugin. It asks for a runtime snapshot and reports whether the capture succeeded. The example can run with no process selected. [Module interface](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Abstractions/Modules/ICheatEngineClientModule.cs) · [Runtime interface](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Abstractions/Runtime/ICheatEngineRuntime.cs)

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

Before installing, you can [check the deployment](/docs/client/troubleshooting/#check-a-deployment) without loading it.

1. Keep the complete `bin\Release\net11.0` output together, or `bin\Release\net10.0` if you chose .NET 10. It contains the plugin DLL, dependency and runtime configuration manifests, Client and SDK assemblies, and the native Lua bridge. [Managed deployment](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Hosting/README.md#managed-deployment-folder)
2. In Cheat Engine’s plugin settings, add and enable `ClientStatus.dll` from that output folder. Activation inside Cheat Engine is how the plugin obtains the Client instance. [SDK plugin loading guide](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.1.0/tests/CheatEngine.SDK.LivePlugin/README.md#run-it-in-cheat-engine)
3. Check the Cheat Engine process’s Windows debug output for `Client captured a runtime snapshot.` The example enables the SDK host log provider, which sends constant message templates to that output by default. [Host log provider](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Hosting/README.md#cheat-engine-host-log-opt-in)

Before redeploying, disable the plugin and close Cheat Engine. Deploy to a fresh folder and restart the host to load rebuilt managed code. For connection and credential setup from a separate MCP application, see [CheatEngine.Mcp](/docs/mcp/). [Deployment lifecycle](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Templates/content/CheatEngine.Plugin/README.md#build)
