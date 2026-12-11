---
title: Keep investigation notes
description: Create, revise, search, and export a small local observation.
sidebar:
  order: 10
---

Use a new note name and a directory under `Mcp:Files:AllowedRoots`, which is empty by default. Choose a local folder you control and follow the [practice folder setup](/docs/mcp/architecture/#set-up-the-practice-folders). This example uses the existing folder `C:\DemoNotes`. The same allowed-root policy applies to the export destination. Replace the instance ID and path for your setup.

## Record a small observation

Use `investigation_search_notes` first to check whether `course-counter` already exists. Then create a note with no target binding or private data.

```json
{
  "name": "investigation_create_note",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "directory": "C:\\DemoNotes",
    "name": "course-counter",
    "title": "Practice counter",
    "body": "The counter displayed 100 at the start of the practice session.",
    "tags": [
      "course-demo"
    ],
    "confidence": "low",
    "observations": [
      "One observation, not yet checked across restarts."
    ]
  }
}
```

A successful result has revision 1. Save that number for the next step. The tool refuses a duplicate name. Pick a fresh name to preserve earlier work. Names are canonicalized and revisions are durable.

## Find and revise

```json
{
  "name": "investigation_search_notes",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "directory": "C:\\DemoNotes",
    "tag": "course-demo",
    "offset": 0,
    "limit": 20
  }
}
```

Inspect the returned latest revision and use its actual number as `expectedRevision`. This example assumes it is still 1.

```json
{
  "name": "investigation_update_note",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "directory": "C:\\DemoNotes",
    "name": "course-counter",
    "expectedRevision": 1,
    "title": "Practice counter",
    "body": "The counter displayed 100, then 101 after using the demo control.",
    "tags": [
      "course-demo"
    ],
    "confidence": "low",
    "observations": [
      "Restart behavior remains untested."
    ]
  }
}
```

A successful update appends a revision. If another update occurred first, search again and reconcile the content before submitting the new expected revision. Optional module and RVA bindings describe evidence against a particular module build. A change in that build needs review. This simple lab omits a binding.

## Export and review

Choose a new export path within an allowed file root. Filter by this lab's tag so the export does not include unrelated notes.

```json
{
  "name": "investigation_export_notes",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "directory": "C:\\DemoNotes",
    "path": "C:\\DemoNotes\\course-export.json",
    "tag": "course-demo"
  }
}
```

The export contains matching latest revisions in a versioned JSON envelope. Existing destinations require an explicit overwrite option. Inspect the file locally before sharing it. Notes can include sensitive observations, paths, or build metadata. Keep this lab's content fictional and avoid copying discovery records, credentials, or personal data into notes. Export does not remove the durable source revisions. Retain or remove your own lab files according to your local retention practice.
