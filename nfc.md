# NFC

The XP8800 has an **NXP NCI 1.0** NFC controller on I²C with a dedicated
secure-element (eSE) power line. It answers the standard NCI reset and init
sequence, so mainline's `nxp-nci` I²C driver is a realistic path — no tag has
been read yet, and the clock-request line is not fully described.

## Controller summary

| Item | Value | Confidence |
|---|---|---|
| Controller | NXP NCI 1.0 controller | Unit |
| Manufacturer ID | `0x04` (NXP) | Unit |
| Hardware version | `0x51` (believed **NQ330** in Qualcomm's driver) | Unit |
| ROM version | `0x11` | Unit |
| Firmware version | 1.29 (`0x01`, `0x1d`) | Unit |
| Bus | I²C `c1b6000` (TLMM 22 / 23), address `0x28` | Unit |
| Mainline driver | `nxp-nci` (I²C), stock `qcom,nq-nci` | Stock |
| Stock stack | `libnfc-*-NQ3XX/NQ4XX.conf`, `vendor.nxp.hardware.nfc@1.2`, `eseservice` trusted app | Stock |

## Pins

| Signal | Pin |
|---|---|
| IRQ | TLMM 43 |
| Enable (VEN) | TLMM 42 |
| Firmware download | TLMM 45 |
| Secure-element power | TLMM 48 |
| Clock request | PM660 GPIO 4 |

## Power-up sequence

- The controller needs a **low-then-high pulse on VEN (TLMM 42)** before it
  answers.
- The firmware-download pin (TLMM 45) is held **low**.
- It does **not** acknowledge plain reads when it has no data pending; the IRQ
  line (TLMM 43) signals data availability.
- Under mainline `nxp-nci` the controller powers up through the kernel NFC
  interface (NCI reset and init).

## Signal path

```mermaid
flowchart LR
  SoC["SDM630<br/>I2C c1b6000"] <-->|SDA TLMM22 / SCL TLMM23| NFC["NXP NCI @0x28"]
  IRQ["TLMM 43 IRQ"] --> SoC
  VEN["TLMM 42 VEN (low→high pulse)"] --> NFC
  FW["TLMM 45 firmware download (low)"] --> NFC
  ESE["TLMM 48 eSE power"] --> NFC
  CLK["PM660 GPIO 4 clock request"] --> SoC
```

## Secure element

The controller has an eSE power line (TLMM 48), and the stock image ships an
`eseservice` trusted app. That makes the NFC subsystem a route to a
TrustZone-backed secure element, though no code has exercised it.

## Regulatory note

The XP8800 is filed under FCC IDs `WYPPG4032` and `WYPPC4000`. Both list a
13.56 MHz Part 15C transmitter, consistent with NFC. Schematics, block diagram,
and BOM are confidential.

## Related pages

- [Security](security.md)
- [Pin map](pin-map.md)
