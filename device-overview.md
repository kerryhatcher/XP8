# Device overview

The Sonim XP8 is a rugged Android phone announced in 2018 and sold mainly to
first responders and field workers through AT&T, Verizon, and FirstNet, as well
as in an unlocked variant. This page gathers the market-level specifications and
the identity of the reference unit used throughout this wiki.

## Identity

| Field | Value | Confidence |
|---|---|---|
| Marketing name | Sonim XP8 | High |
| Model | `XP8800` | Unit |
| Board / product | `XP8812` | Unit |
| SoC | Qualcomm Snapdragon 630 (`SDM630`), 14 nm | Unit |
| Stock build (reference unit) | `8A.0.10-19-10.0.0-10.34.03` (AT&T) | Unit |
| Android version | 10 (SDK 29), security patch 2022-03-01 | Unit |
| First API level | 25 (shipped Android 7.1) | Unit |
| Build flavour | `X-ATT-T-01`, hardware revision `PVT` | Unit |
| FCC IDs | `WYPPG4032` and `WYPPC4000` | High |

The board device tree identifies the platform as
`qcom,msid = <0x13e 0>` (318 = SDM630) and `qcom,board-id = <8 0>` (MTP,
"SDM 630 PM660 + PM660L MTP"). Android reports `ro.product.device=XP8812`.

## Market specifications

| Item | Value | Confidence |
|---|---|---|
| SoC | Snapdragon 630, 8× Cortex-A53 (2.2 GHz + 1.8 GHz clusters per spec sheets) | High |
| GPU | Adreno 508 | High |
| RAM | 4 GB class (3.7 GB usable) | High |
| Storage | 64 GB eMMC + microSDXC | High |
| Display | 5.0 in, 1080 × 1920 IPS LCD, glove- and wet-touch capable | High |
| Battery | 4,900 mAh, removable (`BAT-04900-01S`), Quick Charge 4 (18 W) and bottom pogo pins | High |
| Rear camera | 12 MP (OmniVision OV12A10) | Stock |
| Front camera | Market listings say 2 MP or 8 MP; the stock software configures an 8 MP OmniVision OV8856 | Stock |
| Wi-Fi / Bluetooth | Qualcomm WCN3990 | Stock |
| Cellular | Qualcomm SDR660 transceiver, LTE | Stock |
| NFC | NXP NCI 1.0 controller with a secure element | Unit |
| Fingerprint | Goodix capacitive sensor (TrustZone-owned) | Stock |
| Ruggedness | IP68 / IP69K, MIL-STD-810G, Class I Division 2 (non-incendive) | High |
| Expansion | Rear **XPand** pogo-pin accessory interface; side threaded **SecureAudio** port | High |
| Launch OS | Android 7.1, later updated to Android 10 | High |

CPU clock figures differ between sources. The SDM630 hardware supports per-core
DVFS, but the stock kernel has no working CPU frequency driver on mainline, so
the reported clocks are not independently confirmed on the unit.

## What makes the XP8 unusual

- **Dedicated PTT and SOS keys.** Two of the nine physical keys are mapped to
  Linux `KEY_PROG2` (PTT) and `KEY_PROG1` (SOS). See
  [Buttons and keys](buttons-and-keys.md).
- **Three accessory connectors.** A rear pogo-pin **XPand** interface, a side
  **SecureAudio** port that combines UART, GPIO, power, and audio for remote
  speaker microphones, and a top SPI connector. Their pinouts are only partly
  known. See [Connectors and accessories](connectors.md).
- **No `recovery` partition and no `dtbo` partition.** The stock image uses A/B
  slots and system-as-root. Recovery tooling that assumes either partition will
  not behave as expected. See [Partitions](partitions.md).
- **The stock kernel is frozen.** Linux `4.4.205-perf+` was built on
  2022-04-14, and **no public GPL kernel source has been found from Sonim**. A
  modern kernel means mainline Linux plus a custom device tree. See
  [Mainline Linux](mainline-linux.md).

## Firmware and software state of the reference unit

| Item | Value |
|---|---|
| Kernel | `Linux 4.4.205-perf+ (jenkins@andbuild12)`, built 2022-04-14 |
| Baseband | `MPSS.AT.3.1.c16-00026-SDM660-ATT` |
| Boot firmware | `BOOT.XF.1.4-00286-S660LZB-7` |
| TrustZone | `TZ.BF.4.0.7-00219` |
| RPM | `RPM.BF.1.8-00067` |
| A/B slots | Active slot `_a`; no dynamic (super) partitions |
| Treble | `ro.treble.enabled=false`, `ro.vndk.lite=true` (non-Treble; `vendor_a` empty on stock) |
| Verified boot | Locked at first inspection: `ro.boot.flash.locked=1`, verified-boot state green, dm-verity enforcing |
| OEM unlock toggle | Supported (`ro.oem_unlock_supported=1`) but greyed out (`sys.oem_unlock_allowed=0`) |

## Related pages

- [Processor, PMICs, and memory](processor-and-memory.md)
- [Partitions](partitions.md)
- [Boot chain](boot-chain.md)
- [Mainline Linux](mainline-linux.md)
