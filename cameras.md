# Cameras

The XP8800 has a 12 MP rear camera and an 8 MP front camera. Both cameras use OmniVision sensors and have been verified delivering packed RAW10 frames through `camss` on mainline Linux.

## Camera modules

| Item | Rear | Front |
|---|---|---|
| Sensor | OmniVision OV12A10 (12 MP), live chip ID `0x5612` (**Unit**) | OmniVision OV8856 (8 MP), live chip ID `0x00885a` (**Unit**) |
| Bayer order | `BGGR` (`SBGGR10`, **Unit**) | `GRBG` (`SGRBG10`, **Unit**) |
| Module | Sunny, `GT24P64A` EEPROM at CCI 0 `0x50` (**Unit**) | `ov_8856` EEPROM (**Stock**) |
| Focus | `raa3015` autofocus actuator (protocol unverified) | Fixed |
| Flash | PM660L flash LEDs (channel 1 torch and strobe verified) | None |
| MIPI CSI slot / CSID | Slot 0, CSID 0 | Slot 2, CSID 2 |
| Lanes | Four (`LaneMask 0x1F`, `LaneAssign 0x4320`, **Unit**) | Two (sensor programmed to `0x3018 = 0x32`, **Unit**) |
| Clocks and GPIOs | MCLK0, reset TLMM 46 (active low), `CAM_VAF0` TLMM 50 | MCLK1 (TLMM 33), reset TLMM 47 (active low), standby TLMM 49 |
| Mount angle | 90° | 270° |
| Lens | 3.83 mm, f/2.2 | 2.56 mm, f/2.2 |
| Stock library | `libmmcamera_ov12a10.so`, `libactuator_raa3015.so`, `libmmcamera_sunny_gt24p64a_ov12a10_eeprom.so` | `libmmcamera_ov8856.so` |

### Front lane count and power sequence

In stock `camera_config.xml`, the front module lists lane mask `0x1f` and assignment `0x4320`, which describes all available lane positions rather than the active lane count. The matching `ov8856` library writes `0x32` (two lanes) to register `0x3018`, matching `ov8856_2lane` (`ov8856_4lane` writes `0x72`).

The front sensor power sequence drives standby (TLMM 49) low and then high after reset (TLMM 47) rises.

### Rear module variants, EEPROM, and autofocus

Stock firmware lists three rear module combinations in camera slot 0: `GT24P64A` + `RAA3015`, `GT24P64B` + `LC898217XH`, and `GT24P64C` + `BILU`. The three sensor libraries match register `0x0005` against `0x0000`, `0x0200`, and `0x0300` respectively. On the reference unit, the Sunny module EEPROM at CCI master 0 address `0x50` returned `0x0000` at address `0x0005`, confirming the **A** configuration (`GT24P64A` + `RAA3015`).

The EEPROM focus calibration is valid when byte `0x11` equals `1`. The stock formatter reads big-endian signed 16-bit macro and infinity codes at `0x12` and `0x14`, scales them by `1.06` and `0.87`, and truncates to integers.

The rear actuator references CCI master 0, with `cam_vaf` supplied by PM660L BOB and TLMM 50 labeled `CAM_VAF0`. The shipped Sunny actuator library contains `0x48` after its name field (which would be 7-bit I²C address `0x24`), but the actuator address, protocol, and lens travel remain unverified.

## Signal path

```mermaid
flowchart LR
  subgraph Sensors["Camera sensors"]
    REAR["OV12A10 rear<br/>Sunny GT24P64A EEPROM + raa3015 AF"]
    FRONT["OV8856 front<br/>ov_8856 EEPROM"]
  end
  REAR -->|Slot 0 / CSID 0, 4 lanes| CAMSS["SDM630 CAMSS / ISP"]
  FRONT -->|Slot 2 / CSID 2, 2 lanes| CAMSS
  CAMSS --> AP["Application processor"]
  FLASH["PM660L flash LEDs"] --> REAR
  CCI["CCI bus"] --> REAR
  CCI --> FRONT
```

## Laser range-finder leftover

The stock device tree contains an `st,stmvl53l0` laser-ranging node at CCI address `0x29`, with IRQ TLMM 45 and enable TLMM 42.

The **NFC firmware and VEN lines** use the same two pins. The stock kernel has no VL53L0 driver. The node is an **unpopulated reference-design leftover** (this is an assumption).

## Mainline status

| Sensor | Driver | Status |
|---|---|---|
| OV8856 (front) | `ov8856` (`ovti,ov8856`) | Works on the unit (2 lanes, `1640×1232` and `3280×2464` RAW10, `GRBG` verified) |
| OV12A10 (rear) | Local `ov12a10` driver (none in upstream mainline) | Works on the unit (4 lanes, all 5 modes `1280×720` to `4096×3072` RAW10, `BGGR` color bars and optical response verified) |

Mainline capture through `camss` on SDM630 requires:

- CSI PHY clock at 320 MHz and SDM660/SDM630 CAMSS fixes for ISPIF allocation, optional subsystem top power-domain cleanup, and CSID-to-VFE routing
- active-low standby control on TLMM 49 for `ov8856` (stock uses a 24 MHz clock while upstream `ov8856` expects 19.2 MHz)
- wiring and verifying the rear VCM autofocus actuator (still open)

## Related pages

- [Mainline Linux](mainline-linux.md)
- [Pin map](pin-map.md)
