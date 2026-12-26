---
title: Find and inspect a value
description: Scan a counter in your own test program and narrow the results.
sidebar:
  order: 3
---

With your own demo selected as described in [Connect and orient](/docs/mcp/tutorials/connect/), display a known integer counter. This example starts at 100 and changes to 101 using the demo's own controls. It assumes the counter is stored as a 32-bit integer. Different storage types and copies of the displayed value can produce different results.

## Start a scan

```json
{
  "name": "scan_first",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "scannerName": "main",
    "valueType": "int32",
    "comparison": "exact",
    "value": "100"
  }
}
```

The `main` scanner uses the visible Cheat Engine scan settings and returns while scanning. Check `scan_get_status` until `resultsReady` is true. Do not start a new first scan while it is running.

```json
{
  "name": "scan_get_status",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "scannerName": "main"
  }
}
```

The count may be large because many locations can contain the same integer. If the value is unknown, `comparison` can be `unknown` with no `value`. The baseline then needs a subsequent comparison before it has result rows. For an independent named scanner, give a bounded range and suitable protection filters. It runs synchronously and can block Cheat Engine, so avoid an unbounded whole-process scan.

## Narrow and verify

Change the demo counter to 101 using the demo itself, then call the next scan.

```json
{
  "name": "scan_next",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "scannerName": "main",
    "comparison": "exact",
    "value": "101"
  }
}
```

Poll status again, then request a small page.

```json
{
  "name": "scan_list_results",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "scannerName": "main",
    "startIndex": 0,
    "maximumResults": 20
  }
}
```

Repeat changes and scans if needed. Several copies can survive the same comparisons. Record the displayed address and observe whether it follows further changes. Do not assume it will survive a restart.

```json
{
  "name": "memory_read",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "address": "YOUR_CANDIDATE_ADDRESS",
    "valueType": "int32"
  }
}
```

A successful single-value read returns the resolved address and a textual `value`. Compare it with the demo display. An unreadable address can mean the allocation moved or the process exited. Confirm the target and rescan before selecting another address. Float displays may be rounded, so consider a range and the documented decimal precision. Mapped memory can be excluded by scan settings, which matters for emulator RAM.

## Optional check for a named scanner

Skip this section when following the visible `main` example. If your practice session already owns an independent scanner, use its existing name instead of `YOUR_SCANNER_NAME`. The details call works only on independent scanners.

```json
{
  "name": "scan_get_details",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "scannerName": "YOUR_SCANNER_NAME"
  }
}
```

Check `state` first. A running scan may expose only `progress`. A completed scan can report a `summary` and names of saved results without copying rows. When `namesTruncated` is true, the returned list is partial. Resetting the scanner loses its saved comparisons.

## End the scan

Use `scan_stop` if a scan is still running. Once finished, reset the visible scanner before a fresh first scan.

```json
{
  "name": "scan_reset",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "scannerName": "main"
  }
}
```

Independent scanners have their own names and can be removed with `scan_delete`. Check the result of cleanup and see [Finish and recover](/docs/mcp/tutorials/cleanup/) before switching targets. Continue with [memory and code](/docs/mcp/tutorials/explore/).
