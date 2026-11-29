# Sensors

The movement, environmental, and proximity sensors are **not** on the I²C/SPI buses of the application processor. They are on the **ADSP sensor core (SSC)**.

A Linux IIO driver on the application processor cannot connect to them, unless you move those buses to the application processor.

Live QMI SMGR reads on the reference unit confirmed all four sensor chips (**Unit**). Bus and interrupt wiring come from `/vendor/etc/sensors/sensor_def_sonim.conf` (**Stock**).

## Sensor inventory

| Sensor | Part | Bus | Interrupt | Confidence |
|---|---|---|---|---|
| Accelerometer + gyroscope (IMU) | ST LSM6DS3 | SSC SPI, CS 0 | SSC GPIO 68 | Unit |
| Magnetometer | AKM AK09915 | SSC SPI, CS 1 | SSC GPIO 70 | Unit |
| Proximity + ambient light | Sensortek STK3420 | SSC I²C bus 3, `0x58`, 2.8 V | SSC GPIO 71 | Unit |
| Barometer + temperature | ST LPS22HB | SSC I²C bus 3, `0x5C` | SSC GPIO 73 | Unit |
| Hall switch | Generic hall-effect | SSC GPIO (`hall_int_n`) | — | Stock |

Although the stock sensor config file mentions both `LSM6DS3` and `BMI160`, live SMGR enumeration on the reference unit identified the fitted IMU as **ST LSM6DS3**. Periodic SMGR reports are verified for accelerometer, gyroscope, magnetometer, barometer, temperature, ambient light, proximity, and gesture channels. Physical stimulus checks on the gesture, light, and proximity channels remain open.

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
    IMU["IMU — ST LSM6DS3<br/>SPI CS0 — GPIO 68"]
    MAG["AK09915 magnetometer<br/>SPI CS1 — GPIO 70"]
    LIGHT["STK3420 prox/light<br/>I2C3 @0x58 — GPIO 71"]
    BARO["LPS22HB barometer<br/>I2C3 @0x5C — GPIO 73"]
    HALL["Hall switch — hall_int_n"]
  end
  SSC -->|Hexagon RPC| ADSP["ADSP"]
  ADSP --> AP["Application processor"]
```

## Reaching the sensors from Linux

The parts are behind the ADSP, so a mainline stack needs a userspace bridge rather than a plain IIO driver. The ADSP also requests the unit's sensor calibration registry (`sns.reg`) from the host over QRTR before SMGR sensors operate.

Two userspace approaches exist once the ADSP is running:

- **Direct QMI/QRTR daemon:** Serve the unit's `sns.reg` calibration registry in RAM over `SNS_REG2` (QRTR service `271:2`) and subscribe to `SNS_SMGR` (service `256` on ADSP) for live sensor reports. This approach is verified on the reference unit without modifying `persist` or `system_a`.
- **Standard Linux desktop stack:** `hexagonrpcd`, `libssc`, and `iio-sensor-proxy` with the stock sensor registry files.

## Related pages

- [Mainline Linux](mainline-linux.md)
- [Memory map](memory-map.md) (ADSP reservation)
