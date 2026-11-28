# EDL and Firehose

**EDL** (Emergency Download mode) is the Qualcomm primary boot loader's
low-level recovery protocol, implemented in **mask ROM**. It presents a USB
device ID of `05c6:9008` and accepts a signed **Firehose** programmer that can
read and write the eMMC. Because EDL lives in the boot ROM, it is reachable
from almost any software state — which makes it both the most powerful recovery
tool and the most dangerous one.

> **Warning.** EDL can write every partition on the device. Prefer read-only
> commands (`printgpt`, partition reads) until you have a verified backup. Never
> write NV partitions. See [NV partitions and backup](nv-partitions-and-backup.md).

## Entering EDL

| Method | Detail |
|---|---|
| Hardware keys | Power the phone off, hold **Volume+ and Volume−**, then connect USB (do not press Power) |
| `adb reboot edl` | May work on some builds |
| Host check | `lsusb` shows `05c6:9008 Qualcomm, Inc.` |

On the reference unit, EDL entry was most reliable with **both volume keys held
while plugging the cable into a direct host port** — it dropped out on a hub.
`fastboot oem edl` is **not** supported by the stock ABL.

## USB IDs

| Mode | Vendor:Product |
|---|---|
| Android (adb) | `18d1:4ee7` |
| Fastboot | `18d1:d00d` |
| EDL | `05c6:9008` |

The device uses generic Android USB IDs; Sonim's own vendor ID is not used.

## Sahara and the Firehose programmer

EDL starts with the **Sahara** handshake, during which the host must supply a
matching signed **Firehose** programmer. The programmer is device- and
platform-specific.

| Item | Value |
|---|---|
| Programmer | `prog_emmc_ufs_firehose_Sdm660_ddr.elf` (a.k.a. the Sonim peek loader) |
| SHA-256 | `d25b298ca36f467c3e30293e25492f08ea4831b4e98140313ff9ebca065c59b2` |
| Size | 631,232 bytes |
| Format | ELF64 ARM with an embedded aarch64 ELF at `0x87400` |
| Sahara HWID | `0x0AC0E1` = SDM630 (per Qualcomm's config tables) |

The SDM630 and SDM660 firehose builds are interchangeable on this platform: the
loader above is the same byte-for-byte file used for SDM660-family XP8 flashing,
even though its filename in some collections begins `0008c0e1`.

> Treat the programmer as untrusted until its SHA-256 matches this value.
> ClamAV may flag it `Heuristics.Broken.Executable`; that is expected for a
> Firehose blob, not malware.

## Tooling

The usual host tool is **[bkerler/edl](https://github.com/bkerler/edl)**, which
drives Sahara/Firehose and can dump and flash partitions. A read-only start is:

```sh
edl printgpt            # list the GPT, no writes
edl r <partition> out.img
```

Keep Python tooling in its own virtual environment rather than the system
Python.

## EDL reachability and failure modes

- Reachable by keys from power-off, Android, ABL, fastboot, or U-Boot states.
- **Not** guaranteed if early boot-chain partitions (`xbl*`, `keymaster*`,
  `tz*`) or the hardware are damaged.
- EDL reports the device state over USB; a flaky cable or hub can cause
  dropouts mid-transfer, so use a direct, known-good port.

## Typical uses

| Task | Command |
|---|---|
| Read the GPT | `edl printgpt` |
| Dump a partition | `edl r <name> <file>` |
| Write a partition | `edl w <name> <file>` (**destructive — back up first**) |
| Reset | `edl reset` |

## Related pages

- [Boot chain](boot-chain.md)
- [Bootloader unlock](bootloader-unlock.md)
- [NV partitions and backup](nv-partitions-and-backup.md)
- [Partitions](partitions.md)
