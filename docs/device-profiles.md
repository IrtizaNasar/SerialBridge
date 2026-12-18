# Device profiles

[Back to the README](../README.md)

Serial Bridge includes built-in profiles for specific devices. A profile handles the device's Bluetooth connection and decodes its data, so your sketch receives named values. Choose the profile in the connection card's **Device Profile** menu before you scan.

- [Muse 2](#muse-2)
- [Muse S (Athena)](#muse-s-athena)
- [Heart rate monitors](#heart-rate-monitors)
- [iPhone (Sensor Bridge app)](#iphone-sensor-bridge-app)

> [!NOTE]
> **OSC vs. WebSockets:** The code examples below use WebSockets (Socket.IO), which always receive the whole message. Over OSC, **Explode / Flatten Data** changes the addresses for some profiles. See [OSC addresses](osc-and-python.md#osc-addresses-standard-and-flattened).

## Muse 2

Serial Bridge supports the **Muse 2** EEG headband. When connected over Bluetooth with the Muse 2 profile, it decodes the headband's data and provides:

- **EEG Data**: Raw microvolt values for all 4 channels (TP9, AF7, AF8, TP10).
- **PPG Data**: Photoplethysmography data from the optical heart rate sensor (3 channels: Ambient, IR, Red).
- **Accelerometer**: 3-axis movement data (X, Y, Z).
- **Gyroscope**: 3-axis rotation data (X, Y, Z).

You can build biofeedback projects without handling Bluetooth packets yourself.

### How to connect

1. Put your Muse 2 headband into pairing mode (lights oscillating).
2. In Serial Bridge, click **New Connection**.
3. Select **Bluetooth**.
4. **Important**: In the **Device Profile** menu, choose **Muse 2 Headset**.
5. Click **Scan**, select your Muse device from the list, and click **Connect**.

### Accessing data

With the Muse 2 profile, each message is JSON. Parse it if it arrives as a string, as below.

**JavaScript**
```javascript
// Connect to Serial Bridge
bridge = new SerialBridge(); // Auto-detects URL from socket.io script

// Listen for data from device_1
bridge.onData("device_1", (data) => {
    // Parse if string, otherwise use directly
    let parsed = typeof data === 'string' ? JSON.parse(data) : data;

    if (parsed.type === 'eeg') {
        // Raw EEG values (microvolts)
        console.log("EEG:", parsed.data.tp9, parsed.data.af7, parsed.data.af8, parsed.data.tp10);
    } else if (parsed.type === 'ppg') {
        // PPG sensor values
        console.log("PPG:", parsed.data.ch1, parsed.data.ch2, parsed.data.ch3);
    } else if (parsed.type === 'imu') {
        // Movement data (Accelerometer & Gyroscope)
        if (parsed.data.accel) {
             console.log("Accel:", parsed.data.accel.x, parsed.data.accel.y, parsed.data.accel.z);
        }
        if (parsed.data.gyro) {
             console.log("Gyro:", parsed.data.gyro.x, parsed.data.gyro.y, parsed.data.gyro.z);
        }
    }
});
```

### Python

```python
import socketio

sio = socketio.Client()

@sio.on('serial-data')
def on_message(data):
    device_id = data['id']
    payload = data['data']
    
    # Parse JSON if needed
    import json
    if isinstance(payload, str):
        try:
            payload = json.loads(payload)
        except:
            return
    
    # Ensure this is a dictionary (JSON object)
    if isinstance(payload, dict):
        
        # 1. EEG Data (type: 'eeg')
        if payload.get('type') == 'eeg':
            eeg = payload['data']
            print(f"[{device_id}] EEG: TP9={eeg['tp9']}, AF7={eeg['af7']}, AF8={eeg['af8']}, TP10={eeg['tp10']}")
            
        # 2. PPG / Heart Rate (type: 'ppg')
        elif payload.get('type') == 'ppg':
            ppg = payload['data']
            print(f"[{device_id}] PPG: {ppg['ch1']}, {ppg['ch2']}, {ppg['ch3']}")
            
        # 3. IMU (type: 'imu') - Contains Accel & Gyro
        elif payload.get('type') == 'imu':
            imu = payload['data']
            if 'accel' in imu:
                acc = imu['accel']
                print(f"[{device_id}] Accel: X={acc['x']}, Y={acc['y']}, Z={acc['z']}")
            if 'gyro' in imu:
                gyro = imu['gyro']
                print(f"[{device_id}] Gyro: X={gyro['x']}, Y={gyro['y']}, Z={gyro['z']}")

try:
    sio.connect('http://localhost:3000')
    sio.wait()
except Exception as e:
    print(f"Connection failed: {e}")
```

## Muse S (Athena)

**Serial Bridge** reads every sensor on the **Muse S (Athena)** headband:

-   **EEG**: 4 channels (TP9, AF7, AF8, TP10) at the full 256 readings a second.
-   **Optics (fNIRS / pulse)**: the infrared light sensors on the forehead, at 64 readings a second.
-   **Motion**: accelerometer and gyroscope, at 52 readings a second.

### Technical specifications

| Feature | Specification |
| :--- | :--- |
| **Wireless** | BLE 5.3 (2.4 GHz) |
| **EEG** | 4 channels (TP9, AF7, AF8, TP10), 256 Hz, 14-bit |
| **Optics** | Left and right forehead sensors, 64 Hz, 20-bit |
| **Wavelengths** | IR (850 nm), Near-IR (730 nm), Red (660 nm) |
| **Accelerometer** | 3-axis, 52 Hz, 16-bit |
| **Gyroscope** | 3-axis, 52 Hz, 16-bit |

### Units

| Stream | Unit | How it is scaled |
| :--- | :--- | :--- |
| **EEG** | microvolts, centred on zero | 14-bit count × 1450/16383, minus 725 |
| **Optics** | light intensity (no unit) | 20-bit count ÷ 32768, so 0 to 32 |
| **Accelerometer** | g | count × 0.000061 (about 1/16384) |
| **Gyroscope** | degrees per second | count × -0.0074768 |

### How to connect

1.  Put your Muse S headband into pairing mode (lights oscillating).
2.  In Serial Bridge, click **New Connection**.
3.  Select **Bluetooth**.
4.  **Important**: In the **Device Profile** menu, choose **Muse S (Athena)**.
5.  Click **Scan**, select your Muse device, and click **Connect**.

### What you receive

The headband sends its sensors in small batches. Serial Bridge passes each batch on as its own message, and every message of a kind has the same shape:

```javascript
// about 64 a second
{ type: 'eeg',    data: { tp9, af7, af8, tp10 },           samples: [ ... ] }

// about 21 a second
{ type: 'optics', data: { li_nir, ri_nir, li_ir, ri_ir },  samples: [ ... ] }

// about 17 a second
{ type: 'imu',    data: { accel: {x, y, z}, gyro: {x, y, z} }, samples: [ ... ] }

// about once a second
{ type: 'battery', data: { percent } }
```

Every message also carries:

| Field | Meaning |
| :--- | :--- |
| `timestamp` | When it arrived, in milliseconds |
| `index` | The headband's packet counter, 0 to 255, then it wraps |
| `sequence` | That sensor's own batch counter, 0 to 255, then it wraps. If it jumps by more than one, a batch was lost over Bluetooth |

There are two ways to read a message:

-   **`data`** is the average of the readings in that batch. It is steady and easy to use: draw it, map it to a colour, feed it to a simple sketch. Start here.
-   **`samples[0].rawSamples`** holds every individual reading in the batch, in time order. Use it when you need the full rate, for example to filter EEG into brain-wave bands.

| Message | `rawSamples` contains | Full rate |
| :--- | :--- | :--- |
| `eeg` | `{ tp9: [4 values], af7: [4], af8: [4], tp10: [4] }` | 256 Hz |
| `optics` | `{ li_nir: [3 values], ri_nir: [3], li_ir: [3], ri_ir: [3] }` | 64 Hz |
| `imu` | `{ accel: [{x,y,z} × 3], gyro: [{x,y,z} × 3] }` | 52 Hz |

`battery` messages have no `samples`.

If Serial Bridge ever sends `{ type: 'diagnostic', reason, packets: [hex] }`, the headband sent something the profile does not understand (a firmware change). Nothing else is affected; please report the message so the profile can be updated.

**Optics channel names.** `l` / `r` is the left or right side of the forehead, and `i` means the inner sensor of the pair. `nir` and `ir` are the two infrared wavelengths: the manufacturer lists Near-IR as 730 nm and IR as 850 nm.

> [!NOTE]
> **A note for research use.** The EEG, optics and motion values are checked against [OpenMuse](https://github.com/DominiqueMakowski/OpenMuse)'s decoder on recordings from real headbands and match exactly. Which optics channel is which wavelength follows OpenMuse's labelling, which its authors have not finished validating, and another project ([amused-py](https://github.com/Amused-EEG/amused-py)) labels the two the other way round. Check the assignment yourself before publishing blood-oxygenation figures.

> [!NOTE]
> **Changed from earlier versions.** Optics used to arrive as `type: 'ppg'` with `ch1`…`ch4`, sometimes tucked inside an `eeg` message as `parsed.ppg`, and motion was sometimes inside `parsed.imu`. They now always arrive as their own `optics` and `imu` messages with the names above. EEG messages are read the same way as before. Earlier versions also dropped most readings; all of them now arrive.

### Example: log every stream

```javascript
const bridge = new SerialBridge();

bridge.onData("device_1", (data) => {
    let parsed = typeof data === 'string' ? JSON.parse(data) : data;

    if (parsed.type === 'eeg') {
        // Brain signals, microvolts
        console.log("EEG:", parsed.data.tp9, parsed.data.af7, parsed.data.af8, parsed.data.tp10);
    } else if (parsed.type === 'optics') {
        // Light sensors (fNIRS / pulse)
        console.log("Optics:", parsed.data.li_nir, parsed.data.ri_nir, parsed.data.li_ir, parsed.data.ri_ir);
    } else if (parsed.type === 'imu') {
        // Head movement
        console.log("Accel:", parsed.data.accel.x, parsed.data.accel.y, parsed.data.accel.z);
        console.log("Gyro:", parsed.data.gyro.x, parsed.data.gyro.y, parsed.data.gyro.z);
    } else if (parsed.type === 'battery') {
        console.log("Battery:", parsed.data.percent.toFixed(0) + "%");
    }
});
```

### Calibration

Different data types need different calibration maths.

**A. Optics / fNIRS (Ratio Method)**
Used for light intensity. We want "relative change" (e.g. 105% of baseline).
*   **Maths**: `Current Value / Baseline Average`
*   **Result**: 1.0 = neutral, above 1.0 = more light reaching the sensor

**B. EEG Asymmetry / Scores (Offset Method)**
Used for indices and scores such as Alpha Asymmetry. We want to zero-centre the data.
*   **Maths**: `Current Score - Baseline Average`
*   **Result**: 0.0 = neutral, positive or negative either side

**JavaScript:**
```javascript
let calibrationBuffer = [];
let baseline = null;

// Mode: 'ratio' for optics, 'offset' for EEG scores
function calibrate(val, mode = 'ratio') {
    // 1. Collect the first 200 values
    if (calibrationBuffer.length < 200) {
        calibrationBuffer.push(val);
        return 0; // Still calibrating
    }

    // 2. Work out the average, once
    if (baseline === null) {
        let sum = calibrationBuffer.reduce((a, b) => a + b, 0);
        baseline = sum / calibrationBuffer.length;
        console.log("Baseline established:", baseline);
    }

    // 3. Apply it
    return mode === 'ratio' ? val / baseline : val - baseline;
}
```

Optics messages arrive about 21 times a second, so 200 values is roughly ten seconds of sitting still.

**Python:**
```python
calibration_buffer = []
baseline = None

def calibrate(val, mode='ratio'):
    global baseline

    # 1. Collect the first 200 values
    if len(calibration_buffer) < 200:
        calibration_buffer.append(val)
        return 0.0  # Still calibrating

    # 2. Work out the average, once
    if baseline is None:
        baseline = sum(calibration_buffer) / len(calibration_buffer)
        print(f"Baseline established: {baseline}")

    # 3. Apply it
    return val / baseline if mode == 'ratio' else val - baseline
```

### Example: optics activity with calibration

```javascript
const bridge = new SerialBridge();

// calibrate() is the function from Calibration, above

bridge.onData("device_1", (data) => {
    let parsed = typeof data === 'string' ? JSON.parse(data) : data;

    if (parsed.type === 'optics') {
        // Left inner sensor, IR wavelength, relative to your resting baseline
        let activity = calibrate(parsed.data.li_ir, 'ratio');
        console.log(`Optics activity: ${activity.toFixed(4)}`);
    }
});
```

### Example: every reading at full rate

Use this when you need each individual reading, for example to filter EEG or to draw a waveform.

```javascript
const bridge = new SerialBridge();

bridge.onData("device_1", (data) => {
    let parsed = typeof data === 'string' ? JSON.parse(data) : data;
    if (!parsed.samples) return;

    let raw = parsed.samples[0].rawSamples;

    if (parsed.type === 'eeg') {
        // 4 readings per channel, 256 a second overall
        raw.af7.forEach(microvolts => {
            // myWaveform.push(microvolts);
        });
    } else if (parsed.type === 'optics') {
        // 3 readings per channel, 64 a second overall
        raw.li_ir.forEach(intensity => {
            // myOptics.push(intensity);
        });
    } else if (parsed.type === 'imu') {
        // 3 readings, 52 a second overall
        raw.accel.forEach(a => {
            // console.log(a.x, a.y, a.z);
        });
    }
});
```

Readings inside one message are evenly spaced at the sensor's rate. Messages arrive in bursts over Bluetooth, so space the readings by the rate (1/256 s for EEG) rather than by when each message arrived.

### Example: Python, all streams

```python
import socketio
import json

sio = socketio.Client()

@sio.on('serial-data')
def on_message(message):
    # message is {'id': 'device_1', 'data': '...'}
    payload = message['data']
    if isinstance(payload, str):
        try:
            payload = json.loads(payload)
        except ValueError:
            return

    kind = payload.get('type')

    if kind == 'eeg':
        # Averages for this batch
        eeg = payload['data']
        print(f"EEG: {eeg['tp9']:.1f} {eeg['af7']:.1f} {eeg['af8']:.1f} {eeg['tp10']:.1f}")
        # Every reading (256 Hz): 4 values per channel
        raw = payload['samples'][0]['rawSamples']
        # for value in raw['af7']: process(value)

    elif kind == 'optics':
        optics = payload['data']
        print(f"Optics: {optics['li_nir']:.4f} {optics['ri_nir']:.4f} {optics['li_ir']:.4f} {optics['ri_ir']:.4f}")
        # Every reading (64 Hz): payload['samples'][0]['rawSamples']['li_ir']

    elif kind == 'imu':
        imu = payload['data']
        print(f"Accel: {imu['accel']['x']:.2f} {imu['accel']['y']:.2f} {imu['accel']['z']:.2f}")

    elif kind == 'battery':
        print(f"Battery: {payload['data']['percent']:.0f}%")

@sio.event
def connect():
    print("Connected to Serial Bridge")

@sio.event
def disconnect():
    print("Disconnected")

if __name__ == '__main__':
    try:
        sio.connect('http://localhost:3000')
        sio.wait()  # Keep alive
    except Exception as e:
        print(f"Connection failed: {e}")
```

### Included example

**p5.js Emotion Meter**
A mood meter driven by EEG from the Muse S.
- **Location**: [`examples/device-examples/Muse S (Athena)/p5-emotion-meter`](../examples/device-examples/Muse%20S%20(Athena)/p5-emotion-meter)
- **Features**: Real-time Alpha Asymmetry (mood), calibration, and smoothing.

## Heart rate monitors

Serial Bridge supports any device that uses the standard **Bluetooth Heart Rate Profile (BLE)**. This includes most modern fitness trackers and chest straps.

### Compatible devices
- **Whoop:** 4.0 (Must enable "Broadcast Heart Rate" in Whoop app)
- **Polar:** H10, H9, OH1, Verity Sense
- **Garmin:** HRM-Pro, HRM-Dual, and most watches (in Broadcast mode)
- **Wahoo:** TICKR, TICKR X
- **Generic:** Most standard BLE heart rate straps

### Accessing data

When using the **Heart Rate Monitor** profile, data is streamed as JSON objects.

**Data Structure:**
- **`type`**: Always `'heart_rate'`.
- **`bpm`**: Heart Rate in Beats Per Minute (Integer).
- **`rr_intervals`** *(Optional)*: An array of integers representing the time between beats (in 1/1024s).
    - **Note:** This field is **only present if your device supports RR-Interval broadcasting** (for example, Whoop, Polar H10). Cheaper sensors or some watches may not send this data.

**JavaScript:**
```javascript
// Listen for data from your heart rate monitor
bridge.onData("device_1", (data) => {
    // Parse if string, otherwise use directly
    let parsed = typeof data === 'string' ? JSON.parse(data) : data;
   if (parsed.type === 'heart_rate') {
        // 1. Heart Rate (Always available)
        console.log("Heart Rate:", parsed.bpm);

        // 2. RR-Intervals (Only if supported by device)
        if (parsed.rr_intervals) {
            console.log("RR Intervals:", parsed.rr_intervals);
            // Use this for HRV calculations
        }
    }
});
```

### Python

```python
import socketio

sio = socketio.Client()

@sio.on('serial-data')
def on_message(data):
    device_id = data['id']
    payload = data['data']
    
    # Ensure this is a dictionary (JSON object)
    if isinstance(payload, dict) and payload.get('type') == 'heart_rate':
        
        # 1. Heart Rate (Always available)
        bpm = payload['bpm']
        print(f"[{device_id}] Heart Rate: {bpm} BPM")
        
        # 2. RR-Intervals (Optional, if supported by device)
        if 'rr_intervals' in payload:
            rr = payload['rr_intervals']
            print(f"[{device_id}] RR Intervals: {rr}")

try:
    sio.connect('http://localhost:3000')
    sio.wait()
except Exception as e:
    print(f"Connection failed: {e}")
```

## iPhone (Sensor Bridge app)

Use your iPhone as a wireless set of sensors with the **Sensor Bridge iOS app**, which streams its accelerometer, gyroscope, magnetometer, GPS, barometer and more over Bluetooth in real time.

> [!NOTE]
> The Sensor Bridge app is coming soon to the App Store. It is currently in TestFlight beta.

### Available sensors
- **Motion**: Accelerometer, Gyroscope, Magnetometer
- **Orientation**: Device Motion (Pitch, Roll, Yaw), Quaternion
- **Environment**: Barometer (Pressure, Altitude)
- **Location**: GPS (Latitude, Longitude, Speed, Heading)
- **Audio**: Microphone Level
- **Advanced**: Gravity, User Acceleration (motion minus gravity)

### How to connect

1. Download the **Sensor Bridge** app from the iOS App Store.
2. Open the app and tap **Start Broadcasting**.
3. In Serial Bridge, click **New Connection**.
4. Select **Bluetooth**.
5. **Important**: In the **Device Profile** menu, choose **iPhone (via Sensor Bridge App)**.
6. Click **Scan**, select your iPhone from the list, and click **Connect**.

### Accessing data

Data arrives as JSON objects, with sensor values rounded to 3 decimal places to keep each Bluetooth message small.

**JavaScript Example - Basic Motion:**
```javascript
// Connect to Serial Bridge
bridge = new SerialBridge();

// Listen for data from your iPhone
bridge.onData("device_1", (data) => {
    // Parse if string, otherwise use directly
    let parsed = typeof data === 'string' ? JSON.parse(data) : data;

    // Accelerometer (g)
    if (parsed.accel_x !== undefined) {
        console.log("Accel:", parsed.accel_x, parsed.accel_y, parsed.accel_z);
    }

    // Gyroscope (rad/s)
    if (parsed.gyro_x !== undefined) {
        console.log("Gyro:", parsed.gyro_x, parsed.gyro_y, parsed.gyro_z);
    }

    // Device Orientation
    if (parsed.pitch !== undefined) {
        console.log("Orientation:", parsed.pitch, parsed.roll, parsed.yaw);
    }
});
```

**p5.js Example - Tilt-Controlled Circle:**
```javascript
let bridge;
let tiltX = 0;
let tiltY = 0;

function setup() {
    createCanvas(400, 400);
    bridge = new SerialBridge();

    bridge.onData("device_1", (data) => {
        let parsed = typeof data === 'string' ? JSON.parse(data) : data;
        
        // Use device orientation to control position
        if (parsed.roll !== undefined) {
            tiltX = map(parsed.roll, -PI, PI, 0, width);
        }
        if (parsed.pitch !== undefined) {
            tiltY = map(parsed.pitch, -PI, PI, 0, height);
        }
    });
}

function draw() {
    background(220);
    fill(100, 150, 255);
    circle(tiltX, tiltY, 50);
}
```

**Advanced Example - Quaternion for 3D Rotation:**
```javascript
// Enable Quaternion in the iOS app settings for gimbal-lock-free rotation
bridge.onData("device_1", (data) => {
    let parsed = typeof data === 'string' ? JSON.parse(data) : data;
    
    if (parsed.quat_x !== undefined) {
        // Quaternion components (x, y, z, w)
        let quat = {
            x: parsed.quat_x,
            y: parsed.quat_y,
            z: parsed.quat_z,
            w: parsed.quat_w
        };
        
        // Use with Three.js or other 3D libraries
        // object3D.quaternion.set(quat.x, quat.y, quat.z, quat.w);
    }
});
```

**GPS Example:**
```javascript
bridge.onData("device_1", (data) => {
    let parsed = typeof data === 'string' ? JSON.parse(data) : data;
    
    if (parsed.latitude !== undefined) {
        console.log(`Location: ${parsed.latitude}, ${parsed.longitude}`);
        console.log(`Speed: ${parsed.speed} m/s`);
        console.log(`Heading: ${parsed.heading}°`);
    }
});
```

### Python

```python
import socketio
import json

sio = socketio.Client()

@sio.on('serial-data')
def on_message(data):
    device_id = data['id']
    payload = data['data']
    
    # Parse JSON if it's a string
    if isinstance(payload, str):
        payload = json.loads(payload)
    
    if isinstance(payload, dict):
        # Accelerometer
        if 'accel_x' in payload:
            print(f"Accel: X={payload['accel_x']}, Y={payload['accel_y']}, Z={payload['accel_z']}")
        
        # GPS Location
        if 'latitude' in payload:
            print(f"GPS: {payload['latitude']}, {payload['longitude']}")
        
        # Barometer
        if 'pressure' in payload:
            print(f"Pressure: {payload['pressure']} hPa, Altitude: {payload['altitude']} m")

try:
    sio.connect('http://localhost:3000')
    sio.wait()
except Exception as e:
    print(f"Connection failed: {e}")
```

### Available data fields

| Field | Description | Unit | Example |
|-------|-------------|------|----------|
| `type` | Always `"phone_sensors"` | - | `"phone_sensors"` |
| `accel_x`, `accel_y`, `accel_z` | Accelerometer | g | `-0.194` |
| `gyro_x`, `gyro_y`, `gyro_z` | Gyroscope | rad/s | `0.011` |
| `mag_x`, `mag_y`, `mag_z` | Magnetometer | µT | `483.867` |
| `pitch`, `roll`, `yaw` | Device Orientation | radians | `0.659` |
| `quat_x`, `quat_y`, `quat_z`, `quat_w` | Quaternion | - | `0.935` |
| `pressure` | Barometric Pressure | hPa | `1012.449` |
| `altitude` | Altitude | metres | `-0.161` |
| `latitude`, `longitude` | GPS Coordinates | degrees | `51.472`, `-0.087` |
| `speed` | GPS Speed | m/s | `0.000` |
| `heading` | GPS Heading | degrees | `0.000` |
| `audio_level` | Microphone Level | 0-1 | `0.002` |
| `gravity_x`, `gravity_y`, `gravity_z` | Gravity Vector | g | `-0.196` |
| `user_accel_x`, `user_accel_y`, `user_accel_z` | User Acceleration (minus gravity) | g | `0.002` |

> [!NOTE]
> Not all fields are present in every packet. Fields are only included when their corresponding sensor is enabled in the iOS app settings.
