# Display

The XP8800 has a 5.0-inch, 1080 × 1920 IPS LCD driven over a four-lane MIPI DSI
link in **command mode**. The panel is a Japan Display Inc. (JDI) module with an
**NT35696** controller. It is the only panel the stock software default-selects,
though the boot loader also carries entries for other reference panels.

## Panel summary

| Item | Value | Confidence |
|---|---|---|
| Manufacturer / controller | JDI / Novatek NT35696 | Stock |
| Resolution | 1080 × 1920, 24 bpp | Unit |
| Size | 5.0 in (stock gives 61 × 110 mm active area) | Stock |
| Mode | DSI command mode, RGB888, four lanes, 60 Hz | Stock |
| Stock DT node | `qcom,mdss_dsi_nt35696_jdi_fhd_cmd` (DSI0 default) | Stock |
| Bootloader entry | `nt35696_jdi_1080p_cmd`, XML name `A432A-JD35696` | Stock |
| Physical panel proof | Not yet obtained from the glass itself; the boot loader also lists Truly NT35695b, HX8399, and RM67195 entries | — |

## Timings and signals

| Item | Value |
|---|---|
| Horizontal front / back / sync | 96 / 64 / 16 |
| Vertical front / back / sync | 4 / 16 / 1 |
| Reset pin | TLMM 53 (high → low → high, 12 ms each) |
| Tearing-effect (TE) pin | TLMM 59 |
| Backlight enable | TLMM 13 |
| Backlight block | PM660L WLED, strings 0–2 |
| I/O and analog supplies | PM660L LDOs |
| Bias rails | PM660L **LCDB** block at `0xec00`: `lcdb_ldo` and `lcdb_ncp`, 4.0–6.0 V |

The stock tree leaves the LAB/IBB bias block disabled; the panel bias comes from
the **LCDB** block instead. This matters for mainline bring-up because there is
no upstream LCDB driver — a common workaround is a fixed regulator that relies
on the boot loader having already enabled the rails.

## Signal path

```mermaid
flowchart LR
  SoC["SDM630 MDSS + DSI0"] -->|4 lanes, RGB888| PANEL["JDI NT35696 panel"]
  TLMM53["TLMM 53 reset"] --> PANEL
  TLMM59["TLMM 59 tearing effect"] --> SoC
  TLMM13["TLMM 13 backlight enable"] --> WLED["PM660L WLED"]
  WLED --> BL["Panel backlight"]
  LCDB["PM660L LCDB bias rails"] --> PANEL
```

## Stock DCS command sequences

Decoded from the stock JDI device-tree node. The first column is the DSI packet
type in hex. Payloads include the command byte and the stock table's trailing
zero. Delays are milliseconds.

**Display on (LP mode):**

| Type | Delay | Payload |
|---|---:|---|
| `39` | 0 | `35 00` |
| `39` | 0 | `36 00` |
| `39` | 0 | `3a 77` |
| `39` | 0 | `2a 00 00 04 37` |
| `39` | 0 | `2b 00 00 07 7f` |
| `39` | 0 | `44 07 08` |
| `39` | 120 | `11 00` |
| `39` | 0 | `2c 00` |
| `39` | 0 | `29 00` |

**Display off (HS mode):**

| Type | Delay | Payload |
|---|---:|---|
| `05` | 2 | `28 00` |
| `05` | 121 | `10 00` |

A panel driver can be generated from these tables with the
`linux-mdss-dsi-panel-driver-generator` tool (see
[Reverse-engineering notes](reverse-engineering-notes.md)). The generated draft
reproduces the timings and reset sequence but needs its `height_mm` (the stock
property name is misspelled and yields 0), the stray zero arguments, the
compatible string, and the supply/reset references fixed before use.

## Mainline status

There is **no dedicated upstream NT35696 panel driver**. A panel driver must be
written (or generated and cleaned up) and wired into the `drm/msm` DSI node.
When the panel runs natively, the boot loader's simple framebuffer is replaced by
the real display pipeline; until then, `simpledrm` on the boot loader's splash
framebuffer is enough for console output.

### Known mainline pitfalls

- The display pipeline depends on interconnect bandwidth, RPM power-domain
  levels, and multimedia SMMU clocks. If these are dropped at `sync_state`
  (typically ~10 s after boot), the panel goes dark. The `simple-framebuffer`
  node must hold them explicitly.
- Each blank cycle can log a `wait_for_idle` timeout from the command-mode
  encoder even though the panel wakes correctly.
- The capacitive key backlights appear to be fed by TLMM 13 (the backlight
  enable line), so they light whenever the panel does.

## Related pages

- [Touchscreen](touchscreen.md)
- [Power and battery](power-and-battery.md)
- [Mainline Linux](mainline-linux.md)
