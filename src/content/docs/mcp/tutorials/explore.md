---
title: Explore memory and code
description: Interpret an address using modules, regions, symbols, and bounded reads.
sidebar:
  order: 4
---

Use your own selected test process and the candidate discovered in [Find and inspect a value](/docs/mcp/tutorials/scan/). Keep reads small and interpret results as observations at one moment in time.

## Locate the address

```json
{
  "name": "module_list",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "offset": 0,
    "limit": 20
  }
}
```

The returned page identifies loaded modules and their ranges. Continue with the next offset when appropriate. `module_get`, `module_list_exports`, and `module_list_imports` provide more detail for a chosen module. Module-relative addresses are useful evidence, though a module update can change offsets.

```json
{
  "name": "memory_get_address_info",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "addresses": [
      "YOUR_CANDIDATE_ADDRESS"
    ]
  }
}
```

Compare the resolved address and region information with `memory_list_regions`. A readable region does not establish that a particular value is meaningful. `memory_find_strings`, `memory_hash`, `memory_compare`, `memory_read_batch`, and `memory_read_samples` provide other bounded ways to inspect known ranges. For a raw read, choose `valueType` `bytes` and supply `size`. For strings, use `length`. Read only memory belonging to the authorized test target.

## Understand addresses and pointers

Read `cheatengine://docs/address-expressions` before using module-plus-offset expressions or pointer dereferences. `symbol_resolve` resolves expressions, while `symbol_find` searches available symbols. Registration and symbol-source settings change host state, so inspect their effects before using them. `pointer_read_chain` and `pointer_read_chains` evaluate known candidate chains. Pointer maps and path scans can help investigate a changing address, but consume resources and yield candidates that must be checked across restarts. List and delete maps and scans when finished. Do not treat a path as a stable identity without testing it on the same program and build.

For example, see existing maps without creating one.

```json
{
  "name": "pointer_list_maps",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

## Compare observations

Snapshots capture a bounded range for later comparison. Compare two snapshots or one snapshot against current memory, then delete snapshots that are no longer needed. Capture only data you are authorized to retain and avoid putting sensitive process data into notes or exported files. `memory_dump_to_file` and file-loading operations have filesystem effects and allowed-path requirements. Review the reference before using them.

## Inspect code and patterns

`code_disassemble` reads instructions at a known address, while `code_disassemble_bytes` interprets supplied bytes. `code_get_function`, `code_get_function_graph`, `code_find_strings`, and `code_find_references` help organize findings. Dissection and searches can run as jobs. They are bounded, require polling, and may need to be stopped. Treat inferred function boundaries and references as hypotheses until the program’s behavior confirms them.

`aob_find` searches byte patterns and can be scoped to a module or address range. Limit the range and number of matches. A single observed match does not establish uniqueness unless the result reports an exact count and the limit permits detecting multiple matches. `aob_find_value` finds a value's bytes, and `aob_generate_signature` proposes a signature. Validate any candidate against the actual build.

The `util_calculate` and `util_convert_value` tools help with expressions and data representation without reading target memory. This example converts one integer into its little-endian bytes.

```json
{
  "name": "util_convert_value",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "value": "100",
    "sourceType": "int32",
    "targetType": "bytes"
  }
}
```

Expect the bytes `64 00 00 00`. Conversion alone cannot prove a target uses that representation. Consult the [tool reference](/docs/mcp/reference/tools/) for limits and exact arguments.

## Try a bounded snapshot

The practice counter is four bytes wide. Once you have verified the candidate in your own demo, use its current address and a unique snapshot name. This keeps a four-byte copy in session state.

```json
{
  "name": "memory_create_snapshot",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "name": "demo-before",
    "address": "YOUR_CANDIDATE_ADDRESS",
    "size": 4
  }
}
```

Press Enter in the counter program once, then compare the snapshot with current memory.

```json
{
  "name": "memory_compare_snapshot",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "name": "demo-before",
    "offset": 0,
    "limit": 20
  }
}
```

Review the reported differences as offsets within the captured range. A read can fail if the buffer is freed or the process exits. When finished, delete the snapshot and check `memory_list_snapshots`.

```json
{
  "name": "memory_delete_snapshot",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "name": "demo-before"
  }
}
```

Continue to [tables and notes](/docs/mcp/tutorials/tables/).
