<p align="center">
  <img width="150" alt="Serial Bridge logo" src="assets/docs/logo.png" />
</p>

<h1 align="center">Serial Bridge</h1>

<p align="center">A desktop app that connects <b>USB, Bluetooth and RFID/NFC</b> devices to p5.js and other web-based creative coding tools. Connect several devices at once, see and plot their data, use it through a simple JavaScript API, or send it over <b>OSC</b> to TouchDesigner, Max and other software.</p>

<p align="center">
  <a href="https://github.com/IrtizaNasar/SerialBridge/releases/latest"><img src="https://img.shields.io/github/v/release/IrtizaNasar/SerialBridge?label=release&style=flat&labelColor=1a1a1a&color=2b2b2b" alt="Latest release" /></a>
  <a href="#installation"><img src="https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-2b2b2b?style=flat&labelColor=1a1a1a&color=2b2b2b" alt="Platforms: macOS, Windows, Linux" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-Free%20for%20Individuals%20%7C%20Commercial%20for%20Organisations-2b2b2b?style=flat&labelColor=1a1a1a&color=2b2b2b" alt="Licence: free for individuals, commercial for organisations" /></a>
</p>

<img src="assets/docs/hero.webp#gh-dark-mode-only" width="100%" alt="Two windows. In Serial Bridge, New Connection adds a card; the Arduino's port is picked and Connect pressed; the Data Preview lists knob readings, then switches to the Serial Plotter, where the knob's line rises and falls. Beside it, a browser runs the p5.js sketch, whose circle grows and shrinks with the knob." />
<img src="assets/docs/hero-light.webp#gh-light-mode-only" width="100%" alt="Two windows. In Serial Bridge, New Connection adds a card; the Arduino's port is picked and Connect pressed; the Data Preview lists knob readings, then switches to the Serial Plotter, where the knob's line rises and falls. Beside it, a browser runs the p5.js sketch, whose circle grows and shrinks with the knob." />

Connecting an Arduino in Serial Bridge; the Serial Plotter and a p5.js sketch follow its knob.

## What's new in 2.0.2

- **RFID / NFC readers**: Read tag IDs with a USB NFC reader such as the ACR122U, and read or write data on MIFARE Classic tags. See [RFID / NFC readers](#rfid--nfc-readers).
- **Serial Plotter**: Each connection's Data Preview switches between the Serial Monitor (text) and a live Serial Plotter with zoom. See [Serial Monitor and Plotter](#serial-monitor-and-plotter).
- **Any line ending**: Lines ending in `\n`, `\r\n` or `\r` all work. If a device sends no line endings, the Data Preview still shows its text and explains the fix.
- **Muse S (Athena)**: Every sensor is decoded (EEG, optics, motion, battery) and checked against OpenMuse. Optics now arrive as `type: 'optics'`. See [Muse S (Athena)](docs/device-profiles.md#muse-s-athena).
- **Clearer help**: Plain-language messages for a busy port, missing permissions on Linux, a baud rate that doesn't match, and the RFID service.
- **Signed and notarised on macOS**: The app opens without any Terminal steps, and updates arrive automatically.
- **Works with Loophole (macOS)**: With [Loophole](https://github.com/IrtizaNasar/Loophole) running, Serial Bridge's notifications appear in Loophole's notch, and uploads from Arduino IDE work while Serial Bridge is connected. See [Works with Loophole](#works-with-loophole-macos).

Earlier changes are listed on the [Releases page](https://github.com/IrtizaNasar/SerialBridge/releases).

## Contents

- [Features](#features)
- [Why Serial Bridge?](#why-serial-bridge)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Serial Monitor and Plotter](#serial-monitor-and-plotter)
- [Bluetooth set-up](#bluetooth-set-up)
- [RFID / NFC readers](#rfid--nfc-readers)
- [OSC and Python](#osc-and-python)
- [Device profiles](#device-profiles)
- [JavaScript API](#javascript-api)
- [Sessions](#sessions)
- [Notch notifications (macOS)](#notch-notifications-macos)
- [Works with Loophole (macOS)](#works-with-loophole-macos)
- [Examples](#examples)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)
- [Privacy and analytics](#privacy-and-analytics)
- [Licence](#licence)
- [Contributors](#contributors)
- [Built with](#built-with)
- [Support](#support)

Further guides: [Device profiles](docs/device-profiles.md) · [OSC and Python](docs/osc-and-python.md) · [JavaScript API](docs/javascript-api.md)

## Features

- **Several devices at once**: Connect USB, Bluetooth and RFID devices side by side, and filter the list by type
- **Serial Monitor and Plotter**: See incoming data as text or as a live graph, as in the Arduino IDE
- **Bluetooth Low Energy**: Arduino Uno R4 WiFi, Nano 33 BLE and ESP32, plus Classic Bluetooth through its serial port
- **RFID / NFC**: Read tag IDs and tag data with a USB NFC reader (ACR122U)
- **Device profiles**: Built-in support for Muse 2, Muse S (Athena), heart rate monitors and the iPhone Sensor Bridge app (coming soon to the App Store; currently in TestFlight beta)
- **Simple JavaScript API**: Listen for data by ID; works with p5.js, Three.js, React, Vue or plain HTML and JavaScript
- **Data smoothing**: Built-in `smooth()`, `stable()` and `kalman()` filters
- **OSC in and out**: Send data to TouchDesigner, Max/MSP, Ableton Live or Python, and control devices from them
- **Sessions**: Save and load your whole set-up
- **Editable connection IDs**: Give each connection a name that suits your project
- **Clear error messages**: Plain explanations and fixes for USB and Bluetooth connection problems
- **Notch notifications (macOS)**: Connection updates in the MacBook notch, with optional sounds
- **Cross-platform**: macOS, Windows and Linux

<img src="assets/docs/main-window.png#gh-dark-mode-only" width="100%" alt="The Serial Bridge window with USB, Bluetooth and RFID connections, and a live Serial Plotter showing a button and a potentiometer" />
<img src="assets/docs/main-window-light.png#gh-light-mode-only" width="100%" alt="The Serial Bridge window with USB, Bluetooth and RFID connections, and a live Serial Plotter showing a button and a potentiometer" />

Several devices at once, with a live Serial Plotter.

## Why Serial Bridge?

The browser's Web Serial API works well for single sketches. Serial Bridge adds the things that matter in classrooms, installations and multi-device work:

| | Web Serial API | Serial Bridge |
| :--- | :--- | :--- |
| **Browsers** | Chrome, Edge and other Chromium browsers | Any modern browser, including Firefox and Safari |
| **Page refresh** | The connection closes and the sketch must reconnect | The device stays connected |
| **Choosing a device** | Each site asks the user to pick a port | Connect once in the app; every sketch can use it |
| **Several devices** | Managed in your own code | Managed in the app, used by ID |
| **Bluetooth, RFID and OSC** | Separate APIs, or not available | Built in |

Your p5.js sketch doesn't need any connection code: it listens for data by ID. This suits:

- Classrooms and workshops, where beginners shouldn't have to manage ports
- Installations that run for days, where the device stays connected while pages reload
- Prototyping, where you reload the sketch often without reconnecting hardware

## Installation

### Download

Download the latest release for your platform from the [Releases page](https://github.com/IrtizaNasar/SerialBridge/releases):

| Platform | File |
| :--- | :--- |
| macOS, Apple Silicon (M1 and later) | `Serial-Bridge-<version>-arm64.dmg` |
| macOS, Intel | `Serial-Bridge-<version>-x64.dmg` |
| Windows | `Serial-Bridge-<version>-x64.exe` |
| Linux | `Serial-Bridge-<version>-x86_64.AppImage` or `Serial-Bridge-<version>-amd64.deb` |

Serial Bridge checks for updates when it opens. When a new version has downloaded, it asks whether to restart now or later.

### macOS

1. Open the `.dmg` and drag **Serial Bridge** into your **Applications** folder.
2. Open it. Serial Bridge is signed and notarised by Apple, so it opens like any other app.
3. The first time you use Bluetooth, macOS asks for permission. Click **Allow**.

RFID readers need no set-up on macOS.

### Windows

<details>
<summary>Windows: the SmartScreen warning, USB drivers and the RFID service</summary>

When you run the installer for the first time, Windows may show a blue "Windows protected your PC" message (Microsoft SmartScreen). This is because the Windows build is not code-signed.

1. Click **More info**.
2. Click **Run anyway**.

**Drivers:** Windows 10 and 11 install drivers for most Arduino and ESP32 boards. If your board doesn't appear:
- Install the **CH340 driver** (common on clone boards).
- Install the **CP210x driver** (common on ESP32 boards).

**RFID readers (one-time set-up):** Windows only starts its Smart Card service on demand, and Serial Bridge needs it running. An administrator needs to do this once per computer:

1. Press **Win + R**, type `services.msc` and press Enter.
2. Double-click **Smart Card**, set **Startup type** to **Automatic**, click **Start**, then **OK**.

Or, in a terminal opened as administrator:
```bat
sc config SCardSvr start= auto
sc start SCardSvr
```
Until then, the reader list says *"RFID needs the Windows Smart Card service set to Automatic and running"*.

</details>

### Linux

<details>
<summary>Linux: AppImage, serial port permissions, Bluetooth, sandbox and RFID set-up</summary>

If you use the `.deb`, install it with `sudo apt install ./Serial-Bridge-*-amd64.deb` and skip steps 1 and 2. If you use the `.AppImage` (especially on Ubuntu 22.04 and later), you may need a few one-time steps.

**1. Make the AppImage executable**
Right-click the `.AppImage` file, then choose Properties > Permissions > Allow executing file as program. Or in a terminal:
```bash
chmod a+x Serial-Bridge-*.AppImage
```

**2. Install libfuse2 (Ubuntu 22.04 and later)**
AppImages need FUSE to run.
```bash
sudo apt install libfuse2
```

**3. Serial port permissions**
To use USB devices without `sudo`, add your user to the `dialout` group, then log out and back in:
```bash
sudo usermod -a -G dialout $USER
```

**4. Bluetooth**
Make sure your system's Bluetooth service is running. Serial Bridge turns on Web Bluetooth itself; if Bluetooth devices still don't appear, start it with:
```bash
./Serial-Bridge-*.AppImage --enable-features=WebBluetooth
```

**5. Sandbox error (Ubuntu 24.04 and later)**
If you see a "SUID sandbox helper binary" error, either run with `--no-sandbox`:
```bash
./Serial-Bridge-*.AppImage --no-sandbox
```
or allow unprivileged user namespaces:
```bash
sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0
```

**6. RFID readers (optional)**
RFID needs the PC/SC service:
```bash
sudo apt install pcscd libccid
sudo systemctl enable --now pcscd
```
If the reader still isn't listed, Linux's own NFC driver may have claimed it. Turn that driver off, then unplug and replug the reader:
```bash
echo "blacklist pn533_usb" | sudo tee /etc/modprobe.d/blacklist-pn533.conf
sudo modprobe -r pn533_usb
```

</details>

## Quick start

### 1. Connect your device

1. Open Serial Bridge.
2. Click **New Connection**.
3. Choose the **Connection Type**:
   - **USB (Serial)**: For devices connected by USB cable
   - **Bluetooth**: For Bluetooth Low Energy (BLE) devices
   - **RFID (NFC)**: For USB NFC readers (see [RFID / NFC readers](#rfid--nfc-readers))
4. For USB connections:
   - Select your device's port from the list (ports load automatically)
   - Choose the baud rate (default: 9600)
   - Click **Connect**
5. For Bluetooth connections:
   - Click **Scan** to find nearby BLE devices
   - Select your device from the list
   - Click **Connect**

> [!TIP]
> **Identifying your board (Windows)**: On Windows, boards often appear as a generic "USB Serial Device". The port list shows the Vendor ID (VID) and Product ID (PID) to help you tell them apart (for example, `2341:0043`).
>
> - `2341` is the code for **Arduino SA**.
> - `0043` is the code for an **Arduino Uno**.

> [!TIP]
> **Organising connections**: Use the sidebar filters to view connections by type. Click **All Connections** to expand it and see the USB, Bluetooth and RFID counts.

Once connected, the card's **Data Preview** shows each message as it arrives. Switch it to the plotter to see the numbers as a graph: see [Serial Monitor and Plotter](#serial-monitor-and-plotter).

> [!NOTE]
> **Connection IDs**: Each new connection gets the next free ID (`device_1`, `device_2`, …), shown on its card. Your sketch uses this ID to choose which device to listen to. You can rename it in the card's **Device ID** box at any time; use the same name in your sketch. IDs can use letters, numbers and `_` (a space becomes `_` as you type) and are case-sensitive.

### 2. Upload an Arduino sketch

Upload this sketch to your Arduino. It sends one reading per line, named `knob` so the Serial Plotter can label it:

```cpp
void setup() {
  Serial.begin(9600);
}

void loop() {
  int sensorValue = analogRead(A0);
  Serial.print("knob:");
  Serial.println(sensorValue);
  delay(50);
}
```

### 3. Create your p5.js project

> [!TIP]
> The [p5.js Project Generator](https://marketplace.visualstudio.com/items?itemName=Irti.p5js-project-generator) extension for VS Code creates a p5.js 2.0 project for you.

> [!NOTE]
> The examples use p5.js, but the client library is plain JavaScript and works with any web framework (React, Vue, Three.js) or a plain HTML page.

Include the client library in your HTML:

```html
<!DOCTYPE html>
<html>
  <head>
    <script src="https://cdn.jsdelivr.net/npm/p5@2.1.1/lib/p5.min.js"></script>
    <script src="http://localhost:3000/socket.io/socket.io.js"></script>
    <!-- Serial Bridge client library, served by the app (no need to download it) -->
    <script src="http://localhost:3000/serial-bridge.js"></script>
    <script src="sketch.js"></script>
  </head>
  <body></body>
</html>
```

> [!IMPORTANT]
> Serial Bridge serves `serial-bridge.js` itself, so there is nothing to download or copy. Keep the app running, and make sure the port in both script tags matches the **Server URL** in the sidebar (3000 by default).

<img src="assets/docs/server-url.png#gh-dark-mode-only" width="275" alt="The Server URL panel in the Serial Bridge sidebar" />
<img src="assets/docs/server-url-light.png#gh-light-mode-only" width="275" alt="The Server URL panel in the Serial Bridge sidebar" />

The Server URL, at the top of the sidebar.

> [!TIP]
> Click **Usage Guide** in the sidebar for these snippets with your port already filled in, ready to copy.

Create your sketch:

```javascript
let bridge;
let sensorValue = 0;
let size = 0;

function setup() {
  createCanvas(600, 240);

  // Connect to Serial Bridge
  bridge = new SerialBridge();
  // Or: new SerialBridge('http://localhost:3000')

  // Listen for data from device_1, e.g. "knob:512"
  bridge.onData('device_1', (data) => {
    sensorValue = parseInt(data.split(':')[1]);
  });
}

function draw() {
  background(20);

  // Ease the size towards the sensor value
  let target = map(sensorValue, 0, 1023, 10, 220);
  size = lerp(size, target, 0.2);

  noStroke();
  fill(255);
  circle(width / 2, height / 2, size);

  fill(150);
  text(`Value: ${sensorValue}`, 10, 20);
}
```

<img src="assets/docs/sketch-running.webp#gh-dark-mode-only" width="100%" alt="Three windows: Serial Bridge connecting an Arduino and plotting its knob, the sketch.js code above, and a browser where the sketch's circle grows and shrinks with the knob." />
<img src="assets/docs/sketch-running-light.webp#gh-light-mode-only" width="100%" alt="Three windows: Serial Bridge connecting an Arduino and plotting its knob, the sketch.js code above, and a browser where the sketch's circle grows and shrinks with the knob." />

The sketch above, running.

The circle grows and shrinks as you turn the knob.

## Serial Monitor and Plotter

Every connection card has a **Data Preview** with two views, switched with the two icons in its header:

- **Serial Monitor** (the default) shows each message as text, newest at the bottom, like the Arduino IDE's Serial Monitor. It keeps the last 50 messages.
- **Serial Plotter** draws the numbers in each message as a live graph of the last 20 seconds, like the Arduino IDE's Serial Plotter.

The plotter reads the formats Arduino sketches usually print:

| Your sketch prints | Plotted as |
| :--- | :--- |
| `512` | one value |
| `512,300,87` (or separated by spaces or tabs) | three values |
| `x:12 y:-4` or `temp=21.5` | named values |
| `{"x": 12, "y": -4}` | named values |

Each value gets its own lane and its own scale, so a 0–1023 sensor and a 0–1 sensor are both easy to read. The plotter shows up to 8 values; if a message has more, the footer says how many it is showing. If a value goes missing for a moment, the gap is drawn as a dashed line (**No data**). The plotter icon is only available when the data contains numbers.

**Zoom** to see small changes:
- Click **Zoom in**, then click the part of a line you want to see, or drag over a range.
- Or scroll (or pinch, or ⌘/Ctrl + scroll) over the graph.
- Click **Zoom out**, or double-click the graph, to see everything again.

The **pause** button freezes both views. Press it again to carry on.

> [!NOTE]
> **Line endings**: A message ends when the line ends, with `\n`, `\r\n` or `\r`, so `Serial.println()` always works. Text that arrives without a line ending still appears in the Serial Monitor, and after a couple of seconds a notice explains the fix, but p5.js, OSC and the plotter only receive complete lines. On Arduino, end each message with `Serial.println()`.

## Bluetooth set-up

There are two ways to use Bluetooth with Serial Bridge, depending on your hardware:

**1. Classic Bluetooth (HC-05, HC-06, ESP32 Classic)**
*   **Hardware:** Arduino Uno or Mega with an HC-05 module, or an ESP32 in Classic mode.
*   **How it works:** The operating system creates a virtual serial port (COM port) for the device.
*   **In Serial Bridge:** Treat it like a USB connection.
    1.  Pair the device in your computer's Bluetooth settings.
    2.  In Serial Bridge, click **New Connection**.
    3.  Set **Connection Type** to **USB (Serial)**, not Bluetooth.
    4.  Select the device's port from the list.

**2. Bluetooth Low Energy (BLE): Arduino Uno R4 WiFi, Nano 33 BLE, ESP32**
*   **Hardware:** Boards with built-in BLE.
*   **How it works:** Serial Bridge talks to the board directly, without a COM port.
*   **In Serial Bridge:** Use the Bluetooth connection type.
    1.  Upload a BLE example sketch, such as [`ble-uno-r4.ino`](examples/arduino-sketches/ble-uno-r4.ino).
    2.  In Serial Bridge, click **New Connection**.
    3.  Set **Connection Type** to **Bluetooth**.
    4.  Click **Scan**, select your device, and click **Connect**.

## RFID / NFC readers

Serial Bridge reads NFC tags (cards, key fobs, stickers) with a USB reader that uses the standard PC/SC interface. It is tested with the **ACS ACR122U**.

**Set-up:** none on macOS. On Windows, set the Smart Card service to start automatically (see [Windows](#windows)). On Linux, install `pcscd` (see [Linux set-up](#linux)).

### Connecting a reader

1. Plug in the reader.
2. Click **New Connection** and set **Connection Type** to **RFID (NFC)**.
3. Select the reader (click **Refresh** if you plugged it in just now) and click **Connect**.
4. Hold a tag on the reader. The card shows the tag's ID (UID) and type, and the ID appears in the Data Preview.

Reading tag IDs works with any NFC tag.

### Reading and writing tag data

With a tag on the reader, the card shows **Block #**, **Auth Key** and **Write Data** fields. These are designed for **MIFARE Classic** tags, the most common RFID cards and key fobs:

- **Read** reads the 16 bytes in that block. The result appears in the Data Preview.
- **Write** writes your text to that block: up to 16 characters, padded with zeros.
- **Format** clears every data block on a MIFARE Classic 1K tag.

MIFARE Classic tags need a key to read or write. New tags use `FFFFFFFFFFFF`, which is the default. Block 4, the default block, is a safe place for your own data.

> [!WARNING]
> Some blocks hold a tag's ID, keys or lock bits, and writing to them can lock the tag for good. Serial Bridge refuses to write to them: block 0 and every sector trailer (blocks 3, 7, 11, …) on MIFARE Classic, and pages 0–3 on NTAG / Ultralight tags. **Format** skips them too.

### Using tags in p5.js

The simplest way: a tag's ID arrives like any other data.

```javascript
bridge.onData('device_1', (data) => {
  console.log('Tag:', data);   // e.g. "04A2B3C4D5E680"
});
```

For the tag type, and to know when a tag is taken away:

```javascript
bridge.onTagDetected('device_1', (tag) => {
  console.log(tag.uid, tag.type);   // e.g. "04A2B3C4D5E680", "NTAG_213"
});

bridge.onTagRemoved('device_1', () => {
  console.log('Tag removed');
});
```

Read and write tag data from your sketch while a tag is on the reader:

```javascript
// Read block 4: returns { block, hex, text, raw }
const result = await bridge.rfidRead('device_1', { block: 4 });
console.log(result.text);

// Write up to 16 characters to block 4
await bridge.rfidWrite('device_1', { block: 4, data: 'hello' });
```

> [!NOTE]
> After each read, `onData` also receives the result as a JSON string. If your sketch uses `onData` for tag IDs, ignore messages that start with `{`.

Over OSC, each tag ID is sent as `/serial` with `[device_1, UID]`.

## OSC and Python

Serial Bridge can send your device data on to other software while you watch it in the app.

**OSC out** (TouchDesigner, Max/MSP, Ableton Live and others): open **OSC Settings** in the sidebar and turn on **Enable OSC Broadcasting**. Each message is sent to `127.0.0.1:3333` by default as `/serial` with `[deviceID, data]`. For TouchDesigner, drag [`SerialBridge_TD.tox`](examples/touchdesigner/SerialBridge_TD.tox) into your project and every device appears as CHOP channels.

**OSC in**: turn on **Enable OSC Receiving** and send `/send` with `[deviceID, message]` to write a line to a USB device, for example to switch an LED from TouchOSC on a phone. OSC Settings shows the address and port to send to (port `3334` unless you change it). Anyone on the same network can send while Receiving is on, so in a shared classroom use your own port, or turn Receiving off when you're not using it.

**Python**: connect with the `python-socketio` client and listen for `serial-data` events.

Examples, flattened addresses for each device and Python code are in **[OSC and Python](docs/osc-and-python.md)**.

## Device profiles

Serial Bridge includes built-in profiles for these Bluetooth devices. A profile decodes the device's data, so your sketch receives named values instead of raw packets. Choose it in the connection card's **Device Profile** menu, then scan.

| Device | Profile | What you receive |
| :--- | :--- | :--- |
| Muse 2 EEG headband | Muse 2 Headset | EEG, PPG, accelerometer, gyroscope |
| Muse S (Athena) EEG headband | Muse S (Athena) | EEG, optics (fNIRS / pulse), motion, battery |
| Bluetooth heart rate monitors (Polar, Garmin, Wahoo, Whoop and others) | Heart Rate Monitor (Whoop, Polar, Garmin, Generic) | Heart rate and, where supported, RR intervals |
| iPhone, with the Sensor Bridge app | iPhone (via Sensor Bridge App) | Motion, orientation, barometer, GPS, microphone level |

Set-up steps, data formats and JavaScript and Python examples for each device are in **[Device profiles](docs/device-profiles.md)**.

## JavaScript API

The client library served by the app gives your sketch a small set of methods:

| Method | What it does |
| :--- | :--- |
| `new SerialBridge()` | Connects to Serial Bridge (the URL is detected from your script tags) |
| `onData(id, callback)` | Calls `callback(data)` for each message from a device; use `'*'` for every device |
| `onStatus(id, callback)` | Calls `callback(status, port)` when a device connects or disconnects |
| `send(id, data)` | Sends a line of text to a device |
| `smooth()`, `stable()`, `kalman()` | Steady noisy readings |
| `onTagDetected()`, `rfidRead()`, `rfidWrite()` | Work with RFID tags (see [RFID / NFC readers](#rfid--nfc-readers)) |

Parameters, examples and the methods for connecting devices from code are in **[JavaScript API](docs/javascript-api.md)**.

## Sessions

Serial Bridge can save your connection set-up to a file and load it again, which helps with set-ups that use several devices or specific settings.

### Saving a session

Click **Save Session** in the sidebar to save your connections as a JSON file. It includes:
- Connection names and IDs
- Connection types (USB, Bluetooth or RFID)
- Ports and baud rates
- Bluetooth device identifiers and RFID reader names
- OSC settings (sending and receiving, host and ports)

Use it to restore an installation after a restart, move a set-up to another computer, keep a backup, or share a set-up with students.

### Loading a session

Click **Load Session** and choose a saved file. Serial Bridge asks before replacing your current connections, then recreates them with their settings and selects each saved port if it is available. A saved port that isn't plugged in still appears in the list, so you can see what was configured.

> [!NOTE]
> **Bluetooth devices need one click.** Browsers only connect to a Bluetooth device after a user action, so a loaded Bluetooth card shows its saved name and profile, and you click **Scan** and pick the device again. The list is already filtered to the right kind of device.

<details>
<summary>Session file format</summary>

Sessions are saved as readable JSON:

```json
{
  "version": "1.0",
  "timestamp": "2025-11-23T20:00:00.000Z",
  "connections": {
    "device_1": {
      "name": "Sensor Array",
      "type": "serial",
      "port": "/dev/tty.usbmodem14101",
      "baudRate": 9600
    },
    "device_2": {
      "name": "LED Controller",
      "type": "ble",
      "deviceId": "ABC123",
      "deviceName": "Uno R4 Bridge",
      "profile": "generic_uart"
    }
  },
  "osc": {
    "enabled": true,
    "host": "127.0.0.1",
    "port": 3333,
    "receiveEnabled": false,
    "receivePort": 3334
  }
}
```

</details>

## Notch notifications (macOS)

On MacBooks with a notch, Serial Bridge shows connection updates in a small notification that drops from the notch.

<img src="assets/docs/notch-example.png#gh-dark-mode-only" width="600" alt="A Serial Bridge connection notification in the MacBook notch" />
<img src="assets/docs/notch-example-light.png#gh-light-mode-only" width="600" alt="A Serial Bridge connection notification in the MacBook notch" />

A connection notification in the MacBook notch.

### How it works

When a device connects or disconnects, a notification slides down from the notch to confirm it.

| State | Colour | Description |
| :--- | :--- | :--- |
| **Connected** | Green | The device connected |
| **Disconnected** | Red | The device was unplugged or the connection failed |
| **Reconnecting** | Yellow | Serial Bridge is restoring a lost connection |

The notification appears over full-screen apps (such as VS Code or a p5.js sketch) without taking focus, and hides by itself after about 5 seconds.

> [!NOTE]
> Notch notifications only appear on Macs with a notch. On Windows, Linux and other Macs, the feature is off and uses no resources.

### Settings

Turn the notifications and their sounds on or off in **App Settings**:

<img src="assets/docs/app-settings.png#gh-dark-mode-only" width="100%" alt="Serial Bridge App Settings with the Dynamic Notch, Notch Sounds and Anonymous Analytics switches" />
<img src="assets/docs/app-settings-light.png#gh-light-mode-only" width="100%" alt="Serial Bridge App Settings with the Dynamic Notch, Notch Sounds and Anonymous Analytics switches" />

App Settings, with the Dynamic Notch and Notch Sounds switches.

1.  Click **App Settings** at the bottom of the sidebar.
2.  Turn **Dynamic Notch** on or off.
3.  Turn **Notch Sounds** on for a short sound when a device connects or disconnects.

**Performance:** Turning **Dynamic Notch** off closes its notification window entirely, which frees a little memory and CPU for demanding sketches.

> [!TIP]
> The notch notifications are also available on their own for Electron apps: [electron-dynamic-island](https://github.com/IrtizaNasar/electron-dynamic-island).

## Works with Loophole (macOS)

[Loophole](https://github.com/IrtizaNasar/Loophole) is a notch app for Arduino IDE that shows when your board is ready to upload. When both apps are running, they work together:

- **One notch.** Serial Bridge's notifications (connected, disconnected, reconnecting) appear in Loophole's notch, in its style, even while Arduino IDE is closed. Serial Bridge's own notch stays hidden, so the two never draw over each other.
- **Uploads work while connected.** Only one program can use a board's port at a time, so normally you would disconnect in Serial Bridge before uploading. With Loophole, you don't need to: when you press Upload, Loophole pauses Serial Bridge as soon as Arduino IDE starts building, the upload goes through, and Serial Bridge reconnects by itself a few seconds later.
- While paused, the connection card shows **Paused**. Press **Connect** to take the board back sooner.
- **Verify** builds too, so it also pauses Serial Bridge for a moment; it reconnects a few seconds after the build ends.
- Loophole's card also has a **Pause for upload** button, for when you want to free the port yourself.

**Dynamic Notch** in App Settings turns Serial Bridge's notifications off wherever they would appear, Loophole's notch included. Pausing for uploads keeps working either way. Loophole's notch is silent, so **Notch Sounds** only apply when Serial Bridge shows its own notch.

Nothing changes on Windows, on Linux, or on a Mac without Loophole: Serial Bridge works exactly as described above.

## Examples

The [`examples/`](examples/) folder contains complete, working examples for p5.js, Arduino and TouchDesigner. The example code is MIT-licensed, so you can use it in your own projects.

- **[touchdesigner](examples/touchdesigner/)**:
  - `SerialBridge_TD.tox`: a drag-and-drop component that turns every device into CHOP channels over OSC
  - See the [TouchDesigner README](examples/touchdesigner/README.md) for the full documentation

- **[p5js-sketches](examples/p5js-sketches/)**:

  - `basic-input-p5js`: Draws a sensor value as a circle
  - `basic-output-p5js`: Sets an LED's brightness from the mouse position
  - `multi-input-easy-p5js`: Draws two sensor values as a circle and a square
  - `multi-input-array-p5js`: Draws a list of sensor values as shapes
  - `store-input-p5js`: Draws a sensor value and saves the readings as a JSON file
  - `store-multi-input-p5js`: Draws a list of sensor values and saves them as a JSON file
  - `bidirectional-interactive-p5js`: A bar chart and line graph of sensor data, with keys that send commands back
  - `ble-control-p5js`: Controls an LED on a Bluetooth board and reads its sensor
  - `test-serial-p5js`: Tests the connection and logs incoming data

- **[device-examples](examples/device-examples/)**:
  - `Muse S (Athena)/p5-emotion-meter`: Mood meter from EEG alpha asymmetry, with calibration

- **[arduino-sketches](examples/arduino-sketches/)**:
  - `basic-sensor`: Sends an analogue sensor value
  - `basic-send-data`: Sends an analogue sensor value (alternative)
  - `basic-recieve-data`: Receives the mouse position and sets an LED's brightness with `analogWrite()`
  - `send-multi-data`: Sends two analogue sensor values
  - `send-multi-array-data`: Sends a list of sensor values
  - `bidirectional-interactive`: Two-way communication with LED control
  - `ble-uno-r4.ino`: BLE example for Arduino Uno R4 WiFi
  - `ble-nano33.ino`: BLE example for Arduino Nano 33 BLE
  - `ble-esp32.ino`: BLE example for ESP32

- **[ml-bridge](examples/ml-bridge/)**:
  - `ble-led-controller`: An Arduino sketch for ML Bridge that switches an LED from its predictions over Bluetooth

## Configuration

### Baud rate

The default baud rate is 9600. To use a different rate, set the same number in your Arduino sketch and in the connection card's **Baud Rate** menu:

```cpp
Serial.begin(115200);
```

### Server port

Serial Bridge runs on port 3000. If another app is using port 3000, it tries ports 3001 to 3004 in turn.

The active server URL is always shown in the sidebar under **Server URL**. Use this URL in the `<script>` tags of your p5.js projects.

## Troubleshooting

The most common fixes:

- **The device won't connect, or the port is busy.** Close the Arduino IDE's Serial Monitor and Serial Plotter (only one app can use a port), refresh the port list, then connect again. Click **Disconnect** before uploading a sketch.
- **Connected, but the sketch receives nothing.** End each message with `Serial.println()`, and check that the ID in your sketch matches the one on the card (IDs are case-sensitive).
- **The data looks garbled.** Match the baud rate on the card to `Serial.begin()` in your sketch (9600 by default).
- **Bluetooth won't connect.** Remove the device from your computer's Bluetooth settings, add it again, and check the **Device Profile**.

More fixes, including RFID, Linux permissions and p5.js connection problems, are in [Troubleshooting](docs/troubleshooting.md).

## Privacy and analytics

Serial Bridge uses [Aptabase](https://aptabase.com/), a privacy-focused analytics service, to collect anonymous usage data. This shows how the app is used and which features to work on next.

### What is collected
- **App version and operating system** (for example, macOS 14.2 or Windows 11)
- **Session length**: how long the app is open
- **Features used**: for example, whether a connection is USB, Bluetooth or RFID, which device profile it uses, and whether OSC is on
- **Errors**: the error message, with file paths removed, to help fix bugs

### What is not collected
- **No personal data**: no IP addresses, names or email addresses
- **No device data**: the data your devices send or receive is never included
- **No files**: your sketches and Arduino code are never read

### Turning analytics off
1. Click **App Settings** in the sidebar.
2. Turn **Anonymous Analytics** off.

Serial Bridge stops sending analytics straight away.

## Licence

**Serial Bridge** is proprietary software. See the full [LICENSE](LICENSE) for details.

| Use case | Licence | Cost |
|----------|---------|------|
| Personal projects, hobbies, creative coding | Individual Use | Free |
| Self-directed learning | Individual Use | Free |
| University or school coursework | Commercial Licence | Paid |
| Coding bootcamp curriculum | Commercial Licence | Paid |
| Company or corporate use | Commercial Licence | Paid |
| Research institute projects | Commercial Licence | Paid |
| Example code in `/examples/` | MIT | Free |

> [!NOTE]
> If an organisation directs, recommends, or facilitates the use of Serial Bridge — even if individuals download it on their own devices — a Commercial Licence is required. Organisations may evaluate the Software for 30 days before purchasing.

For Commercial Licence enquiries, volume pricing, and educational packages, contact **Irtiza Nasar** (<irtizanasar@gmail.com>).

Copyright © 2025-2026 Irtiza Nasar. All rights reserved.

## Contributors

- **[IrtizaNasar](https://github.com/IrtizaNasar)**: lead developer and maintainer
- **[j3nsykes](https://github.com/j3nsykes)**: additional examples and documentation

## Built with

- [Electron](https://www.electronjs.org/): desktop app framework
- [Express](https://expressjs.com/): web server
- [Socket.IO](https://socket.io/): WebSocket communication
- [SerialPort](https://serialport.io/): serial port access
- [node-osc](https://github.com/MylesBorins/node-osc): Open Sound Control (OSC)
- [Web Bluetooth](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API): Bluetooth Low Energy devices
- [nfc-pcsc](https://github.com/pokusew/nfc-pcsc): RFID / NFC readers

## Support

If Serial Bridge is useful to you, you can support its development:

<a href="https://www.buymeacoffee.com/irti">
  <img src="assets/docs/bmc-button.png" alt="Buy Me A Coffee" width="200" />
</a>
