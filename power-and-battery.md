# Power and battery

The PM660 contains the charger, the fuel gauge, the PD PHY, and the haptics. The PM660L contains the LEDs, the flash, and the backlight.

The user can replace the battery pack. The market rating of the pack is 4,900 mAh (part BAT-04900-01S). The stock software profile `2917401_sonim_xp8vk_4950mah` gives 4,950 mAh.

The pack has an ID resistor. The phone uses the ID resistor to select the correct charging profile.

## Charger and fuel gauge

| Item | Value | Confidence |
|---|---|---|
| Charger | PM660 SMB2 (`qcom,qpnp-smb2`) | Stock |
| Fuel gauge | PM660 FG Gen3 | Stock |
| USB Power Delivery | PM660 `qpnp-pdphy` | Stock |
| Mainline charger driver | `qcom_smbx` (`qcom,pm660-charger`) | Unit |
| Mainline fuel-gauge driver | Not in mainline. A fork (`pmi8998_fg`-style) operates on the unit | Unit |

## Battery profile

| Item | Value |
|---|---|
| Market rating | 4,900 mAh (part BAT-04900-01S) |
| Profile name | `2917401_sonim_xp8vk_4950mah` |
| Nominal capacity | 4,950 mAh (stock software profile) |
| ID resistor | 100 kΩ (measured about 100 kΩ on two usable current sources) |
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
| Drive | 2.3 V maximum, 800 mA limit, 4,255 µs period (about 235 Hz), square wave |
| Mainline | Upstream `qcom-pmi8998-haptics` (Linux 7.3+); verified on hardware with the 7.2.15 fork SPMI haptics driver |

Mechanical vibration is verified by the on-board IMU: two 2.5 s rumble commands raised three-axis acceleration variation to 0.389 m/s² (quiet baseline 0.017–0.030 m/s²). Subjective feel has not been recorded.

## LEDs, flash, and backlight

| Function | PM660L block |
|---|---|
| RGB notification LED | `0xd000` |
| WLED backlight | `0xd800` |
| Flash and torch channels (×3) | `0xd300` |

**Verified on hardware:** torch channel 1 turns on the rear LED, and two 100 mA, 200 ms timed flash strobes on channel 1 produced verified optical pulses. Channels 2 and 3 accepted identical commands with no visible synchronized light pulse. The RGB LED maps as channel 1 = blue, 2 = green, 3 = red.

Upstream, `qcom-wled`, `leds-qcom-flash`, and `leds-qcom-lpg` control the RGB, WLED, and flash functions.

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

## Verified behavior and open items

These results come from the reference unit:

- The charger and the fuel gauge register. Their values look correct.
- The battery ID reads about 100 kΩ. This agrees with the stock profile.
- Discharge test with a load: the battery goes from 100 % to 88 % in about 40 minutes at 0.78–0.80 A.
- Charging from a USB data port operates at the port limit. The input is about 474 mA and +350 mA goes into the battery, with the display off.
- Suspend-to-idle operates and wakes on an RTC alarm. On a separate PSCI OS-initiated (OSI) test tree, both CPU clusters requested L2 retention in one RTC suspend cycle, though deep SoC low-power states were not entered.
- Passive thermal cooling operates via `cpuidle_cooling` idle injection mapped to the 70 °C thermal trips (critical shutdown remains 110 °C).

Open items:

1. Charge at full current from a wall charger and from the pogo pins.
2. **CPU frequency scaling (DVFS).** No SDM630 cpufreq driver is active yet (`qcom-cpr3` fused voltage corners are verified on hardware; full OSM attachment is open). Idle-injection cooling handles passive thermal limits in the meantime.
3. Deep sleep (find what keeps the SoC from entering deep low-power states).

## Related pages

- [Processor, PMICs, and memory](processor-and-memory.md)
- [Connectors and accessories](connectors.md)
- [Pin map](pin-map.md)
