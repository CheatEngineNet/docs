---
title: MCP architecture and configuration
description: Understand gateway routing, plugin settings, and the lifetime of tools and resources.
---

## The gateway and plugin

```text
MCP client
    | JSON-RPC over stdio
    v
CheatEngine.Mcp.Gateway.exe
    | Authenticated loopback HTTP to the selected instance
    v
CheatEngine.Mcp.dll inside Cheat Engine
```

The gateway is the client-facing server. It builds the tool and resource catalog and serves embedded documents and prompts even when Cheat Engine is closed.
The plugin hosts the backend on `127.0.0.1` and runs the Cheat Engine operations through its bundled Client and SDK components. [Gateway design](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Gateway/README.md#runtime-behavior) · [Plugin design](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Plugin/README.md)

Each plugin activation publishes a discovery record in the current Windows user's registry directory.
The gateway verifies the selected backend's identity before forwarding a call.
The activation's bearer credential stays in the local connection and discovery data. Treat that data as private to the Windows account. [Discovery and authentication](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Hosting/README.md#instance-discovery) · [Trust boundary](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/SECURITY.md)

## Instances and resources

- `instance_list` runs in the gateway and returns verified instances with a name, Cheat Engine PID, version, and `instanceId`. Use the ID for every routed call. Display names can repeat, and a restart or re-enable produces a fresh ID. [Instance routing](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Gateway/README.md#instance-routing)
- `cheatengine://docs/{slug}` resources and workflow prompts are served locally. Live resources under `cheatengine://instances/{instanceId}/...` read from the selected instance. The [MCP reference](/docs/mcp/reference/) lists the available resources and prompts. [Resource design](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Resources/README.md)
- Running jobs and resources such as named scanners belong to the activation and can depend on its current target. Inspect them with `runtime_list_jobs` and `runtime_list_resources` before switching targets or disabling the plugin. Cheat Engine state such as address-list records can outlive an activation. [Session cleanup](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Resources/Knowledge/Workflows/cleanup-session.md)

## Plugin and gateway settings

The plugin reads its settings when enabled.
In order of precedence, start with built-in defaults, then the optional `appsettings.json` beside the DLL, then `%APPDATA%\CheatEngine.Mcp\appsettings.json`, then the dedicated environment overrides.
`MCP_DATA_DIRECTORY` relocates the per-user settings and logs.
Disable and re-enable the plugin after editing a file, or restart Cheat Engine to apply a change to its launch environment. [Plugin configuration](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Resources/Knowledge/Documents/configuration.md#where-settings-come-from)

| Setting | Default or normal use |
| --- | --- |
| `Mcp:Host` or `MCP_HOST` | `127.0.0.1`, the required listener address. |
| `Mcp:Port` or `MCP_PORT` | `0` lets each instance pick a free port. Fixed ports must be unique across enabled instances. |
| `Mcp:InstanceName` or `MCP_INSTANCE_NAME` | The default name includes the Cheat Engine PID. A custom name is a display label. |
| `Mcp:InstanceDirectory` or `MCP_INSTANCE_DIRECTORY` | `%LOCALAPPDATA%\CheatEngine.Mcp\instances`. A custom directory must be absolute and match on both sides. |
| `Mcp:Files:AllowedRoots` | Empty. Host file writes require a dedicated absolute local folder. |
| `CheatEngineClient:AllowedTableRoots` | Empty. Add dedicated absolute local folders to permit table inspection, loading, or saving. |

The gateway accepts `--instance-directory` and `--call-timeout-seconds` on its command line.
These override `MCP_INSTANCE_DIRECTORY` and `MCP_GATEWAY_CALL_TIMEOUT_SECONDS` respectively.
The routed-call timeout defaults to 45 seconds and accepts whole seconds from 5 through 3600. It covers discovery lookup, identity checks, connection, and forwarding. [Gateway options](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Gateway/README.md#command-line-configuration)

## Capability settings

The plugin's four `Mcp` switches are `EnableUnsafeLua`, `EnableAutoAssembler`, `EnableTargetCodeExecution`, and `EnableKernelAccess`.
All default to `true` in this release.
Set them to `false` in the user settings to refuse covered operations and confirm the values with `runtime_get_info.gates` after re-enabling the plugin.
A tool can still appear in the catalog while its gate is disabled.
Use trusted inputs and remember that enabled operations run with Cheat Engine's permissions. [Capability checks and limitations](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Resources/Knowledge/Documents/configuration.md#capability-gates)

## Building from source

The release repository records exact SDK and Client source commits as Git submodules. See [compatibility](/docs/compatibility/) for the bundled revisions.
To reproduce the release layout, use the repository's pinned .NET SDK, PowerShell 7, and the Windows C++ build tools and SDK required to publish the Native AOT gateway. [Build and verification commands](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/README.md#build-from-source) · [Contributor guide](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/CONTRIBUTING.md)
