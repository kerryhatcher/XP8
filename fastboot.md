# Fastboot

Fastboot is provided by the **ABL** (Android Boot Loader). The stock Android 10
ABL exposes only flashing/query basics; the **AT&T 8.1 userdebug ABL** adds the
`flashing` subcommands needed to change the lock state. This page documents the
command set and the quirks observed on the XP8800.

## Command table

The ABL registers its commands from a fixed table. Observed commands:

| Command | Purpose |
|---|---|
| `flash:` | Write a partition |
| `erase:` | Erase a partition |
| `set_active` | Select the active A/B slot |
| `getvar:` | Read a variable |
| `download:` | Bulk-download a payload |
| `continue` | Resume boot |
| `reboot-bootloader` | Reboot back to the boot loader |
| `flashing get_unlock_ability` | Print whether unlock is permitted |
| `flashing unlock` | Unlock the boot loader |
| `flashing lock` | Re-lock the boot loader |
| `flashing unlock_critical` | Unlock critical partitions |
| `flashing lock_critical` | Re-lock critical partitions |
| `oem device-info` | Print lock/verity state |
| `oem select-display-panel` | Choose a boot splash panel |
| `oem enable-charger-screen` / `oem disable-charger-screen` | Charger UI |
| `oem off-mode-charge` | Charge while "off" |

A **critical-partition list** is also registered (`devcfg frp cdt cmnlib
cmnlib64 keymaster mdtp …`); the `*_critical` commands operate on those.

## Lock state

- `get_unlock_ability` reads the **last byte of the `frp` partition**
  (offset 524287). See [Bootloader unlock](bootloader-unlock.md).
- `unlocked`, `unlock_critical`, and verity state are read from ABL variables
  and printed by `oem device-info`.
- The stock ABL does **not** implement `get_unlock_ability`; it returns
  `unknown command`.

## A/B slots

| Item | Value |
|---|---|
| Active slot | `_a` at inspection |
| Retry count for a freshly written slot | 7 |
| Failed-boot behaviour | Slot marked unbootable; phone stops in fastboot |
| Recovery on an unlocked boot loader | `fastboot set_active a` |
| `_b` caution | Stock `abl_b` has no `flash`/`set_active`; do not switch to it with a custom image |

## Variables

Read one variable per call. Common `getvar` values:

| Variable | Meaning |
|---|---|
| `unlocked` | `yes` / `no` |
| `current-slot` | `a` / `b` |
| `secure` | Secure boot flag |
| `product` | `sdm630` |
| `kernel` | `uefi` |
| `variant` | `SDM EMMC` |
| `max-download-size` | ~768 MB on this platform |
| `version-bootloader` | May be blank on Sonim ABL |
| `partition-size:<name>` | Size of a partition |

> **Never run `fastboot getvar all`.** On this ABL it can return
> `unknown command` or stall the USB endpoint. Query single variables.

## Write timing

After any `fastboot flash`, wait:

```
(bytes / 15_000_000) + 5 seconds
```

before the next command. The ABL acknowledges the write immediately and keeps
writing eMMC at roughly 15 MB/s.

## Example session

```sh
fastboot getvar unlocked
fastboot getvar current-slot
fastboot oem device-info
fastboot flashing get_unlock_ability
fastboot flashing unlock
```

## Related pages

- [Boot chain](boot-chain.md)
- [Bootloader unlock](bootloader-unlock.md)
- [Partitions](partitions.md)
