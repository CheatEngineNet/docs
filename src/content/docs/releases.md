---
title: Releases
description: Download the documented versions and choose the right migration guide for your plugin or gateway.
---

**Upgrade Client 2.1 and SDK 3.1 together.** Client 2.1 needs SDK 3.1.0 or a compatible later 3.x release. Keep `net10.0` for a .NET 10 host or target `net11.0` for the default .NET 11 setup. The MCP 2.2.0 release ZIP needs .NET 11.

| Project | Version | Release notes | Distribution |
| --- | --- | --- | --- |
| [SDK](/docs/sdk/) | **3.1.0** | [SDK v3.1.0](https://github.com/CheatEngineNet/CheatEngine.SDK/releases/tag/v3.1.0) | [NuGet](https://www.nuget.org/packages/CheatEngine.SDK/3.1.0) |
| [Client](/docs/client/) | **2.1.0** | [Client v2.1.0](https://github.com/CheatEngineNet/CheatEngine.Client/releases/tag/v2.1.0) | [NuGet](https://www.nuget.org/packages/CheatEngine.Client/2.1.0) · [Template](https://www.nuget.org/packages/CheatEngine.Client.Templates/2.1.0) |
| [MCP](/docs/mcp/) | **2.2.0** | [MCP v2.2.0](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.2.0) | [Windows x64 ZIP](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/download/v2.2.0/CheatEngine.Mcp-2.2.0-win-x64.zip) · [SHA-256](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/download/v2.2.0/SHA256SUMS.txt) |

## What changed

- **SDK 3.1** can [preview structure fields](/docs/sdk/tutorials/lab-structures/), [run a trusted Lua check without leaving results on the stack](/docs/sdk/tutorials/lab-lua-stack/) and [compare the host file version](/docs/sdk/tutorials/lab-observe/) with the two reference builds.
- **Client 2.1** adds an [injected structure reader](/docs/client/tutorials/lab-structures/), [scan page continuation](/docs/client/tutorials/target-data/#continue-a-value-scan) and [read-only deployment checks](/docs/client/troubleshooting/#check-a-deployment). Existing module signatures still work.
- **MCP 2.2** adds an [offline tool index](/docs/mcp/tutorials/lab-resources/#browse-the-tool-index), warns about [mismatched plugin versions](/docs/mcp/troubleshooting/#the-gateway-warns-about-the-plugin-version), keeps healthy connections when a waiting request is cancelled and [returns job pages with matching progress](/docs/mcp/tutorials/cleanup/#poll-a-managed-job). Install the plugin and gateway together.

## Upgrade guides

- [Upgrade an SDK plugin](/docs/sdk/guides/#upgrading-an-existing-plugin) covers the new context argument on both lifecycle callbacks.
- [Upgrade a Client plugin](/docs/client/troubleshooting/#upgrading) covers direct references, lock files and the hooks you can keep.
- [MCP 2.0 or 2.1 to 2.2](/docs/mcp/migration/) covers the host runtime, paired files and tool discovery.

Check [host compatibility and test evidence](/docs/compatibility/) before replacing a deployment.
