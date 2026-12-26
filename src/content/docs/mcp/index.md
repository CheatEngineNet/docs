---
title: CheatEngine.Mcp
description: Connect a local MCP client to the Cheat Engine plugin on Windows.
---

CheatEngine.Mcp lets a local MCP client work with Cheat Engine on Windows x64. The **MCP 2.2.0 ZIP** requires a .NET 11 plugin host. Use the [source build](/docs/mcp/getting-started/#build-from-source) for a .NET 10 host.
The client launches a small gateway over standard input and output, and a plugin runs inside each Cheat Engine instance you enable.
One gateway can discover several instances, so each routed call identifies the one to use. [MCP 2.2.0 release](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.2.0)

## Start here

- [Install and connect](/docs/mcp/getting-started/) to set up the released bundle and verify the connection with read-only checks.
- [MCP tutorials](/docs/mcp/tutorials/) walk through requests, results and recovery in a local session.
- [MCP source tour](/docs/mcp/source/) follows a call through the gateway, hosting layer and plugin.
- [Architecture and configuration](/docs/mcp/architecture/) explains routing, settings, and what survives a plugin restart.
- [MCP reference](/docs/mcp/reference/) lists the gateway tools, resources, and prompts for this release.
- [Troubleshooting](/docs/mcp/troubleshooting/) covers startup issues, missing instances, and call failures.
- [Upgrade to 2.2](/docs/mcp/migration/) from MCP 2.1, MCP 2.0 or CeMCP 1.x.

## What the integration exposes

Tools return structured Cheat Engine observations and operation results.
Read [`cheatengine://tools`](/docs/mcp/tutorials/lab-resources/#browse-the-tool-index) for a compact tool list while Cheat Engine is closed. Resources provide documentation and live views of a selected instance, and prompts guide common tasks. [Tool map](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/tool-map.md) · [Workflow index](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/workflows.md)

Use the integration with your own programs, Cheat Engine practice targets, and offline software you are authorized to inspect or modify.
For supported hosts and bundled dependencies, see the [compatibility table](/docs/compatibility/). [Project security policy](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/SECURITY.md)
