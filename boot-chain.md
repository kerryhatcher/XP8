# Boot chain

The XP8800 follows the standard Qualcomm SDM630 boot flow: the primary boot
loader (PBL) in mask ROM brings up the XBL/UEFI firmware, which runs the
Android Boot Loader (ABL). The **ABL is an AArch64 UEFI application** that
loads either an Android `boot.img` or a UEFI/bootable payload.

## Stages

```mermaid
flowchart TB
  PBL["PBL (mask ROM)<br/>Qualcomm primary boot loader"]
  XBL["XBL / UEFI firmware<br/>+ TZ, RPM, hyp, devcfg, pmic, cmnlib"]
  ABL["abl_a — Android Boot Loader<br/>AArch64 UEFI app (LinuxLoader.efi)"]
  AVB{"Bootloader unlocked?"}
  SKIP["Skip AVB boot verification"]
  ENFORCE["Enforce verified boot / dm-verity"]
  BOOTIMG["Android boot.img<br/>gzip kernel + appended DTB"]
  UBOOT["U-Boot (payload in boot.img)<br/>simplefb, storage, USB, extlinux/EFI"]
  LINUX["Linux arm64<br/>+ sdm630-sonim-xp8.dtb + initramfs"]

  PBL --> XBL --> ABL --> AVB
  AVB -->|yes| SKIP
  AVB -->|no| ENFORCE
  SKIP --> BOOTIMG --> UBOOT --> LINUX
  ENFORCE --> BOOTIMG
```

## ABL is UEFI, not a raw ELF

The `abl_a` partition on disk is an ELF32 ARM container, but the real boot
loader inside it is a **PE32+ EFI application for AArch64** wrapped in an
**EFI Firmware Volume** with an LZMA payload. The PE debug path reveals its
origin:

```
.../out/target/product/XP8812/obj/ABL_OBJ/Build/DEBUG_CLANG35/AARCH64/
QcomModulePkg/Application/LinuxLoader/LinuxLoader/DEBUG/LinuxLoader.dll
```

Consequences:

- The ABL is a UEFI `LinuxLoader` implementation, so it understands an Android
  `boot.img` and can also run UEFI payloads such as U-Boot.
- **There is no `dtbo` partition.** The device tree must be **appended directly
  after** the gzip-compressed kernel inside the `boot.img`, not supplied as a
  separate partition.
- When unlocked, the ABL logs *"Device is unlocked, Skipping boot verification"*
  and relaxes AVB.

## Android boot-image format

| Field | Value |
|---|---|
| Header | Android boot header v0 |
| Page size | 4096 bytes |
| Kernel offset | `0x00008000` |
| Ramdisk offset | `0x01000000` |
| Tags offset | `0x00000100` |
| Kernel | gzip `Image.gz` (ARM64) |
| Appended | the DTB catalog, ending with the board's `dtb_101.dtb` |

A custom boot image for this device is normally built as:

```
u-boot-nodtb.bin.gz  ++  sdm630-sonim-xp8.dtb   →  boot.img
```

with an empty ramdisk, 4096-byte pages, and the kernel offset above — verified
against the stock `boot.img` header.

## Installing a custom boot loader

A common non-destructive route during bring-up is to chainload a custom
boot loader in RAM first, then commit it to `boot_a` only after it boots
reliably. `fastboot boot` of a small (~640 KiB) U-Boot image has been observed
to work on this platform, even though multi-megabyte TWRP images reportedly
hang while sending.

## Slot behaviour and recovery

- Active slot at inspection: `_a`.
- A newly written slot starts at retry count **7**; repeated failed boots mark
  it unbootable and stop in fastboot. `fastboot set_active a` recovers an
  unlocked bootloader.
- **Keep `abl_b`/`boot_b` stock.** The stock ABL on `_b` has no `flash` or
  `set_active`, so switching to it traps the phone.
- If `abl_a` is rejected or corrupted, **XBL does not fail over to `abl_b`** —
  write stock `abl_a` back over EDL.

## Fastboot hygiene

Query **one variable per call** (`getvar unlocked`, `getvar current-slot`).
Never run `getvar all`: it can return `unknown command` or stall the USB
endpoint. After a fastboot write, wait `(bytes / 15_000_000) + 5` seconds
before the next command, because the ABL acknowledges immediately while it
continues writing eMMC at roughly 15 MB/s.

## Related pages

- [Bootloader unlock](bootloader-unlock.md)
- [Fastboot](fastboot.md)
- [EDL and Firehose](edl.md)
- [Partitions](partitions.md)
