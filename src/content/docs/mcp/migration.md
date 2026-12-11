---
title: Migrate MCP to 2.0
description: Replace the old deployment and update your integrations for explicit instance routing and the v2 contract.
---

Version 2.0 redesigns the CeMCP 1.x deployment, tool names, and result contracts.
Use one complete release bundle and check the new gateway contract before reusing a script or prompt. [MCP 2.0.0 release notes](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.0.0)

## Replace the deployment

1. Finish any session cleanup in the old installation. Back up the matching package, the client registration, and any host configuration you plan to change.
2. Disable the old plugin, close Cheat Engine, and stop the client's MCP connection. Extract the new bundle in a separate directory so the previous files remain available for rollback.
3. Remove the old plugin entry from Cheat Engine and add the new `CheatEngine.Mcp.dll`. Point your client's local stdio command at the matching `CheatEngine.Mcp.Gateway.exe`.
4. Follow [Install and connect MCP](/docs/mcp/getting-started/) to check the required runtimes, restart the client, discover a fresh `instanceId`, and confirm the loaded version with `runtime_get_info`.

Keep user settings in the [per-user settings file](/docs/mcp/architecture/#plugin-and-gateway-settings). Review any overrides carried forward, especially capability switches, file roots, and a custom discovery directory. [Update and rollback procedure](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Resources/Knowledge/Documents/connection-troubleshooting.md#several-instances-updates-and-removal)

## Update callers and prompts

Start your integration with `instance_list` and pass the chosen `instanceId` to routed tool calls. Refresh the ID after a reboot, Cheat Engine restart, or plugin re-enable.
Use the [MCP reference](/docs/mcp/reference/) to check the available names, then query the connected server's schema for exact arguments and results. [Gateway routing contract](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Gateway/README.md#instance-routing)

| CeMCP 1.x | MCP 2.0 | What to review |
| --- | --- | --- |
| `get_process_list` | `process_list` | Process listing is paged. |
| `get_address_list` | `record_list` | The response includes hierarchy and supports paging. |
| `disassemble` | `code_disassemble` | Review the `count` and `before` arguments. |

The release migration map identifies renamed, merged, split, changed, and removed tools. Some old calls require a different sequence of operations, so update argument handling as well as names. [Complete 1.x tool migration map](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/tests/CheatEngine.Mcp.Tests/Contract/Golden/legacy-tool-map.txt)

Read successful tool results from `structuredContent`. For tool failures, handle `isError` and inspect the error envelope for `kind`, `hostEffect`, and `retryable`. Verify any uncertain effect before repeating an operation that changes state. [Result shape](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Resources/Knowledge/Documents/errors-and-recovery.md#result-shape)
