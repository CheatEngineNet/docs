---
title: Install and connect MCP
description: Set up the released Windows bundle and verify that the gateway can see Cheat Engine.
---

## Prepare the host

Use Windows x64 and Cheat Engine 7.7 x64 or later.
The plugin requires the x64 .NET 10, Windows Desktop 10, and ASP.NET Core 10 runtimes.
Run `dotnet --list-runtimes` and look for `Microsoft.NETCore.App`, `Microsoft.WindowsDesktop.App`, and `Microsoft.AspNetCore.App` at `10.0.x`.
The gateway is a self-contained executable. [MCP distribution requirements](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Plugin/Distribution/README.md#requirements)

Cheat Engine loads its plugins using `ce.runtimeconfig.json` beside its executable.
If the file selects a different major version or omits a required framework, close Cheat Engine and back up the file.
Keep its other settings and update the relevant fields within `runtimeOptions`. The following example permits installed .NET 10 patch and minor updates. [Host configuration](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/README.md#2-prepare-cheat-engines-net-host)

```json
{
  "runtimeOptions": {
    "tfm": "net10.0",
    "rollForward": "LatestMinor",
    "frameworks": [
      { "name": "Microsoft.NETCore.App", "version": "10.0.0" },
      { "name": "Microsoft.WindowsDesktop.App", "version": "10.0.0" },
      { "name": "Microsoft.AspNetCore.App", "version": "10.0.0" }
    ]
  }
}
```

## Install the matching bundle

1. Download `CheatEngine.Mcp-2.0.0-win-x64.zip` and `SHA256SUMS.txt` from the same release. [MCP 2.0.0 downloads](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.0.0)
2. Compare the ZIP's SHA-256 hash with the entry in `SHA256SUMS.txt` using `Get-FileHash -Algorithm SHA256 .\CheatEngine.Mcp-2.0.0-win-x64.zip`.
3. Extract the bundle to a stable location, such as `C:\Tools\CheatEngine.Mcp`. Keep `CheatEngine.Mcp.dll`, `CheatEngine.Mcp.Gateway.exe`, and the included documentation and notices together. [Distribution layout](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/README.md#1-get-the-deployment-files)
4. Open Cheat Engine and choose **Edit > Settings > Plugins**. Add `CheatEngine.Mcp.dll` and enable it. Wait for **MCP: Enabled** in the menu bar. Click it to find the instance name and log location. [Plugin activation](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/README.md#3-enable-the-plugin)

## Register the gateway

Run Cheat Engine and your MCP client under the same Windows account.
Add one local **stdio** server whose command is the absolute path to the gateway executable.
The client starts the executable when it connects. Automatic discovery uses the default per-user registry. [Gateway setup](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/README.md#4-connect-an-ai-client)

For the Codex CLI, use these commands and restart the session. [Codex MCP configuration](https://learn.chatgpt.com/docs/extend/mcp?surface=cli#configure-with-the-cli)

```powershell
codex mcp add cheatengine -- "C:\Tools\CheatEngine.Mcp\CheatEngine.Mcp.Gateway.exe"
codex mcp list
```

For clients that use an `mcpServers` JSON object, add this entry and restart the client.
Replace the example path if you extracted the bundle elsewhere. [JSON registration example](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/README.md#4-connect-an-ai-client)

```json
{
  "mcpServers": {
    "cheatengine": {
      "command": "C:/Tools/CheatEngine.Mcp/CheatEngine.Mcp.Gateway.exe"
    }
  }
}
```

## Verify the connection

1. Ask your client to run `instance_list` with no arguments.
2. Pick the intended Cheat Engine instance by its name and `processId`. Keep its `instanceId` for the next call. The `processId` in the list belongs to Cheat Engine itself.
3. Call `runtime_get_info` with that `instanceId` to see the loaded plugin version and the effective capability settings. Call `runtime_get_overview` with the same ID to see whether Cheat Engine has a target open.

These checks work without an attached target.
If the list is empty, check the plugin and registry first. [Troubleshoot discovery](/docs/mcp/troubleshooting/#the-gateway-starts-but-finds-no-instances) · [Release connection guide](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Resources/Knowledge/Documents/connection-troubleshooting.md#set-up-once)
