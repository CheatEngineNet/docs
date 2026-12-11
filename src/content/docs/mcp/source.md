---
title: MCP source tour
description: Trace a gateway request to the Client, compare a live resource with a prompt and check the released contract.
---

Use the [connection lesson](/docs/mcp/tutorials/connect/) through the first runtime check. The request has an `instanceId`. The C# tool implementation takes only a cancellation token. Follow the same request through [MCP 2.0.0](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.0.0) to see where the ID goes.

## Trace a read-only request

After `instance_list`, send these `tools/call` parameters through your MCP client with a current instance ID.

```json
{
  "name": "runtime_get_info",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

1. **Gateway.** [GatewayProgram and the executable](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.0.0/srcs/CheatEngine.Mcp.Gateway) compose the catalogs before opening the stdio transport. The gateway can list tools while Cheat Engine is closed. It has no activated Client at that point. Only `instance_list` runs locally as a gateway tool.
2. **Hosting.** [GatewayToolCatalog](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Hosting/Gateway/GatewayToolCatalog.cs) adds the required routing argument. The [gateway routing layer](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.0.0/srcs/CheatEngine.Mcp.Hosting/Gateway) verifies the selected plugin identity and uses the ID to choose one backend. The backend receives the domain arguments. Keep discovery records and credentials private.
3. **Plugin.** [The plugin composition root](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.0.0/srcs/CheatEngine.Mcp.Plugin) owns a Client activation, local backend, effective settings and status indicator. Disabling the plugin ends its activation. Rediscover before sending another request after enabling it again.
4. **Tools.** In [RuntimeTools.GetInfo](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Tools/Runtime/RuntimeTools.cs), compare the name, title, dispatch class and read-only annotation with the [gateway entry](/docs/mcp/reference/tools-runtime/#runtime_get_info). The tool asks the activation’s Client for a snapshot.
5. **Core.** [ToolDispatch](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/libs/CheatEngine.Mcp.Core/Execution/ToolDispatch.cs) is the common execution boundary. Follow [the Client snapshot](/docs/client/source/) down to the SDK for the underlying observations. The MCP result combines these with plugin identity and configured gates.

Check the returned structured content against the result fields in the reference. If the ID is stale, discover the enabled instance again. If a capability is unknown, record that uncertainty. A configured switch, SDK support and evidence from the running target answer different questions.

## Compare a tool, a resource and a prompt

| Try this | Source to inspect | What it establishes |
| --- | --- | --- |
| Call `runtime_get_overview` | [Tools](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.0.0/srcs/CheatEngine.Mcp.Tools) | A new observation of runtime, current target and retained counts. Counts can change between calls. |
| Read `cheatengine://instances/{instanceId}/runtime` with the ID substituted | [RuntimeLiveResources](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/srcs/CheatEngine.Mcp.Resources/Live/RuntimeLiveResources.cs) | The `McpSourceTool` attribute names the same overview operation. This live view has the same result shape. |
| Read `cheatengine://docs/getting-started` | [Resources and embedded knowledge](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.0.0/srcs/CheatEngine.Mcp.Resources) | A fixed document can be served without target state. A live resource can require a freshly prepared snapshot. |
| Get `session_report` with `detail` set to `summary` | [Prompts](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.0.0/srcs/CheatEngine.Mcp.Prompts) | The client receives workflow guidance. Inspect actual tool results before reporting that a step happened. |

Try the [resource and prompt lab](/docs/mcp/tutorials/lab-resources/) to compare the request forms. Tools take typed arguments. Prompts accept named strings. Resource reads take a concrete URI.

## Read the stateful parts of Core

Use the [Core project guide](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.0.0/libs/CheatEngine.Mcp.Core) alongside [session cleanup](/docs/mcp/tutorials/cleanup/).

- **Contract and features.** Look up the public name in `CheatEngineToolNames` and check the capability policy before interpreting a refusal. A listed tool can still be disabled. Some checks depend on arguments or content.
- **Execution and Lua.** Prefer typed Client calls. When a fixed Lua implementation is necessary, arguments stay data and execution follows the same dispatch boundary. User text must never become part of the Lua source.
- **Jobs.** The job registry tracks running and retained work. Read pages before their retention expires and retain the continuation value. A stop request can discard buffered items. Check status before assuming shutdown completed.
- **Target resources.** Identify the owner of any retained scanner, snapshot or other resource before changing selection. Keep cleanup outcomes separate from the original operation. A timeout cannot tell you whether the target changed.
- **Files and value conversion.** The write policy for investigation exports differs from the table-root policy. Compare the [notes lab](/docs/mcp/tutorials/lab-notes/) with the [saved table lab](/docs/mcp/tutorials/lab-table/). Test value representations separately with the [number conversion lab](/docs/mcp/tutorials/lab-values/).

## Verify a contract change locally

The [contract snapshots](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.0.0/tests/CheatEngine.Mcp.Tests/Contract/Golden) include separate gateway and backend catalogs. Compare the `runtime_get_info` inputs in both tool lists. The extra routing field belongs only to the gateway. The source submodules are pinned in MCP, so check [compatibility](/docs/compatibility/) before comparing a released plugin with a newer Client package.

From a source checkout with its recorded submodules present, use the exact SDK in `global.json`. These checks exercise portable behavior.

```powershell
dotnet restore CheatEngine.Mcp.slnx --locked-mode
dotnet build CheatEngine.Mcp.slnx --no-restore
dotnet test --solution CheatEngine.Mcp.slnx --no-restore --no-build --filter-not-trait Category=LiveQualification --filter-not-trait Category=NativeLua --fail-skips on
```

Start with [catalog tests](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/tests/CheatEngine.Mcp.Tests/Hosting/GatewayToolCatalogTests.cs) and [runtime tests](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/tests/CheatEngine.Mcp.Tests/Tools/Runtime/RuntimeToolsTests.cs). The explicit `AddTools()`, `AddResources()` and `AddPrompts()` registrations, source-generated JSON metadata, documentation and reviewed snapshots must agree. Investigate unexpected changes before regenerating a snapshot.

The [test guide](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.0.0/tests/CheatEngine.Mcp.Tests) separates portable checks, real Lua with host stubs and live qualification. The disposable [LiveTarget](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.0.0/tests/CheatEngine.Mcp.LiveTarget) belongs to that isolated harness. The [build scripts](https://github.com/CheatEngineNet/CheatEngine.Mcp/tree/v2.0.0/eng) package the plugin, native gateway, README and notices. A distribution build alone cannot verify a live host. See the [contribution and qualification rules](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/CONTRIBUTING.md) before working on those paths.
