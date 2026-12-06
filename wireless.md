# Wireless

The XP8800 has a Qualcomm **WCN3990** Wi-Fi, Bluetooth, and FM radio combo chip and an **SDR660** cellular transceiver. The WLAN MAC of the WCN3990 operates on the modem Hexagon DSP.

On this platform, **Wi-Fi operates only with the modem processor**. A Wi-Fi-only build must also start the modem firmware and the `rmtfs`/`pd-mapper`/`tqftpserv` userspace stack.

## WCN3990 (Wi-Fi, Bluetooth, and FM radio)

| Item | Value | Confidence |
|---|---|---|
| Part | Qualcomm WCN3990 ("Cherokee") | Unit |
| Bluetooth HCI | `uart@c1af000` (the only high-speed UART that is on) | Unit |
| Bluetooth driver | `hci_qca` | Unit |
| Bluetooth SoC version | `0x40020140`, ROM `0x0201` (Bluetooth 5.0 LE) | Unit |
| Bluetooth firmware | `qca/crbtfw21.tlv` + `qca/crnv21.bin` | Unit |
| Wi-Fi driver | `ath10k_snoc` | Unit |
| Wi-Fi chip id / family | `0x140` / `0x4002` | Unit |
| Wi-Fi board id | `0xff` (not programmed, so you must select a calibration variant name) | Unit |
| Wi-Fi calibration variant | `qcom,ath10k-calibration-variant = "Sonim_XP8"` | Unit |
| Wi-Fi firmware version | `WLAN.HL.1.0.1.c2-01187` | Unit |
| FM radio | 87.5–108 MHz receiver via wired headset or side SecureAudio antenna | Stock |
| Supplies (stock) | PM660 L5 (0.85 V), L9 (1.8 V), L6 (1.3 V), L19 (3.3 V) | Stock |

Both Bluetooth and Wi-Fi operate on mainline Linux on the reference unit:

- **Bluetooth 5.0 LE:** `hci_qca` brings up `hci0` and receives live BLE 5.0 extended advertisements.
- **Wi-Fi:** With the `aggre2` SMMU context-bank clamp (see below) and the stock board data wrapped as `board-2.bin`, `ath10k_snoc` brings up `wlan0`, scans 2.4 GHz and 5 GHz networks, associates with DHCP, and operates in 2.4 GHz WPA AP (hotspot) mode.

### Wi-Fi board file selection

The WCN3990 firmware needs a board-data file (`bdwlan.*` / `board-2.bin`). The QMI board ID selects the file.

On this unit, the board id reads `0xff`. Set `qcom,ath10k-calibration-variant = "Sonim_XP8"` in the device tree and wrap the non-IMEI stock 19,152-byte `bdwlan.bin` into `/lib/firmware/ath10k/WCN3990/hw1.0/board-2.bin`.

### FM radio

The WCN3990 includes an 87.5–108 MHz FM broadcast receiver that uses a wired headset (via the 3.5 mm jack or the side SecureAudio connector) as its antenna.

In stock Android, `slim@15240000` declares `wcn3990` (`qcom,btfmslim_slave`, `elemental-addr = [00 01 20 02 17 02]`), the sound card enables `qcom,wcn-btfm` with internal FM RX/TX DAIs, the stock kernel enables `CONFIG_BTFM_SLIM` and `CONFIG_BTFM_SLIM_WCN3990`, and `mixer_paths_tavil.xml` defines `play-fm` and `capture-fm` paths.

FM radio is not wired up on mainline Linux. Upstream `hci_qca` handles Bluetooth only, and there is no upstream V4L2 radio driver for WCN3990 FM. Support on Linux requires vendor-specific FM HCI commands over `uart@c1af000` and SLIMbus FM audio routing through the ADSP.

## The modem dependency

On SDM630, `ath10k_snoc` loads its WLAN MAC firmware (`wlanmdsp.mbn`) onto the **modem Hexagon QDSP6** (`qcom_q6v5_mss`). Wi-Fi needs these items:

- `qcom_q6v5_mss` (modem remoteproc) and the SoC `mss` node
- `qrtr`, `pd-mapper`, and `tqftpserv`
- **`rmtfs`**, which supplies the EFS/NV partitions (`modemst1`, `modemst2`, `fsg`, `fsc`) through QMI

```mermaid
flowchart LR
  WLAN["ath10k_snoc"] -->|loads wlanmdsp.mbn| MSS["Modem Hexagon (qcom_q6v5_mss)"]
  MSS --> QRTR["qrtr / QMI"]
  QRTR --> RMTFS["rmtfs"]
  QRTR --> PD["pd-mapper"]
  QRTR --> TQ["tqftpserv"]
  RMTFS -->|reads| NV["modemst1 · modemst2 · fsg · fsc"]
  MSS --> RF["SDR660 transceiver"]
```

> WARNING: Operate `rmtfs` in **read-only** mode during bring-up. Always use the `-r` flag. Do not let `rmtfs` open a live eMMC NV partition for writing. A write can change the NV data of the modem.
>
> Preferred: copy the four NV partitions into private tmpfs files, verify each copy against its live source, and run `rmtfs -r -o /run/rmtfs-copy` (without `-P`) so `rmtfs` holds no eMMC file descriptors. This pattern works for untethered boots on the reference unit.
>
> Refer to [NV partitions and backup](nv-partitions-and-backup.md).

## Cellular: SDR660 and GNSS

| Item | Value | Confidence |
|---|---|---|
| Transceiver | Qualcomm SDR660 | Stock |
| Owner | Modem processor | Unit |
| Modem firmware | `mba.mbn` + `modem.mdt` (+ segments) | Unit |
| Packet accelerator | IPA v2.6L (`qcom,ipa@14780000`, BAM at `0x14784000`, TX pipe 4 / RX pipe 5) | Unit |
| IPA SMMU stream IDs | `0x19c0` (AP), `0x19c2` (microcontroller) | Unit |
| Front-end parts | Not identified. Not necessary for mainline | None |

The modem processor starts in mainline with the `mba.mbn` and `modem.mdt` of this unit.

- **Cellular (LTE):** QMI detects a ready USIM. After a runtime QMI request to switch the modem online, it registers on LTE and attaches to packet service. Using the upstream SDM660 IPA2/BAM driver exposes `rmnet_ipa0` / `rmnet_data0`. On this handset, the WDS client must bind embedded IPA endpoint 1 / rmnet mux 1 and start 3GPP profile 1 on the same QRTR socket. With that sequence, IPv4 DNS and HTTPS work on FirstNet LTE for the handset, USB-tethered clients, and WPA Wi-Fi hotspot clients. Voice calls and SMS remain unverified.
- **GNSS:** The modem exposes QMI LOC automatically after an untethered boot. A bench session reported satellites in view (23 seen, none used). A full position fix remains unverified.

## The aggre2 SMMU

The bus masters for both Wi-Fi (`0x1a00`, `0x1a01`) and IPA (`0x19c0`, `0x19c2`) sit behind the **aggre2 SMMU** at `iommu@16c0000`. The boot firmware keeps it on with unmatched streams set to fault:

| Register | Value |
|---|---|
| `sCR0` | `0x00200626` |
| `ID0` | `0x48017a06` (6 stream-mapping groups) |
| `ID1` | `0x4000800b` (11 context banks) |
| `SMR0` | `0` |
| `S2CR0`, `S2CR5` | `0x000200ff` (fault) |

Live single-register reads confirmed that `CB0` (`0x16e0000`), `CB1` (`0x16e1000`), `GR1_CBAR0` (`0x16c1000`), and `sGFSR` (`0x16c0048`) are non-secure (`0x00000000`), while reading offset `0x10` (auxiliary control) hangs the device.

Unpatched mainline `qcom_smmu_cfg_probe` only clamped 21-bank SDM660/SDM636 SMMU instances (`21 -> 7`). It left the 11-bank SDM630 `anoc2_smmu` unclamped, so `bypass_cbndx` accessed TrustZone-protected context bank 10 (`0x16ea000`) and hung at probe. Clamping 11-bank instances to **2 context banks (`CB0` and `CB1`)** lets `arm-smmu` probe cleanly. To run **Wi-Fi and IPA simultaneously**, both nonsecure banks are needed for translated DMA: configure the SMMU in translation-only mode (skipping the bypass context bank) so Wi-Fi and IPA each receive a separate translated group, and configure both context-fault IRQs as GIC-supported level-high. Stock marks this SMMU `qcom,skip-init` and clocks it from the aggre2 NoC bus clock.

## Wireless memory reservations

The stock device tree reserves fixed DRAM regions for the modem/WLAN path. Refer to [Memory map](memory-map.md) for the full table (`rmtfs` `0x85e00000`, modem `0x8ac00000`, ADSP `0x92a00000`, and others).

## Related pages

- [Memory map](memory-map.md)
- [Mainline Linux](mainline-linux.md)
- [NV partitions and backup](nv-partitions-and-backup.md)
