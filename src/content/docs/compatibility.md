---
title: Compatibility
description: Supported Windows, Cheat Engine, .NET, and package combinations across the three projects.
---

All three projects target Windows x64 and the managed Cheat Engine 7.7 host. An installed plugin runs under the .NET runtime selected by Cheat Engine. The MCP gateway is a separate, self-contained executable.

| Project | Release covered | What to install or build against |
| --- | --- | --- |
| SDK | **2.0.2** | Cheat Engine 7.7 x64 with the managed host, the .NET 10 x64 runtime frameworks, and .NET SDK 10.0.401 or later to build a plugin. |
| Client | **1.2.0** | The same managed host and runtimes. Use .NET SDK 10.0.402 or later for the Client generator. Keep Client packages on one version. Client 1.2.x requires SDK 2.0.2 or newer in the 2.x line. |
| MCP | **2.0.0** | Cheat Engine 7.7 x64 and the .NET 10 x64 runtime frameworks for the plugin. Install the plugin and standalone gateway from the same ZIP. |

Use the three x64 runtime frameworks selected by your host: `Microsoft.NETCore.App`, `Microsoft.WindowsDesktop.App`, and `Microsoft.AspNetCore.App`, version 10.0.x. Repository builds have their own exact toolchain pins. [SDK requirements](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/README.md#requirements) · [Client requirements](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/README.md#requirements) · [MCP host requirements](/docs/mcp/getting-started/)

## What MCP bundles

MCP 2.0.0 builds against these exact source revisions. Use the versions in the table above when you consume SDK or Client as a separate NuGet package.

| Dependency | Revision used by MCP 2.0.0 |
| --- | --- |
| CheatEngine.SDK | [`7eafbda`](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/7eafbdaed74cad7fc6520ca3c1dd67c9a25bd68b) |
| CheatEngine.Client | [`22def3c`](https://github.com/CheatEngineNet/CheatEngine.Client/tree/22def3cae2e1324d3b8818ec7601aecd5a552556) |

## Host evidence

Declared requirements describe the intended platform. Exact-host evidence applies to the host build and scenarios recorded in each project's release.

- SDK 2.0.2 reports live rehearsal checks on Cheat Engine **7.7.3.10978** x64 and a release waiver for the minimum **7.7.0.10621** profile. [SDK release notes](https://github.com/CheatEngineNet/CheatEngine.SDK/releases/tag/v2.0.2)
- Client 1.2.0 records release-only waivers for specific checks. Its full Client sessions and the minimum **7.7.0.10621** profile remain unqualified for the published combination. Check capabilities inside the host before relying on them. [Client release notes](https://github.com/CheatEngineNet/CheatEngine.Client/releases/tag/v1.2.0)
- MCP 2.0.0 documents the qualification scope per feature. Native qualification of six optional kernel operations was deferred for 2.0. [MCP qualification report](https://github.com/CheatEngineNet/CheatEngine.Mcp/blob/v2.0.0/docs/qualification/all-tools/README.md#accepted-20-qualification-limit)
