# Mainline Linux

The stock kernel (`4.4.205-perf+`, built 2022-04-14) cannot be rebuilt or
patched, and no public GPL kernel source has been found from Sonim. A modern
kernel therefore means **mainline Linux plus a custom XP8 device tree**
(`sdm630-sonim-xp8.dts`) built on the SDM630 upstream support.

## Upstream support (approximate)

The SDM630 family has broad upstream support via the SoMainline project and the
`sdm660-mainline` community, packaged by **Nura** (formerly postmarketOS) as
`linux-postmarketos-qcom-sdm660`. Rows marked *SoC level* mean the SoC block is
supported but the XP8 board still needs its own nodes.

| Subsystem | Status | Since |
|---|---|---|
| Clocks (GCC, RPM) | Upstream | 5.11+ |
| Pinctrl (TLMM) | Upstream | 5.11+ |
| Interconnects | Upstream | 5.11+ |
| UART / I²C / SPI | Upstream | 5.11+ |
| SPMI (PMIC bus) | Upstream | 5.11+ |
| Storage (eMMC / SDHCI) | Upstream | 5.11+ |
| CPUfreq / CPUidle / SMP | Upstream (SoC) | 5.11–5.15 |
| GPU (Adreno 508) | Upstream (SoC) | 5.14+ |
| USB (DWC3) | Upstream | 5.11+ |
| Remoteproc (modem, DSP) | Upstream | 5.11+ |
| Display (DPU via `drm/msm`) | Upstream (SoC) | 5.15+ |
| Camera (CAMSS) | Upstream (SoC) | 5.15+ |
| Audio (WCD934x, SLIMbus) | Upstream (SoC) | 5.11+ |
| Wi-Fi (WCN3990) | Upstream | 5.11+ |
| Bluetooth (WCN3990) | Upstream | 5.11+ |

Reference devices with similar hardware: **Sony Xperia XA2** (`sony-pioneer`,
the original SDM630 reference), **Xiaomi Redmi Note 7** (`lavender`, SDM660),
**Xiaomi Mi Pad 4** (`clover`, SDM660), and **Vsmart Active 1** (SDM660). Their
device trees are useful blueprints but **do not copy board details** — the XP8
differs in keys, GPIO reservations, panel, and connectors.

## Per-peripheral status

| Part | Mainline driver | XP8 status |
|---|---|---|
| Cypress/Parade Gen5 touch | `cyttsp5` | Works (multi-touch verified) |
| Two TFA9890 amplifiers | `tfa989x` | Works (tone played over tertiary MI2S) |
| WCD9341 codec | `wcd934x` + SLIMbus NGD resume fix | Works (`0x108` v1.1, `gpiochip4`, post-resume regmap verified; analog mic/headset DAI routing open) |
| NFC | `nxp-nci` (I²C) | Powers up; no tag read |
| OV8856 front camera | `ov8856` | Works (2 lanes, `1640×1232` and `3280×2464` RAW10, `GRBG` verified) |
| OV12A10 rear camera | Local `ov12a10` driver | Works (4 lanes, all 5 modes `1280×720` to `4096×3072` RAW10, `BGGR` and optical response verified; VCM focus open) |
| LSM6DS3, AK09915, LPS22HB, STK3420 | Behind the ADSP (SSC) | Live samples verified over QMI SMGR with unit `sns.reg` served in RAM |
| PM660 charger | `qcom_smbx` | Works (500 mA USB verified; >500 mA wall/pogo open) |
| PM660 fuel gauge | Not in mainline | Fork driver (`pmi8998_fg`) works |
| PM660 haptics | `qcom-pmi8998-haptics` (upstream 7.3+) | Works on 7.2.15 fork driver (`qcom-spmi-haptics`, mechanical vibration verified by IMU); rebased onto upstream `qcom-pmi8998-haptics` in 7.3.6 (build-verified, boot test pending) |
| PM660L WLED / flash / RGB | `qcom-wled`, `leds-qcom-flash`, `leds-qcom-lpg` | Works (torch and channel 1 flash strobe verified) |
| PM660L LCDB panel bias | Local monitor driver (`qcom-lcdb-regulator`) | Monitor-only driver tracks `vsp`/`vsn` at 5.4 V across blank/wake; initial enable from firmware |
| Panel | Local NT35696 driver | Works natively under `drm/msm` |
| WCN3990 Wi-Fi and Bluetooth | `ath10k_snoc`, `hci_qca` | Both work: `wlan0` scans/associates on 2.4 & 5 GHz (`board-2.bin`) and runs 2.4 GHz WPA AP mode; `hci0` scans BLE 5.0 |
| Cellular data (IPA v2.6L / BAM) | SDM660 IPA2/BAM driver (`rmnet_ipa0`) | Works (LTE IPv4 data, USB tethering, and WPA hotspot verified via QMI WDS endpoint 1 / mux 1 / profile 1; calls and SMS open) |
| WCN3990 FM radio | None (`hci_qca` is BT-only) | Not wired up on mainline |
| aggre2 SMMU | `arm-smmu` + 11→2 CB clamp (+ translation-only for dual radio) | Works (`CB0`/`CB1` isolated into separate translated domains for concurrent `18800000.wifi` and IPA2) |
| Adreno 508 | `drm/msm` + Freedreno | Works (OpenGL ES 3.1, KMS and Wayland GLES compositing verified with A508 `RB_CCU_CNTL` sysmem fix or `FD_MESA_DEBUG=gmem`; no Vulkan on Adreno 5xx) |
| Fingerprint | None | TEE-bound; out of scope |

## Bring-up order

A low-risk order that proves control early:

1. **Core I/O and keys** — storage (microSD boot, eMMC read-only), UART, and
   the nine GPIO/PMIC keys.
2. **Display and input** — the DSI panel under `drm/msm`, then touch.
3. **GPU** — Adreno 508 with the signed `a508_zap` firmware.
4. **Power** — charger, fuel gauge, battery ID, suspend-to-idle.
5. **Wireless** — `qcom_q6v5_mss` + read-only `rmtfs` + `pd-mapper` +
   `tqftpserv` + WCN3990 Wi-Fi/Bluetooth.
6. **Remaining peripherals** — audio, NFC, LEDs/flash, haptics, connectors,
   cameras, sensors.

## XP8-specific quirks

- **TrustZone GPIOs.** The device tree must carry
  `gpio-reserved-ranges = <0 4>, <8 4>`. Omitting `<0 4>` triggers an instant
  SoC reset during pinctrl init.
- **microSD.** The slot has no card-detect line; use `non-removable;`.
- **Touch power.** PM660L L3 must be at 2.8 V before the controller answers.
- **Interconnect / power-domain / clock `sync_state` traps.** Around 10 s after
  boot, the interconnect, RPM power-domain, and MMCC providers can drop the
  display's bandwidth and power, blanking the panel. The `simple-framebuffer`
  node must hold the `mdp0-mem` interconnect and the multimedia SMMU clocks, and
  the RPM power-domain levels must be pinned (`required-opps`).
- **USB attached-bind reset.** Binding the USB gadget while a host is attached
  resets the phone within ~0.3 s. Booting with the cable detached and binding
  later works. Avoid re-binding the UDC with a host attached.
- **No CPU frequency scaling yet.** No SDM630 cpufreq driver is active in the
  baseline (`qcom-cpr3` fuse/corner init is verified, while full OSM attachment
  is pending). Passive thermal cooling at the 70 °C trips works via
  `cpuidle_cooling` idle injection; critical shutdown remains 110 °C.
- **aggre2 SMMU context-bank clamp.** SDM630's 11-bank `anoc2_smmu` must be
  clamped to 2 context banks (`CB0`, `CB1`) in `arm-smmu` so `bypass_cbndx`
  does not access TrustZone-protected CB10 and hang probe. Running Wi-Fi and
  IPA2 concurrently requires both banks for translated DMA (translation-only
  mode, skipping the bypass context bank) with both context-fault IRQs set to
  level-high.
- **SLIMbus NGD runtime resume.** `slim-qcom-ngd-ctrl` must restore
  `NGD_INT_EN` and `NGD_RX_MSGQ_CFG` on runtime resume or `wcd934x` regmap
  reads fail after autosuspend.
- **`rmtfs` read-only.** Any modem/WLAN bring-up must keep `rmtfs` read-only,
  ideally serving verified tmpfs copies of the four NV partitions.
- **Debug output.** The stock/derived kernel may have `CONFIG_PANIC_TIMEOUT=-1`,
  which reboots instantly on panic — pass `panic=0` and log to storage while
  debugging.
- **Slot A boot counter.** After flashing `boot_a`, mark slot A successful
  again, or the phone fails over to slot B.

## Graphics notes

- Adreno 508 needs the stock signed `a508_zap.*` firmware to leave TrustZone
  secure mode.
- Mesa `freedreno` provides OpenGL 4.5 / OpenGL ES 3.2. Mesa **`turnip`
  (Vulkan) does not support Adreno 5xx**, so UI toolkits must use GLES or
  software rendering.
- **Adreno 508 Freedreno `sysmem` corruption.** Stock Mesa (verified on 26.3.1)
  sets bit 28 of `REG_A5XX_RB_CCU_CNTL` (`0x10000000`) in `fd5_gmem.c` during
  A508 `sysmem` 3D draws, corrupting color writes to linear GBM buffers (`XR24`
  and `AR24`) and scrambling Wayland GLES compositor scanout on `DSI-1`.
  Clearing bit 28 for A508 `sysmem` 3D draws (`gpu_id == 508 && !batch->nondraw`)
  fixes the corruption and enables clean Wayland GLES compositing (`labwc` with
  `WLR_RENDERER=gles2` and hardware cursor enabled). On unpatched Mesa, setting
  `FD_MESA_DEBUG=gmem` avoids the `sysmem` path; `FD_MESA_DEBUG=gmem` is also
  needed for dynamic `glTexSubImage2D` glyph-atlas uploads (such as FemtoVG),
  which can otherwise drop individual glyphs under A508 `sysmem` mode.
- Rust UI built for `aarch64-unknown-linux-musl` defaults to static linking,
  which breaks `dlopen` of Mesa `libEGL`/`libgbm`/`freedreno_dri.so`. Build
  dynamically (`-C target-feature=-crt-static`) or link natively.

## Related pages

- [Display](display.md) · [Touchscreen](touchscreen.md) · [Wireless](wireless.md)
- [Memory map](memory-map.md) · [Pin map](pin-map.md)
- [Reverse-engineering notes](reverse-engineering-notes.md)
