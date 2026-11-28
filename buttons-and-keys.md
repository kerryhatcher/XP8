# Buttons and keys

The XP8800 has **nine physical keys**. Most are ordinary active-low GPIO keys,
but power and volume-down come from the PM660 PMIC (PON block), and volume-up
from a PM660L GPIO. The dedicated **PTT** and **SOS** keys are the reason the
device is interesting as a field handheld.

## Key map

| Key | Source | Polarity | Linux code (name) |
|---|---|---|---|
| Power | PM660 PON `pwrkey` | — | `0x74` (`KEY_POWER`) |
| Volume down | PM660 PON `resin` | — | `0x72` (`KEY_VOLUMEDOWN`) |
| Volume up | PM660L GPIO 7 | Active low | `0x73` (`KEY_VOLUMEUP`) |
| Home | PM660 GPIO 11 | Active low | `0xac` (`KEY_HOME`) |
| App switch / Menu | TLMM 40 | Active low | `0x244` (`KEY_ALL_APPLICATIONS`) |
| Back | TLMM 64 | Active low | `0x9e` (`KEY_BACK`) |
| SOS | TLMM 75 | Active low | `0x94` (`KEY_PROG1`, decimal 148) |
| PTT | TLMM 76 | Active low | `0x95` (`KEY_PROG2`, decimal 149) |
| Camera / programmable | TLMM 113 | Active low | `0xd4` (`KEY_CAMERA`; stock uses `0x2fe`) |

All nine were verified in `evtest` on the reference unit, producing one press
and one release each. The stock camera code `0x2fe` is a vendor value that maps
to `KEY_CAMERA` (`0xd4`) in Linux.

> **Volume keys are inverted relative to Sony SDM630 phones.** On the XP8,
> volume-up is a PM660L GPIO and volume-down is the PMIC `resin` input. Device
> trees copied from Sony Xperia XA2 (`sony-pioneer`) will have these swapped.

## Key assignments

```mermaid
flowchart TB
  subgraph PMIC["PM660 / PM660L"]
    PWR["Power — PON pwrkey — KEY_POWER 0x74"]
    VOLD["Volume down — PON resin — KEY_VOLUMEDOWN 0x72"]
    VOLU["Volume up — PM660L GPIO 7 — KEY_VOLUMEUP 0x73"]
    HOME["Home — PM660 GPIO 11 — KEY_HOME 0xac"]
  end
  subgraph TLMM["TLMM GPIO keys (active low)"]
    MENU["App switch — TLMM 40 — KEY_ALL_APPLICATIONS 0x244"]
    BACK["Back — TLMM 64 — KEY_BACK 0x9e"]
    SOS["SOS — TLMM 75 — KEY_PROG1 0x94"]
    PTT["PTT — TLMM 76 — KEY_PROG2 0x95"]
    CAM["Camera — TLMM 113 — KEY_CAMERA 0xd4"]
  end
```

## PTT and SOS semantics

Both are plain GPIO keys at the hardware level; the meaning is entirely up to
software:

- **PTT** is used as a momentary (hold-to-talk) control. A daemon typically
  reads `KEY_PROG2` and publishes press/release events.
- **SOS** is usually a *guarded* action — for example, require a hold of a few
  seconds before arming and releasing. What SOS actually *does* (call, message,
  beacon) is a policy decision, not a hardware one.

## Related pages

- [Pin map](pin-map.md)
- [Power and battery](power-and-battery.md)
- [Mainline Linux](mainline-linux.md)
