# Connectors and accessories

The XP8800 has four external interfaces: a **USB-C** port, a threaded side **SecureAudio** port, a top **SPI** connector, and the rear **XPand** pogo-pin accessory interface.

We know only some details of the side protocol, the top protocol, and the push-to-talk (PTT) protocol.

## USB-C

| Item | Value | Confidence |
|---|---|---|
| Controller | DWC3 at `a800000` | Unit |
| PHY | QUSB2 high-speed PHY at `c012000` | Unit |
| DisplayPort orientation pin | TLMM 58 (`mdss_dp_usbplug_cc`) | Stock |
| Power Delivery | PM660 `qpnp-pdphy` | Stock |
| Vendor `sonim_cptt` | "SONIM USB-C PTT" kernel module. The protocol is not known | Stock |

USB networking (RNDIS/NCM) and SSH operate in mainline.

If you bind the USB gadget while a host is connected, the phone can reset (the **attached-bind reset**). Refer to [Mainline Linux](mainline-linux.md).

## Side connector (SecureAudio)

| Item | Value | Confidence |
|---|---|---|
| UART | `c170000` (BLSP1 UART2) | Stock |
| TX / RX | TLMM 4 / TLMM 5 | Stock |
| Power enable | TLMM 61 | Stock |
| Stock behavior | The software switches the pins between GPIO and UART states. It registers a PTT button and an "xpand port" through the codec driver | Stock |
| Stock symbols | `side_con_register_ptt_btn`, `side_con_register_xpand_port`, `tavil_side_con_parse_dt` | Stock |

The side port combines power, serial, GPIO, and audio for remote speaker microphones (RSMs) and wired PTT accessories. Nobody has mapped its **pinout and protocol**.

## Top connector

| Item | Value | Confidence |
|---|---|---|
| Bus | SPI8 at `c1b8000` | Stock |
| Pins | TLMM 28–31 | Stock |
| Speed | About 1 MHz | Stock |
| Kernel binding | `spidev` (`rohm,dh2228fv`) | Stock |
| Power enable | TLMM 74 (the stock `top_con_pwr_en` state connects SPI8 to this pin) | Stock |

The top connector is a `spidev` in stock. Its **purpose and pinout are not known**.

## Rear XPand interface

The XPand port is the proprietary pogo-pin backpack interface of Sonim on the back of the phone. The side **SecureAudio** port is the threaded accessory connector. The two ports have no public pinout.

The `xpand_port` and `ptt-headphones` mixer paths of the stock software are possible signs of the function of the ports. It is possible that they give power, serial/SPI/GPIO, and audio to accessories such as RSMs.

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

- Pinout and protocol of the side connector, and the audio routing through the codec.
- Pinout and purpose of the top connector.
- Protocol of USB-C PTT (`sonim_cptt`).
- Electrical and mechanical interface of XPand.

## Related pages

- [Audio](audio.md)
- [Pin map](pin-map.md)
- [Mainline Linux](mainline-linux.md)
