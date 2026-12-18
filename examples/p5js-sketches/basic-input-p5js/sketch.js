// Serial Bridge Example - P5.js Sketch
// The same sketch as the README's Quick Start: a circle that follows a sensor

let bridge;
let sensorValue = 0;
let size = 0;

function setup() {
  let canvas = createCanvas(600, 240);
  canvas.parent('canvas-container');

  // Connect to Serial Bridge
  bridge = new SerialBridge();
  // Or: new SerialBridge('http://localhost:3000')

  // Listen for data from device_1
  bridge.onData('device_1', (data) => {
    sensorValue = parseInt(data);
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
