# NV partitions and backup

Five partitions hold **per-unit** identity and calibration data. They cannot be
recreated from another phone, from a firmware package, or from the cloud.
Overwriting them — especially with another device's data — is reported to be
effectively unrecoverable and can permanently break the modem.

## The five protected partitions

| Partition | Contents |
|---|---|
| `modemst1` | Modem working copy: IMEI + network calibration |
| `modemst2` | Modem working copy (second store) |
| `fsg` | Factory "golden" copy of radio data |
| `fsc` | Modem NV / factory data |
| `persist` | Wi-Fi/Bluetooth MAC addresses, sensor calibration, device keys |

> **Never write another unit's `modemst1`, `modemst2`, `fsg`, `fsc`, or
> `persist`.** A poster who did so reported being stuck on an old Android
> version with a patched baseband, band restrictions, and lost OTA — "no way
> back".

## Why a backup is mandatory

- Unlocking the boot loader **wipes `userdata`**.
- Flashing an OS over EDL can overwrite NV if you are careless.
- `persist` is required for Wi-Fi to come back after a reflash; `modemst*` and
  `fsg` carry the IMEI and calibration.
- A mainline/Linux bring-up may start the **modem DSP** (required for Wi-Fi),
  and its `rmtfs` service reads these partitions. If `rmtfs` runs writable, it
  can corrupt them.

## Safe backup order

1. **Document the plan**, including what will be excluded.
2. **Take a full EDL partition dump** (`printgpt` + read every partition except
   the ones you deliberately exclude).
3. **Write a `SHA256SUMS` manifest** and verify it.
4. **Copy the backup to a second, offline location** and verify it again.
5. Only then consider any write to the device.

A typical EDL dump excludes `userdata` (huge and personal) and usually
`system_b` / `vendor_a` / `vendor_b` (empty or redundant). It must include the
NV set and the stock firmware partitions needed later:

```text
modemst1 modemst2 fsg fsc persist
abl_a frp boot_a oem_a modem_a dsp_a bluetooth_a system_a
```

## rmtfs safety

On SDM630, `WCN3990` Wi-Fi runs its WLAN MAC on the **modem Hexagon**, and
`rmtfs` serves `modemst1`/`modemst2`/`fsg` to it over QMI. Always run `rmtfs`
**read-only**:

```sh
rmtfs -r -o /run/rmtfs-copy      # isolated tmpfs copies, no -P
# or
rmtfs -r -P -s
```

- Pass `-r` always.
- Prefer `-o` against copies held in RAM/tmpfs so the live eMMC partitions are
  never opened for writing.
- Never run `rmtfs` without `-r` during bring-up.

## Secondary backup (QCN)

Some builds expose a diagnostic/QCN path for the modem NV (for example via a
USB test mode and `QPST`/QCP tooling). If available, take this **before** any
unlock or EDL write as a second, independent copy. It is not a substitute for
the EDL dump, and vice versa.

## Restore caveats

- A backup does not prove that **restoration** works. Practise on a device you
  can afford to lose, or accept the risk.
- Never use another unit's NV images.
- Keep the NV set offline and unshared: it contains the IMEI and device keys.

## Related pages

- [EDL and Firehose](edl.md)
- [Bootloader unlock](bootloader-unlock.md)
- [Wireless](wireless.md)
- [Partitions](partitions.md)
