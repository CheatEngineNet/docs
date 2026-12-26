---
title: Inspect a session and runtime
description: Collect read-only evidence about a local practice host and its runtime.
sidebar:
  order: 11
---

Start a disposable program you own and connect as shown in [Connect and orient](/docs/mcp/tutorials/connect/). The target selection in that lesson changes Cheat Engine's selected process. The calls below inspect the resulting session. Substitute the current instance ID in each `tools/call` request.

## Establish the observation

```json
{
  "name": "runtime_get_overview",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

```json
{
  "name": "process_get_current",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

Check that the reported target is your practice program. Record the process name and the time of the observation if useful. A restarted process may have a different ID and different addresses. Avoid preserving unrelated process information.

## Check symbol readiness

Ask the host whether its symbol handler is ready before interpreting a missing name as a failed lookup.

```json
{
  "name": "symbol_get_status",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

If `symbolsLoaded` is false, record that the observation is incomplete and try again later. A true value applies to this handler. Independent providers may still be loading.

## Inspect modules and runtime status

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

Continue paging if the returned result indicates more modules. A loaded module name can suggest a runtime, but it does not prove which runtime owns a particular object or that metadata access is available.

```json
{
  "name": "dotnet_get_status",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

This reports availability of the out-of-process .NET data collector and does not inject it. `dotnet_list_domains`, `dotnet_list_modules`, `dotnet_list_types`, and `dotnet_list_methods` can explore available metadata, passing the handles from the preceding response. A domain or module handle is session-specific. If the collector is unavailable, record that limitation and stop there.

```json
{
  "name": "mono_get_status",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

This reports whether a Mono collector is already attached and whether it reports limited IL2CPP mode. Status alone does not attach it. Mono attachment and invocation have target effects and are outside this lab. IL2CPP dump import and its type/member queries operate on supplied datasets and have their own provenance and path requirements. An unavailable collector or missing metadata does not prove the program lacks managed code. Report exactly what the status showed.

## Check the session before finishing

```json
{
  "name": "runtime_list_resources",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

```json
{
  "name": "runtime_list_jobs",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

If another workflow has left state behind, do not release it blindly. Identify its owner and follow [Finish and recover](/docs/mcp/tutorials/cleanup/). These read-only calls do not create a job or collector. Keep your report bounded to the target, observations, and any uncertainty.
