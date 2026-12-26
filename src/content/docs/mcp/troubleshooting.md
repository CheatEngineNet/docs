---
title: Troubleshoot MCP
description: Diagnose a startup failure, missing Cheat Engine instance, or routed call error.
---

## The plugin fails to load after an upgrade

Check the build that supplied the DLL. The 2.2.0 ZIP and default source build use .NET 11. The 2.0.0 ZIP and the .NET 10 compatibility build require a .NET 10 host. Run `dotnet --list-runtimes`, then compare all three x64 frameworks with [the host configuration](/docs/mcp/getting-started/#prepare-the-host). Restart Cheat Engine after a change. Use the gateway from the same bundle as the DLL.

## The gateway warns about the plugin version

If a verified instance reports a different or unrecognized plugin version, routing remains available. Run `instance_list` and identify the affected instance. Check which plugin DLL it loaded and which gateway executable your MCP client launches. Finish active jobs, close both processes and replace the pair from one release. Restart and refresh `instance_list` before reusing a tool. An earlier instance ID can be stale.

## The client shows no tools

Check that the client registered a local stdio server with the full path to `CheatEngine.Mcp.Gateway.exe`.
Open the client's MCP startup log for the gateway's stderr output.
A missing argument value, a relative discovery path, or a call timeout outside the accepted range stops startup.
Restart the client session after repairing the registration. [Client setup](/docs/mcp/getting-started/#register-the-gateway) · [Gateway configuration](/docs/mcp/architecture/#plugin-and-gateway-settings)

The gateway can serve `cheatengine://docs/getting-started` while Cheat Engine is closed.
If the client supports resource reads and this resource works, check the plugin and discovery next. [Connection troubleshooting](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/connection-troubleshooting.md#diagnose-by-symptom)

## The gateway starts but finds no instances

1. Confirm that Cheat Engine shows **MCP: Enabled** for this plugin. **MCP: Start failed** points to plugin startup or configuration.
2. Confirm that Cheat Engine and the client are running as the same Windows user and use the same discovery directory. If you have no custom settings, both use `%LOCALAPPDATA%\CheatEngine.Mcp\instances`.
3. If `instance_list` reports `discoveryIncomplete: true`, run it again before treating an instance as missing. Use `diagnostics` to distinguish a missing registry from rejected records or failed verification.
4. If only one of several instances fails to start, check for a shared fixed port. Use the default `0` to let each choose a free port.

Keep the registry private. The published diagnostic counts are enough to start investigating. [Discovery diagnostics](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/connection-troubleshooting.md#discovery-and-instance-ids)

## The plugin fails to load or start

- Check the DLL name, x64 runtime inventory, and `ce.runtimeconfig.json` using the [installation guide](/docs/mcp/getting-started/#prepare-the-host).
- An invalid setting can stop the plugin before the status item or log appears. Review the changed setting and re-enable the plugin after correcting it.
- Find `CheatEngine.Mcp.<pid>.log` in `%APPDATA%\CheatEngine.Mcp` or the directory set by `MCP_DATA_DIRECTORY`. Match the PID to the Cheat Engine instance with the failure. [Settings and logs](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/connection-troubleshooting.md#settings-logs-and-files)

## A call fails after connection

| Symptom or error | What to check |
| --- | --- |
| Previously valid instance is unavailable | Run `instance_list` again and confirm that you have the intended Cheat Engine process. A restart or re-enable changes its ID. |
| No target is attached | Check `runtime_get_overview` for the chosen instance, then select the intended target in Cheat Engine before querying target state. |
| `busy` | Wait for the instance's pending calls to finish, or check its retained jobs. Retry only when the error indicates that the same call is retryable. |
| `capability_disabled` | Read the hint and compare `runtime_get_info.gates` with the user's settings. |
| File or table path refused | Check that the ordinary local path and its configured root satisfy the operation's [path rules](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/configuration.md#host-files-and-tables). |
| Gateway `timeout` | `hostEffect: not_started` means the gateway timed out before forwarding. With `hostEffect: unknown`, inspect the instance and current state before repeating an operation that changes it. |

Use the failure's `kind`, `hostEffect`, `retryable`, and `hint` for recovery decisions. An `internal` failure may include an `errorId` to look up in the plugin log. [Failure contract and recovery](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/errors-and-recovery.md)

## Report a problem

Include the versions of Windows, Cheat Engine, the installed bundle, and your client. Add the tool or resource name, the error fields, and a short redacted log excerpt if available. Remove credentials, private paths, and target data from anything you share. [Support report checklist](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/connection-troubleshooting.md#support-report-checklist) · [Private vulnerability reporting](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/SECURITY.md#reporting-a-vulnerability)
