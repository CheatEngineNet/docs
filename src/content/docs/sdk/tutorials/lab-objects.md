---
title: Own a list and borrow a Lua view
description: Create a StringList, read it through a generated class binding and check the release outcome.
sidebar:
  order: 12
---

The [Address List lab](/docs/sdk/tutorials/lab-address-list/) reads an object the host already owns. Here you will create a private string list and read it in two ways. The key question is how many times the plugin needs to release it. This exercise needs no target or file.

## Create one owner

Use a fresh [SDK plugin project](/docs/sdk/tutorials/first-plugin/). Replace its `Plugin.cs` with the complete file below. The class declaration at the end asks the Lua generator to create a second view of the same handle. It deliberately exposes only the members this example uses.

```csharp
// File: Plugin.cs
using CheatEngine.SDK.Annotations.Lua;
using CheatEngine.SDK.Annotations.Plugin;
using CheatEngine.SDK.Engine.Objects;
using CheatEngine.SDK.Engine.Targets;
using CheatEngine.SDK.Hosting.Diagnostics;
using CheatEngine.SDK.Hosting.Context;
using CheatEngine.SDK.Hosting.Plugin;

namespace ListLab;

[CheatEnginePlugin("Private list lab")]
public sealed class Plugin : CheatEnginePlugin
{
    protected override void OnEnable(PluginContext context)
    {
        if (!StringLists.TryCreate(out var owner))
            throw new InvalidOperationException("The host could not create the list.");

        try
        {
            StringList list = owner.ToBorrowed();
            if (!list.TryAdd("blue", out int first) ||
                !list.TryAdd("green", out int second) ||
                !list.TryGetCount(out int count))
                throw new InvalidOperationException("Could not populate the list.");

            ListView view = ListView.FromHandle(list.Handle);
            int index = view.IndexOf("green");
            if (first != 0 || second != 1 || count != 2 ||
                view.Count != count || index != second)
                throw new InvalidOperationException("The list views disagreed.");

            HostLog.Write(HostLogLevel.Information, "Two rows, green at index one.");
        }
        finally
        {
            var outcome = owner.ReleaseWithOutcome();
            if (outcome.Status != TargetReleaseStatus.Released)
                HostLog.Write(HostLogLevel.Warning, $"List cleanup: {outcome.Status}");
        }
    }

    protected override void OnDisable(PluginContext context) { }
}

[LuaClass("StringList")]
public readonly partial struct ListView
{
    [LuaProperty("Count")]
    public partial int Count { get; }

    [LuaMethod("indexOf")]
    public partial int IndexOf(string value);
}
```

Build with `dotnet build -c Release`. Enable the plugin in your controlled host and look for `Two rows, green at index one.` in Windows debug output. A cleanup warning is a separate outcome. Disable the plugin before the next build.

## Trace the handles

| Expression | Result | Responsibility |
| --- | --- | --- |
| `StringLists.TryCreate` | An `Owned<StringList>` when successful | Release the created list once, even if a later read fails. |
| `owner.ToBorrowed()` | The SDK’s typed view | Use while the owner is alive. The `Try` methods let the example check each host call. |
| `ListView.FromHandle` | A generated wrapper for the same handle | Use only with a known matching object. Wrapping a handle cannot prove the object's runtime class. |
| `owner.ReleaseWithOutcome()` | A release status | Treat both views as expired. The owner is consumed even if destruction could not be confirmed. |

The `finally` block is inside `OnEnable` because the exercise finishes with the list immediately. By `OnDisable` there is nothing left to release. Holding an owner for longer requires a field, failed-enable cleanup and a normal disable path like the [rollback example](/docs/sdk/tutorials/lab-rollback/).

## Test a wrong assumption

Change just the lookup string from `"green"` to `"missing"`. Rebuild and enable. The comparison should fail and the same cleanup block should run. Restore the string before continuing. If the binding itself fails, compare the letter case and member types against the [StringList implementation](https://github.com/CheatEngineNet/CheatEngine.SDK/blob/v3.0.0/src/CheatEngine.SDK.Engine/Objects/StringList.cs).

For normal list work the SDK already supplies `TryIndexOf` and `TryGetCount`. The extra view demonstrates how to model a borrowed class in your own plugin. See [Engine objects](/docs/sdk/reference/cheatengine-sdk-engine-objects/), [binding annotations](/docs/sdk/reference/cheatengine-sdk-annotations/) and [target release states](/docs/sdk/reference/cheatengine-sdk-engine-targets/).
