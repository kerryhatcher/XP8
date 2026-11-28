# Bootloader unlock

The stock Android 10 boot loader on the XP8800 implements **no** `fastboot
flashing` commands and does **not** keep its lock state in the `devinfo`
partition (`devinfo` is 4 KiB of zeros on stock). The unlock works by combining
a **userdebug boot loader** with a flag byte in the `frp` partition.

> **Warning.** Unlocking wipes `userdata` and permanently changes the trust
> model of the device. Writing the wrong partitions can hard-brick the phone.
> Do this only on a device you own, only after a verified full backup, and
> expect the exact behaviour to vary between builds. See
> [NV partitions and backup](nv-partitions-and-backup.md).

## Why the obvious path is blocked

| Blocker | Why it doesn't stop this method |
|---|---|
| Developer Options "OEM unlocking" greyed out (`sys.oem_unlock_allowed=0`) | The unlock is done from EDL + fastboot, not from Android |
| Stock Android 10 ABL has no `fastboot flashing` commands | The AT&T **8.1 userdebug** ABL implements them and still boots stock Android 10 |
| Carrier SIM lock / activation lock | That lives in encrypted modem NV. The **bootloader** lock is independent |
| Profile-owner / supervised account restrictions | Irrelevant to the EDL + fastboot path |

## The two ingredients

1. **An unlock-capable ABL.** The AT&T Android 8.1 userdebug `abl.elf`
   (110,592 bytes) implements `fastboot flashing get_unlock_ability` /
   `unlock` and boots the stock Android 10 system. It carries the **same root
   certificate and `HW_ID` (`3007…`)** as stock, with `SW_ID` image type `0x1C`
   and anti-rollback version `0`, so secure boot is expected to accept it.
2. **The `frp` unlock flag.** `fastboot flashing get_unlock_ability` reads the
   **last byte of the `frp` partition** (offset **524287**). Setting it to
   `0x01` makes the check pass.

## The mechanism

```mermaid
flowchart TB
  EDL["EDL session"] --> W1["Write userdebug ABL into abl_a"]
  EDL --> W2["Set frp byte 524287 = 0x01"]
  W2 --> CK{"Magic 0x19901873<br/>at frp bytes 32..36?"}
  CK -->|yes| SUM["Recompute frp[0:32] = sha256(0x00*32 ++ frp[32:])"]
  CK -->|no| READY
  SUM --> READY["Reboot"]
  W1 --> READY
  READY --> FASTBOOT["fastboot flashing get_unlock_ability → 1"]
  FASTBOOT --> UNLOCK["fastboot flashing unlock"]
  UNLOCK --> WIPE["ABL writes recovery --wipe_data to misc,<br/>wipes userdata, sets unlocked state"]
```

1. In one EDL session, write the userdebug ABL (zero-padded to 1 MiB) into
   `abl_a` and read it back to verify.
2. Set `frp[524287] = 0x01`. If the big-endian magic `0x19901873` is present at
   bytes `32..36` of `frp`, recompute the `frp` SHA-256 checksum over
   `0x00 × 32 || frp[32:]` and write it to `frp[0:32]`.
3. Reboot and confirm `fastboot flashing get_unlock_ability` returns `1`.
4. Run `fastboot flashing unlock`. The ABL writes
   `recovery --wipe_data --reason=MasterClearConfirm --locale=en_US` to `misc`
   and performs the userdata wipe.
5. Let the one-time stock recovery format complete and boot cleanly once, so the
   active slot stays marked `successful`.

Only `abl_a` and `frp` are written. **`abl_b` is left untouched** as a stock
fallback for the boot loader.

## What the decompiled ABL shows

Static analysis of the userdebug ABL (an AArch64 UEFI `LinuxLoader`) confirms
the mechanism:

| Function | Role |
|---|---|
| Unlock setter | Writes the persistent unlock flag (`param 0` = normal, `1` = critical) and emits the `recovery --wipe_data` command |
| Unlock gate | Allows a state change only if `param_2 == 0 (lock)` **or** `IsAllowUnlock != 0` |
| Fastboot init | Finds the partition named `frp`, reads it, and sets `IsAllowUnlock = frp[partitionsize-1] & 1` |
| State getters | `unlocked`, `unlock_critical`, and verity mode; `oem device-info` prints all of them |
| Boot verify | *"Device is unlocked, Skipping boot verification"*; sets the verified-boot state |

Strings in the payload include *"By unlocking the bootloader…"*, *"Creating
unlock keys detect event"*, *"Device unlocked"*, and *"flashing
get_unlock_ability"*.

## Risks and gotchas

- **Anti-rollback fuse.** The userdebug ABL has rollback version 0. If the
  vendor ARB fuse was bumped by a later OTA, secure boot rejects `abl_a` and the
  phone shows a black screen (XBL does not fall over to `abl_b`). Recover by
  writing stock `abl_a` back over EDL — EDL is reachable by keys from any
  software state unless early boot firmware or hardware is damaged.
- **`userdata` wipe.** Unlocking always wipes user data.
- **Slot `_b` is a trap for custom images.** The stock `abl_b` has no `flash` or
  `set_active`.
- **Hard-brick profile.** Never write `keymaster*`, `xbl*`, `tz*`, `rpm*`,
  `hyp*`, `pmic*`, `keystore`, `devcfg*`, `cmnlib*`, or `devinfo`.
- **Carrier lock stays.** Unlocking the boot loader does not remove a
  carrier SIM lock, which lives in encrypted modem NV.

## Re-locking

Re-locking is high risk: an incompatible relock can prevent the phone from
booting. Treat it as a separately reviewed, device-specific restoration
procedure. In outline, it requires the userdebug ABL still in `abl_a`, then
`fastboot flashing lock`, then writing stock `abl_a`/`abl_b`, a zeroed `frp`,
and a `misc` recovery-wipe request back over EDL.

## Related pages

- [Boot chain](boot-chain.md)
- [EDL and Firehose](edl.md)
- [Fastboot](fastboot.md)
- [NV partitions and backup](nv-partitions-and-backup.md)
