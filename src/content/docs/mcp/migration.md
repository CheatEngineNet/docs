---
title: Upgrade to MCP 2.2
description: Replace the old deployment and update your integrations for explicit instance routing and the v2 contract.
---

## From MCP 2.1

Keep your existing settings and tool arguments. Read [`cheatengine://tools`](/docs/mcp/tutorials/lab-resources/#browse-the-tool-index) for a compact list grouped by domain. Both ZIPs use a .NET 11 plugin and a self-contained gateway. Finish active work, close Cheat Engine and the gateway, then install the [2.2.0 pair](/docs/mcp/getting-started/) together. Restart the host and reconnect the MCP client. Refresh `instance_list` and use the new ID for `runtime_get_info`.

Watch for a [plugin version warning](/docs/mcp/troubleshooting/#the-gateway-warns-about-the-plugin-version). For clients that [poll managed jobs](/docs/mcp/tutorials/cleanup/#poll-a-managed-job), process each returned page before acting on its completion status. Cancelling a request while it waits for a pooled connection leaves healthy connections available to other requests.

## From MCP 2.0

The 2.2.0 ZIP requires a .NET 11 host. First finish pending work, disable the plugin and close Cheat Engine and the gateway. Keep your previous bundle, client registration and any custom `ce.runtimeconfig.json` settings together for rollback.

1. Check [the host runtime](/docs/mcp/getting-started/#prepare-the-host) before replacing the DLL. Both the installed frameworks and the host configuration must match. If your installation needs .NET 10, [build the matching pair from source](/docs/mcp/getting-started/#build-from-source).
2. Replace the DLL and gateway together from one build. Restart Cheat Engine, enable the plugin and reconnect the MCP client. Refresh its tool list and run `instance_list` to discover the current instance IDs.
3. Check `runtime_get_info` on the intended instance. The 2.2.0 catalog has 213 tools. Discovery confirms what the gateway advertises. Review [live coverage](/docs/compatibility/#mcp-coverage) for the recorded host checks. Each call still needs its own capability and host checks.

Existing calls keep their defaults. Use `record_get` with `includeDiagnostics` for the record snapshot or `code_get_comments` with `includeHeaders` to separate address headers from comments. The `paused` and `broken` fields of `debugger_get_status` distinguish a paused target from a stopped debugger context.

| Tool added in 2.1 | When to use it |
| --- | --- |
| [`scan_get_details`](/docs/mcp/reference/tools-scan/#scan_get_details) | Inspect progress, the result summary and saved comparison names. |
| [`scan_save_results`](/docs/mcp/reference/tools-scan/#scan_save_results) | Preserve completed independent scanner results for a later comparison within that scanner's lifetime. |
| [`symbol_get_status`](/docs/mcp/reference/tools-symbol/#symbol_get_status) | Check whether symbols are ready before relying on resolution. |
| [`table_get_status`](/docs/mcp/reference/tools-table/#table_get_status) | Inspect the loaded table's version or look up attachment metadata. |

To roll back to the 2.0.0 ZIP, close both processes, restore the previous pair and return to the saved .NET 10 host settings before restarting.

## From CeMCP 1.x

Version 2.0 redesigns the CeMCP 1.x deployment, tool names, and result contracts.
Use one complete release bundle and check the new gateway contract before reusing a script or prompt. [MCP 2.0.0 release notes](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.0.0)

## Replace the deployment

1. Finish any session cleanup in the old installation. Back up the matching package, the client registration, and any host configuration you plan to change.
2. Disable the old plugin, close Cheat Engine, and stop the client's MCP connection. Extract the new bundle in a separate directory so the previous files remain available for rollback.
3. Remove the old plugin entry from Cheat Engine and add the new `CheatEngine.Mcp.dll`. Point your client's local stdio command at the matching `CheatEngine.Mcp.Gateway.exe`.
4. Follow [Install and connect MCP](/docs/mcp/getting-started/) to check the required runtimes, restart the client, discover a fresh `instanceId`, and confirm the loaded version with `runtime_get_info`.

Keep user settings in the [per-user settings file](/docs/mcp/architecture/#plugin-and-gateway-settings). Review any overrides carried forward, especially capability switches, file roots, and a custom discovery directory. [Update and rollback procedure](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/connection-troubleshooting.md#several-instances-updates-and-removal)

## Update callers and prompts

Start your integration with `instance_list` and pass the chosen `instanceId` to routed tool calls. Refresh the ID after a reboot, Cheat Engine restart, or plugin re-enable.
Use the [MCP reference](/docs/mcp/reference/) to check the available names, then query the connected server's schema for exact arguments and results. [Gateway routing contract](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Gateway/README.md#instance-routing)

| CeMCP 1.x | MCP 2.0 | What to review |
| --- | --- | --- |
| `get_process_list` | `process_list` | Process listing is paged. |
| `get_address_list` | `record_list` | The response includes hierarchy and supports paging. |
| `disassemble` | `code_disassemble` | Review the `count` and `before` arguments. |

The release migration map identifies renamed, merged, split, changed, and removed tools. Some old calls require a different sequence of operations, so update argument handling as well as names. [Complete 1.x tool migration map](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/tests/CheatEngine.Mcp.Tests/Contract/Golden/legacy-tool-map.txt)

Read successful tool results from `structuredContent`. For tool failures, handle `isError` and inspect the error envelope for `kind`, `hostEffect`, and `retryable`. Verify any uncertain effect before repeating an operation that changes state. [Result shape](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/errors-and-recovery.md#result-shape)
