# Audio

The audio path has a Qualcomm **WCD9341 "Tavil"** codec on SLIMbus. It also has **two NXP TFA9890** Class-D speaker amplifiers on I²C and on a tertiary MI2S link.

The side **SecureAudio** connector (which stock audio mixer paths also reference alongside **XPand**) carries audio for remote speaker microphones and accessories.

## Codec: WCD9341

| Item | Value | Confidence |
|---|---|---|
| Part | Qualcomm WCD9341 v1.1 ("Tavil", `slim217,250`) | Unit |
| Chip ID | Major `0x108`, minor `0x1` | Unit |
| Bus | SLIMbus `151c0000` (enumerated at `LA: 0xcf`) | Unit |
| Reset pin | LPI GPIO 24, active high | Unit |
| Reference clock | `RPM_SMD_LN_BB_CLK2` (9.6 MHz) | Unit |
| Sound card name | `sdm660-tavil-snd-card` | Stock |
| Stock driver | Only `SND_SOC_WCD934X` is on. The internal `sdm660-snd-card` is off | Stock |
| Companion | `wcd-spi-v2` node on SPI. The WSA881x SoundWire amplifier nodes are reference-design leftovers | Stock |

The codec connects to the microphones, the headset, and the voice path.

Mainline `wcd934x` enumerates the codec on the reference unit after ADSP and SLIMbus start. It reads chip ID `0x108` minor `0x1` (`WCD9341 v1.1`), registers `gpiochip4` (`wcd934x-gpio`) and `snd_soc_wcd934x`, and passes post-autosuspend SLIMbus regmap reads. Reliable bring-up on mainline required:

- active-high sleepable reset GPIO handling on `lpi_tlmm` 24
- releasing regulator votes on deferred probe
- restoring `NGD_INT_EN` and `NGD_RX_MSGQ_CFG` when the Qualcomm SLIMbus NGD resumes from runtime suspend

Analog microphone and headset DAI routing remain open.

## Speaker amplifiers: 2× TFA9890

| Item | Value | Confidence |
|---|---|---|
| Part | Two NXP TFA9890 (revision register `0x0080`) | Unit |
| Bus | I²C `c176000` (TLMM 6 / 7) | Unit |
| Addresses | `0x34` and `0x35` | Unit |
| Reset | TLMM 12, active high | Unit |
| Interrupt | TLMM 21 | Stock |
| Audio feed | Tertiary MI2S | Unit |
| Tuning file | `/vendor/firmware/tfa98xx.cnt`, patch `TFA9890_N1C3_2_1_1` | Stock |
| Mainline driver | `tfa989x` (`nxp,tfa9890`) | Unit |

Each chip sends the TFA9890 revision value `0x0080` on I²C when reset (TLMM 12) is low.

In mainline, a sound card that routes MultiMedia1 to the tertiary MI2S sends a tone to the two amplifiers. The tertiary MI2S pins are **LPI GPIO 4–7** (clock, word select, data 0, data 1). Playback data uses line 1.

The TFA9890 has an on-board DSP for speaker protection. Without the vendor tuning file, the output operates but is not calibrated for the XP8 enclosure.

## Signal path

```mermaid
flowchart LR
  ADSP["ADSP audio"] --> SLIM["SLIMbus"]
  SLIM --> CODEC["WCD9341 Tavil codec"]
  AP["Application processor"] -->|Tertiary MI2S<br/>LPI GPIO 4-7| AMP["2x TFA9890<br/>I2C c176000 @0x34/0x35"]
  CODEC --> AMP
  AMP --> SPK["Dual front speakers"]
  BT["WCN3990 SLIMbus slave (BT/FM)"] --> CODEC
  SIDE["Side SecureAudio / XPand connector"] --> CODEC
```

## Accessory, Bluetooth, and FM audio

- **Bluetooth and FM audio** use the WCN3990 as a SLIMbus slave (`qcom,btfmslim_slave` on `slim@15240000`). Stock `mixer_paths_tavil.xml` defines `play-fm` and `capture-fm` paths for the WCN3990 FM receiver.
- **Accessory audio** defines `ptt-headphones` mixer paths in `mixer_paths_tavil.xml` for the side connector. The WSA881x nodes are reference-design leftovers.
- **Modem voice-call routing** (modem DSP → SLIMbus → WCD9341 → speaker/mic) uses a different ALSA UCM configuration that is not simple. It is not part of basic audio bring-up.

## Related pages

- [Connectors and accessories](connectors.md)
- [Wireless](wireless.md)
- [Mainline Linux](mainline-linux.md)
