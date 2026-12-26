---
title: Releases
description: Download the documented versions and choose the right migration guide for your plugin or gateway.
---

**SDK 3 and Client 2 require a rebuild.** Keep `net10.0` for a .NET 10 host or target `net11.0` for the default .NET 11 setup. The MCP 2.1.0 release ZIP needs .NET 11.

| Project | Version | Release notes | Distribution |
| --- | --- | --- | --- |
| [SDK](/docs/sdk/) | **3.0.0** | [SDK v3.0.0](https://github.com/CheatEngineNet/CheatEngine.SDK/releases/tag/v3.0.0) | [NuGet](https://www.nuget.org/packages/CheatEngine.SDK/3.0.0) |
| [Client](/docs/client/) | **2.0.0** | [Client v2.0.0](https://github.com/CheatEngineNet/CheatEngine.Client/releases/tag/v2.0.0) | [NuGet](https://www.nuget.org/packages/CheatEngine.Client/2.0.0) · [Template](https://www.nuget.org/packages/CheatEngine.Client.Templates/2.0.0) |
| [MCP](/docs/mcp/) | **2.1.0** | [MCP v2.1.0](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.1.0) | [Windows x64 ZIP](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/download/v2.1.0/CheatEngine.Mcp-2.1.0-win-x64.zip) · [SHA-256](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/download/v2.1.0/SHA256SUMS.txt) |

## Upgrade guides

- [SDK 2 to 3](/docs/sdk/guides/#upgrading-an-existing-plugin) covers the new context argument on both lifecycle callbacks.
- [Client 1 to 2](/docs/client/troubleshooting/#upgrading) covers direct references, lock files and the hooks you can keep.
- [MCP 2.0 to 2.1](/docs/mcp/migration/) covers the host runtime, paired files and tool discovery.

Check [host compatibility and test evidence](/docs/compatibility/) before replacing a deployment.

## Source builds after these releases

The following changes are for developers building from source. They are absent from SDK 3.0.0, Client 2.0.0 and the MCP 2.1.0 ZIP. For Client, use the SDK revision pinned in the same checkout.

- **Inspect structures.** On the host’s main thread, use `StructureCatalog.TryGetStructures` and `TryReadElements` to list global definitions and page through their fields. In Client, inject `IStructureInspectionClient`. These APIs inspect layouts without reading process values. See the Engine README in [SDK #133](https://github.com/CheatEngineNet/CheatEngine.SDK/pull/133) and `CLIENT-GUIDE.md` in [Client #119](https://github.com/CheatEngineNet/CheatEngine.Client/pull/119).
- **Handle Lua errors.** On an admitted SDK operation, `TryExecuteChunk` discards returned values, copies any error message and restores the stack. Keep `LuaState.TryExecute` when you need results. Client still requires `EnableUnsafeLuaExecution` for caller-supplied scripts. Stack cleanup cannot reverse side effects. See [SDK #133](https://github.com/CheatEngineNet/CheatEngine.SDK/pull/133).
- **Continue a value scan.** The experimental `ValueScanPage.GetNextRequest` advances by the number of matches returned. Stop when it returns `null`. If `HasMore` is still true, refine the scan and restart at zero. See the paging example in [Client #119](https://github.com/CheatEngineNet/CheatEngine.Client/pull/119).
- **Poll an MCP job.** In [MCP #74](https://github.com/CheatEngineNet/CheatEngine.Mcp/pull/74), each page and its progress describe the same instant. Read the final page even when the status is complete. Cancellation before a stop leaves the job available. If a stop reports a partial effect, check its status before retrying.
- **Check a deployment.** After a Release build, run `dotnet msbuild .\MyPlugin.csproj -t:CheatEngineClientDoctor -p:Configuration=Release` with your project name. The doctor inspects the output without loading the plugin. Set `CheatEngineClientHostDirectory` to check the host and add `CheatEngineClientDotNetRoot` to check installed runtimes. See the Hosting README in [Client #119](https://github.com/CheatEngineNet/CheatEngine.Client/pull/119) for `CECLIENT019` through `CECLIENT021`.
