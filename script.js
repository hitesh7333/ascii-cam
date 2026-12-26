(function () {
  "use strict";

  var A = window.AsciiMagic;
  var video = document.getElementById("video");
  var canvas = document.getElementById("canvas");
  var ctx = canvas.getContext("2d", { willReadFrequently: true });
  var output = document.getElementById("output");
  var statusEl = document.getElementById("status");
  var startBtn = document.getElementById("startBtn");
  var stopBtn = document.getElementById("stopBtn");
  var fileInput = document.getElementById("fileInput");
  var colsInput = document.getElementById("cols");
  var colsOut = document.getElementById("colsOut");
  var rampSel = document.getElementById("ramp");
  var invertBox = document.getElementById("invert");
  var copyBtn = document.getElementById("copyBtn");
  var downloadBtn = document.getElementById("downloadBtn");

  var TARGET_WIDTH = 360;
  var MAX_COLS = 160;
  var stream = null;
  var mode = "idle"; // idle | camera | image
  var stillImage = null;
  var rafId = 0;
  var lastDraw = 0;
  var emptyOutput = output.textContent;

  function currentRamp() {
    return A.RAMPS[rampSel.value] || A.RAMPS.classic;
  }

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function drawSource() {
    var w = TARGET_WIDTH;
    if (stillImage) {
      var ratio = stillImage.naturalHeight / stillImage.naturalWidth;
      canvas.width = w;
      canvas.height = Math.max(1, Math.round(w * ratio));
      ctx.drawImage(stillImage, 0, 0, canvas.width, canvas.height);
      return true;
    }
    var vw = video.videoWidth;
    var vh = video.videoHeight;
    if (!vw || !vh) return false;
    canvas.width = w;
    canvas.height = Math.max(1, Math.round(w * (vh / vw)));
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return true;
  }

  function renderFrame() {
    if (!drawSource()) return;
    var cols = Math.min(MAX_COLS, Math.max(20, parseInt(colsInput.value, 10) || 100));
    var pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    var text = A.frameToAscii(pixels, canvas.width, canvas.height, cols, currentRamp(), invertBox.checked);
    output.textContent = text;
    var lines = text.split("\n").length;
    setStatus(cols + " × " + lines + " chars · " + (mode === "camera" ? "live camera" : "image"));
  }

  function loop(ts) {
    if (mode !== "camera") return;
    if (ts - lastDraw > 80) {
      lastDraw = ts;
      renderFrame();
    }
    rafId = requestAnimationFrame(loop);
  }

  async function startCamera() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("this browser has no camera API");
      }
      if (stream) stopCamera();
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 } },
        audio: false
      });
      video.srcObject = stream;
      await video.play();
      stillImage = null;
      mode = "camera";
      startBtn.disabled = true;
      stopBtn.disabled = false;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
    } catch (err) {
      setStatus("Camera blocked: " + (err && err.message ? err.message : "permission denied"));
    }
  }

  function stopCamera() {
    cancelAnimationFrame(rafId);
    if (stream) {
      stream.getTracks().forEach(function (track) { track.stop(); });
      stream = null;
    }
    video.srcObject = null;
    if (mode === "camera") mode = "idle";
    startBtn.disabled = false;
    stopBtn.disabled = true;
    setStatus("Camera stopped");
  }

  function loadImageFile(file) {
    if (!file) return;
    if (!file.type || file.type.indexOf("image/") !== 0) {
      setStatus("Please choose an image file");
      return;
    }
    if (stream) stopCamera();
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      URL.revokeObjectURL(url);
      stillImage = img;
      mode = "image";
      renderFrame();
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      setStatus("Could not load that image");
    };
    img.src = url;
  }

  function copyAscii() {
    var text = output.textContent;
    if (!text || text === emptyOutput) {
      setStatus("Nothing to copy yet");
      return;
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setStatus("ASCII copied to clipboard");
      } catch (e) {
        setStatus("Copy failed — select the art and copy manually");
      }
      ta.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        setStatus("ASCII copied to clipboard");
      }, fallback);
    } else {
      fallback();
    }
  }

  function downloadAscii() {
    var text = output.textContent;
    if (!text || text === emptyOutput) {
      setStatus("Nothing to download yet");
      return;
    }
    var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "ascii-cam.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setStatus("Downloaded ascii-cam.txt");
  }

  startBtn.addEventListener("click", startCamera);
  stopBtn.addEventListener("click", stopCamera);
  fileInput.addEventListener("change", function () {
    loadImageFile(fileInput.files && fileInput.files[0]);
    fileInput.value = "";
  });

  function rerender() {
    colsOut.textContent = colsInput.value;
    if (mode === "image") renderFrame();
  }

  colsInput.addEventListener("input", rerender);
  rampSel.addEventListener("change", rerender);
  invertBox.addEventListener("change", rerender);
  copyBtn.addEventListener("click", copyAscii);
  downloadBtn.addEventListener("click", downloadAscii);

  window.addEventListener("beforeunload", function () {
    if (stream) stream.getTracks().forEach(function (track) { track.stop(); });
  });

  colsOut.textContent = colsInput.value;
})();
