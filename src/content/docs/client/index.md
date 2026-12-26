---
title: CheatEngine.Client
description: Build typed C# plugins with a client whose lifetime follows Cheat Engine’s enable and disable callbacks.
---

CheatEngine.Client gives C# plugins a typed API for the Cheat Engine instance that loads them. It builds on the SDK’s managed entry point and provides dependency injection, runtime observations, structured failures, and operations whose ownership follows the plugin activation. The [published template](/docs/client/getting-started/#build-the-net-11-template) defaults to **.NET 11** and supports .NET 10. The reference covers Client **2.1.0**. [Client 2.1.0 release](https://github.com/CheatEngineNet/CheatEngine.Client/releases/tag/v2.1.0)

| To do this | Open |
| --- | --- |
| Create, build, and enable a plugin | [Getting started](/docs/client/getting-started/) |
| Practice using the services in a plugin | [Client tutorials](/docs/client/tutorials/) |
| Follow a request through the libraries and tests | [Client source tour](/docs/client/source/) |
| Inspect global structures or continue an existing scan | [Structure preview](/docs/client/tutorials/lab-structures/) · [Scan paging](/docs/client/tutorials/target-data/#continue-a-value-scan) |
| Check deployment files and installed runtimes | [Plugin doctor](/docs/client/troubleshooting/#check-a-deployment) |
| Choose a package or update package references | [Packages](/docs/client/packages/) |
| Work with modules, runtime facts, capabilities, and failures | [Client guides](/docs/client/guides/) |
| Look up a type or member | [API reference](/docs/client/reference/) |
| Diagnose a build, activation, or upgrade failure | [Troubleshooting](/docs/client/troubleshooting/) |
| Check the host, .NET, and SDK version requirements | [Compatibility](/docs/compatibility/) |

Use the [SDK documentation](/docs/sdk/) for entry-point generation, the host ABI, and lower-level bindings. Use the [MCP documentation](/docs/mcp/) when connecting an MCP application to Cheat Engine. [Client architecture](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/README.md#context)
