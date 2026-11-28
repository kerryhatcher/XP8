# Connectors and accessories

The XP8800 exposes four external interfaces: a **USB-C** port, a threaded side
**SecureAudio** port, a top **SPI** connector, and the rear **XPand**
pogo-pin accessory interface. The side, top, and PTT protocol details are only
partly reverse-engineered.

## USB-C

| Item | Value | Confidence |
|---|---|---|
| Controller | DWC3 at `a800000` | Unit |
| PHY | QUSB2 high-speed PHY at `c012000` | Unit |
| DisplayPort orientation pin | TLMM 58 (`mdss_dp_usbplug_cc`) | Stock |
| Power Delivery | PM660 `qpnp-pdphy` | Stock |
| Vendor `sonim_cptt` | "SONIM USB-C PTT" kernel module; protocol unknown | Stock |

USB networking (RNDIS/NCM) and SSH work under mainline. Note the **attached-bind
reset**: binding the USB gadget while a host is attached can reset the phone.
See [Mainline Linux](mainline-linux.md).

## Side connector (SecureAudio)

| Item | Value | Confidence |
|---|---|---|
| UART | `c170000` (BLSP1 UART2) | Stock |
| TX / RX | TLMM 4 / TLMM 5 | Stock |
| Power enable | TLMM 61 | Stock |
| Stock behaviour | Pins are switched between GPIO and UART states; registers a PTT button and an "xpand port" via the codec driver | Stock |
| Stock symbols | `side_con_register_ptt_btn`, `side_con_register_xpand_port`, `tavil_side_con_parse_dt` | Stock |

The side port combines power, serial, GPIO, and audio for remote speaker
microphones (RSMs) and wired PTT accessories. Its **pinout and protocol are
not yet mapped**.

## Top connector

| Item | Value | Confidence |
|---|---|---|
| Bus | SPI8 at `c1b8000` | Stock |
| Pins | TLMM 28–31 | Stock |
| Speed | ~1 MHz | Stock |
| Kernel binding | `spidev` (`rohm,dh2228fv`) | Stock |
| Power enable | TLMM 74 (the stock `top_con_pwr_en` state ties SPI8 to this pin) | Stock |

The top connector is exposed as `spidev` under stock. Its **purpose and pinout
are unknown**.

## Rear XPand interface

The XPand port is Sonim's proprietary pogo-pin backpack interface on the back of
the phone; the side **SecureAudio** port is the threaded accessory connector.
Neither has a public pinout. The stock software's `xpand_port` and
`ptt-headphones` mixer paths suggest they carry power, serial/SPI/GPIO, and
audio to accessories such as RSMs.

## Interface map

```mermaid
flowchart TB
  subgraph Phone["XP8800"]
    AP["SDM630 application processor"]
    AP --> USBCTRL["DWC3 a800000 + QUSB2 c012000"]
    AP --> SIDEC["UART c170000<br/>TX TLMM4 · RX TLMM5 · pwr TLMM61"]
    AP --> TOPC["SPI8 c1b8000<br/>TLMM28-31 · pwr TLMM74"]
    AP --> XPP["XPand port<br/>power + serial + GPIO + audio"]
  end
  USBCTRL --> USBC["USB-C<br/>data · PD · DP alt-mode · USB-C PTT"]
  SIDEC --> SIDE["SecureAudio threaded port<br/>RSM / wired PTT"]
  TOPC --> TOP["Top SPI connector"]
  XPP --> XP["Rear pogo-pin backpack"]
```

## Open items

- Side-connector pinout and protocol; audio routing through the codec.
- Top-connector pinout and purpose.
- USB-C PTT (`sonim_cptt`) protocol.
- XPand electrical and mechanical interface.

## Related pages

- [Audio](audio.md)
- [Pin map](pin-map.md)
- [Mainline Linux](mainline-linux.md)
