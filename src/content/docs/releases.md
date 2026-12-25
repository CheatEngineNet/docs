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
