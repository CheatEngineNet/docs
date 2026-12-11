---
title: "Memory, inspection, and scanning"
description: "Understand result states, snapshots, target identity, and cleanup before using data APIs."
sidebar:
  order: 6
---

This lesson is a contract walkthrough. Use these APIs only with software and data you own or are authorized to inspect. The greeting course requires no target selection. Injection, hooks, patching, privileged operations, and remote manipulation need separate authorization and careful review, so this course leaves them conceptual.

## Observe before acting

`RuntimeObservations` can produce `RuntimeInfo` and capability facts. `TargetSelection` can observe a selected target and attempt to qualify a local process incarnation using the selected PID and creation time. Remote CEServer, missing backend evidence, and file-as-process selections have distinct refusal statuses. Selection observations are not locks, and an external target change can occur after a check.

Use the resulting facts to decide whether an operation is applicable. Unknown architecture or pointer width is not permission to guess from `IntPtr.Size`. Reobserve after context changes and stop if a required fact is unavailable.

## Read structured results

The [module list lab](/docs/sdk/tutorials/lab-inspection/) shows what a capacity failure looks like with an executable you build yourself.

`TargetMemory` and `HostMemory` use separate address types. They support scalar, pointer, bounded buffer, and string operations. `Try` results distinguish expected failure categories such as an unavailable global, Lua failure, malformed result, capacity, and width. A detailed byte result can report a partial prefix. Respect its count and never present unread bytes as a complete result.

`EngineInspection` copies modules, sections, symbols, and regions into managed snapshots. A too-small destination or malformed later entry does not publish a partial collection. `NotFound` is reserved for documented nil results. Check the returned status before consuming output, and treat snapshots as observations that can age.

## Understand scan and mutation outcomes

The global AOB route is synchronous and unbounded. Capping the copied results afterward does not limit host work. The separate bounded route uses a scan session for a specified range. A valid empty result, no returned list, and a failed call are distinct outcomes. Dispose a returned list owner even when it contains no matches.

Value scanning uses a session with explicit transitions and child-before-parent cleanup. The session has a main-thread contract. Address-list mutation resolves record IDs for a command and reports its effect, including an indeterminate outcome where applicable. A borrowed GUI record does not become an owner. If the result is uncertain, inspect the current state before deciding what to do next.

Allocation and patch owners track origin and make bounded cleanup attempts. A successful host effect followed by failed owner publication can require compensation. A refusal or unconfirmed release can leave a resource behind. Inspect and report its state before another attempt. See the [Engine guide](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/libs/CheatEngine.SDK.Engine/README.md) for each outcome and the limits of fixture and live-host evidence.
