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
The plugin hosts the backend on `127.0.0.1` and runs the Cheat Engine operations through its bundled Client and SDK components. [Gateway design](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Gateway/README.md#runtime-behavior) · [Plugin design](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Plugin/README.md)

Each plugin activation publishes a discovery record in the current Windows user's registry directory.
The gateway verifies the selected backend's identity before forwarding a call.
The activation's bearer credential stays in the local connection and discovery data. Treat that data as private to the Windows account. [Discovery and authentication](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Hosting/README.md#instance-discovery) · [Trust boundary](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/SECURITY.md)

## Instances and resources

- `instance_list` runs in the gateway and returns verified instances with a name, Cheat Engine PID, version, and `instanceId`. Use the ID for every routed call. Display names can repeat, and a restart or re-enable produces a fresh ID. [Instance routing](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Gateway/README.md#instance-routing)
- `cheatengine://tools` groups the gateway’s tools by domain. Read it locally, then use `tools/list` for parameter schemas. [Try the resource](/docs/mcp/tutorials/lab-resources/#browse-the-tool-index).
- `cheatengine://docs/{slug}` resources and workflow prompts are served locally. Live resources under `cheatengine://instances/{instanceId}/...` read from the selected instance. The [MCP reference](/docs/mcp/reference/) lists the available resources and prompts. [Resource design](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/README.md)
- Running jobs and resources such as named scanners belong to the activation and can depend on its current target. Inspect them with `runtime_list_jobs` and `runtime_list_resources` before switching targets or disabling the plugin. Cheat Engine state such as address-list records can outlive an activation. [Session cleanup](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Workflows/cleanup-session.md)

## Plugin and gateway settings

The plugin reads its settings when enabled.
In order of precedence, start with built-in defaults, then the optional `appsettings.json` beside the DLL, then `%APPDATA%\CheatEngine.Mcp\appsettings.json`, then the dedicated environment overrides.
`MCP_DATA_DIRECTORY` relocates the per-user settings and logs.
Disable and re-enable the plugin after editing a file, or restart Cheat Engine to apply a change to its launch environment. [Plugin configuration](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/configuration.md#where-settings-come-from)

| Setting | Default or normal use |
| --- | --- |
| `Mcp:Host` or `MCP_HOST` | `127.0.0.1`, the required listener address. |
| `Mcp:Port` or `MCP_PORT` | `0` lets each instance pick a free port. Fixed ports must be unique across enabled instances. |
| `Mcp:InstanceName` or `MCP_INSTANCE_NAME` | The default name includes the Cheat Engine PID. A custom name is a display label. |
| `Mcp:InstanceDirectory` or `MCP_INSTANCE_DIRECTORY` | `%LOCALAPPDATA%\CheatEngine.Mcp\instances`. A custom directory must be absolute and match on both sides. |
| `Mcp:Files:AllowedRoots` | Empty. Host file writes require a dedicated absolute local folder. |
| `CheatEngineClient:AllowedTableRoots` | Empty. Add dedicated absolute local folders to permit table inspection, loading, or saving. |
| `Mcp:ServerName` | `CheatEngine.Mcp` identifies the backend. The client sees the gateway identity. |
| `Mcp:Logging:MinimumLevel` | `Information`. More verbose logging can include call details. Keep diagnostics private. |

The gateway accepts `--instance-directory` and `--call-timeout-seconds` on its command line.
These override `MCP_INSTANCE_DIRECTORY` and `MCP_GATEWAY_CALL_TIMEOUT_SECONDS` respectively.
The routed-call timeout defaults to 45 seconds and accepts whole seconds from 5 through 3600. It covers discovery lookup, identity checks, connection, and forwarding. [Gateway options](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Gateway/README.md#command-line-configuration)

## Capability settings

The plugin's four `Mcp` switches are `EnableUnsafeLua`, `EnableAutoAssembler`, `EnableTargetCodeExecution`, and `EnableKernelAccess`.
All default to `true` in this release.
Set them to `false` in the user settings to refuse covered operations and confirm the values with `runtime_get_info.gates` after re-enabling the plugin.
A tool can still appear in the catalog while its gate is disabled.
Use trusted inputs and remember that enabled operations run with Cheat Engine's permissions. [Capability checks and limitations](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/configuration.md#capability-gates)

## Set up the practice folders

The [table browser](/docs/mcp/tutorials/lab-table/) and [notes exercise](/docs/mcp/tutorials/lab-notes/) use separate folders. Skip this step if you only want the host and arithmetic examples.

1. Choose two new, empty folders on a local fixed drive. The examples below use `C:\DemoTables` and `C:\DemoNotes`. Create them first or substitute existing dedicated folders you control. Avoid links, junctions, the data and instance directories, and folders containing other documents.
2. Before disabling the plugin, [check for retained work](/docs/mcp/tutorials/cleanup/). Preserve the current user settings file if one exists. Merge the relevant keys into `%APPDATA%\CheatEngine.Mcp\appsettings.json` or the corresponding file in your custom data directory. This example for a fresh practice session keeps advanced capabilities off. Include only the roots you need.

```json
{
  "Mcp": {
    "InstanceName": "Practice",
    "EnableUnsafeLua": false,
    "EnableAutoAssembler": false,
    "EnableTargetCodeExecution": false,
    "EnableKernelAccess": false,
    "Files": { "AllowedRoots": ["C:\\DemoNotes"] }
  },
  "CheatEngineClient": {
    "AllowedTableRoots": ["C:\\DemoTables"]
  }
}
```

3. Re-enable the plugin and repeat `instance_list`. Check the fresh ID and PID even if the display name is still familiar. Call `runtime_get_info` and confirm all four fields in `gates` are false for this configuration.
4. Call `table_list_files` with that ID. Verify `roots`, then check `exact` before assuming the listing is complete. An empty practice directory can be valid. A missing or unreadable root can leave the result incomplete. The file write roots do not grant access to tables.
5. After the exercises, remove only the temporary permissions you added or restore the original settings. Re-enable and verify the resulting configuration. Changing roots does not erase any files.

## Understand job and dispatch limits

All six settings live under `Mcp:Execution`. Start with the defaults. If a call is busy, first inspect outstanding work and reduce competing requests. Extra admissions still share the same Cheat Engine thread.

| Key | Default | What the limit means |
| --- | ---: | --- |
| `DispatchBudgetMilliseconds` | 100 | A main-thread time budget from 1 to 10,000 ms. Overruns are logged. Some operations check the budget themselves. A running native call can outlast it. |
| `MaxConcurrentDispatches` | 4 | From 1 to 64 concurrent admissions per instance. Live reads and some completions count too. |
| `MaxJobs` | 16 | From 1 to 64 retained jobs, including finished jobs that have yet to expire or be stopped. |
| `JobDefaultTtlSeconds` | 120 | Used when no lifetime is supplied. Must be at least one second and within the configured maximum. |
| `JobMaxTtlSeconds` | 300 | Maximum lifetime in seconds, from 1 to 300. A larger requested lifetime fails validation. |
| `JobBufferLimit` | 4096 | From 1 to 65,536 retained items. A nonzero `dropped` count means the history is incomplete. A low cap can also invalidate a tool’s default request size. |

For example, the gateway can stop waiting after 45 seconds while a 120-second job is still retained. Check [jobs and resources](/docs/mcp/reference/tools-runtime/) before repeating any operation. See the [release execution policy](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/src/CheatEngine.Mcp.Resources/Knowledge/Documents/configuration.md#execution-limits) for tool-specific limits.

## Building from source

The release repository records exact SDK and Client source commits as Git submodules. See [compatibility](/docs/compatibility/) for the bundled revisions.
To reproduce the release layout, use the repository's pinned .NET SDK, PowerShell 7, and the Windows C++ build tools and SDK required to publish the Native AOT gateway. [Build and verification commands](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/README.md#build-from-source) · [Contributor guide](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.2.0/CONTRIBUTING.md)
