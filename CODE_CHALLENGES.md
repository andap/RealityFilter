# RealityFilter Code Challenges

## Canvas & Image Processing

### Challenge 1: Canvas ImageData Mutation
```javascript
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const video = document.getElementById('video');

function applyFilter() {
  ctx.drawImage(video, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = imageData.data;

  // Invert colors
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = 255 - pixels[i];       // Red
    pixels[i + 1] = 255 - pixels[i + 1]; // Green
    pixels[i + 2] = 255 - pixels[i + 2]; // Blue
  }

  console.log('Filter applied');
}

requestAnimationFrame(applyFilter);
```
**Expected Answer:** Filter appears to do nothing - no visual change on canvas
**Key Concept:** Modified imageData must be put back to canvas with `putImageData()` - mutations don't auto-reflect

---

### Challenge 2: Video Frame Timing
```javascript
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

video.addEventListener('loadedmetadata', () => {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0);
  console.log('Frame captured:', ctx.getImageData(0, 0, 1, 1).data[0]);
});

navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => video.srcObject = stream);
```
**Expected Answer:** Logs `0` (black pixel) even though video dimensions are set correctly
**Key Concept:** `loadedmetadata` fires before first frame is ready - use `canplay` or `playing` event for frame data

---

### Challenge 3: Pixel Array Performance
```javascript
function applySepia(imageData) {
  const pixels = imageData.data;

  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];

    pixels[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
    pixels[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
    pixels[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
  }
}

// 1920x1080 video
const imageData = ctx.getImageData(0, 0, 1920, 1080);
applySepia(imageData);
```
**Expected Answer:** Wrong colors - sepia uses stale `r`, `g`, `b` values after first pixel is modified
**Key Concept:** RGB values must be calculated separately before writing - in-place mutation corrupts dependent calculations

---

## Filter System & State Management

### Challenge 4: Filter State Closure
```javascript
const filters = [];
let currentFilterIndex = 0;

function registerFilter(name, drawFn) {
  filters.push({ name, draw: drawFn });
}

for (let i = 0; i < 3; i++) {
  registerFilter(`Filter ${i}`, () => {
    console.log(`Drawing filter ${i}`);
  });
}

filters[0].draw();
filters[1].draw();
filters[2].draw();
```
**Expected Answer:** Logs "Drawing filter 3" three times
**Key Concept:** Loop variable `i` captured by closure - all functions reference final value after loop completes

---

### Challenge 5: Global Filter Array Timing
```javascript
// filter-a.js
(function() {
  filters.push({
    name: 'Filter A',
    draw: function(ctx) {
      console.log('Total filters:', filters.length);
    }
  });
})();

// filter-b.js
(function() {
  filters.push({
    name: 'Filter B',
    draw: function(ctx) {
      console.log('Total filters:', filters.length);
    }
  });
})();

// main.js
const filters = [];
// Scripts loaded: filter-a.js, filter-b.js

filters[0].draw();
```
**Expected Answer:** Logs "Total filters: 2" when Filter A draws
**Key Concept:** IIFE executes immediately at load time - all filters registered before first draw() call

---

### Challenge 6: Canvas Context State
```javascript
function drawFilterA(ctx, imageData) {
  ctx.globalAlpha = 0.5;
  ctx.putImageData(imageData, 0, 0);
  // Forgot to reset alpha
}

function drawFilterB(ctx, imageData) {
  ctx.putImageData(imageData, 0, 0);
}

drawFilterA(ctx, data);
drawFilterB(ctx, data);
```
**Expected Answer:** Filter B is also semi-transparent (0.5 alpha) instead of fully opaque
**Key Concept:** Canvas context state persists across function calls - `putImageData` ignores global alpha but subsequent draws don't

---

## Video & Media Handling

### Challenge 7: getUserMedia Stream Lifecycle
```javascript
let currentStream = null;

async function switchCamera(facingMode) {
  if (currentStream) {
    currentStream.getTracks().forEach(track => track.stop());
  }

  currentStream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode }
  });

  video.srcObject = currentStream;
  video.play();
}

switchCamera('user');
setTimeout(() => switchCamera('environment'), 1000);
```
**Expected Answer:** Both cameras may stream simultaneously or "environment" camera fails to start
**Key Concept:** Stopping tracks is asynchronous - second getUserMedia may start before first fully releases hardware

---

### Challenge 8: Video Playback State
```javascript
const video = document.createElement('video');
video.src = 'overlay.mp4';
video.loop = true;

function drawWithOverlay(ctx) {
  ctx.drawImage(video, 0, 0);
  requestAnimationFrame(() => drawWithOverlay(ctx));
}

drawWithOverlay(ctx);
```
**Expected Answer:** Black screen or frozen frame - video never plays
**Key Concept:** Video must be explicitly played with `video.play()` - loop only affects behavior after first playthrough

---

## Advanced JavaScript Patterns

### Challenge 9: requestAnimationFrame Closure
```javascript
let filterIndex = 0;

function animate() {
  console.log('Rendering filter:', filterIndex);

  setTimeout(() => {
    filterIndex++;
  }, 5000);

  requestAnimationFrame(animate);
}

animate();
```
**Expected Answer:** Logs "Rendering filter: 0" repeatedly for 5 seconds, then "Rendering filter: 1" repeatedly
**Key Concept:** rAF runs ~60fps - setTimeout executes once while animate() captures updated filterIndex on subsequent frames

---

### Challenge 10: Array Reference in Filter Object
```javascript
const filterConfig = {
  colors: [255, 0, 0]
};

const filter = {
  name: 'Red Filter',
  config: { ...filterConfig },
  draw: function(imageData) {
    const pixels = imageData.data;
    for (let i = 0; i < pixels.length; i += 4) {
      pixels[i] = this.config.colors[0];
    }
  }
};

filterConfig.colors[0] = 0;
filter.draw(imageData);
```
**Expected Answer:** Pixels are set to 0 (black) instead of 255 (red)
**Key Concept:** Spread operator shallow copies - nested arrays still reference original

---

## Gesture & Event Handling

### Challenge 11: Arrow Key Navigation State
```javascript
let currentFilter = 0;
const totalFilters = 5;

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') {
    currentFilter = currentFilter + 1 % totalFilters;
  }
});

// User presses right arrow 3 times
```
**Expected Answer:** currentFilter becomes 3, not 3 (mod 5)
**Key Concept:** Operator precedence - addition happens before modulo, needs parentheses: `(currentFilter + 1) % totalFilters`

---

### Challenge 12: Click Handler on Canvas
```javascript
const canvas = document.getElementById('canvas');
let clickCount = 0;

canvas.addEventListener('click', (e) => {
  clickCount++;
  console.log('Clicks:', clickCount);

  // Redraw canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillText(`Clicks: ${clickCount}`, 50, 50);
});

// User clicks canvas 5 times rapidly
```
**Expected Answer:** May log/display inconsistent click counts if canvas redraws drop events
**Key Concept:** Canvas redraws can be expensive - rapid clicks may queue before DOM updates, text rendering doesn't block event loop

---

## Performance & Optimization

### Challenge 13: Face Detection Memory Leak
```javascript
let detector;

function initFaceDetection() {
  detector = new tracking.ObjectTracker('face');
  detector.setStepSize(2);

  detector.on('track', (event) => {
    event.data.forEach(rect => {
      console.log('Face at:', rect.x, rect.y);
    });
  });
}

function switchFilter(newFilter) {
  initFaceDetection();
  // Start new filter
}

// User switches filters 10 times
```
**Expected Answer:** Multiple face detection instances run simultaneously, degrading performance
**Key Concept:** Event listeners accumulate on detector object - must remove old listeners or stop detector before recreating

---

### Challenge 14: ImageData Buffer Reuse
```javascript
function processFrame() {
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const buffer = new Uint8ClampedArray(imageData.data);

  // Apply filter to buffer
  for (let i = 0; i < buffer.length; i += 4) {
    buffer[i] = 255 - buffer[i];
  }

  ctx.putImageData(new ImageData(buffer, canvas.width, canvas.height), 0, 0);
  requestAnimationFrame(processFrame);
}
```
**Expected Answer:** Works but creates garbage - new Uint8ClampedArray and ImageData objects every frame
**Key Concept:** Reuse imageData and modify in-place to reduce GC pressure - creating new typed arrays per frame is wasteful

---

### Challenge 15: Canvas Size Change During Animation
```javascript
let animationId;

function startAnimation() {
  animationId = requestAnimationFrame(draw);
}

function draw() {
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  applyFilter();
  animationId = requestAnimationFrame(draw);
}

window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

startAnimation();
```
**Expected Answer:** Canvas clears to transparent on resize, animation continues but shows blank frames
**Key Concept:** Setting canvas width/height clears the canvas - resize handler should preserve/redraw content or pause animation
