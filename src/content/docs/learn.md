---
title: Choose a tutorial
description: Pick a starting point or follow a runtime observation across the SDK, Client and MCP.
---

Pick the result you want to see first. Each starting point works without selecting a target. Check [compatibility](/docs/compatibility/) before installing anything.

- **Call C# from Lua.** [Build an SDK plugin](/docs/sdk/tutorials/first-plugin/) that returns a greeting. Check that the function disappears when you disable the plugin. [Full SDK course](/docs/sdk/tutorials/)
- **Build a plugin with dependency injection.** [Create a Client activation](/docs/client/tutorials/activation/) and watch a module log its startup and shutdown. [Full Client course](/docs/client/tutorials/)
- **Use an MCP application.** [Connect the gateway](/docs/mcp/getting-started/) and [convert a number](/docs/mcp/tutorials/lab-values/). Your client should find the right instance and return the bytes for 100. [Full MCP course](/docs/mcp/tutorials/)

New source builds default to **.NET 11**. [Choose a build and host runtime](/docs/compatibility/) before you begin. The SDK and Client examples run inside managed plugins. MCP ships its own plugin and gateway, so you can start without building either library.

## Follow one observation through all three projects

Try answering **“Which host am I using, and what can I safely tell about it?”** The examples below are independent. If you have time for only one, choose the interface your application will use.

1. In the [SDK observation lab](/docs/sdk/tutorials/lab-observe/), call a generated version getter, then read typed runtime facts. Record which facts describe the host and which require an open target. A numeric version can omit build information.
2. In the [Client runtime lab](/docs/client/tutorials/lab-runtime/), compare the state of a capability with the success of the call that looked it up. A successful query can report unknown availability. Cancel a dispatch before it starts and check that its callback stayed idle.
3. In the [MCP connection lesson](/docs/mcp/tutorials/connect/), stop after `runtime_get_info`. Compare the instance ID from discovery with the Client activation epoch and the separate capability switches. Use [the runtime result fields](/docs/mcp/reference/tools-runtime/#runtime_get_info) to interpret the response.

If you repeat the exercise after disabling and re-enabling a plugin, reacquire its state. A new plugin activation gets a fresh context. MCP issues a fresh instance ID when its plugin starts again. The PID belongs to the running application and can stay the same throughout.

## Choose a second exercise

**Read an Address List.** Walk [borrowed SDK records](/docs/sdk/tutorials/lab-address-list/), look up [copied Client rows by ID](/docs/client/tutorials/lab-tables/) or compare [live MCP records](/docs/mcp/tutorials/tables/) with [saved XML](/docs/mcp/tutorials/lab-table/).

**Preview a structure.** Compare [SDK buffers](/docs/sdk/tutorials/lab-structures/) with [Client’s injected reader](/docs/client/tutorials/lab-structures/) using a global definition. Both examples work without a target.

**Convert data.** Follow a number through the [SDK Lua stack](/docs/sdk/tutorials/lab-lua-stack/), decode a local byte array with a [Client codec](/docs/client/tutorials/lab-requests/) or try [MCP arithmetic and byte order](/docs/mcp/tutorials/lab-values/).

**Inspect your practice program.** Compare an [SDK destination buffer](/docs/sdk/tutorials/lab-inspection/), a [Client collection request](/docs/client/tutorials/lab-inspection/) and [MCP module pages](/docs/mcp/tutorials/lab-runtime/) using the same counter below.

**Handle failure.** [Roll back an SDK registration](/docs/sdk/tutorials/lab-rollback/), [classify Client failures](/docs/client/tutorials/results/) or [check unfinished MCP work](/docs/mcp/tutorials/cleanup/).

**Read the implementation.** Trace the [SDK entry point and bridge](/docs/sdk/source/), [Client activation and services](/docs/client/source/) or [MCP routing and tools](/docs/mcp/source/).

## Build a practice counter for the MCP lessons

The [scan exercise](/docs/mcp/tutorials/scan/) uses a local program called `MyDemo.exe`. To make one yourself, open PowerShell in a fresh working directory with the .NET 11 SDK installed.

```powershell
dotnet new console --name MyDemo --framework net11.0
Set-Location MyDemo
```

Replace `Program.cs` with this complete program. It keeps one 32-bit counter in a static field. Press Enter to increase it by one or type `q` to exit.

```csharp
internal static class Program
{
    private static int _counter = 100;

    public static void Main()
    {
        Console.WriteLine($"MyDemo PID {Environment.ProcessId}");
        while (true)
        {
            Console.WriteLine($"Counter = {_counter}. Enter to increment, q to quit.");
            if (Console.ReadLine() is null or "q") return;
            _counter++;
        }
    }
}
```

```powershell
dotnet build -c Release
.\bin\Release\net11.0\MyDemo.exe
```

Leave the counter at 100 and check the printed PID against the process in [Connect and orient](/docs/mcp/tutorials/connect/). Use only this disposable program for the exercise. Increment it when the lesson asks you to change the value. The runtime can keep several copies of a number, so more than one candidate is normal. [Finish the session](/docs/mcp/tutorials/cleanup/) before exiting the counter.

## Continue by project

- [SDK course](/docs/sdk/tutorials/) · [Types and members](/docs/sdk/reference/) · [Build diagnostics](/docs/sdk/reference/diagnostics/)
- [Client course](/docs/client/tutorials/) · [Types and members](/docs/client/reference/) · [Build diagnostics](/docs/client/reference/diagnostics/)
- [MCP course](/docs/mcp/tutorials/) · [Tools](/docs/mcp/reference/tools/) · [Resources](/docs/mcp/reference/resources/) · [Prompts](/docs/mcp/reference/prompts/)
