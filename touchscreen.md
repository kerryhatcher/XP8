# Touchscreen

The XP8800 uses a **Parade / Cypress TrueTouch Gen5** capacitive controller. It
speaks the HID-over-I²C protocol that mainline Linux's `cyttsp5` driver
(`compatible = "cypress,tt21000"`) understands, so it can be brought up without
custom software once the power sequence is respected.

## Controller summary

| Item | Value | Confidence |
|---|---|---|
| Controller | Parade/Cypress TrueTouch Gen5 | Unit |
| HID vendor / product | `0x04b4` / `0xc101` | Unit |
| Silicon ID words | `0x1591`, `0x0250` (Parade part number not yet mapped) | Unit |
| Firmware | PIP 1.2, firmware 2.0, revision control 800007, config `0x0022`, bootloader 2.0 | Unit |
| Stock driver | `TTDA.03.07.844339`, firmware file `cyttsp5_fw.bin` | Stock |
| Bus | I²C `c178000`, address `0x24` | Unit |
| Geometry | 13 × 23 electrodes, 62.89 × 111.02 mm, panel ID 1 | Unit |
| Reported resolution | 1080 × 1920, 32 slots | Unit |
| Extra inputs | The stock driver also exposes button and proximity inputs | Stock |

## Pins and power

| Signal | Pin | Notes |
|---|---|---|
| SDA / SCL | TLMM 14 / 15 | I²C `c178000` |
| Interrupt (attention) | TLMM 67 | Falling edge |
| Reset | TLMM 66 | Active low |
| Power enable | TLMM 35 | |
| `vdd` | PM660L L3 at 2.8 V | Stock requests 2.8 V at up to 500 mA |
| `vddio` / `vddi2c` | PM660 L11 at 1.8 V | I²C I/O rail |

**Power-sequence requirement:** the controller does **not** acknowledge on I²C
until **PM660L L3 is on**. With L3 at 2.8 V, power-enable high, and reset high,
it returns a valid HID descriptor and system information. This is the single
most important bring-up detail.

## Protocol

The mainline `cyttsp5` driver uses the same HID framing observed on the unit:

| Item | Value |
|---|---|
| Packet ID | `0xf7` |
| Input register | `0x0003` |
| Output register | `0x0004` |
| HID descriptor register | `0x01` |

The stock device tree sets the HID descriptor register to `0x01`, and the stock
kernel contains the `cyttsp5_get_hid_descriptor` and
`cyttsp5_hid_output_get_sysinfo` symbols, confirming the same protocol.

## Power and data path

```mermaid
flowchart LR
  SoC["SDM630 BLSP QUP<br/>I2C c178000"] <-->|SDA TLMM14 / SCL TLMM15| TOUCH["TrueTouch Gen5 @0x24"]
  IRQ["TLMM 67 IRQ (falling)"] --> SoC
  RST["TLMM 66 reset"] --> TOUCH
  EN["TLMM 35 power enable"] --> TOUCH
  L3["PM660L L3 2.8 V"] --> TOUCH
  L11["PM660 L11 1.8 V"] --> TOUCH
```

## Verified behaviour

With L3 on, power-enable and reset high, the controller answers at `0x24` with
a Cypress HID descriptor and system information. Under mainline `cyttsp5` it
tracks five simultaneous touches; two-finger tracking spans X 53–1030 and
Y 58–1881 in a 1080 × 1920 coordinate space.

Untested: **glove** and **wet** use. The panel is advertised as glove- and
wet-capable, and the stock driver may apply additional tuning for those modes.

## Related pages

- [Display](display.md)
- [Pin map](pin-map.md)
- [Mainline Linux](mainline-linux.md)
