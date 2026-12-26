# ASCII Cam

Turn your **webcam or any image into live ASCII art** — right in the browser. No server, no dependencies, no build step.

**Live demo:** [hitesh7333.github.io/ascii-cam](https://hitesh7333.github.io/ascii-cam/)

---

## Features

- Live webcam to ASCII art, refreshed ~12 times per second
- Load any image instead of using the camera
- Adjustable output width (50 – 160 characters)
- Four character ramps: Classic, Blocks, Minimal, Dense
- Invert toggle for dark or light subjects
- Copy the ASCII art or download it as `ascii-cam.txt`
- Everything runs locally — no frames leave your device

## How It Works

1. The video frame (or the loaded image) is drawn to a small hidden canvas.
2. Each pixel's brightness is calculated with the standard luminance formula `0.299R + 0.587G + 0.114B`.
3. Brightness is mapped to a character in the selected ramp.
4. Rows are scaled by 0.5 because monospace characters are about twice as tall as they are wide, which keeps the picture's aspect ratio.

## Run Locally

Open `index.html` in a modern browser, or serve the folder:

```bash
# any static server works
python3 -m http.server 8080
# then open http://localhost:8080
```

Camera access needs `localhost` or HTTPS. Opening the file directly works for image uploads.

## Tech Stack

- HTML, CSS, vanilla JavaScript
- Canvas 2D API and `getUserMedia`

## Project Structure

```text
index.html   # Layout and controls
style.css    # Terminal-style dark theme
ascii.js     # Pure conversion logic (usable in Node too)
script.js    # Camera, canvas, and UI wiring
```

## License

MIT
