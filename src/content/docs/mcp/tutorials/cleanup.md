---
title: Finish and recover
description: Review jobs and retained state, handle refusals, and close a session carefully.
sidebar:
  order: 7
---

Before switching targets or closing a session, inspect what is still running and what the plugin owns.

```json
{
  "name": "runtime_list_jobs",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

```json
{
  "name": "runtime_list_resources",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

## Poll a managed job

Keep the job ID and the instance ID from the same session. Each managed job poll returns items and progress from one snapshot. Process the items first, including any returned by a poll marked complete. For example, a final response with two items and a completed status contributes both items to your result.

If you need to stop a running job, use its returned ID with `runtime_stop_job`. Poll the relevant job until its result establishes that it has ended. Debugger capture and trace, code dissection and search, managed instance searches, pointer work, and kernel watches have their own polling operations. A stop request can still be pending. A cancellation before the stop signal leaves the job intact. If a stop returns a retryable `partial_effect` with `stop_pending`, cleanup is still in progress. Retry `runtime_stop_job` with the same job ID. For other partial effects, inspect the reported state before retrying.

## Release owned resources

Use the most specific cleanup operation for state you created. Examples include stopping and resetting the visible scan, deleting a named scan or pointer map, and deleting a snapshot. Check the resulting inventory again. `runtime_release_resources` can release retained resources newest first, but may execute patch disable sections and can block or show a dialog. Inspect what it would affect before calling it. It reports incomplete cleanup as `partial_effect`. Orphaned state and manual recovery need special care. Only acknowledge an ID after the resource was actually recovered manually.

## Understand a refusal

A capability refusal means the requested action is not available under the current configuration. Check `runtime_get_info` and the error details. A busy response may mean a job or scan still owns the host. A stale target or unreadable address may require selecting the correct process and repeating the observation. Consult [troubleshooting](/docs/mcp/troubleshooting/) and the `explain_error` prompt, and avoid retrying a state-changing operation blindly after a partial or unknown result.

## Advanced families and boundaries

The server also exposes debugger control, Auto Assembler, code patches, execution and injection, Lua, kernel and physical memory operations, and speed control. These can affect the process, host, or system and may require explicit capability gates. Some operations can suspend execution, alter code, load components, or leave state that needs manual recovery. Keep these capabilities disabled unless an authorized task requires them and you understand their cleanup. This course does not provide operational instructions for those actions.

Runtime-specific discovery has different assumptions. `dotnet_*` provides managed metadata and object exploration where supported. `mono_*` includes collector attachment and method invocation, which can affect the target. `il2cpp_*` supports importing and querying a supplied dump. Unity, Unreal, emulator, and managed-runtime knowledge documents explain the distinctions and limitations. Verify ownership and data provenance before importing or exploring any target. A tool or prompt being listed does not mean its prerequisites are satisfied.

File, memory, record, symbol, structure, and investigation tools also include mutating operations. Check paths, overwrite flags, target identity, permission gates, and expected cleanup in the [tool reference](/docs/mcp/reference/tools/) before choosing one. When cleanup fails, preserve the returned error and actual host state for diagnosis. Do not hide a failure by forgetting an unresolved resource.
