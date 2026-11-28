# Wireless

The XP8800 combines a Qualcomm **WCN3990** Wi-Fi/Bluetooth combo (with its WLAN
MAC running on the modem Hexagon DSP) and a **SDR660** cellular transceiver.
The single most important fact about this platform is that **Wi-Fi depends on
the modem processor** — so even a Wi-Fi-only build must start the modem
firmware and the `rmtfs`/`pd-mapper`/`tqftpserv` userspace stack.

## WCN3990 (Wi-Fi + Bluetooth)

| Item | Value | Confidence |
|---|---|---|
| Part | Qualcomm WCN3990 | Stock |
| Bluetooth HCI | `uart@c1af000` (the only enabled high-speed UART) | Unit |
| Bluetooth driver | `hci_qca` | Unit |
| Bluetooth SoC version | `0x40020140`, ROM `0x0201` | Unit |
| Bluetooth firmware | `qca/crbtfw21.tlv` + `qca/crnv21.bin` | Unit |
| Wi-Fi driver | `ath10k_snoc` | Stock |
| Wi-Fi chip id / family | `0x140` / `0x4002` | Unit |
| Wi-Fi board id | `0xff` (unprogrammed → a calibration variant name must be chosen) | Unit |
| Wi-Fi firmware version | `WLAN.HL.1.0.1.c2-01187` | Unit |
| Supplies (stock) | PM660 L5 (0.85 V), L9 (1.8 V), L6 (1.3 V), L19 (3.3 V) | Stock |

The Bluetooth controller comes up under mainline `hci_qca`. Wi-Fi does not yet
run; the firmware answers, then the modem reports a WLAN runtime failure because
of the unprotected **aggre2 SMMU** (see below).

### Wi-Fi board file selection

The WCN3990 firmware needs a board-data file (`bdwlan.*` / `board-2.bin`) chosen
by QMI board ID. Because board id reads `0xff` on this unit, one of the 26
`bdwlan` candidates in the modem image must be selected (or the generic
`bdwlan.bin`). The candidates are all 19,152 bytes and represent 19 distinct
payloads by SHA-256. This selection is still open.

## The modem dependency

On SDM630, `ath10k_snoc` loads its WLAN MAC firmware (`wlanmdsp.mbn`) onto the
**modem Hexagon QDSP6** (`qcom_q6v5_mss`). That means Wi-Fi needs:

- `qcom_q6v5_mss` (modem remoteproc) and the SoC `mss` node
- `qrtr`, `pd-mapper`, and `tqftpserv`
- **`rmtfs`**, which serves the EFS/NV partitions (`modemst1`, `modemst2`,
  `fsg`) over QMI

```mermaid
flowchart LR
  WLAN["ath10k_snoc"] -->|loads wlanmdsp.mbn| MSS["Modem Hexagon (qcom_q6v5_mss)"]
  MSS --> QRTR["qrtr / QMI"]
  QRTR --> RMTFS["rmtfs"]
  QRTR --> PD["pd-mapper"]
  QRTR --> TQ["tqftpserv"]
  RMTFS -->|reads| NV["modemst1 · modemst2 · fsg"]
  MSS --> RF["SDR660 transceiver"]
```

> **Safety:** `rmtfs` must run **read-only** during bring-up. Pass `-r` always,
> ideally `rmtfs -r -o /run/rmtfs-copy` against isolated tmpfs copies (without
> `-P`), or `rmtfs -r -P -s`. It must never open a live eMMC NV partition for
> writing. See [NV partitions and backup](nv-partitions-and-backup.md).

## Cellular — SDR660

| Item | Value | Confidence |
|---|---|---|
| Transceiver | Qualcomm SDR660 | Stock |
| Owner | Modem processor | Stock |
| Modem firmware | `mba.mbn` + `modem.mdt` (+ segments) | Stock |
| Front-end parts | Not identified; not needed for mainline | — |

The modem processor boots under mainline with this unit's `mba.mbn` and
`modem.mdt`. **Cellular voice, SMS, and data are considered broken** across
mainline SDM630/660 devices (ModemManager/oFono, `ipa`, and voice-audio UCM);
they are a separate, later concern from Wi-Fi.

## The aggre2 SMMU blocker

Wi-Fi's bus master sits behind the **aggre2 SMMU** at `iommu@16c0000` (stream
IDs `0x1a00`, `0x1a01`). The boot firmware leaves it enabled with unmatched
streams faulting:

| Register | Value |
|---|---|
| `sCR0` | `0x00200626` |
| `ID0` | `0x48017a06` |
| `ID1` | `0x4000800b` |
| `SMR0` | `0` |
| `S2CR0` | `0x000200ff` (fault) |

Reading offset `0x10` (auxiliary control) from a running system hangs the phone,
and the mainline `arm-smmu` driver hangs the kernel when it probes this block —
some registers are protected by the hypervisor or TrustZone. Portable registers
include `0x00`, `0x04`, `0x20`, `0x24`, `0x800`, `0xc00`. The stock tree marks
this SMMU `qcom,skip-init`, which fits the observation.

| Observation | Detail |
|---|---|
| Wi-Fi with SMMU off | Firmware answers, then crashes ~2.5 s later (`EX:wlan_process:1:WLAN RT`) |
| Wi-Fi with SMMU on | Kernel hangs before console during probe |
| Readable registers | `0x00`, `0x04`, `0x20`, `0x24`, `0x800`, `0xc00` |
| Fatal register | `0x10` (auxiliary control) |
| Clock | Owned by the a2noc interconnect provider; holding it does **not** fix the hang |

Solving Wi-Fi therefore requires teaching the mainline SMMU driver to skip the
protected accesses for this block.

## Wireless memory reservations

The stock device tree reserves fixed DRAM regions for the modem/WLAN path. See
[Memory map](memory-map.md) for the full table (`rmtfs` `0x85e00000`, modem
`0x8ac00000`, ADSP `0x92a00000`, and so on).

## Related pages

- [Memory map](memory-map.md)
- [Mainline Linux](mainline-linux.md)
- [NV partitions and backup](nv-partitions-and-backup.md)
