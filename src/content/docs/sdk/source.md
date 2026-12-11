---
title: SDK source tour
description: Trace a Lua export from the plugin assembly through generated C#, Hosting, the native bridge and tests.
---

Start with the [greeting plugin](/docs/sdk/tutorials/first-plugin/). The interesting question is how a C# method becomes callable from Lua when the plugin contains neither an entry point nor a hand-written native callback. This tour follows [SDK 2.0.2](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2).

## Inspect what the compiler adds

From the sample project folder, build again with generated source output enabled. Keep the output inside `obj` so the project does not pick it up as ordinary source on the next build.

```powershell
dotnet build -c Release --no-incremental -p:EmitCompilerGeneratedFiles=true
Get-ChildItem -LiteralPath .\obj -Filter '*.cs' -Recurse |
    Select-String -Pattern 'CEPluginInitialize|TryRegisterLuaFunctions|InitializeManaged'
```

Read the matches in this order.

1. [Annotations](/docs/sdk/reference/cheatengine-sdk-annotations/) supplies the metadata. The plugin attribute identifies the class and the Lua function attribute supplies the exported name. Neither attribute alone registers a global.
2. The [EntryPoint generator](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/source-generators/CheatEngine.SDK.SourceGenerators.EntryPoint) supplies `CESDK.CESDK.CEPluginInitialize`. Look for its generated factory and the call into `PluginHost.InitializeManaged`. The host can discover one fixed name even as your plugin class name changes.
3. The [LuaBindings generator](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/source-generators/CheatEngine.SDK.SourceGenerators.LuaBindings) completes the partial type. Locate the registration method and the callback that converts Lua arguments to managed values. Compare with [calling a global](/docs/sdk/tutorials/lua/), where the generated method calls in the other direction.
4. [Shared](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/source-generators/CheatEngine.SDK.SourceGenerators.Shared) centralizes metadata names, output names and C# source writing. When two generators disagree about a declaration, check the exact referenced annotation and build property before inspecting emitted code.

If no entry point appears, inspect the direct [package reference and build properties](/docs/sdk/packages/). Read the first [diagnostic](/docs/sdk/reference/diagnostics/) before chasing follow-on missing-method errors. The [analyzers](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/analyzers/CheatEngine.SDK.Analyzers) check plugin shape, binding declarations, lifetime and ownership. [CodeFixes](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/analyzers/CheatEngine.SDK.Analyzers.CodeFixes) supplies editor actions for supported rules. For example, an inaccessible parameterless constructor can be made public. Rebuild to verify the resulting declaration.

## Follow enable and disable

| Boundary | What to look for | How to check it |
| --- | --- | --- |
| [Abi](/docs/sdk/reference/cheatengine-sdk-abi/) | Managed initialization records, widths and the export table passed by the host | Compare the expected entry point with the generated declaration. Keep the separate classic native layouts out of a managed bootstrap. |
| [Hosting](/docs/sdk/reference/cheatengine-sdk-hosting/) | Registration, context creation, epoch, enable and disable callbacks | Compare the [lifecycle guide](/docs/sdk/tutorials/lifecycle/) with the [bootstrap implementation](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/libs/CheatEngine.SDK.Hosting/Bootstrap). A constructor runs too early for host operations. |
| [Lua](/docs/sdk/reference/cheatengine-sdk-lua/) | Admission, a borrowed state, protected calls and the registration lease | In the [rollback lab](/docs/sdk/tutorials/lab-rollback/), identify the first resource that must be released when the second registration fails. |
| [Lua.Interop](/docs/sdk/reference/cheatengine-sdk-lua-interop/) | Lua 5.3 types, API calls and library loading | Compare with the [calculation lab](/docs/sdk/tutorials/lab-lua-stack/). The managed frame restores the stack and the reference must be released while its original runtime is available. |
| [Engine](/docs/sdk/reference/cheatengine-sdk-engine/) | Typed operations over the live runtime and copied results | In the [Address List lab](/docs/sdk/tutorials/lab-address-list/), find the borrowed list and row, then the string safe to keep after the call. |

A useful failure experiment is to trace `ReleaseWithOutcome` in [LuaRegistrationLease](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/libs/CheatEngine.SDK.Lua/Registration/LuaRegistrationLease.cs). Compare it with the [registration tests](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/tests/CheatEngine.SDK.Lua.Tests/Registration/LuaRegistrationSetTests.cs). Which runtime owns the lease? What happens when another registration has replaced the global? Use the structured outcome when writing cleanup that needs to distinguish those cases.

## Understand what ships

The [package project](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/src/CheatEngine.SDK) brings the libraries and build assets together. Two additional generators run while building SDK source.

- [EngineApi](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/source-generators/CheatEngine.SDK.SourceGenerators.EngineApi) reads explicitly included `*.cheatengine-sdk-api.txt` specifications. Compare a declared global with [generated Engine methods](/docs/sdk/reference/cheatengine-sdk-engine-generated/) and the [runtime observations implementation](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/libs/CheatEngine.SDK.Engine/Processes/RuntimeObservations.cs). A probe reports an observation. The runtime model also records which facts remain unknown.
- [LuaBridgeContract](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/source-generators/CheatEngine.SDK.SourceGenerators.LuaBridgeContract) reads `protected-operations.json` to generate operation identifiers and a membership bitmap. The [native Lua bridge](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/native/cheatengine-sdk-lua-bridge) keeps Lua error handling on the native side. Use the bridge supplied by the same package as your managed DLLs. The [Lua test fixture](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/native/cheat-engine) is for SDK testing.

## Find the matching test

From a clean source checkout with the SDK pinned by `global.json`, run one focused test project. This is separate from building a consumer plugin.

```powershell
dotnet --version
dotnet restore CheatEngine.SDK.slnx --locked-mode
dotnet test --project tests/CheatEngine.SDK.Engine.Tests --no-restore --filter-class "*RuntimeObservationsTests" --fail-skips on
```

The [test tree](https://github.com/CheatEngineNet/CheatEngine.SDK/tree/v2.0.2/tests) pairs the ABI, Engine, Hosting, Lua, interop, analyzer and generator projects with their own suites. Use `Tests.Shared` for reusable fixtures, `Repository.Tests` for repository invariants and `CheatEngine.SDK.Tests` for package behavior. The native ABI fixture and host emulator exercise boundaries in isolation. `Lua.FailureProbe` isolates failure paths.

Benchmarks measure cost. The AOT probe and native loader harnesses investigate compatibility. They do not change the supported framework-dependent deployment. LivePlugin, its coexistence pair, QualificationTarget and LiveProbe cover host-specific questions under the [contributor instructions](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v2.0.2/CONTRIBUTING.md). Read the [release evidence](/docs/compatibility/) before treating any test result as a claim about a specific host.
