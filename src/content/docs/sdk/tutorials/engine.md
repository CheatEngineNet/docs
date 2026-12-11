---
title: "Engine objects and capabilities"
description: "Navigate typed host domains and distinguish borrowed views from owned resources."
sidebar:
  order: 5
---

The Engine layer translates Lua values and userdata into typed managed contracts. Begin with a current runtime observation, select a documented capability, and handle unavailable and unknown separately. `RuntimeInfo` keeps host facts, target architecture, configured pointer size, ABI, operating system, and backend observations distinct. An available global does not establish a thread or ownership contract.

## Follow an object through its lifetime

Try [the private list lab](/docs/sdk/tutorials/lab-objects/) to see an owner and two borrowed views of the same host object.

`CEObject` and generated Lua class wrappers are borrowed views of host objects. Their identity is the native handle. A borrowed view has no right to destroy its object. A factory can instead return `Owned<T>` for an object created for the plugin. Release that owner while its originating Lua runtime is attached. On a replacement runtime a stale owner refuses to destroy a potentially unrelated object. `ReleaseWithOutcome` reports release, refusal, non-invocation, or an unconfirmed effect. Do not retry an uncertain destruction as though nothing happened.

For example, the current address list and its memory records are borrowed. A plugin-created string list is owned when the factory returns an owner. A `MemoryScanSession` owns its scanner and child list and releases the child first. Some resources have narrower rules, including a main-thread requirement or a target incarnation. Read the selected factory's return and cleanup contract before retaining its result.

## Find the right family

| Domain | Starting point | Boundary |
| --- | --- | --- |
| Objects, values, enums | `CEObject`, `Owned<T>`, `Address`, `LuaSequence`, `CEEnumNames` | Host object indices are zero-based. Lua table sequence conversion is explicit. |
| Runtime and processes | `RuntimeInfo`, `RuntimeCapabilities`, `RuntimeObservations`, `TargetSelection` | Observations can become stale. A selected PID is not by itself a qualified process incarnation. |
| Memory and inspection | `TargetMemory`, `HostMemory`, `EngineInspection` | Host and target addresses are distinct. Inspection returns copied snapshots. |
| Scanning and address lists | `AobScanner`, `MemoryScanSession`, `AddressListAccess` | Scan results and sessions have explicit ownership. Address-list views are borrowed. |
| Tables and targets | Table and target domain APIs | Check each operation's result and lifecycle contract in the reference. |
| Allocation and assembly | `TargetMemoryAllocator`, `AutoAssemblerPatcher`, instruction APIs | Effects and cleanup can be uncertain. Use only in an authorized controlled environment after reviewing the API's qualified contract. |

`Address` handles Lua integer and hexadecimal representations. `HostAddress` is a separate domain. Read `PointerSize` from the target configuration. The managed host can use a different width. Snapshot data is safe to retain as managed data, but it does not lock the target selection or keep an object alive.

## UI, forms, events, and threading

The SDK can generate typed wrappers for host Lua classes and their properties and methods. Such a wrapper describes a borrowed object. Its existence does not establish that a form, event, or callback is safe on every thread. Follow the specific host API's documented ownership and thread requirements. For plugin-created UI, keep its documented owner, detach event handlers and callbacks before destruction, and perform cleanup while the original runtime is attached. A host-owned form must remain host-owned. A callback can arrive during shutdown, so gate work on the current context and shutdown state.

`MainThreadOnly`, `RunsOnMainThread`, `RequiresPluginEnabled`, and `CEOwned` annotations communicate constraints. They do not replace checking a particular API's contract. The [Engine source guide](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/libs/CheatEngine.SDK.Engine/README.md) lists the available domains and their qualification. The [generated binding reference](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/exemples/api/README.md#generated-lua-bindings) explains typed class declarations.

Try classifying the greeting's registration lease as an owned resource and its operation state as a borrowed view. Verify both are scoped to one enable. This same reasoning applies when you later add a form or event handler.
