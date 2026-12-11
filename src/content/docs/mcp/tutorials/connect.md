---
title: Connect and orient
description: Discover a Cheat Engine instance and select an authorized local target.
sidebar:
  order: 2
---

Complete [installation](/docs/mcp/getting-started/) and launch the [practice counter](/docs/learn/#build-a-practice-counter-for-the-mcp-lessons) or your own disposable program. Keep the program visible so you can recognize and change its counter. Keep Cheat Engine and the client under the same Windows account.

## Find the host

Ask the client to call `instance_list` with these `tools/call` parameters.

```json
{
  "name": "instance_list",
  "arguments": {}
}
```

Choose the intended instance by name and Cheat Engine process ID. Copy its `instanceId` into later calls. If the list is empty, check the plugin is enabled and follow [discovery troubleshooting](/docs/mcp/troubleshooting/). Do not share discovery records or tokens while debugging.

```json
{
  "name": "runtime_get_info",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

Read the version and effective capabilities. Stop if the capability you need is disabled. `runtime_get_overview` gives a broader view of the selected target and session state. These checks do not require a target.

## Find and select your program

```json
{
  "name": "process_list",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "nameContains": "MyDemo",
    "pageSize": 20
  }
}
```

The filter is a substring. Check the returned executable and process ID against the program you started. Use the returned cursor to continue when there are more results. Multiple matches require care, especially after restarting a program.

```json
{
  "name": "process_attach",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "process": "MyDemo.exe"
  }
}
```

Replace the name with your exact executable name, or use its positive process ID as a string. This changes Cheat Engine's selected target. A table configured to use Mono can cause collector injection on attach and requires the target-code-execution capability. Use a clean test session without that table for this course. Retained resources and active scans can block a target switch. Review [cleanup](/docs/mcp/tutorials/cleanup/) if attach is refused.

```json
{
  "name": "process_get_current",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

Confirm the selected process is your demo. `process_list_threads` gives a thread inventory when useful. A process may exit or restart between calls, so confirm again before interpreting an address. Next, [find a value](/docs/mcp/tutorials/scan/).
