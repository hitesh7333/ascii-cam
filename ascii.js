/*
 * ascii.js — pure ASCII conversion logic (no DOM). Works in the browser and in Node.
 */
(function (root) {
  "use strict";

  var RAMPS = {
    classic: " .:-=+*#%@",
    blocks: " ░▒▓█",
    minimal: " .:+#@",
    dense: " .,:;irsXA253hMHGS#9B&@"
  };

  function clamp(value, lo, hi) {
    return Math.max(lo, Math.min(hi, value));
  }

  // Perceived brightness of an RGB pixel (0-255).
  function luminance(r, g, b) {
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }

  // Map one RGB pixel to a single ramp character.
  function pixelToChar(r, g, b, ramp, invert) {
    var chars = ramp || RAMPS.classic;
    var idx = Math.round((luminance(r, g, b) / 255) * (chars.length - 1));
    if (invert) idx = chars.length - 1 - idx;
    return chars.charAt(clamp(idx, 0, chars.length - 1));
  }

  /*
   * Convert RGBA pixel data into ASCII text.
   * Monospace characters are about twice as tall as they are wide, so rows are
   * scaled by 0.5 to keep the picture's aspect ratio.
   */
  function frameToAscii(pixels, width, height, cols, ramp, invert) {
    cols = clamp(Math.round(cols) || 100, 10, 300);
    if (!width || !height || !pixels || pixels.length < 4) return "";

    var rows = Math.max(1, Math.round((height / width) * cols * 0.5));
    var cellW = width / cols;
    var cellH = height / rows;
    var out = [];

    for (var row = 0; row < rows; row++) {
      var sy = Math.min(height - 1, Math.floor((row + 0.5) * cellH));
      var line = "";
      for (var col = 0; col < cols; col++) {
        var sx = Math.min(width - 1, Math.floor((col + 0.5) * cellW));
        var i = (sy * width + sx) * 4;
        line += pixelToChar(pixels[i], pixels[i + 1], pixels[i + 2], ramp, invert);
      }
      out.push(line);
    }
    return out.join("\n");
  }

  var api = {
    RAMPS: RAMPS,
    luminance: luminance,
    pixelToChar: pixelToChar,
    frameToAscii: frameToAscii
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AsciiMagic = api;
})(typeof self !== "undefined" ? self : this);
