---
title: "SDK tutorial course"
description: "Build a plugin, understand its lifetime, and navigate the SDK's typed and low-level APIs."
sidebar:
  order: 1
---

This course follows SDK 3.1.0 from a first plugin through the boundaries that matter in a real host. Work in a controlled Windows x64 Cheat Engine installation and use your own local test data. Only the optional module lab needs a selected process.

## Core lessons

1. [Build and test a greeting](/docs/sdk/tutorials/first-plugin/) introduces the project, Lua export, registration lease, and deployment.
2. [Lifecycle, dispatch, and logging](/docs/sdk/tutorials/lifecycle/) explains enable, rollback, shutdown, thread admission, and diagnostics.
3. [Generated bindings and Lua](/docs/sdk/tutorials/lua/) follows values across the managed and Lua boundary and introduces lower-level stack work.
4. [Engine objects and capabilities](/docs/sdk/tutorials/engine/) maps the typed domains, ownership, observations, UI, and event boundaries.
5. [Memory, inspection, and scanning](/docs/sdk/tutorials/data/) explains data contracts and how to interpret failures and cleanup.
6. [Build tools and troubleshooting](/docs/sdk/tutorials/build/) covers the ABI, generators, analyzers, native bridge, and distribution.

## Practice labs

Practice with nine independent projects after the first lesson. Each lab provides a complete `Plugin.cs` and can be built with the same project setup.

7. [Observe the host](/docs/sdk/tutorials/lab-observe/) combines a generated global, runtime facts, dispatch, and logging.
8. [Inspect the address list](/docs/sdk/tutorials/lab-address-list/) reads borrowed records without a target.
9. [Run a protected Lua calculation](/docs/sdk/tutorials/lab-lua-stack/) scopes a stack frame and reference.
10. [Roll back a failed enable](/docs/sdk/tutorials/lab-rollback/) exercises two registrations and a deliberate collision.
11. [Own a list and borrow a Lua view](/docs/sdk/tutorials/lab-objects/) reads the same object through typed and generated members.
12. [Convert a custom Lua value](/docs/sdk/tutorials/lab-marshalling/) turns integers into checked percentages.
13. [Check a copied module list](/docs/sdk/tutorials/lab-inspection/) compares success with a capacity failure on a local practice program.
14. [Own a timer for one enable](/docs/sdk/tutorials/lab-events/) and verify its callback lifetime across a restart.
15. [Preview a saved structure](/docs/sdk/tutorials/lab-structures/) and compare the list capacity with field paging.

The [SDK overview](/docs/sdk/) and linked upstream source provide the exact signatures and qualification details. Read them for the selected API and host before adding a feature. A catalog entry or a generated binding does not prove that a particular host implements the capability.
