# Troubleshooting

Fixes for common problems with Serial Bridge. Back to the [README](../README.md).

## Connection problems

### The device won't connect (Arduino or ESP32)

- Check the board is plugged in by USB.
- Close any other app using the port, such as the Arduino IDE's Serial Monitor.
- Refresh the port list.
- Restart Serial Bridge.


### "Port Busy"

- Another program has the port open. Close the Arduino IDE's Serial Monitor and Serial Plotter, and any other serial app.
- Uploading a sketch also needs the port: click **Disconnect** in Serial Bridge before uploading, then **Connect** again. On a Mac, [Loophole](../README.md#works-with-loophole-macos) does this for you.


### "Permission Needed" (Linux)

- Add yourself to the `dialout` group (see [Linux](../README.md#linux)), then log out and back in.


### The device is connected but your sketch receives nothing

- End each message with `Serial.println()`. If the Data Preview shows text with a *"No line endings yet"* notice, this is the cause.
- Check that the ID in your sketch matches the one on the card. IDs are case-sensitive.


### The data looks garbled ("Some characters look garbled")

- Make sure the baud rate on the card matches the number in your sketch's `Serial.begin()` (9600 by default).
- Send plain text or numbers.


## Bluetooth problems

### Bluetooth connection failed, or "No Services matching UUID"

- **Remove the device** from your computer's Bluetooth settings and **add it again**. This fixes most connection problems.
- Check that the right **Device Profile** is selected for your device.
- Make sure the device is switched on and charged.
- Move the device closer to your computer.
- If it still fails, forget the device in your system settings and restart your computer.


## RFID problems

### The reader list shows a message instead of your reader

- **Windows**: set the Smart Card service to Automatic and start it (see [Windows](../README.md#windows)).
- **Linux**: install and start `pcscd`. If the reader still isn't listed, turn off Linux's own NFC driver (see [Linux](../README.md#linux)).
- Click **Refresh** after plugging the reader in.


### Read or Write fails

- Keep the tag on the reader until the action finishes.
- Check the **Auth Key**. New MIFARE Classic tags use `FFFFFFFFFFFF`.
- Block 0 and the sector trailers (3, 7, 11, …) are protected and can't be written.


## p5.js problems

### The sketch can't connect to Serial Bridge

- Check that Serial Bridge is running.
- Check the **Server URL** in the sidebar (for example `http://localhost:3001`) and use the same port in both script tags: `<script src="http://localhost:3001/socket.io/socket.io.js"></script>`. `new SerialBridge()` picks up the URL from that script.
- Load `socket.io.js` before `serial-bridge.js`.
- Look in the browser console for error messages.


### The sketch receives no data

- Check that the device shows **Connected** in Serial Bridge.
- Check that the ID in your sketch matches the one on the card (case-sensitive).
- Check that the Data Preview shows data arriving. If it doesn't, test the board with the Arduino IDE's Serial Monitor.
