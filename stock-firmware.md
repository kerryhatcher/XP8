# Stock firmware

Because no public GPL kernel source exists for the XP8800, the **stock firmware
itself is the primary reference** for hardware truth. A full EDL dump captures
everything needed to extract the device tree, the kernel configuration, the
vendor userspace, and the proprietary firmware blobs.

> Keep the extracted vendor tree and firmware blobs **private**. They include
> per-unit data and Sonim-proprietary code with no redistribution licence.

## What to extract

| Source partition | What it yields |
|---|---|
| `boot_a` | Stock Android boot header, gzip kernel, appended DTB catalog (the XP8 tree is `dtb_101.dtb`) |
| `system_a` | The Android system-as-root image, including `/system/vendor/firmware` (e.g. `a508_zap.*`) |
| `oem_a` | Root listing only (`lost+found`) on stock |
| `modem_a` | FAT16: `mba.mbn`, `modem.mdt` + segments, `wlanmdsp.mbn`, 26 `bdwlan.*` candidates, ADSP and Venus headers/segments |
| `dsp_a` | ext4 ADSP runtime modules |
| `bluetooth_a` | FAT16: `crbtfw21.tlv`, `crnv21.bin` |
| `modemst1/2`, `fsg`, `fsc`, `persist` | **Per-unit NV — back up but never share or modify** |

## Extracting the device tree

1. Decompress the kernel from `boot_a`.
2. Walk the stream after the gzip kernel to find the **DTB catalog** (12 DTBs on
   this platform).
3. Identify the XP8800 tree (`dtb_101.dtb`; SHA-256
   `1a2dced5ec5f26a89d6d46105807435ae2d75e9b94a81007ed3868af08fb2e1e`).
4. Decompile it:

   ```sh
   dtc -I dtb -O dts dtb_101.dtb -o stock_xp8.dts
   ```

The decompiled tree is the source of truth for panel timings and DCS sequences,
touch pins, key GPIOs, regulator topology, memory reservations, and legacy
pin-muxing names.

## Recovering the kernel configuration

If the stock kernel was built with **IKCONFIG** (`CONFIG_IKCONFIG` /
`CONFIG_IKCONFIG_PROC`), the configuration is embedded. On the reference kernel
it was recovered from the decompressed image and shows the vendor's build
choices, for example:

| Option | Meaning |
|---|---|
| `CONFIG_FB_MSM` | Legacy MSM framebuffer |
| `CONFIG_KEYBOARD_GPIO` | GPIO keys |
| `CONFIG_MMC_SDHCI_MSM` | Qualcomm SDHCI storage |
| `CONFIG_USB_DWC3` | USB device controller |
| `CONFIG_ICNSS` | Integrated connectivity (WLAN/BT) |
| `CONFIG_MSM_PIL` | Peripheral image loader (remoteproc) |
| `CONFIG_BPF_SYSCALL` (disabled) | No eBPF — a vendor build choice |

## Extracting the vendor userspace

The system-as-root image contains an ext filesystem with the vendor files,
including `/vendor/etc/camera/camera_config.xml`,
`/vendor/etc/sensors/sensor_def_sonim.conf`, mixer paths, and the sensor/WLAN
libraries. Extract it read-only, for example with `debugfs rdump`, and keep the
result private.

## Generating a panel driver

The stock DTB's panel node can be turned into a Linux DRM panel driver with
**[linux-mdss-dsi-panel-driver-generator](https://github.com/msm8916-mainline/linux-mdss-dsi-panel-driver-generator)**:

```sh
linux-mdss-dsi-panel-driver-generator dtb_101.dtb -r vddio -r lab -r ibb
```

The generated driver reproduces the timings, reset sequence, and DCS command
tables but is a **draft**: fix the `height_mm` (the stock property name is
misspelled and yields 0), the stray zero arguments on sleep-out/display-on, the
compatible string, and the supply and reset-GPIO references.

## Staging the Linux firmware blobs

Proprietary blobs can be arranged under a filesystem layout that mainline
drivers expect, for example:

| Component | Candidate path |
|---|---|
| Adreno 508 | `lib/firmware/qcom/a508_zap.mdt` + `.b00`–`.b02` |
| Modem | `lib/firmware/qcom/sdm630/Sonim/xp8/{mba.mbn,modem.mdt,modem.b*}` |
| ADSP | `lib/firmware/qcom/sdm630/Sonim/xp8/{adsp.mdt,adsp.b00`–`b21}` |
| Bluetooth | `lib/firmware/qca/{crbtfw21.tlv,crnv21.bin}` |
| Venus | `lib/firmware/qcom/venus-4.4/{venus.mdt,venus.b00`–`b04}` |
| WLAN DSP | `lib/firmware/qcom/sdm630/Sonim/xp8/wlanmdsp.mbn` |
| Wi-Fi board data | one of the 26 `bdwlan.*` candidates (selection open) |

The Sonim directory name is a project choice; matching `firmware-name`
properties must point at it. Validate each MDT against its segment sizes.

## Blob verification

Before using any blob or tool from the network, verify its **SHA-256** against a
recorded manifest and keep a trust ledger of what was checked, how, and when.
See [Reverse-engineering notes](reverse-engineering-notes.md).

## Related pages

- [Partitions](partitions.md)
- [Display](display.md)
- [Mainline Linux](mainline-linux.md)
- [Reverse-engineering notes](reverse-engineering-notes.md)
