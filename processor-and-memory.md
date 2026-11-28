# Processor, PMICs, and memory

The XP8800 uses a Qualcomm **SDM630** SoC. It has the **PM660** and **PM660L** power-management ICs and a standard Snapdragon 6-series memory and storage layout.

This page gives the silicon identities, the storage devices, and the firmware versions that the platform reports.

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

The SDM630 has the same device-tree family (`sdm630.dtsi`) as the related SDM636 and SDM660. Upstream supports much of the SoC. This includes clocks, pinctrl, interconnects, UART, I²C, SPI, SPMI, storage, USB, remoteproc, and GPU. See [Mainline Linux](mainline-linux.md) for the status of each block.

## Power-management ICs

| PMIC | Die revision | Role | Confidence |
|---|---|---|---|
| PM660 | 1.1 | Primary PMIC with PON (power and reset keys), RTC, ADC, SMB2 charger, FG fuel gauge, PD PHY, GPIOs, haptics, and regulators | Unit |
| PM660L | 2.0 | Companion PMIC with more LDOs, WLED backlight, RGB LED, flash and torch channels, LCDB panel-bias block, and GPIOs | Unit |

PM660 and PM660L are on the SPMI bus. The SPMI bus is the shared control bus for the PMICs. The PMICs supply power to the SoC, storage, display, touch, and most peripherals. The [Pin map](pin-map.md) and [Power and battery](power-and-battery.md) pages show their regulators and GPIOs.

## RAM

| Field | Value |
|---|---|
| Class | 4 GB (LPDDR4/LPDDR4X class) |
| Reported at boot | 4,166,400 kB |
| `MemTotal` | 3,691,992 kB |
| Vendor | Unknown. The FCC internal photos are the best source of information. |

The bootloader can see two physical DRAM banks. Bank 0 is at `0x80000000` (2 GiB). Bank 1 is at `0x100000000` (~2 GiB). The two banks are important for bootloaders that put buffers in high memory. See [Memory map](memory-map.md).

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
| Health | Life-time estimates `0x01` and `0x01`, pre-EOL `0x01` (the best band) | Unit |
| Likely order code | Samsung `KLMCG2UCTA-B041` (no check against the package) | Inferred |

The eMMC has two boot areas (`mmcblk1boot0` and `mmcblk1boot1`) and a main user area (`mmcblk1`). A GPT divides the main user area into partitions. In a Linux boot, the eMMC is `mmcblk1`. In U-Boot, it is `mmc1`. See [Partitions](partitions.md).

## microSD

| Field | Value | Confidence |
|---|---|---|
| Controller | `sdhci@c084000`, UHS-I SDR104 | Unit |
| Card detect | **None**. The stock tree marks the slot `qcom,nonhotplug` under the bolted battery door. | Stock |
| Mainline fix | Use `non-removable;` in place of a card-detect GPIO | Unit |

There is no card-detect line. Thus, a mainline device tree must mark the microSD slot as non-removable. The slot is then `mmcblk2` in Linux and `mmc2` in U-Boot.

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

- The LPDDR4 vendor is not known. If a board file or timing table is necessary, look at the FCC internal photos.
- The eMMC order code is an assumption. The marking on the package can make sure that it is correct.
- The microSD controller is one of the first storage devices that mainline probes. It is a good target for the first bring-up.
