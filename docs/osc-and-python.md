# OSC and Python

[Back to the README](../README.md)

Serial Bridge can pass your device data to other software while you watch it in the app: to Python over Socket.IO, and to TouchDesigner, Max/MSP, Ableton Live or anything else that speaks OSC (Open Sound Control).

- [Python (Socket.IO)](#python-socketio)
- [Sending data over OSC](#sending-data-over-osc)
- [Receiving OSC to control devices](#receiving-osc-to-control-devices)
- [OSC addresses: standard and flattened](#osc-addresses-standard-and-flattened)

## Python (Socket.IO)
You can read data in Python using the `python-socketio` library. This works on Windows, macOS, and Linux.

**Installation:**
```bash
pip install "python-socketio[client]"
```

**Basic Example (Reading Data by Device ID):**
```python
import socketio

# Create a Socket.IO client
sio = socketio.Client()

@sio.event
def connect():
    print("Connected to Serial Bridge")

# This function runs whenever data is received from ANY device
@sio.on('serial-data')
def on_message(data):
    # 'data' is a dictionary with two keys:
    # 1. 'id': The Device ID you assigned in the app (for example, 'device_1', 'arduino_A')
    # 2. 'data': The actual value sent by the device
    
    device_id = data['id']
    value = data['data']
    
    # Example: Filter by Device ID
    if device_id == 'device_1':
        print(f"Received from Device 1: {value}")
        
    elif device_id == 'arduino_A':
        print(f"Received from Arduino A: {value}")
        
    # Print everything
    # print(f"[{device_id}] {value}")

# Connect to the Serial Bridge app (default port 3000)
try:
    sio.connect('http://localhost:3000')
    sio.wait() # Keep the script running
except Exception as e:
    print(f"Connection failed: {e}")
```

## Sending data over OSC

Stream sensor data from Serial Bridge to other apps (TouchDesigner, Max/MSP, etc.).

**Status Indicator:**
The small green dot next to "OSC Settings" in the sidebar indicates that **either** Broadcasting OR Receiving is active.

**How to Enable:**
1. Click **OSC Settings** in the sidebar footer.
2. Toggle **Enable OSC Broadcasting** to ON.
3. (Optional) Configure the Target IP and Port (Default: `127.0.0.1` : `3333`).

**Protocol:**
- **Address:** `/serial`
- **Arguments:** `[DeviceID, Data]`

**TouchDesigner Setup:**

> [!TIP]
> **Drag-and-drop component:** download [`SerialBridge_TD.tox`](../examples/touchdesigner/SerialBridge_TD.tox) and drag it into TouchDesigner. It handles several devices at once and creates channels for them automatically. See [`examples/touchdesigner/`](../examples/touchdesigner/) for the full documentation.

1. Download [`SerialBridge_TD.tox`](../examples/touchdesigner/SerialBridge_TD.tox)
2. Drag into your TouchDesigner project
3. All sensor data appears as CHOP channels automatically with device ID prefixes:
   - `device_1_bpm`, `device_1_rr_0` (Heart Rate Monitor)
   - `device_2_value` (Arduino/simple sensors)
   - `device_3_eeg_tp9`, `device_3_ppg_ch1` (Muse 2)
   - And more for all supported device profiles
4. See [full documentation](../examples/touchdesigner/) for channel filtering and multi-device support

**Python via OSC:**
If you prefer OSC over Socket.IO (for example, for lower latency on local networks):
```bash
pip install python-osc
```
**Python Code:**
```python
from pythonosc.dispatcher import Dispatcher
from pythonosc.osc_server import BlockingOSCUDPServer
import json

def handle_data(address, *args):
    # OSC Message format: /serial <device_id> <data>
    device_id = args[0]
    raw_data = args[1]
    
    print(f"[{device_id}] {raw_data}")

dispatcher = Dispatcher()
dispatcher.map("/serial", handle_data)

server = BlockingOSCUDPServer(("127.0.0.1", 3333), dispatcher)
print("Listening on port 3333...")
server.serve_forever()
```

> [!NOTE]
> Python isn't included with Serial Bridge, and the app doesn't need it. To run these scripts, install Python from [python.org](https://www.python.org/).

## Receiving OSC to control devices

Control your Arduino or other devices by sending OSC messages TO Serial Bridge.

**How to Enable:**
1. Click **OSC Settings** in the sidebar footer.
2. Toggle **Enable OSC Receiving** to ON.
3. (Optional) Configure the Listen Port (Default: `3334`).

**Protocol:**
- **Address:** `/send`
- **Arguments:** `[DeviceID, Message]`

> [!NOTE]
> **For p5.js Users:** OSC Receiving is designed for external applications (TouchDesigner, Max/MSP, Python) to control your Arduino. If you want to send data from p5.js to Arduino, use the [Serial Bridge JavaScript API](javascript-api.md#sendid-data) instead with `bridge.send('device_1', 'LED_ON')`.

**Example: Python Controller**
```python
from pythonosc.udp_client import SimpleUDPClient

ip = "127.0.0.1"
port = 3334 # Note: Different from the broadcast port (3333)

client = SimpleUDPClient(ip, port)

# Send "LED_ON" to device_1
client.send_message("/send", ["device_1", "LED_ON"])
print("Sent LED_ON to device_1")
```

**Example: Arduino Sketch**
```cpp
void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  if (Serial.available() > 0) {
    String command = Serial.readStringUntil('\n');
    command.trim(); // Remove whitespace

    if (command == "LED_ON") {
      digitalWrite(LED_BUILTIN, HIGH);
    } else if (command == "LED_OFF") {
      digitalWrite(LED_BUILTIN, LOW);
    }
  }
}
```

## OSC addresses: standard and flattened

The **Explode / Flatten Data** option in **OSC Settings** changes how structured device data is addressed, which makes mapping easier in software such as Ableton Live, TouchDesigner and Max/MSP.

### Standard (default)
**Best for:** Python, JavaScript, custom scripts.
*   **Format:** One message per device update.
*   **Address:** `/serial`
*   **Arguments:** `[deviceID, data]`, where `data` is the text the device sent, or a JSON string for device profiles
*   **Example:** `/serial` `["device_1", "{\"type\": \"heart_rate\", \"bpm\": 75}"]`

### Flattened
**Best for:** TouchDesigner, Ableton Live (Connection Kit), OSCulator.
*   **How to Enable:** Go to **OSC Settings** and turn on **Explode / Flatten Data**.
*   **Format:** One message for every value.
*   **Address Pattern:** `/serial/<device_id>/<type>/<key>`

Flattening applies to the **Heart Rate Monitor** and **iPhone (Sensor Bridge App)** profiles. Plain text from an Arduino (such as `512` or `512,300`) and data from the Muse headbands are always sent in standard form, as `/serial` with `[deviceID, data]`. The [TouchDesigner component](../examples/touchdesigner/) reads both forms and turns them into channels.

#### Examples

| Device | Data Point | Flattened Address | Value Type |
| :--- | :--- | :--- | :--- |
| **Heart Rate** | BPM | `/serial/device_1/heart_rate/bpm` | Int |
| **iPhone** | Pitch | `/serial/device_1/phone_sensors/pitch` | Float |

> [!TIP]
> **TouchDesigner Users:** Use an **OSC In CHOP**, then a **Select CHOP** with a pattern such as `*bpm` to pick out the channels you need.

> [!TIP]
> **Ableton Live Users:** Use the **Connection Kit (OSC)**. Map a parameter to `/serial/device_1/heart_rate/bpm` to control an effect with your heartbeat.

### Address reference

With **Explode / Flatten Data** on, use these addresses in your target software (TouchDesigner, Ableton, Max).

#### Heart rate monitor
Base Address: `/serial/<device_id>/...`

| Metric | Sub-Path | Complete Example Address | Type |
| :--- | :--- | :--- | :--- |
| **BPM** | `heart_rate/bpm` | `/serial/device_1/heart_rate/bpm` | Int |
| **RR Intervals** | `heart_rate/rr_intervals` | `/serial/device_1/heart_rate/rr_intervals` | Int list (1/1024 s) |

#### iPhone (Sensor Bridge app)
Base Address: `/serial/<device_id>/...`

| Metric | Sub-Path | Complete Example Address | Type |
| :--- | :--- | :--- | :--- |
| **Acceleration** | `phone_sensors/accel_x` | `/serial/device_1/phone_sensors/accel_x` | Float (g) |
| | `phone_sensors/accel_y` | `/serial/device_1/phone_sensors/accel_y` | Float (g) |
| | `phone_sensors/accel_z` | `/serial/device_1/phone_sensors/accel_z` | Float (g) |
| **Gyroscope** | `phone_sensors/gyro_x` | `/serial/device_1/phone_sensors/gyro_x` | Float (rad/s) |
| | `phone_sensors/gyro_y` | `/serial/device_1/phone_sensors/gyro_y` | Float (rad/s) |
| | `phone_sensors/gyro_z` | `/serial/device_1/phone_sensors/gyro_z` | Float (rad/s) |
| **Orientation** | `phone_sensors/pitch` | `/serial/device_1/phone_sensors/pitch` | Float (radians) |
| **Other** | `phone_sensors/<field>` | `/serial/device_1/phone_sensors/<field>` | Depends on the field |

Which fields arrive depends on the sensors turned on in the Sensor Bridge app. Every field it sends (see [Available data fields](device-profiles.md#available-data-fields)) gets its own address.
