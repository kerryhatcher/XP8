# Power and battery

Power management is handled by the **PM660** (charger, fuel gauge, PD PHY,
haptics) and **PM660L** (LEDs, flash, backlight). The battery is a user-
replaceable 4,950 mAh pack with an ID resistor, which is how the phone chooses
the correct charging profile.

## Charger and fuel gauge

| Item | Value | Confidence |
|---|---|---|
| Charger | PM660 SMB2 (`qcom,qpnp-smb2`) | Stock |
| Fuel gauge | PM660 FG Gen3 | Stock |
| USB Power Delivery | PM660 `qpnp-pdphy` | Stock |
| Mainline charger driver | `qcom_smbx` (`qcom,pm660-charger`) | Unit |
| Mainline fuel-gauge driver | Not in mainline; a fork (`pmi8998_fg`-style) works on the unit | Unit |

## Battery profile

| Item | Value |
|---|---|
| Profile name | `2917401_sonim_xp8vk_4950mah` |
| Nominal capacity | 4,950 mAh |
| ID resistor | 100 kΩ (measured ~100 kΩ on both usable current sources) |
| Float voltage | 4.40 V |
| Maximum charge current | 2.4 A |
| Fast-charge current | 2.45 A (profile) |
| USB input limit | 2.0 A |
| DC input limit | 2.0 A |
| Cutoff | 3.35 V |
| Termination | 200 mA |

## Haptics

| Item | Value |
|---|---|
| Actuator | LRA on PM660 |
| Block | PMIC peripheral `0xc000` |
| Drive | 2.3 V maximum, 800 mA limit, 4,255 µs period (~235 Hz), square wave |
| Mainline | No PM660 entry in `pm8xxx-vibrator`; a fork SPMI haptics driver runs on the unit |

Whether the LRA physically vibrates has not been confirmed by feel; the driver
plays effects and the PMIC reports busy.

## LEDs, flash, and backlight

| Function | PM660L block |
|---|---|
| RGB notification LED | `0xd000` |
| WLED backlight | `0xd800` |
| Flash + torch channels (×3) | `0xd300` |

**Verified on hardware:** torch channel 1 lights the rear LED; the RGB LED maps
as channel 1 = blue, 2 = green, 3 = red. Channels 2–3 and the strobe are
untested. The RGB, WLED, and flash functions are driven by `qcom-wled`,
`leds-qcom-flash`, and `leds-qcom-lpg` upstream.

## Power tree

```mermaid
flowchart TB
  USB["USB-C / pogo pins"] --> SMB2["PM660 SMB2 charger"]
  DC["DC input"] --> SMB2
  SMB2 --> BAT["4,950 mAh pack<br/>100 kΩ ID"]
  BAT --> FG["PM660 FG Gen3 fuel gauge"]
  SMB2 --> RAILS["PM660 / PM660L regulators"]
  RAILS --> SOC["SDM630"]
  RAILS --> PERIPH["Display · touch · storage · wireless"]
  PD["PM660 PD PHY"] --> SMB2
  HAP["PM660 LRA haptics 0xc000"] -.->|vibrate| BAT
  LED["PM660L RGB / WLED / flash"] -.->|indicators| SOC
```

## Verified behaviour and open items

Checked on the reference unit:

- Charger and fuel gauge register and report plausible values.
- Battery ID reads ~100 kΩ, matching the stock profile.
- Discharge under load: 100 % → 88 % over ~40 minutes at 0.78–0.80 A.
- Charging from a USB data port works at the port limit (~474 mA input, +350 mA
  into the battery with the display blanked).
- Suspend-to-idle works and wakes on an RTC alarm; deep SoC low-power states
  were **not** reached.

Open items:

1. Wall-charger and pogo-pin charging at full current.
2. **No CPU frequency scaling** — no SDM630 driver in the mainline baseline, so
   nothing can act on the thermal passive trips below the 110 °C critical
   shutdown. Idle-injection cooling can substitute for throttling but not for
   the power saving.
3. Deep sleep (who keeps the SoC awake).

## Related pages

- [Processor, PMICs, and memory](processor-and-memory.md)
- [Connectors and accessories](connectors.md)
- [Pin map](pin-map.md)
