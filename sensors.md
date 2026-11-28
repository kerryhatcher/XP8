# Sensors

The XP8800's motion, environmental, and proximity sensors are **not** on the
application processor's I²C/SPI buses. They hang off the **ADSP sensor core
(SSC)**, which means a Linux IIO driver on the application processor cannot reach
them unless those buses are re-homed. Identities come from
`/vendor/etc/sensors/sensor_def_sonim.conf` and driver UUIDs found in the ADSP
image (**Stock**).

## Sensor inventory

| Sensor | Part | Bus | Interrupt | Confidence |
|---|---|---|---|---|
| Accelerometer + gyroscope (IMU) | ST LSM6DS3 **or** Bosch BMI160 (config names both) | SSC SPI, CS 0 | SSC GPIO 68 | Stock |
| Magnetometer | AKM AK09915 | SSC SPI, CS 1 | SSC GPIO 70 | Stock |
| Proximity + ambient light | Sensortek STK3420 | SSC I²C bus 3, `0x58`, 2.8 V | SSC GPIO 71 | Stock |
| Barometer | ST LPS22HB | SSC I²C bus 3, `0x5C` | SSC GPIO 73 | Stock |
| Hall switch | Generic hall-effect | SSC GPIO (`hall_int_n`) | — | Stock |

Which IMU is actually fitted (LSM6DS3 vs BMI160) is still open; the config
comment names both and the ADSP image contains `lsm6ds3`, `lsm6dsm`, and
`bmi160` strings. Reading `WHO_AM_I` during bring-up would settle it.

## Stock axis map

| Sensor | X | Y | Z |
|---|---|---|---|
| Accelerometer | +1 | +2 | +3 |
| Gyroscope | +1 | +2 | +3 |
| Magnetometer | −1 | −2 | +3 |

## Architecture

```mermaid
flowchart TB
  subgraph SSC["ADSP sensor core (SSC)"]
    IMU["IMU — LSM6DS3/BMI160<br/>SPI CS0 — GPIO 68"]
    MAG["AK09915 magnetometer<br/>SPI CS1 — GPIO 70"]
    LIGHT["STK3420 prox/light<br/>I2C3 @0x58 — GPIO 71"]
    BARO["LPS22HB barometer<br/>I2C3 @0x5C — GPIO 73"]
    HALL["Hall switch — hall_int_n"]
  end
  SSC -->|Hexagon RPC| ADSP["ADSP"]
  ADSP --> AP["Application processor"]
```

## Reaching the sensors from Linux

Because the parts sit behind the ADSP, a mainline stack needs a userspace
bridge rather than a plain IIO driver. The usual approach on SDM660-class
devices is:

- `hexagonrpcd` (ADSP RPC daemon)
- `libssc` (sensor core client library)
- `iio-sensor-proxy` (exposes sensors to the desktop/UI)
- the sensor registry files from the stock firmware

These are distribution packages, not upstream kernel drivers, and they depend on
the ADSP being up.

## Related pages

- [Mainline Linux](mainline-linux.md)
- [Memory map](memory-map.md) (ADSP reservation)
