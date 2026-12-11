---
title: Browse a saved table
description: Create a benign XML fixture and page through its saved metadata.
sidebar:
  order: 9
---

This lab reads a local file without loading it into Cheat Engine. Choose an existing directory admitted by `CheatEngineClient:AllowedTableRoots`. The root list defaults to empty. Start with the [practice folder settings](/docs/mcp/architecture/#set-up-the-practice-folders). The following assumes `C:\DemoTables` is an allowed, existing directory. Choose a new file name so you do not overwrite a real table.

## Create a fixture

In PowerShell, check that the destination does not already exist. Stop if it does.

```powershell
Test-Path -LiteralPath 'C:\DemoTables\course-example.CT'
```

When the result is `False`, create this small XML file. It has no scripts or actual target addresses and is for metadata browsing only.

```powershell
$xml = @(
  '<?xml version="1.0" encoding="utf-8"?>'
  '<CheatTable><CheatEntries>'
  '<CheatEntry><ID>1</ID><Description>"Counter group"</Description><CheatEntries>'
  '<CheatEntry><ID>2</ID><Description>"Counter current"</Description><VariableType>4 Bytes</VariableType></CheatEntry>'
  '<CheatEntry><ID>3</ID><Description>"Counter maximum"</Description><VariableType>4 Bytes</VariableType></CheatEntry>'
  '</CheatEntries></CheatEntry>'
  '<CheatEntry><ID>4</ID><Description>"Other observation"</Description><VariableType>Float</VariableType></CheatEntry>'
  '</CheatEntries></CheatTable>'
)
$xml | Out-File -LiteralPath 'C:\DemoTables\course-example.CT' -Encoding utf8NoBOM -NoClobber
```

## Inspect and search

Replace the instance placeholder in each `tools/call` example. Inspect reports XML metadata, record and script counts, and content flags.

```json
{
  "name": "table_inspect",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "path": "C:\\DemoTables\\course-example.CT"
  }
}
```

Search descriptions with a page size of two.

```json
{
  "name": "table_list_records",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "path": "C:\\DemoTables\\course-example.CT",
    "descriptionContains": "counter",
    "offset": 0,
    "limit": 2
  }
}
```

The filter matches the group and its two children. Inspect descriptions, `depth`, and ancestor descriptions. The server applies the filter before paging, while `index` refers to saved order. Use the returned `nextOffset` for the next page, keeping the path and filter unchanged.

```json
{
  "name": "table_list_records",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "path": "C:\\DemoTables\\course-example.CT",
    "descriptionContains": "counter",
    "offset": 2,
    "limit": 2
  }
}
```

The second page contains the remaining match. A missing `nextOffset` indicates the end. `table_list_files` can enumerate eligible files. An empty listing may mean no configured roots, an inaccessible folder, or no supported files. If inspection is refused, check the exact absolute path and allowed roots. Opaque formats can return no record metadata. Neither browsing operation loads the file or executes its content. Keep or remove your own fixture using your usual file manager after the lab.
