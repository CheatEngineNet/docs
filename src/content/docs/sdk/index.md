---
title: "CheatEngine.SDK"
description: "Build managed Cheat Engine plugins with C#, typed host APIs, and generated Lua bindings."
---

CheatEngine.SDK runs inside Cheat Engine. Use it when you want to ship a managed plugin that participates in the host lifecycle, contributes features to the application, or exposes C# functions to the host's Lua engine. The SDK generates the entry point Cheat Engine expects and includes a typed library for working with host objects. [SDK source and README](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v3.0.0)

New plugins default to **.NET 11**. The published package includes both .NET 11 and .NET 10 assemblies. The reference covers **SDK 3.0.0** on Windows x64. [Check host compatibility](/docs/compatibility/). For activation-scoped, higher-level APIs inside a managed plugin, see the [Client docs](/docs/client/). For a connection from a separate MCP application, see the [MCP docs](/docs/mcp/).

| If you want to… | Start here |
| --- | --- |
| Build and load a small plugin | [First plugin](/docs/sdk/getting-started/) |
| Work through examples, one feature at a time | [SDK tutorials](/docs/sdk/tutorials/) |
| Trace a plugin call from generated code to the host | [SDK source tour](/docs/sdk/source/) |
| Inspect global structure definitions in a source build | [Source changes](/docs/releases/#source-builds-after-these-releases) |
| See which libraries and build tools ship | [Package contents](/docs/sdk/packages/) |
| Work with host objects, threads, and plugin resources | [Plugin development guide](/docs/sdk/guides/) |
| Look up public SDK types and members | [SDK API reference](/docs/sdk/reference/) |
| Check host, runtime, and project versions | [Compatibility](/docs/compatibility/) |

[SDK 3.0.0 release notes](https://github.com/CheatEngineNet/CheatEngine.SDK/releases/tag/v3.0.0) · [NuGet package](https://www.nuget.org/packages/CheatEngine.SDK/3.0.0)
