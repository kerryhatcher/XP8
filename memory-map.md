# Memory map

The stock firmware expects a set of **fixed DRAM reservations** for firmware
that runs on the modem, ADSP, WLAN, and video processors, plus the boot
loader's splash framebuffer. A custom device tree must reproduce these or the
relevant processor will read or write the wrong memory.

## Fixed reservations

| Region | Address | Size | Purpose |
|---|---|---|---|
| WLAN guard | `0x85600000` | 1 MiB | Guard around the WLAN MSA |
| WLAN MSA | `0x85700000` | 1 MiB | WLAN memory-sharing area |
| `rmtfs` | `0x85e00000` | 2 MiB | Shared memory for the `rmtfs` QMI service |
| Modem | `0x8ac00000` | 126 MiB | Modem Hexagon firmware/memory |
| ADSP | `0x92a00000` | 30 MiB | ADSP (audio/sensor) Hexagon memory |
| MBA | `0x94800000` | 2 MiB | Modem boot authenticator |
| Splash framebuffer | `0x9d400000` | `0x023ff000` (~36 MiB) | Boot-loader initialized 1080p framebuffer, `no-map` |
| Venus | Dynamic | 8 MiB | Video decoder pool |

All fixed reservations sit between `0x85600000` and `0x9f800000`.

## DRAM banks

| Bank | Base | Size |
|---|---|---|
| 0 | `0x80000000` | 2 GiB |
| 1 | `0x100000000` | ~2 GiB (`0x7e4c0000`) |

High-memory (bank 1) is where a boot loader typically allocates kernel,
ramdisk, and device-tree buffers. For example, U-Boot on this class of device
commonly loads the kernel around `0x174a00000`, the ramdisk around
`0x16ca00000`, and the FDT around `0x161000000`.

## GPU zap-shader region

The stock `a508_zap` loader node does **not** declare a fixed memory region —
stock allocates it dynamically. A common workaround is to reserve ~56 KiB for
the zap shader. On the reference unit, `0xfe49c000` (56 KiB) is ordinary RAM,
outside every fixed stock reservation, and larger than the zap image's single
5,204-byte loadable segment. TrustZone accepts the image placed there.

## Layout

![Scale diagram of the XP8800 fixed DRAM reservations, from 0x85600000 to 0x9f800000](diagrams/memory-map.svg)

```mermaid
flowchart TB
  subgraph DRAM["Physical DRAM"]
    direction TB
    B0["Bank 0 @0x80000000 — 2 GiB"]
    B1["Bank 1 @0x100000000 — ~2 GiB"]
  end
  subgraph FIXED["Fixed reservations (stock)"]
    WLAN["0x85600000 WLAN guard 1 MiB"]
    MSA["0x85700000 WLAN MSA 1 MiB"]
    RMTFS["0x85e00000 rmtfs 2 MiB"]
    MODEM["0x8ac00000 Modem 126 MiB"]
    ADSP["0x92a00000 ADSP 30 MiB"]
    MBA["0x94800000 MBA 2 MiB"]
    SPLASH["0x9d400000 Splash framebuffer ~36 MiB"]
  end
  B0 --- FIXED
  B1 -.->|boot loader buffers| BOOTBUF["kernel / ramdisk / FDT"]
  B0 -.->|zap shader| ZAP["0xfe49c000 — 56 KiB (Sony-derived)"]
```

## Why this matters for porting

- The `rmtfs`, modem, ADSP, and MBA regions must match the stock values exactly,
  because the Hypervisor/TrustZone firmware and the DSPs are told about them
  out-of-band. Get them wrong and firmware will corrupt unrelated memory.
- The splash framebuffer is handed to Linux by the boot loader. `simpledrm` can
  drive it for early console output before the native display controller is up.
- The zap-shader reservation is only needed once the Adreno GPU is enabled;
  without it the GPU cannot leave TrustZone secure mode.

## Related pages

- [Wireless](wireless.md) · [Sensors](sensors.md) · [Display](display.md)
- [Boot chain](boot-chain.md)
