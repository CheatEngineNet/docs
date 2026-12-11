---
title: Client tutorial course
description: Build an in-process plugin and learn Client lifetimes, domain services, generated Lua modules, and deployment.
sidebar:
  order: 1
---

This course follows Client **1.2.0** and SDK **2.0.2**. Build a small plugin on a Windows x64 machine you control, then explore the service families. Each lesson explains what to expect and where work can be refused. Use an author-owned local target for any target-dependent exercise. Keep the plugin disabled while rebuilding or replacing its files.

## Core lessons

1. [Create an activation](/docs/client/tutorials/activation/) introduces the template, Hosting, modules, and lifecycle.
2. [Observe the host and handle failures](/docs/client/tutorials/results/) covers runtime evidence, dispatch, failure outcomes, and cancellation.
3. [Explore target data](/docs/client/tutorials/target-data/) covers processes, inspection, memory, scans, tables, and Fluent builders.
4. [Add a Lua module](/docs/client/tutorials/lua/) introduces generated bindings, collision handling, and safe ownership.
5. [Configure and ship](/docs/client/tutorials/configuration/) covers DI, options, logging, templates, and managed deployment.
6. [Understand advanced boundaries](/docs/client/tutorials/boundaries/) maps the remaining experimental and privileged families and their cleanup rules.

## Practice labs

7. [Inspect a practice Address List](/docs/client/tutorials/lab-tables/) and look up a copied record by ID.
8. [Observe runtime evidence and cancellation](/docs/client/tutorials/lab-runtime/) without requiring a target.
9. [Build a Fluent plan and codec](/docs/client/tutorials/lab-requests/) against a local byte fixture.
10. [Call a generated Lua operation](/docs/client/tutorials/lab-lua-operation/) and follow its ownership lifecycle.
11. [Share settings and state between modules](/docs/client/tutorials/lab-services/) and observe startup and shutdown order.
12. [Check a practice program’s modules](/docs/client/tutorials/lab-inspection/) and distinguish an absent name from a refused copy.

The Client is an in-process library for a Cheat Engine plugin. It does not connect an external application to the MCP server. See [Client getting started](/docs/client/getting-started/), [Client guides](/docs/client/guides/), and [MCP](/docs/mcp/) for those paths. The [Client reference](/docs/client/reference/) provides deeper API detail. The [compatibility matrix](/docs/compatibility/) describes qualification evidence and host requirements.
