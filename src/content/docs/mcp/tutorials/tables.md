---
title: Work with tables and notes
description: Browse saved records, inspect live state, and document observations.
sidebar:
  order: 5
---

A saved table is a file, while the address list in Cheat Engine is live state. Use a table you created and trust. Browsing does not establish that embedded scripts are safe to run.

## Browse a saved table

Place your own XML table under a configured allowed table root. Use your actual absolute path in this example.

```json
{
  "name": "table_list_records",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "path": "C:\\DemoTables\\demo.CT",
    "offset": 0,
    "limit": 20,
    "descriptionContains": "counter"
  }
}
```

The result gives matching descriptions, types, hierarchy, and possibly `nextOffset`. Repeat with that offset and the same filter. An opaque table can report its format without record metadata. `table_inspect` summarizes a file and `table_list_files` discovers eligible files. Browsing a saved table does not load it. Loading or saving changes host or filesystem state, so check the path and overwrite behavior first.

## Distinguish the loaded table from a file

A saved table on disk can differ from the one already open in Cheat Engine. Use `table_get_status` for the active instance's last loaded format version. This call leaves the current table in place.

```json
{
  "name": "table_get_status",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID"
  }
}
```

Read `tableVersion` as a format version. It does not identify a file. If you also supply `attachmentName`, check `attachmentFound` before interpreting `doNotSave`. The result describes metadata and omits the attachment's contents.

## Inspect live records and structures

```json
{
  "name": "record_list",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "offset": 0,
    "limit": 20
  }
}
```

Use `record_get` for selected IDs and `record_find` for a description or address. Set `includeDiagnostics` to `true` on `record_get` for the cached readability and activation time. Missing diagnostic fields mean the host has no observation to report. Live record IDs and saved-file indices belong to separate lists. Records can be grouped, moved, selected, updated, or removed. Activation can run scripts or hold values, so review any effects and permissions before making changes.

Structures describe named layouts of fields. `structure_list` and `structure_get` inspect definitions. `structure_read` interprets known addresses through a definition, and `structure_compare` compares selected groups. A guessed field layout is a hypothesis, especially if the object or program build changed. Creating, editing, importing, exporting, and deleting definitions have state or file effects. Consult the [tool reference](/docs/mcp/reference/tools/) before using them.

## Keep an investigation note

Notes can record what you observed without assuming a transient address will remain valid. Pick an existing directory admitted by the note configuration. Substitute your own path.

```json
{
  "name": "investigation_create_note",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "directory": "C:\\DemoNotes",
    "name": "counter-observation",
    "title": "Counter observation",
    "body": "The candidate followed the demo counter during this session.",
    "tags": [
      "demo"
    ],
    "confidence": "low"
  }
}
```

The result includes a revision. Search with `investigation_search_notes`, then use the current `expectedRevision` when updating to avoid overwriting a concurrent change. Optional module and RVA evidence is associated with a module build identity. Treat a changed build as a reason to revalidate. Export writes a file and can include sensitive observations, so choose the destination deliberately and review the contents.

## Search and revise your note

Search your allowed directory with the tag used above.

```json
{
  "name": "investigation_search_notes",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "directory": "C:\\DemoNotes",
    "tag": "demo",
    "offset": 0,
    "limit": 20
  }
}
```

Use the returned revision in the next update. This example assumes revision one. If the note changed in the meantime, read the current revision and reconcile the content before trying again.

```json
{
  "name": "investigation_update_note",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "directory": "C:\\DemoNotes",
    "name": "counter-observation",
    "expectedRevision": 1,
    "title": "Counter observation",
    "body": "The candidate followed the demo counter during this session. A restart check is still needed.",
    "tags": [
      "demo"
    ],
    "confidence": "low"
  }
}
```

A successful update creates a new revision. Record the test conditions and uncertainty. Keep personal data out of notes and mark restart checks as pending until you have repeated the test.

Next explore [prompts and resources](/docs/mcp/tutorials/prompts-resources/).
