---
title: MCP hands-on course
description: Learn to navigate an authorized local target, inspect results, and finish a session safely.
sidebar:
  order: 1
---

These lessons use the MCP 2.2.0 gateway with a local program that you own. Start Cheat Engine and your own disposable test program, then follow the lessons in order. Use the [practice counter](/docs/learn/#build-a-practice-counter-for-the-mcp-lessons) if you need a small test program. Do not use this course to bypass anti-cheat, DRM, or licensing controls.

## Core lessons

1. [Connect and orient](/docs/mcp/tutorials/connect/) introduces the gateway, instance IDs, target selection, and capability checks.
2. [Find and inspect a value](/docs/mcp/tutorials/scan/) walks through a scan, narrowing, a typed read, and cleanup.
3. [Explore memory and code](/docs/mcp/tutorials/explore/) covers modules, regions, addresses, pointers, snapshots, symbols, and code analysis.
4. [Work with tables and notes](/docs/mcp/tutorials/tables/) explains browsing saved tables, live records, structures, and investigation notes.
5. [Use prompts and resources](/docs/mcp/tutorials/prompts-resources/) shows how to ask for a workflow and read knowledge and live views.
6. [Finish and recover](/docs/mcp/tutorials/cleanup/) explains jobs, owned state, capability refusals, advanced families, and careful cleanup.

Install and register the gateway first using [Install and connect MCP](/docs/mcp/getting-started/). The [tool reference](/docs/mcp/reference/tools/), [prompt reference](/docs/mcp/reference/prompts/), and [resource reference](/docs/mcp/reference/resources/) cover the published catalog. Client interfaces vary. Ask your client to run the named tool with the shown arguments, or use its tool inspector. Paste each JSON example into the matching MCP inspector. Most examples show `tools/call` parameters. Resource reads and prompts use the methods named in their lessons.

Replace `YOUR_INSTANCE_ID`, process names, addresses, and file paths with values from your own session. An instance ID identifies a Cheat Engine instance, while a target process ID identifies the program being inspected. Addresses and handles are session-specific. Never copy a sample address into an unrelated process.

## Practice labs

7. [Calculate and convert values](/docs/mcp/tutorials/lab-values/) without a target.
8. [Browse a saved table](/docs/mcp/tutorials/lab-table/) with a small XML fixture and paginated search.
9. [Keep investigation notes](/docs/mcp/tutorials/lab-notes/) through creation, revision, search, and export.
10. [Inspect a session and runtime](/docs/mcp/tutorials/lab-runtime/) and distinguish managed runtime status.
11. [Use prompts and resource templates](/docs/mcp/tutorials/lab-resources/) with explicit protocol requests.
