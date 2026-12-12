---
title: Client packages
description: Choose among the seven Client packages and align their versions with CheatEngine.SDK.
---

Add the `CheatEngine.Client` umbrella package and a direct `CheatEngine.SDK` reference to a plugin. SDK build assets generate the managed entry point and copy the native Lua bridge. `CheatEngine.Client` brings the matching Client libraries and their build assets. [Client package graph](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/README.md#packages-and-direct-sdk-reference)

[Packages built from source](/docs/client/getting-started/#build-the-net-11-template) ship the five runtime libraries with matching XML documentation for `net11.0` and `net10.0`. The template defaults to .NET 11. The table below describes the **published 1.2.0** packages.

| Package | Target and purpose | When to use it |
| --- | --- | --- |
| [`CheatEngine.Client`](https://www.nuget.org/packages/CheatEngine.Client/1.2.0) | `net10.0` umbrella package for hosting and fluent APIs | Reference it from a plugin project. |
| [`CheatEngine.Client.Abstractions`](https://www.nuget.org/packages/CheatEngine.Client.Abstractions/1.2.0) | `net10.0` contracts, requests, outcomes, and failures | Reference it when a library needs the public contracts alone. |
| [`CheatEngine.Client.Core`](https://www.nuget.org/packages/CheatEngine.Client.Core/1.2.0) | `net10.0` runtime implementation that calls the SDK | Consume it through the Client graph, where the composition layer registers it. |
| [`CheatEngine.Client.Extensions.DependencyInjection`](https://www.nuget.org/packages/CheatEngine.Client.Extensions.DependencyInjection/1.2.0) | `net10.0` composition, options, and registration helpers | Use the registrations exposed by the Hosting builder. |
| [`CheatEngine.Client.Fluent`](https://www.nuget.org/packages/CheatEngine.Client.Fluent/1.2.0) | `net10.0` immutable request builders | Reference it when a library needs fluent request construction. |
| [`CheatEngine.Client.Hosting`](https://www.nuget.org/packages/CheatEngine.Client.Hosting/1.2.0) | `net10.0` managed plugin host and build assets, including a Lua source generator | Start plugin composition with `CheatEngineClientPlugin`. |
| [`CheatEngine.Client.Templates`](https://www.nuget.org/packages/CheatEngine.Client.Templates/1.2.0) | Content-only .NET template package that creates a `net10.0` plugin | Install it with `dotnet new install` and create a project with `dotnet new ceplugin`. |

The umbrella package supplies dependencies rather than its own assembly. Consumer code imports functional namespaces such as `CheatEngine.Client`, `CheatEngine.Client.Hosting`, and `CheatEngine.Client.Runtime`. See the [API reference](/docs/client/reference/) for type and namespace lookup. [Umbrella package README](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/src/CheatEngine.Client/README.md) · [Release package inventory](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/RELEASING.md)

## Update packages together

All seven Client packages publish at the same version. Dependencies between the Client libraries pin that exact version because the composition layer and Hosting share implementation details. When upgrading, align every explicit `CheatEngine.Client*` package reference and update the project’s NuGet lock file. [Client versioning](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/README.md#versioning-and-compatibility)

For Client 1.2.x, the direct SDK reference must be at least `2.0.2` and below `3.0.0`. Version `2.0.2` is the package used to build and review Client 1.2.0. See the [compatibility matrix](/docs/compatibility/) for the host and .NET requirements, and [Troubleshooting](/docs/client/troubleshooting/#upgrading) for migration steps. [Client release changes](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v1.2.0/CHANGELOG.md#120---2026-12-10)
