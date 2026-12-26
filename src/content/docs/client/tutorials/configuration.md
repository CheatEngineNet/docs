---
title: Configure, observe, and deploy
description: Compose activation-local services, validate settings, and deploy the complete managed output.
sidebar:
  order: 6
---

`CheatEnginePluginBuilder` exposes configuration, services, logging, Client registration, and `PluginDirectory`. Add application services and Client modules in `Configure`. Hosting validates its provider and options before starting modules. A module can receive application services through constructor injection, as the logger in [Create an activation](/docs/client/tutorials/activation/) does.

The provider is recreated for each enable. Core uses provider-local singleton registrations, so a second scope from the same provider does not create another activation. Container-created services are disposed by the container. Avoid registering one disposable object through several owning descriptors. Externally supplied instances remain application-owned.

## Settings and budgets

Follow [Share settings between modules](/docs/client/tutorials/lab-services/) for a complete project with a JSON file, constructor injection and a test for accidental state reuse.

The template includes `appsettings.json`. Load application configuration explicitly from `builder.PluginDirectory`, with reload disabled. `AppContext.BaseDirectory` is the host process directory and may point elsewhere. `CheatEngineClientOptions` has an initially empty `AllowedTableRoots` list and `MemoryResourceLimits`. Roots must be absolute, nonblank, and unique after normalization. An empty list denies table-file operations. Configure only directories whose files the user trusts. Memory limits are validated and copied when Client services are constructed, so later options changes do not alter the active memory policy. Runtime capabilities and unsafe Lua policy are not inferred from a settings file.

Use [the DI package guide](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Extensions.DependencyInjection/README.md) for binding and configuration examples. Application-owned codecs can be registered as services and passed explicitly to memory requests. Client does not resolve them implicitly.

## Logging and cleanup

`builder.Logging.AddCheatEngineHostLog()` opts into SDK host logging. The default sink is Windows debug output and the default provider logs message templates without formatted values. Use constant structured templates. Interpolated strings can put sensitive values in the template itself. Formatted messages and exception details are an explicit opt-in and may expose paths, addresses, values, or Lua text.

Hosting identifies the activation with event 20. Cleanup stage failures are event 6, followed by aggregate cleanup counts. An external Lua state reset can produce event 8 and refuse further Lua work until a new activation. When investigating, preserve the failure kind and host effect while avoiding private values. More detail is in the [Hosting diagnostics guide](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Hosting/README.md#cleanup-diagnostics-and-redaction).

## Reproducible deployment

The template writes a package lock on restore. Pin the exact .NET SDK for reproducible restores and use `dotnet restore --locked-mode`. Build while the plugin is disabled. To stage the complete managed output into a separate directory, run this from the project directory.

```powershell
dotnet restore .\WorkshopPlugin.csproj --locked-mode
dotnet build .\WorkshopPlugin.csproj --configuration Release --no-restore -p:CheatEnginePluginOutputPath=C:\CheatEngineDeploy\WorkshopPlugin
```

The deployment target validates the plugin DLL, dependency and runtime manifests, managed Client and SDK closure, and native Lua bridge before staging. Individual destination files are replaced, so keep the plugin disabled throughout. This prepares a folder and does not modify Cheat Engine's installation or plugin list. Enable the plugin DLL from the completed folder using the host's plugin settings. A managed plugin needs the complete output and a compatible configured host. AOT compatibility analysis does not make it a standalone native plugin.

Build diagnostics `CECLIENT001` through `CECLIENT018` identify profile or deployment errors. Use the [plugin doctor](/docs/client/troubleshooting/#check-a-deployment) for optional host checks (`CECLIENT019` through `CECLIENT021`). Check direct package references, target `net11.0` with C# 15 or `net10.0` with C# 14, x64 or AnyCPU, exactly one attributed Client plugin, and intact output files. See [troubleshooting](/docs/client/troubleshooting/) and the [template guide](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Templates/README.md).
