---
title: Understand advanced Client boundaries
description: Recognize experimental APIs, target-bound leases, and opt-in capabilities before designing an application.
sidebar:
  order: 7
---

The Client exposes contracts for more than the read-only exercises in this course. Use these capabilities only in an authorized environment and understand their effects and recovery before adopting them. Capability evidence and a successful build do not establish that a specific host has been qualified.

| Family | Role | Boundary to design for |
| --- | --- | --- |
| Allocations | `Allocations` owns target memory through a lease. | Experimental `CECLIENT5002`. A target change or unavailable identity can refuse release and require manual recovery. Release before changing selection. |
| Instructions | `Assembly` assembles, disassembles, and measures single instructions. | Experimental `CECLIENT5003`. Address and instruction profile belong to the observed target. Assembly returns bytes and does not itself write them. |
| Auto Assembler | A separate service can manage patch leases. | Experimental `CECLIENT5004` and explicit policy opt-in. Applying or recovering a patch has target effects and requires a deliberate application-specific safety design. |
| Unsafe Lua | A separately registered service can execute trusted source. | Disabled by default. Arbitrary source has effects beyond typed protected operations. |
| Symbol registration | Inspection can own a registration lease. | Release in the same activation and observe the outcome. Other actors may change shared host state. |
| Value scans | A session owns a scanner and result list. | Experimental `CECLIENT5001`. It blocks while the host scans and must be released before changing target. A refused release may require manual recovery. |

Experimental diagnostics require an explicit compiler opt-in and the APIs can change or disappear in a minor release. Suppression does not qualify a host or remove the need to inspect outcomes. The [Abstractions contract](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/libs/CheatEngine.Client.Abstractions/README.md#experimental-apis) explains the diagnostic IDs, lifetime restrictions, and known limits.

During disable, `OnClientDisabling` and module callbacks can use a documented subset of existing state on the main thread. They cannot create new leases, attach to another process, execute Lua, or perform table file operations. Optional deactivation and resource-cleanup interfaces run later for finalization and module-owned cleanup. Hosting attempts all cleanup stages even when one fails. Report any failed or unconfirmed release explicitly.

For remote manipulation, injection, hooks, patches, privileged operations, or arbitrary scripts, establish authorization and a separate recovery plan appropriate to the target. This course does not provide operational recipes for them. Return to the [course index](/docs/client/tutorials/) or explore the [Client reference](/docs/client/reference/).
