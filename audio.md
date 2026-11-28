# Audio

The XP8800's audio path is a Qualcomm **WCD934x "Tavil"** codec on SLIMbus,
feeding **two NXP TFA9890** Class-D speaker amplifiers over I²C and a tertiary
MI2S link. The side **SecureAudio** connector and the rear **XPand** interface
share this path for remote speaker microphones and accessories.

## Codec — WCD934x

| Item | Value | Confidence |
|---|---|---|
| Part | Qualcomm WCD934x ("Tavil") | Stock |
| Bus | SLIMbus | Stock |
| Sound card name | `sdm660-tavil-snd-card` | Stock |
| Variant | WCD9340 vs WCD9341 not yet distinguished | — |
| Stock driver | Enabled as `SND_SOC_WCD934X` only; internal `sdm660-snd-card` disabled | Stock |
| Companion | `wcd-spi-v2` node on SPI; WSA881x SoundWire amplifier nodes are reference leftovers | Stock |

The codec carries the microphones, headset, and voice path. Mainline has a
`wcd934x` driver, but it needs the ADSP and SLIMbus to be up first, so it is a
later bring-up milestone than the speaker amplifiers.

## Speaker amplifiers — 2× TFA9890

| Item | Value | Confidence |
|---|---|---|
| Part | Two NXP TFA9890 (revision register `0x0080`) | Unit |
| Bus | I²C `c176000` (TLMM 6 / 7) | Unit |
| Addresses | `0x34` and `0x35` | Unit |
| Reset | TLMM 12, active high | Unit |
| Interrupt | TLMM 21 | Stock |
| Audio feed | Tertiary MI2S | Stock |
| Tuning file | `/vendor/firmware/tfa98xx.cnt`, patch `TFA9890_N1C3_2_1_1` | Stock |
| Mainline driver | `tfa989x` (`nxp,tfa9890`) | Unit |

Both chips return the TFA9890 revision value `0x0080` over I²C when reset
(TLMM 12) is low. Under mainline, a sound card routing MultiMedia1 to the
tertiary MI2S plays a tone through both amplifiers. The tertiary MI2S pins are
**LPI GPIO 4–7** (clock, word select, data 0, data 1; playback data on line 1).

The TFA9890 has on-board DSP for speaker protection. Without the vendor tuning
file, output is functional but not calibrated for the XP8's enclosure.

## Signal path

```mermaid
flowchart LR
  ADSP["ADSP audio"] --> SLIM["SLIMbus"]
  SLIM --> CODEC["WCD934x Tavil codec"]
  AP["Application processor"] -->|Tertiary MI2S<br/>LPI GPIO 4-7| AMP["2x TFA9890<br/>I2C c176000 @0x34/0x35"]
  CODEC --> AMP
  AMP --> SPK["Dual front speakers"]
  BT["WCN3990 SLIMbus slave"] --> CODEC
  SIDE["Side SecureAudio / XPand connector"] --> CODEC
```

## Accessory and Bluetooth audio

- **Bluetooth audio** uses the WCN3990 as a SLIMbus slave.
- **Accessory audio** defines `ptt-headphones` mixer paths in
  `mixer_paths_tavil.xml` for the side connector, and the WSA881x nodes are
  reference-design leftovers.
- **Modem voice-call routing** (modem DSP → SLIMbus → WCD934x → speaker/mic) is
  a separate, non-trivial ALSA UCM configuration and is not part of basic audio
  bring-up.

## Related pages

- [Connectors and accessories](connectors.md)
- [Wireless](wireless.md)
- [Mainline Linux](mainline-linux.md)
