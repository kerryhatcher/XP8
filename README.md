# Sonim XP8 (XP8800)

The **Sonim XP8** is a rugged, glove- and wet-capable Android smartphone built on
Qualcomm's **Snapdragon 630 (SDM630)** platform. It is unusual among rugged
phones for pairing a screw-secured, IP68/IP69K shell and a removable 4,900 mAh
battery with a full 1080p panel, USB-C, NFC, a fingerprint reader, and a set of
dedicated physical keys — **push-to-talk (PTT)**, **SOS**, and programmable
buttons — that make it interesting as a hackable field device.

This wiki is a **standalone hardware and firmware reference**. It collects the
SoC, PMIC, display, touch, audio, wireless, camera, sensor, connector, pin-map,
memory-map, and partition facts for the XP8800, together with the boot chain, the
bootloader-unlock mechanism, and the state of mainline Linux support. The aim is
that another owner can pick up an XP8 and avoid re-deriving the low-level details
from scratch.

Everything here comes from public sources and from a single personally owned
retail AT&T unit (stock build `8A.0.10-19-10.0.0-10.34.03`). Per-unit data —
IMEI, radio calibration, and device keys — is deliberately **not** included.
Where a fact depends on how it was obtained, the confidence is stated:

| Label | Meaning |
|---|---|
| **Unit** | Read from the phone itself: a chip ID register, a sysfs value, or a working test. |
| **Stock** | Named by the stock device tree, a stock config file, or a vendor driver/firmware string. Shows what the software was built for, not necessarily what is soldered on. |
| **Inferred** | Deduced from indirect evidence or general knowledge. Treat as a lead. |

> **Warning — read before touching a phone.** Unlocking a bootloader and writing
> partitions can permanently brick a device or destroy irreplaceable calibration
> data. In particular, the **`modemst1`, `modemst2`, `fsg`, `fsc`, and
> `persist`** partitions hold the IMEI, radio calibration, and per-unit keys;
> overwriting them with another unit's data is reported to be unrecoverable.
> Always take and verify a full backup first. The bootloader-unlock mechanism in
> this wiki was validated on one unit and may fail or behave differently on
> another. See [NV partitions and backup](nv-partitions-and-backup.md) and
> [Bootloader unlock](bootloader-unlock.md).

## Contents

- [Device overview](device-overview.md) — model numbers, market specs, rugged ratings, carriers, and the reference unit
- [Processor, PMICs, and memory](processor-and-memory.md) — Snapdragon 630, PM660/PM660L, LPDDR4, eMMC, and firmware versions
- [Display](display.md) — the JDI NT35696 1080×1920 command-mode DSI panel, timings, supplies, and DCS sequences
- [Touchscreen](touchscreen.md) — Parade/Cypress TrueTouch Gen5 on I²C, its protocol, geometry, and power sequence
- [Buttons and keys](buttons-and-keys.md) — all nine physical keys, their sources, polarities, and Linux key codes
- [Audio](audio.md) — WCD934x codec, dual TFA9890 amplifiers, MI2S routing, and accessory audio
- [Wireless](wireless.md) — WCN3990 Wi-Fi/Bluetooth, the SDR660 transceiver, and the modem/Wi-Fi dependency
- [Cameras](cameras.md) — OV12A10 rear and OV8856 front sensors, MIPI CSI slots, actuators, and flash
- [Sensors](sensors.md) — the ADSP-attached IMU, magnetometer, proximity/light, barometer, and hall sensors
- [NFC](nfc.md) — the NXP NCI controller, its pins, power-up sequence, and secure-element line
- [Power and battery](power-and-battery.md) — PM660 charger and fuel gauge, battery profile, USB-PD, haptics, and LEDs
- [Connectors and accessories](connectors.md) — USB-C, the side SecureAudio port, the top SPI connector, and the rear XPand interface
- [Security](security.md) — TrustZone-reserved pins, the Goodix fingerprint sensor, the secure element, and verified boot
- [Pin map](pin-map.md) — TLMM, PM660, and PM660L GPIO assignments
- [Memory map](memory-map.md) — the fixed DRAM reservations the stock firmware expects
- [Partitions](partitions.md) — the full eMMC GPT partition list and the Android boot-image layout
- [Boot chain](boot-chain.md) — PBL → XBL → ABL → U-Boot → Linux, and how each stage is packaged
- [Bootloader unlock](bootloader-unlock.md) — the `abl_a` + `frp` EDL unlock, why it works, and its risks
- [EDL and Firehose](edl.md) — Qualcomm Emergency Download mode, the programmer, and read-only access
- [Fastboot](fastboot.md) — the ABL fastboot command table, `getvar` variables, and slot behaviour
- [NV partitions and backup](nv-partitions-and-backup.md) — which partitions hold IMEI, calibration, and keys, and how to back them up
- [Stock firmware](stock-firmware.md) — extracting the stock device tree, kernel config, and firmware blobs
- [Mainline Linux](mainline-linux.md) — upstream SDM630 support, per-peripheral driver status, and bring-up notes
- [Reverse-engineering notes](reverse-engineering-notes.md) — the tools and methods behind these facts
- [References](references.md) — datasheets, upstream projects, and public sources

## How the pages fit together

```mermaid
flowchart LR
  subgraph HW["Hardware"]
    DEV["Device overview"]
    SOC["Processor and memory"]
    PER["Display · Touch · Keys · Audio · Wireless · Cameras · Sensors · NFC · Power · Connectors"]
    MAP["Pin map · Memory map"]
  end
  subgraph FW["Firmware and boot"]
    PART["Partitions"]
    BOOT["Boot chain"]
    UNLOCK["Bootloader unlock"]
    EDL["EDL and Firehose"]
    FB["Fastboot"]
    NV["NV partitions and backup"]
    STOCK["Stock firmware"]
  end
  subgraph OS["Operating system"]
    LIN["Mainline Linux"]
    RE["Reverse-engineering notes"]
  end
  DEV --> SOC --> PER
  SOC --> MAP
  PART --> BOOT --> UNLOCK
  EDL --> UNLOCK
  FB --> BOOT
  NV --> STOCK --> LIN
  PER --> LIN
  RE --> PER
```

A system-level block diagram of the XP8800's major on-board parts:

```mermaid
flowchart TB
  subgraph SoC["Qualcomm SDM630 SoC"]
    CPU["8x ARM Cortex-A53"]
    GPU["Adreno 508"]
    MDSS["MDSS / DSI0 display"]
    CAMSS["CAMSS / ISP"]
    SLIM["SLIMbus"]
    QUP["QUP: I2C · SPI · UART"]
    DWC3["USB DWC3"]
    ADSP["ADSP (Hexagon)"]
    MSS["Modem (Hexagon)"]
  end
  PMIC["PM660 + PM660L"]
  EMMC["Samsung eMMC 64 GB"]
  SD["microSD"]
  DSI["JDI NT35696 panel"]
  TOUCH["Cypress TrueTouch Gen5"]
  AMP["2x NXP TFA9890"]
  WCN["WCN3990 Wi-Fi/BT"]
  RF["SDR660 transceiver"]
  NFC["NXP NCI + eSE"]
  FP["Goodix fingerprint (TEE)"]
  CAM["OV12A10 + OV8856"]
  SENS["IMU · mag · light · baro (via ADSP)"]

  CPU --- PMIC
  CPU --> EMMC
  CPU --> SD
  MDSS --> DSI
  QUP --> TOUCH
  QUP --> AMP
  QUP --> NFC
  QUP --> FP
  SLIM --- AMP
  CAMSS --> CAM
  DWC3 --> PMIC
  ADSP --> SENS
  MSS --> WCN
  MSS --> RF
```

## Safety first

1. **Back up before anything destructive.** A full EDL dump, verified and copied
   to a second offline location, is the only safe starting point.
2. **Never write another unit's `modemst1`, `modemst2`, `fsg`, `fsc`, or
   `persist`.**
3. **Never flash** `keymaster*`, `xbl*`, `tz*`, `rpm*`, `hyp*`, `pmic*`,
   `keystore`, `devcfg*`, `cmnlib*`, or `devinfo` — that is the reported
   hard-brick profile.
4. **Keep `rmtfs` read-only** whenever the modem DSP runs (required for Wi-Fi),
   so it can never write back to live NV partitions.

## Licence

This repository uses two licences:

- **Code and utilities** — scripts, tools, and the documentation website under
  `web/` — are released under the **MIT licence** (see the `LICENSE` file).
- **Documentation** — the Markdown pages in this repository, including this one
  — is released under the **Creative Commons Attribution-ShareAlike 4.0
  International licence (CC BY-SA 4.0)**: <https://creativecommons.org/licenses/by-sa/4.0/>.
  See the `LICENSE-DOCS` file for the full legal text.

Hardware facts are provided as-is, with no warranty.
