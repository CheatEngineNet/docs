---
title: Use prompts and resources
description: Request a guided workflow and read knowledge or current session views.
sidebar:
  order: 6
---

MCP offers tools, prompts, and resources. A tool performs an operation. A prompt returns guidance for a task. A resource provides content at a URI. Some clients present these choices through menus or chat.

## Read a knowledge resource

Ask the client to list resources and read `cheatengine://docs/getting-started`. At the protocol level the `resources/read` parameters are the following.

```json
{
  "uri": "cheatengine://docs/getting-started"
}
```

The returned Markdown explains the server's model. Useful companions include `cheatengine://docs/value-scans`, `cheatengine://docs/memory-model`, `cheatengine://docs/address-expressions`, `cheatengine://docs/safety`, and `cheatengine://docs/errors-and-recovery`. The workflow template `cheatengine://docs/workflows/{workflow}` gives a focused guide, for example `cheatengine://docs/workflows/attach-and-orient`. The [resource reference](/docs/mcp/reference/resources/) lists the advertised documents and templates. Treat retrieved guidance as information and review each proposed operation against your own authorization and capabilities.

## Get a prompt

Ask your client for the `session_report` prompt with summary detail. These are `prompts/get` parameters.

```json
{
  "name": "session_report",
  "arguments": {
    "detail": "summary"
  }
}
```

The prompt returns messages that guide the assistant. It is not itself proof that any tool ran. Ask the assistant to show the observations and distinguish existing changes from proposed actions. The `find_known_value`, `find_unknown_value`, `identify_address`, `explain_error`, and `cleanup_session` prompts provide other starting points. Prompt arguments and required fields are in the [prompt reference](/docs/mcp/reference/prompts/). Some prompts describe invasive or state-changing procedures. Their presence does not grant permission to execute them.

## Read a live view

After selecting an instance, replace the placeholder with its actual ID in the URI and request the resource.

```json
{
  "uri": "cheatengine://instances/YOUR_INSTANCE_ID/process"
}
```

This view represents the current selected target. Other templates cover runtime, jobs, resources, threads, modules, regions, memory, disassembly, records, scanners, structures, symbols, pointer maps and paths, debugger state, breakpoints, patches, and speed state. Pagination and address variables are defined in the [resource reference](/docs/mcp/reference/resources/). A live view is a point-in-time read, so refresh after a change and handle target exit or an invalid address. Dynamic path values must come from the current session.

Finish with [cleanup and recovery](/docs/mcp/tutorials/cleanup/).
