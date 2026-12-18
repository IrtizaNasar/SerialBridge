# JavaScript API

[Back to the README](../README.md)

The Serial Bridge client library is served by the app at `http://localhost:3000/serial-bridge.js` (or whichever port the sidebar shows). Load it after Socket.IO, as in the [Quick start](../README.md#3-create-your-p5js-project). It is plain JavaScript and works with p5.js, Three.js, React, Vue or a plain HTML page.

- [Basic use](#basic-use)
- [Line endings](#line-endings)
- [Managing connections from code](#managing-connections-from-code)
- [Data smoothing](#data-smoothing)

## Basic use

Most sketches only need these methods. You connect devices in the Serial Bridge app; your code refers to them by ID.

### `new SerialBridge(serverUrl)`

Connects your page to Serial Bridge.

```javascript
// The URL is detected from the socket.io.js / serial-bridge.js script tags served by the app
const bridge = new SerialBridge();

// Or give the URL yourself:
const bridge = new SerialBridge("http://localhost:3001");
```

**Parameters:**

- `serverUrl` (string, optional): Bridge server URL. Auto-detects if not provided.

### `onData(id, callback)`

Receives each message from a connected device (Arduino, ESP32, Muse 2 and so on).

```javascript
bridge.onData('device_1', (data) => {
  console.log('Received:', data);

});
```

**Parameters:**
- `id` (string): The device ID (for example, 'device_1')
- `callback` (function): Function called when data is received

### `onStatus(id, callback)`

Called when the device's connection status changes.

```javascript
bridge.onStatus('device_1', (status, port) => {

  console.log(`Status: ${status}, Port: ${port}`);
});
```

**Parameters:**

- `id` (string): The device connection ID
- `callback` (function): Function called when status changes

### `send(id, data)`

Sends a line of text from your sketch to a connected device, such as an Arduino or ESP32.

```javascript
// Send a command
await bridge.send('device_1', 'LED_ON');

// Send a value
await bridge.send('device_1', '128');

// Send data on button click
function mousePressed() {
  bridge.send('device_1', 'TOGGLE');
}

```

**Parameters:**

- `id` (string): The device connection ID
- `data` (string): Data to send

**Returns:** Promise

> [!IMPORTANT]
> **Two-way communication**: your sketch can both receive data (`onData()`) and send commands to the board (`send()`), so a web page can switch LEDs, drive motors or change how the board behaves.
> 
> See [`examples/arduino-sketches/bidirectional-interactive`](../examples/arduino-sketches/bidirectional-interactive) for a complete example of receiving commands on Arduino.

### Listening to every device

Listen to all device connections using `'*'`:

```javascript
bridge.onData("*", (data, id) => {
  console.log(`${id} sent: ${data}`);
});

bridge.onStatus("*", (status, port, id) => {
  console.log(`${id} is ${status}`);
});
```

### RFID methods

For RFID / NFC readers. See [RFID / NFC Readers](../README.md#rfid--nfc-readers) for examples.

- `onTagDetected(id, callback)`: called with `{ uid, type, atr }` when a tag is placed on the reader
- `onTagRemoved(id, callback)`: called when the tag is taken away
- `rfidRead(id, { block, key })`: reads a block; returns a Promise of `{ block, hex, text, raw }`
- `rfidWrite(id, { block, data, key })`: writes up to 16 bytes (text or an array of bytes) to a block
- `getRFIDReaders()`: returns a Promise of the connected readers

`block` defaults to 4 and `key` to `'FFFFFFFFFFFF'`.

## Line endings
Serial Bridge sends a message to your sketch each time a line ends. A line can end with `\n`, `\r\n` or `\r`, and spaces at either end are trimmed.

*   **Correct:** `Serial.println(value);` (sends the value and a line ending)
*   **Incomplete:** `Serial.print(value);` on its own never ends the line, so your sketch receives nothing. The Data Preview still shows the text, with a notice explaining the fix.

To send several values in one message, print them on one line and end it: `Serial.print(a); Serial.print(","); Serial.println(b);`

## Managing connections from code

These methods connect and disconnect USB devices from your code instead of the app. Serial Bridge must still be running.

### When to use these

Use these if you want to:

- Build custom web interfaces for connection management
- Create automated systems that connect without user interaction
- Develop custom dashboards or teaching tools

### `getPorts()`

Lists the available serial ports.

```javascript
const ports = await bridge.getPorts();
console.log(ports);
```

**Returns:** Promise<object>

### `connectSerial(id, portPath, baudRate)`

Connects to a serial port.
```javascript
// Connects to a serial port.
await bridge.connectSerial('device_1', '/dev/ttyUSB0', 9600);
```

**Parameters:**

- `id` (string): The device connection ID
- `portPath` (string): Serial port path
- `baudRate` (number, optional): Baud rate. Default: 9600

**Returns:** Promise

### `disconnectSerial(id)`

Disconnects a device.

```javascript
await bridge.disconnectSerial('device_1');

```

**Parameters:**

- `id` (string): The device connection ID

**Returns:** Promise

## Data smoothing

Sensor readings jitter and spike. The client library includes three filters that steady them without any maths on your part.

### `smooth(id, value, factor)`
*   **Best for:** Potentiometers, Light Sensors, Joysticks.
*   **Method:** Exponential Moving Average (EMA).
*   **What it does:** Makes values feel "heavy" and fluid, like a volume knob with resistance.

**Parameters:**
*   `id`: A unique name (string) to remember this sensor's history (for example, "pot1").
*   `value`: The raw number coming from the sensor right now.
*   `factor`: How much smoothing to apply (0.0 to 1.0).
    *   `0.1`: Very snappy (little smoothing).
    *   `0.9`: Very slow/smooth (heavy smoothing).

```javascript
let cleanVal = bridge.smooth("pot1", rawValue, 0.8);
```

### `stable(id, value, frames)`
*   **Best for:** Ultrasonic Sensors, IR Distance Sensors.
*   **Method:** Median Filter.
*   **What it does:** Ignores "glitches" and massive spikes by waiting to be sure the value is real.

**Parameters:**
*   `id`: A unique name (string) to remember this sensor's history.
*   `value`: The raw number coming from the sensor right now.
*   `frames`: How many recent values to look at (default: 5). Higher = more stable but slower.

```javascript
let dist = bridge.stable("ultra1", rawValue, 5);
```

### `kalman(id, value, R, Q)`
*   **Best for:** Tracking moving objects (Advanced).
*   **Method:** 1D Kalman Filter.
*   **What it does:** Predicts movement to reduce noise while keeping speed.

**Parameters:**
*   `id`: A unique name (string) to remember this sensor's history.
*   `value`: The raw number coming from the sensor right now.
*   `R`: Measurement Noise (default: 1). Higher = Trust the sensor less (smoother).
*   `Q`: Process Noise (default: 0.1). Higher = Expect more movement (faster).

```javascript
let pos = bridge.kalman("hand", rawValue, 1, 0.1);
```

### Example: one sensor
If you only have one sensor sending a number (for example, `"1023"`):

```javascript
bridge.onData("device_1", (data) => {
    // 1. Convert text to number
    let rawVal = Number(data);
    
    // 2. Smooth it
    let smoothVal = bridge.smooth("mySensor", rawVal, 0.8);
    
    // 3. Use it
    circle(width/2, height/2, smoothVal);
});
```

### Example: several sensors
If your Arduino sends multiple values (for example, `"1023,512"`), you must use a **unique ID** for each one so the bridge doesn't mix them up.

```javascript
bridge.onData("device_1", (data) => {
    // 1. Split the text into two numbers
    let values = split(data, ",");
    let rawPot = Number(values[0]);
    let rawLight = Number(values[1]);
    
    // 2. Smooth them SEPARATELY using unique IDs ("myPot", "myLight")
    let smoothPot = bridge.smooth("myPot", rawPot, 0.9);
    let smoothLight = bridge.smooth("myLight", rawLight, 0.9);

    // 3. Use the clean values
    circle(100, 100, smoothPot);
    rect(200, 200, smoothLight, 50);
});
```
