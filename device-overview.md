# Device overview

The Sonim XP8 is a rugged Android phone that Sonim announced in 2018. Sonim sold it mainly to first responders and field workers through AT&T, Verizon, and FirstNet. An unlocked variant also exists.

This page collects the market specifications. It also gives the identity of the reference unit that this wiki uses.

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

The board device tree identifies the platform with `qcom,msid = <0x13e 0>` (318 = SDM630). It also uses `qcom,board-id = <8 0>` (MTP, "SDM 630 PM660 + PM660L MTP"). Android reports `ro.product.device=XP8812`.

## Market specifications

| Item | Value | Confidence |
|---|---|---|
| SoC | Snapdragon 630, 8× Cortex-A53 (2.2 GHz and 1.8 GHz clusters, from the spec sheets) | High |
| GPU | Adreno 508 | High |
| RAM | 4 GB class (3.7 GB available to Android) | High |
| Storage | 64 GB eMMC + microSDXC | High |
| Display | 5.0 in, 1080 × 1920 IPS LCD, with glove-touch and wet-touch operation | High |
| Battery | 4,900 mAh market rating, removable battery (`BAT-04900-01S`), Quick Charge 4 (18 W), bottom pogo pins | High |
| Rear camera | 12 MP (OmniVision OV12A10, live chip ID `0x5612`) | Unit |
| Front camera | Market listings show 2 MP or 8 MP. The unit has an 8 MP OmniVision OV8856 (live chip ID `0x00885a`). | Unit |
| Wi-Fi / Bluetooth / FM | Qualcomm WCN3990 (Wi-Fi and Bluetooth 5.0 LE verified on-unit; FM radio from stock) | Unit / Stock |
| Cellular | Qualcomm SDR660 transceiver, LTE (IPv4 data verified on-unit; calls and SMS open) | Unit / Stock |
| NFC | NXP NCI 1.0 controller with a secure element | Unit |
| Fingerprint | Goodix capacitive sensor (TrustZone controls it) | Stock |
| Ruggedness | IP68 / IP69K, MIL-STD-810G, Class I Division 2 (non-incendive) | High |
| Expansion | Top **XPand** pogo-pin SPI accessory interface and side threaded **SecureAudio** port | High |
| Launch OS | Android 7.1, then an update to Android 10 | High |

The market rating of the battery is 4,900 mAh (part `BAT-04900-01S`). The stock software profile `2917401_sonim_xp8vk_4950mah` gives a nominal capacity of 4,950 mAh. See [Power and battery](power-and-battery.md).

The sources give different CPU clock figures. The SDM630 hardware supports per-core DVFS. But mainline has no working CPU frequency driver for the stock kernel. No test on the unit confirms the reported clocks.

## What makes the XP8 unusual

- **Dedicated PTT and SOS keys.** Two of the nine physical keys have the Linux codes `KEY_PROG2` (PTT) and `KEY_PROG1` (SOS). See [Buttons and keys](buttons-and-keys.md).
- **Dedicated accessory connectors.** The top **XPand** pogo-pin interface exposes SPI8 and switched power for wrap-around expansion modules, while the threaded side **SecureAudio** port combines UART, GPIO, power, and audio for remote speaker microphones. Physical pinouts remain open. See [Connectors and accessories](connectors.md).
- **No `recovery` partition and no `dtbo` partition.** The stock image uses A/B slots and system-as-root. A recovery tool that must have one of these partitions does not operate correctly. See [Partitions](partitions.md).
- **The stock kernel does not change.** Linux `4.4.205-perf+` was built on 2022-04-14. **No public GPL kernel source from Sonim exists, as far as this wiki knows.** For a modern kernel, use mainline Linux with a custom device tree. See [Mainline Linux](mainline-linux.md).

## Firmware and software state of the reference unit

| Item | Value |
|---|---|
| Kernel | `Linux 4.4.205-perf+ (jenkins@andbuild12)`, built 2022-04-14 |
| Baseband | `MPSS.AT.3.1.c16-00026-SDM660-ATT` |
| Boot firmware | `BOOT.XF.1.4-00286-S660LZB-7` |
| TrustZone | `TZ.BF.4.0.7-00219` |
| RPM | `RPM.BF.1.8-00067` |
| A/B slots | Active slot is `_a`. There are no dynamic (super) partitions. |
| Treble | `ro.treble.enabled=false`, `ro.vndk.lite=true` (non-Treble, and `vendor_a` is empty on stock) |
| Verified boot | Locked at the first inspection: `ro.boot.flash.locked=1`, verified-boot state green, dm-verity enforcing |
| OEM unlock toggle | Supported (`ro.oem_unlock_supported=1`), but the toggle is grey (`sys.oem_unlock_allowed=0`) |

## Related pages

- [Processor, PMICs, and memory](processor-and-memory.md)
- [Partitions](partitions.md)
- [Boot chain](boot-chain.md)
- [Mainline Linux](mainline-linux.md)
