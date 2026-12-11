---
title: Calculate and convert values
description: Practice numeric representations without reading target memory.
sidebar:
  order: 8
---

This lab needs a connected instance, but no selected target. Discover an ID with [Connect and orient](/docs/mcp/tutorials/connect/) and replace `YOUR_INSTANCE_ID` throughout. The JSON blocks are `tools/call` parameters.

## Calculate an offset

```json
{
  "name": "util_calculate",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "expression": "(0x1000 + 0x20) - 8"
  }
}
```

The result represents decimal 4120, or hexadecimal `1018`. This is arithmetic on the given numbers. It does not resolve a symbol or read an address. The calculator accepts decimal and `0x` hexadecimal literals, parentheses, arithmetic, shifts, and bitwise operators. It uses unsigned 64-bit wraparound and unsigned division. Division by zero is refused.

## Convert an integer to bytes

```json
{
  "name": "util_convert_value",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "value": "100",
    "sourceType": "int32",
    "targetType": "bytes",
    "byteOrder": "little_endian"
  }
}
```

Expect the bytes `64 00 00 00`. Repeat with `big_endian` and expect `00 00 00 64`. The byte order controls scalar representation. Strings retain their defined UTF encoding order. Convert bytes back with a four-byte input.

```json
{
  "name": "util_convert_value",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "value": "64 00 00 00",
    "sourceType": "bytes",
    "targetType": "int32",
    "byteOrder": "little_endian"
  }
}
```

The target value should be `100`. Scalar source and target widths must match. If the widths differ, check the selected types before converting again. Pointer conversion defaults to eight bytes and can explicitly request four or eight with `pointerSize`.

## Interpret a floating-point representation

```json
{
  "name": "util_convert_value",
  "arguments": {
    "instanceId": "YOUR_INSTANCE_ID",
    "value": "1",
    "sourceType": "float",
    "targetType": "bytes"
  }
}
```

The expected little-endian bytes are `00 00 80 3F`. Converting a bit pattern is not a numeric cast. Interpreting those bytes as `int32` gives 1065353216 because the converter keeps the bit pattern. Choose a type based on evidence from your own program. These calls retain no scan or target state. If discovery fails, check [connection troubleshooting](/docs/mcp/troubleshooting/).
