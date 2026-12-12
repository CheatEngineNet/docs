---
title: "SDK package contents"
description: "See what the CheatEngine.SDK NuGet package ships and how it configures a plugin project."
---

Packages built from `main` contain both `lib/net11.0/` and `lib/net10.0/`. NuGet selects the folder that matches your plugin. The [quickstart](/docs/sdk/getting-started/) defaults to .NET 11.

The published `CheatEngine.SDK` 2.0.2 package contains `net10.0` assemblies, which a `net11.0` project can also reference. Add it as a direct reference in the plugin project. Its six library assemblies, source generators, analyzers, and Windows x64 Lua bridge ship together. The NuGet dependency group is empty. [Release package](https://www.nuget.org/packages/CheatEngine.SDK/2.0.2)

## Library assemblies

| Assembly | Use it for |
| --- | --- |
| `CheatEngine.SDK.Annotations` | Plugin and Lua binding attributes, plus thread and lifetime metadata |
| `CheatEngine.SDK.Hosting` | Plugin lifecycle, host context, main-thread dispatch, and logging |
| `CheatEngine.SDK.Engine` | Typed host and target capabilities, objects, addresses, scan results, and ownership |
| `CheatEngine.SDK.Lua` | Protected calls, stack frames, value marshalling, callbacks, registration, and references |
| `CheatEngine.SDK.Lua.Interop` | Low-level Lua 5.3 interop used by the managed Lua layer |
| `CheatEngine.SDK.Abi` | Managed bootstrap records and the native host function table |

The assemblies and their XML documentation are under `lib/net10.0/` in 2.0.2. Browse the [SDK API reference](/docs/sdk/reference/) for individual namespaces and members. [SDK package manifest](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/src/CheatEngine.SDK/CheatEngine.SDK.csproj)

## Build-time components

| Component | Role |
| --- | --- |
| Entry Point generator | Emits `CESDK.CESDK.CEPluginInitialize(IntPtr, int)` for the managed Cheat Engine loader |
| Lua Bindings generator | Emits typed calls and bindings for `[LuaGlobal]`, `[LuaFunction]`, and the Lua object attributes |
| Shared generator assembly | Supplies common code used by the shipped generators |
| Analyzers and code fixes | Report invalid plugin or binding shapes and lifecycle mistakes. Some rules provide an IDE fix. |

The shipping Roslyn components are under `analyzers/dotnet/cs/`. The SDK uses the stock `dotnet new classlib` template for new plugin projects. The Engine API generator builds the SDK's own typed bindings in the source repository. [SDK package guide](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/src/CheatEngine.SDK/README.md#what-is-inside)

## Direct reference settings

| Setting | Meaning |
| --- | --- |
| `EnableDynamicLoading` | Defaults to `true` when unset. It includes the dependencies and runtime files needed to load the plugin as a component. |
| `CheatEngineSdkGenerateEntryPoint` | Defaults to `true` when unset. Set it to `false` only if you own the complete managed bootstrap. |
| `AllowUnsafeBlocks` | You control this setting. Enable it when your project exports `[LuaFunction]` methods. |
| `PlatformTarget` | Use `x64`, `AnyCPU`, or leave it unset. The packaged Lua bridge still requires the x64 Windows host process. |

The package includes the prebuilt bridge as a direct build asset and copies it into the plugin's output directory. You can build a plugin with the .NET toolchain alone. Source contributors rebuilding the bridge need xmake and a Windows x64 C toolchain. [Build props and targets](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/src/CheatEngine.SDK/build) · [Lua bridge source guide](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/native/cheatengine-sdk-lua-bridge/README.md)

The SDK is an independent project. Its source is MIT licensed, and Cheat Engine is distributed separately under its own terms. [SDK license](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/LICENSE)
