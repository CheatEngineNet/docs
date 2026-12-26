---
title: Client source tour
description: Follow a runtime snapshot through Hosting, dependency injection, Abstractions, Core and the SDK.
---

Use the [Client activation example](/docs/client/tutorials/activation/) and find the call to `client.Runtime.TryGetSnapshot`. It looks like a local method call. How does it get the right Cheat Engine instance, decide which observations are trustworthy and stop working after disable?

## Find the code that owns each decision

1. **Project and build.** The [template](https://github.com/CheatEngineNet/CheatEngine.Client/tree/v2.1.0/src/CheatEngine.Client.Templates) creates the project, settings and sample code. Inspect the generated project file for `CheatEngineClientPluginProject` and the two direct package references. The [umbrella project](https://github.com/CheatEngineNet/CheatEngine.Client/tree/v2.1.0/src/CheatEngine.Client) brings the matching Client libraries together. The SDK supplies entry-point generation and the native bridge.
2. **Lifetime.** [Hosting](https://github.com/CheatEngineNet/CheatEngine.Client/tree/v2.1.0/src/CheatEngine.Client.Hosting) implements the SDK lifecycle. Follow `CheatEngineClientPlugin` from configuration to activation. Hosting constructs a fresh provider and scope for an enable. A plugin that caches a scoped service in a static field can accidentally keep the previous activation alive.
3. **Composition.** Follow the builder into [DependencyInjection](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Extensions.DependencyInjection/CheatEngineClientServiceCollectionExtensions.cs). Locate the service and module registrations. Configuration registers dependencies. The module receives the enabled client later. Review [configuration and logging](/docs/client/tutorials/configuration/) before adding your own settings.
4. **Contract.** Read [ICheatEngineClient](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Abstractions/ICheatEngineClient.cs) and the [Runtime interfaces](/docs/client/reference/cheatengine-client-abstractions-runtime/). Note the success result, classified failure and cancellation token. Call-only interfaces can gain members. Use implementable extension points for production plugins.
5. **Implementation.** Open [RuntimeClient](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Core/Domains/RuntimeClient.cs). Look for `TryGetSnapshot` and follow the dispatcher, lifetime and observation dependencies. [SdkRuntimeObservationPort](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/src/CheatEngine.Client.Core/Domains/SdkRuntimeObservationPort.cs) calls the SDK’s [process and runtime probes](/docs/sdk/reference/cheatengine-sdk-engine-processes/). The result carries observed facts. Unavailable evidence stays unknown.

## Work with Core through the public services

Core has no standalone public API baseline entries. Use it through the scoped client. These four areas of the [Core source](https://github.com/CheatEngineNet/CheatEngine.Client/tree/v2.1.0/src/CheatEngine.Client.Core) help explain different outcomes.

| When you see this | Inspect | What to check |
| --- | --- | --- |
| A cancellation before the callback runs | `Dispatching` | Compare a pre-cancelled call with an already admitted call in the [runtime lab](/docs/client/tutorials/lab-runtime/). |
| A read succeeds but an expected fact is missing | `Domains` | Identify which facts the adapter could copy. Distinguish an empty collection from a failed request and a missing optional field. |
| An old reference fails after re-enable | `Infrastructure` | Locate the activation lifetime and target ownership checks. Recreate the operation in the current module. |
| A method exists but capability availability is unknown | `Qualification` | Compare package identity, observed host facts, policy and recorded qualification evidence. A caller cannot turn absent evidence into a positive observation. |

### Try two alternate paths

The [Fluent package](/docs/client/reference/cheatengine-client-fluent/) builds immutable descriptions over Abstractions. Try the [codec lab](/docs/client/tutorials/lab-requests/) and mark each line as construction, validation, conversion or execution. A builder can describe an address before a terminal operation does any work. The local byte example lets you test your conversion independently.

The [Lua generator](https://github.com/CheatEngineNet/CheatEngine.Client/tree/v2.1.0/src/CheatEngine.Client.SourceGenerators.Lua) adds typed Client adapters around SDK bindings. In the [generated operation lab](/docs/client/tutorials/lab-lua-operation/), run `dotnet build -c Release --no-incremental -p:EmitCompilerGeneratedFiles=true` and search `obj` for `CreateReadStatusLuaOperation`. Compare its generated invocation with the export registration. A call needs the global to exist first, so the module registration order matters.

## Diagnose the end of an activation

Enable and disable the [activation example](/docs/client/tutorials/activation/) twice. Expect two startup and two stopping messages. A later activation receives fresh services. If only startup is observed, check the logging filter and cleanup events before concluding the callback was skipped.

- Module callbacks start in registration order. Ordinary disable callbacks run in reverse. Look in [ClientActivationLifecycleTests](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/tests/CheatEngine.Client.Hosting.Tests/ClientActivationLifecycleTests.cs) for the distinction between an enable failure and a normal disable.
- Inspect `Stopping` before submitting new work. Deactivation notifications and resource cleanup have narrower contracts than a normal active callback. See the [module contracts](/docs/client/reference/cheatengine-client-abstractions-modules/).
- Record each lease release outcome while it is available. A call that reports unconfirmed cleanup needs inspection. [Failure handling](/docs/client/tutorials/results/) explains how expected failures differ from exceptions.

## Reproduce a question in the test suite

From a fresh Client 2.1.0 checkout, use the .NET SDK pinned in `global.json`. The default build compiles the CheatEngine.SDK submodule. Initialize it before the locked restore.

```powershell
git submodule update --init --recursive
dotnet restore CheatEngine.Client.slnx --locked-mode
dotnet test --project tests/CheatEngine.Client.Core.Tests --no-restore --filter-class "*RuntimeClientTests" --fail-skips on
```

Compare [RuntimeClientTests](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/tests/CheatEngine.Client.Core.Tests/Domains/RuntimeClientTests.cs) with the runtime lab. Test doubles provide controlled observation failures. The lab reads the host that enabled the plugin.

The [test projects](https://github.com/CheatEngineNet/CheatEngine.Client/tree/v2.1.0/tests) also cover Abstractions, DI registrations, Fluent builders, Hosting, generated Lua and package consumption. Repository tests check project rules. Benchmarks and the AOT probe address performance and compatibility separately. Live qualification, the two coexistence plugins and the collision plugin test host behavior under controlled conditions. Follow the [contributor guide](https://github.com/CheatEngineNet/CheatEngine.Client/blob/v2.1.0/CONTRIBUTING.md) to distinguish package, source and live checks.
