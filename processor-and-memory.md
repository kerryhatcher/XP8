# Processor, PMICs, and memory

The XP8800 is a Qualcomm **SDM630** design with the **PM660** and **PM660L**
power-management ICs and a standard Snapdragon 6-series memory/storage layout.
This page records the silicon identities, the storage devices, and the firmware
versions the platform reports.

## SoC — Snapdragon 630

| Field | Value | Confidence |
|---|---|---|
| Part | Qualcomm SDM630 (Snapdragon 630), 14 nm | Unit |
| CPU | 8× ARM Cortex-A53, Armv8-A (AArch64), big.LITTLE clusters | High |
| GPU | Adreno 508 (`FD508` under Mesa `freedreno`) | Unit |
| `soc_id` | 318 (`0x13e`), revision 1.0, foundry ID 3 | Unit |
| Hardware platform | 8 (MTP), subtype 0 | Unit |
| Linux `machine` | Qualcomm Technologies, Inc. SDM 630 PM660 + PM660L MTP | Unit |
| Secure boot | Qualcomm PBL → XBL → ABL chain with signed images | High |

The SDM630 shares a device-tree family (`sdm630.dtsi`) with the closely related
SDM636 and SDM660. A great deal of the SoC (clocks, pinctrl, interconnects,
UART/I²C/SPI, SPMI, storage, USB, remoteproc, GPU) is supported upstream. See
[Mainline Linux](mainline-linux.md) for the per-block status.

## Power-management ICs

| PMIC | Die revision | Role | Confidence |
|---|---|---|---|
| PM660 | 1.1 | Primary PMIC: PON (power/reset keys), RTC, ADC, SMB2 charger, FG fuel gauge, PD PHY, GPIOs, haptics, regulators | Unit |
| PM660L | 2.0 | Companion PMIC: additional LDOs, WLED backlight, RGB LED, flash/torch channels, LCDB panel-bias block, GPIOs | Unit |

PM660 and PM660L are on the SPMI bus, which is the shared control bus for the
PMICs. They supply the SoC, storage, display, touch, and most peripherals. Their
regulators and GPIOs appear throughout the [Pin map](pin-map.md) and
[Power and battery](power-and-battery.md) pages.

## RAM

| Field | Value |
|---|---|
| Class | 4 GB (LPDDR4/LPDDR4X class) |
| Reported at boot | 4,166,400 kB |
| `MemTotal` | 3,691,992 kB |
| Vendor | Unknown; the FCC internal photos are the best remaining lead |

Two physical DRAM banks are visible to the bootloader: bank 0 at
`0x80000000` (2 GiB) and bank 1 at `0x100000000` (~2 GiB). The split matters
for bootloaders that allocate buffers in high memory. See
[Memory map](memory-map.md).

## eMMC

| Field | Value | Confidence |
|---|---|---|
| Controller | `sdhci@c0c4000` | Unit |
| Manufacturer CID | `0x15` (Samsung) | Unit |
| OEM CID | `0x0100` | Unit |
| Product name | `DH6DMB` | Unit |
| Capacity | 58.2 GiB (~64 GB class) | Unit |
| Date | 10/2017 | Unit |
| Interface | HS400 enhanced strobe | Unit |
| Health | Life-time estimates `0x01`/`0x01`, pre-EOL `0x01` (healthiest band) | Unit |
| Likely order code | Samsung `KLMCG2UCTA-B041` (unconfirmed against the package) | Inferred |

The eMMC has two boot areas (`mmcblk1boot0`, `mmcblk1boot1`) in addition to the
main user area (`mmcblk1`), partitioned by a GPT. In a Linux boot it enumerates
as `mmcblk1`; in U-Boot it is `mmc1`. See [Partitions](partitions.md).

## microSD

| Field | Value | Confidence |
|---|---|---|
| Controller | `sdhci@c084000`, UHS-I SDR104 | Unit |
| Card detect | **None** — the stock tree marks the slot `qcom,nonhotplug` under the bolted battery door | Stock |
| Mainline fix | Use `non-removable;` instead of a card-detect GPIO | Unit |

Because there is no card-detect line, a mainline device tree must declare the
microSD slot non-removable. It then enumerates as `mmcblk2` in Linux and
`mmc2` in U-Boot.

## Boot firmware versions

| Firmware | Version |
|---|---|
| Boot | `BOOT.XF.1.4-00286-S660LZB-7` |
| TrustZone | `TZ.BF.4.0.7-00219` |
| RPM | `RPM.BF.1.8-00067` |
| Modem baseband | `MPSS.AT.3.1.c16-00026-SDM660-ATT` |

## Storage topology

```mermaid
flowchart LR
  SoC["SDM630 SDHCI"]
  SoC -->|c0c4000| EMMC["Samsung eMMC 64 GB<br/>mmcblk1 · mmc1"]
  SoC -->|c084000| SD["microSD<br/>mmcblk2 · mmc2 (non-removable)"]
  EMMC --> BOOT0["boot0 area"]
  EMMC --> BOOT1["boot1 area"]
  EMMC --> GPT["GPT + 69 partitions"]
```

## Notes for porting

- The LPDDR4 vendor is unidentified. If a board file or timing table is ever
  needed, the FCC internal photos are the place to look.
- The eMMC order code is assumed; the package marking would confirm it.
- The microSD controller is one of the earliest storage devices to probe under
  mainline and is a good early bring-up target.
