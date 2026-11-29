# NFC

The XP8800 has an **NXP NCI 1.0** NFC controller on I²C. It has a dedicated secure-element (eSE) power line.

The controller operates with the standard NCI reset and init sequence. The mainline `nxp-nci` I²C driver is a realistic path. Nobody has read a tag yet. The clock-request line (PM660 GPIO 4) sampled low with zero edge transitions across three NCI power cycles on the reference unit.

## Controller summary

| Item | Value | Confidence |
|---|---|---|
| Controller | NXP NCI 1.0 controller | Unit |
| Manufacturer ID | `0x04` (NXP) | Unit |
| Hardware version | `0x51` (the Qualcomm driver possibly names it **NQ330**) | Unit |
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

- Send a **low-then-high pulse on VEN (TLMM 42)** before the controller operates.
- Hold the firmware-download pin (TLMM 45) **low**.
- When the controller has no data, it does **not** send an ACK for plain reads. The IRQ line (TLMM 43) shows that data is available.
- In mainline `nxp-nci`, the controller starts through the kernel NFC interface (NCI reset and init).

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

The controller has an eSE power line (TLMM 48). The stock image contains an `eseservice` trusted app. The NFC subsystem is a route to a secure element on TrustZone. No code has used it.

## Regulatory note

The XP8800 has the FCC IDs `WYPPG4032` and `WYPPC4000`. The two IDs list a 13.56 MHz Part 15C transmitter. This agrees with NFC.

The schematics, the block diagram, and the bill of materials (BOM) are confidential.

## Related pages

- [Security](security.md)
- [Pin map](pin-map.md)
