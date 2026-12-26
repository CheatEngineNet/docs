---
title: Install and connect MCP
description: Check the .NET 11 host, install the MCP 2.2.0 bundle or build the .NET 10 pair, and verify gateway discovery.
---

The [MCP 2.2.0 ZIP](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.2.0) includes a **.NET 11 plugin** and a self-contained gateway. Skip to [Prepare the host](#prepare-the-host) if you are using this download. A .NET 10 host needs a matching source build.

## Build from source

For .NET 11, use Windows x64, Git, PowerShell 7, .NET SDK **11.0.101**, MSVC with the C++ desktop workload and the Windows SDK. The recursive clone checks out the matching Client and SDK revisions.

```powershell
git clone --branch v2.2.0 --recurse-submodules https://github.com/CheatEngineNet/CheatEngine.Mcp.git
Set-Location CheatEngine.Mcp
dotnet --version
pwsh -NoProfile -File eng/Publish.ps1 -Configuration Release
```

Check `artifacts/dist/release/` for `CheatEngine.Mcp.dll`, `CheatEngine.Mcp.Gateway.exe`, the README and licenses. Copy the complete directory to a stable location such as `C:\Tools\CheatEngine.Mcp`. The plugin runs inside Cheat Engine. The gateway is self-contained.

For the .NET 10 compatibility build, install SDK **10.0.405** and run `pwsh -NoProfile -File eng/dotnet10/Verify.ps1` from the repository root. This runs the compatibility tests and creates `artifacts/dist/sdk10/`. [Build requirements](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/CONTRIBUTING.md)

## Prepare the host

Use Cheat Engine 7.7 x64 on Windows. Check the [host version and test limits](/docs/compatibility/#host-evidence) for your exact build. Run `dotnet --list-runtimes`. Find all three x64 frameworks shown below at **11.0.1 or a newer 11.0.x patch**. Close Cheat Engine before editing `ce.runtimeconfig.json` beside its executable. Preserve other settings. This file affects every managed plugin in the installation.

The .NET 11 configuration below uses `11.0.0` as a baseline. `LatestMinor` lets the host select the installed patch. **For the .NET 10 compatibility build**, use `net10.0` instead and change all three framework versions to `10.0.0`. Install the corresponding x64 10.0.x runtimes. [Host configuration](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/docs/setup.md#2-prepare-cheat-engines-net-host)

```json
{
  "runtimeOptions": {
    "tfm": "net11.0",
    "rollForward": "LatestMinor",
    "frameworks": [
      { "name": "Microsoft.NETCore.App", "version": "11.0.0" },
      { "name": "Microsoft.WindowsDesktop.App", "version": "11.0.0" },
      { "name": "Microsoft.AspNetCore.App", "version": "11.0.0" }
    ]
  }
}
```

## Install the matching bundle

If you built from source, skip to step 4 and select the DLL from the directory you copied. For the published .NET 11 bundle, follow all four steps.

1. Download `CheatEngine.Mcp-2.2.0-win-x64.zip` and `SHA256SUMS.txt` from the same release. [MCP 2.2.0 downloads](https://github.com/CheatEngineNet/CheatEngine.Mcp/releases/tag/v2.2.0)
2. Compare the ZIP's SHA-256 hash with the entry in `SHA256SUMS.txt` using `Get-FileHash -Algorithm SHA256 .\CheatEngine.Mcp-2.2.0-win-x64.zip`.
3. Extract the bundle to a stable location, such as `C:\Tools\CheatEngine.Mcp`. Keep `CheatEngine.Mcp.dll`, `CheatEngine.Mcp.Gateway.exe`, and the included documentation and notices together. [Distribution layout](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/README.md#1-get-the-deployment-files)
4. Open Cheat Engine and choose **Edit > Settings > Plugins**. Add `CheatEngine.Mcp.dll` and enable it. Wait for **MCP: Enabled** in the menu bar. Click it to find the instance name and log location. [Plugin activation](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/README.md#3-enable-the-plugin)

## Register the gateway

Run Cheat Engine and your MCP client under the same Windows account.
Add one local **stdio** server whose command is the absolute path to the gateway executable.
The client starts the executable when it connects. Automatic discovery uses the default per-user registry. [Gateway setup](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/README.md#4-connect-an-ai-client)

For the Codex CLI, use these commands and restart the session. [Codex MCP configuration](https://learn.chatgpt.com/docs/extend/mcp?surface=cli#configure-with-the-cli)

```powershell
codex mcp add cheatengine -- "C:\Tools\CheatEngine.Mcp\CheatEngine.Mcp.Gateway.exe"
codex mcp list
```

For clients that use an `mcpServers` JSON object, add this entry and restart the client.
Replace the example path if you extracted the bundle elsewhere. [JSON registration example](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/README.md#4-connect-an-ai-client)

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
If the list is empty, check the plugin and registry first. [Troubleshoot discovery](/docs/mcp/troubleshooting/#the-gateway-starts-but-finds-no-instances) · [Release connection guide](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/connection-troubleshooting.md#set-up-once)
