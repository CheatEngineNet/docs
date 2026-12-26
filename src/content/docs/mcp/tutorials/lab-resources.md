---
title: Prompts and resource templates
description: Retrieve guidance, read a live view, and discover template values.
sidebar:
  order: 12
---

Use a client that exposes MCP prompts and resources. Its interface may hide protocol methods. The JSON below shows method parameters for clients with a protocol inspector. You can try the fixed resources with the gateway running and Cheat Engine closed. For live requests, start Cheat Engine with the plugin enabled and obtain an instance ID from `instance_list`.

## Browse the tool index

Call `resources/read` with this parameter object.

```json
{
  "uri": "cheatengine://tools"
}
```

The result is a compact Markdown index of the 213 tools, grouped by domain. Find `runtime_get_info`, look up its input schema with `tools/list`, then check its [reference entry](/docs/mcp/reference/tools-runtime/#runtime_get_info). The index describes what the gateway knows. Use a live instance to determine which capabilities are available.

## Read guidance

List resources with `resources/list` and resource templates with `resources/templates/list`, using an empty parameters object. Read a fixed document with `resources/read`.

```json
{
  "uri": "cheatengine://docs/value-scans"
}
```

The result is Markdown. Read the scan settings and limitations before taking action. A workflow is another resource selected through its template.

```json
{
  "uri": "cheatengine://docs/workflows/attach-and-orient"
}
```

A resource is a snapshot of information. Guidance may describe operations that are disabled, require consent, or do not fit your target. Check each operation separately.

## Request a prompt with arguments

List prompts with `prompts/list`, then use `prompts/get` with these parameters.

```json
{
  "name": "find_known_value",
  "arguments": {
    "currentValue": "100",
    "valueType": "int32",
    "description": "counter in my local practice program"
  }
}
```

The response contains messages for the client to use. It does not establish that a scan ran. Compare the proposed steps with [Find and inspect a value](/docs/mcp/tutorials/scan/) and approve only actions suitable for your own program. An error explanation prompt can help assess a failed operation.

```json
{
  "name": "explain_error",
  "arguments": {
    "kind": "busy",
    "hostEffect": "not_started",
    "tool": "scan_first"
  }
}
```

Use the actual returned error fields in a real session. A `not_started` example must not be substituted for an unknown or partial host effect. Check the state before deciding whether a retry is safe.

## Use a live template

The template `cheatengine://instances/{instanceId}/modules{?offset,limit}` reads a prepared page. With your [practice program selected](/docs/mcp/tutorials/connect/), call `module_list` without `processId` to prepare a snapshot.

```json
{
  "name": "module_list",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "offset": 0,
    "limit": 10
  }
}
```

Within five seconds, call `resources/read` with the expanded URI. Keep the query parameters in the order shown. If the snapshot expires, repeat the preparation step.

```json
{
  "uri": "cheatengine://instances/YOUR_INSTANCE_ID/modules?offset=0&limit=10"
}
```

Replace the placeholder with the ID from discovery. If no target is selected, select your practice program first. Live views may change between requests and cannot guarantee that a process remains alive. The [resource reference](/docs/mcp/reference/resources/) lists available templates and query variables.

Some path variables support MCP completion. A client may offer suggestions as you type. Completion suggestions are bounded and can be empty, stale, or unavailable while a listing is being prepared. They do not prove an address is safe or a target still exists. Refresh the relevant live list and use values observed in the current instance. Completion applies to supported path variables only. Use the query parameters for paging. See [cleanup](/docs/mcp/tutorials/cleanup/) when finished.
