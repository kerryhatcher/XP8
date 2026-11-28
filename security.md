# Security

The XP8800's security model comes from Qualcomm's Secure Boot and TrustZone, a
TrustZone-owned fingerprint sensor, and an NFC secure element. Several GPIO
banks are locked to TrustZone, which is a hard constraint on any custom device
tree.

## TrustZone-reserved GPIO banks

| Pins | Owner | Consequence |
|---|---|---|
| TLMM 0–3 (`BLSP1_QUP1`) | TrustZone / TEE | Fingerprint SPI bus; not usable from Linux |
| TLMM 8–11 (`BLSP1_QUP3`) | TrustZone / TEE | Not usable from Linux |

A device tree **must** carry `gpio-reserved-ranges = <0 4>, <8 4>`. Omitting
`<0 4>` causes the pinctrl driver to read a TrustZone-locked register during
`msm_pinctrl_init`, which triggers an **instant SoC reset** shortly after boot.

```mermaid
flowchart LR
  subgraph TZ["TrustZone (secure world)"]
    TEE["QSEE / TEE"]
    FP["Goodix fingerprint"]
    ESE["NFC secure element"]
  end
  subgraph HLOS["Linux / Android (non-secure)"]
    AP["Application processor"]
  end
  AP -.->|TLMM 0-3, 8-11 locked| TZ
  FP -->|SPI BLSP1 QUP1, TEE-owned| TZ
  ESE -->|eSE power TLMM 48| TZ
  AP -->|NFC NCI| NFC["NXP NCI controller"]
  NFC --> ESE
```

## Fingerprint sensor

| Item | Value | Confidence |
|---|---|---|
| Part | Goodix capacitive sensor, "Milan" family | Stock |
| Bus | SPI on BLSP1 QUP1 (TLMM 0–3), TrustZone-owned | Stock |
| Reset | TLMM 20 | Stock |
| IRQ | TLMM 72 | Stock |
| Supply | PM660L L3 | Stock |
| Stock stack | `CONFIG_GOODIX_FINGERPRINT`, `gx_fpd`, `gxfingerprint.default.so`, `goodixfp` trusted app | Stock |
| Mainline | No route; TEE-bound | — |

The bus is owned by TrustZone and driven by the `goodixfp` trusted
application, so mainline has no path to the sensor. Carrier documentation
describes fingerprint enrolment on the XP8, which agrees with the enabled device
tree node.

## Secure element

The NFC controller has an eSE power line (TLMM 48), and the stock image ships an
`eseservice` trusted app. This is a TrustZone-backed secure element reachable
through the NFC subsystem.

## Verified boot and bootloader lock

| Item | Value |
|---|---|
| Lock state storage | **Not** in `devinfo` (`devinfo` is 4 KiB of zeros on a stock Android 10 build) |
| Verified-boot state | `green` when locked, dm-verity enforcing |
| OEM unlock gate | The last byte of the `frp` partition (offset 524287) |
| Unlock command | Implemented only by the AT&T 8.1 **userdebug** ABL, not by the stock Android 10 ABL |

Unlocking the bootloader changes the verified-boot threat model. Re-locking
without a separately reviewed, tested, device-specific procedure risks leaving
the phone unbootable. See [Bootloader unlock](bootloader-unlock.md).

## Hard-brick profile

Writing any of `keymaster*`, `xbl*`, `tz*`, `rpm*`, `hyp*`, `pmic*`,
`keystore`, `devcfg*`, `cmnlib*`, or `devinfo` is the reported hard-brick
profile. A legitimate unlock touches only `abl_a` and `frp`.

## Related pages

- [NFC](nfc.md)
- [Bootloader unlock](bootloader-unlock.md)
- [Pin map](pin-map.md)
