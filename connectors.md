# Connectors and accessories

The XP8800 has three external data and accessory interfaces: a **USB-C** port, a threaded side **SecureAudio** port, and a top **XPand** pogo-pin SPI connector. (The bottom pogo pins are for dock charging; see [Power and battery](power-and-battery.md).)

We know the SoC buses for the side and top ports, but physical pinouts, rail limits, and Sonim's accessory and push-to-talk (PTT) protocols remain open.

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

## Top connector (XPand interface)

| Item | Value | Confidence |
|---|---|---|
| Bus | SPI8 at `c1b8000` | Stock |
| Pins | TLMM 28–31 (CS0) | Stock |
| Speed | About 1 MHz | Stock |
| Kernel binding | `spidev` (`rohm,dh2228fv`) | Stock |
| Power enable | TLMM 74 (the stock `top_con_pwr_en` state connects SPI8 to this pin) | Stock |

The top connector is Sonim's proprietary **XPand** pogo-pin accessory interface. Physical pinout, rail voltage and current limits, and Sonim's accessory protocol remain open.

- **Mechanical mounting:** Protected by a removable rubber dust cover with no threaded screw holes next to the pads (unlike the side SecureAudio port). Official XPand hats and backpacks—such as the 900 MHz ISM/LoRa **XPand Direct Mode** module—use a two-piece wrap-around top cap (front and back housing) with **two captive retaining screws on the sides** that clamp around the XP8's upper frame and shoulders to compress the perimeter seal and pogo pins.
- **Availability and compatibility:** Sonim does not publish an official pinout, electrical specification, or mechanical drawing. The dedicated XPand expansion interface is specific to the XP8/XP5s generation; newer 5G models (XP10, XP5plus, XP Pro) kept USB-C and (on XP10/XP5plus) SecureAudio, but dropped the separate XPand modular port.
- **Reference photos and manuals:** FCC filings for Sonim's XPand Direct Mode modules—**`WYPACX04G`** (`ACX04G`, <https://fccid.io/WYPACX04G>) and **`WYPACX03G`** (`ACX03G`, <https://fccid.io/WYPACX03G>)—contain external photos, internal photos (PCB and pogo-pin block), and user-manual mounting instructions.
- **Custom Linux accessories:** Because the SoC buses (`SPI8` on TLMM 28–31 with power enable TLMM 74 on top; `UART2` on TLMM 4/5 with power enable TLMM 61 on the side) are known, a custom accessory does not need Sonim's proprietary protocol once the external pogo pads and switched power rails are mapped on the bench.

Stock audio mixer paths (`xpand_port` and `ptt-headphones`) and codec symbols (`side_con_register_xpand_port`) also reference the XPand name alongside the side SecureAudio port.

## Interface map

```mermaid
flowchart TB
  subgraph Phone["XP8800"]
    AP["SDM630 application processor"]
    AP --> USBCTRL["DWC3 a800000 + QUSB2 c012000"]
    AP --> SIDEC["UART c170000<br/>TX TLMM4 · RX TLMM5 · pwr TLMM61"]
    AP --> TOPC["SPI8 c1b8000<br/>TLMM28-31 · pwr TLMM74"]
  end
  USBCTRL --> USBC["USB-C<br/>data · PD · DP alt-mode · USB-C PTT"]
  SIDEC --> SIDE["Side SecureAudio threaded port<br/>RSM / wired PTT"]
  TOPC --> TOP["Top XPand pogo-pin connector<br/>SPI + switched power"]
```

## Open items

- Pinout and protocol of the side SecureAudio connector, and its audio routing through the codec.
- Physical pinout, rail voltage/current limits, and Sonim's protocol for the top XPand connector.
- Protocol of USB-C PTT (`sonim_cptt`).

## Related pages

- [Audio](audio.md)
- [Pin map](pin-map.md)
- [Mainline Linux](mainline-linux.md)
