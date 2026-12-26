---
title: "Build tools and troubleshooting"
description: "Understand generated entry points, ABI boundaries, diagnostics, and plugin deployment."
sidebar:
  order: 7
---

The direct `CheatEngine.SDK` package reference supplies annotations, runtime assemblies, analyzers, generators, and build assets. The entry-point generator creates `CESDK.CESDK` for the managed host. Keep your own code outside the `CESDK` namespace, mark exactly one constructible plugin class, and leave entry-point generation enabled for the normal plugin shape.

## From build to host

1. The compiler reads attributes such as `CheatEnginePlugin`, `LuaFunction`, and `LuaGlobal`.
2. Generators add the entry point, exports, and typed binding implementations. Analyzers report invalid or risky declarations.
3. Package build assets copy the framework-dependent dependencies and native Lua bridge into the output.
4. The controlled Cheat Engine host loads the plugin assembly and calls the generated entry point. Hosting manages lifecycle and the Lua boundary.

`CheatEngine.SDK.Abi` defines the packed plugin initialization and host function-table boundary used by Hosting. The second integer passed to `CEPluginInitialize(IntPtr, int)` is forwarded as a host argument. Its exact meaning and initialization buffer capacity are not established here. Avoid writing a custom ABI entry point unless you are working from the qualified host contract. `Lua.Interop` similarly exposes a lower-level native interface whose stack and lifetime requirements remain the caller's responsibility.

## Diagnose the build

Run these commands from the plugin project directory.

```powershell
dotnet --version
dotnet restore
dotnet build -c Release
dotnet --list-runtimes
```

| Symptom | Action |
| --- | --- |
| `CS9057` or a missing generator | Check parent `global.json` files. Use SDK 11.0.101 for `net11.0`, or SDK 10.0.401 or later in the 10.x line for `net10.0`. |
| `CESDK0001` or `CESDK0002` | Declare exactly one marked plugin with a public parameterless constructor. |
| `CESDK0004` | Move plugin code out of the reserved `CESDK` namespace. |
| `CESDK2001` | Enable `AllowUnsafeBlocks` for a generated Lua export. |
| `CESDK9101` | Use a Windows x64 compatible platform target. |
| `CESDK9102` | Use a framework-dependent managed library deployment. |
| `CESDK1003` | Revisit ownership before disposing a host-owned object. |
| `CESDK5xxx` | Read the experimental API's qualification before depending on it. |

Look up the exact identifier in the [diagnostic catalog](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.0.0/analyzers/docs/README.md). Fix the declaration or lifetime cause and rebuild. Suppressing a diagnostic does not establish a missing host contract. Generated types require partial containing declarations, and supported marshaller signatures are checked at build time.

## Deploy and recover

Keep the entire Release output directory together, including the plugin DLL, dependency and runtime configuration files, SDK assemblies, and `cheatengine-sdk-lua-bridge.dll`. Add the plugin DLL in a controlled host with the [x64 frameworks that match the project target](/docs/compatibility/#check-the-host). The host's runtime configuration affects managed loading for the installation, so record and manage it under your own deployment policy. The SDK's captured host configuration is not an installer default.

If the plugin fails to load, check the selected DLL, the complete output, runtime availability, architecture, generator diagnostics, and debugger output. If enable fails, inspect the logged exception and registration outcome. Disable the plugin and close Cheat Engine before replacing its files. Restart to load the new assembly. Rebuild the whole directory when upgrading versions and consult the [compatibility table](/docs/compatibility/) and [release notes](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.0.0/CHANGELOG.md). SDK 3.0.0 recorded a live rehearsal on Cheat Engine 7.7.3 x64, while exact minimum-host qualification was waived for that release. A successful build alone is not a live-host test.

Return to the [course index](/docs/sdk/tutorials/) or use the [SDK guide](/docs/sdk/guides/) for further details.
