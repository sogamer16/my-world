// Works out how the light falls on a card's picture: what glows, and which way each part of the model faces.
// js/scene.js runs this file as a worker, and calls it directly in browsers that can't.
const canvas = (w, h) => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));

// what glows in a picture: its bright, colourful or very light parts, blurred. The shader adds it only near a lit lamp.
function bloomOf(img) {
  const w = 156, h = Math.round((156 * img.height) / img.width), c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const hi = Math.max(p[i], p[i + 1], p[i + 2]), k = Math.max(0, Math.min(1, (hi - 185) / 60)) * (p[i + 3] / 255); p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; p[i + 3] = 255; }
  for (let k = 0; k < 3; k++) { const s = blur(Float32Array.from({ length: w * h }, (_, i) => p[i * 4 + k]), w, h, 3); for (let i = 0; i < s.length; i++) p[i * 4 + k] = s[i]; }
  return d;
}
// three box blurs in a row make a soft round one
function blur(src, w, h, r) {
  let a = src;
  for (let n = 0; n < 6; n++) {
    const across = n % 2 === 0, len = across ? w : h, rows = across ? h : w, step = across ? 1 : w, jump = across ? w : 1, out = new Float32Array(a.length);
    for (let y = 0; y < rows; y++) {
      const at = (i) => a[y * jump + Math.max(0, Math.min(len - 1, i)) * step];
      let s = 0; for (let i = -r; i <= r; i++) s += at(i);
      for (let i = 0; i < len; i++) { out[y * jump + i * step] = s / (2 * r + 1); s += at(i + r + 1) - at(i - r); }
    }
    a = out;
  }
  return a;
}
// which way each part of the model faces (red, green, blue) and its soft outline, for the shadow (alpha)
function shapeOf(z, fg) {
  const w = z.width, h = z.height, c = canvas(w, h);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(z, 0, 0); const near = g.getImageData(0, 0, w, h).data;
  g.clearRect(0, 0, w, h); g.drawImage(fg, 0, 0, w, h); const d = g.getImageData(0, 0, w, h), p = d.data;
  const tall = blur(Float32Array.from({ length: w * h }, (_, i) => near[i * 4]), w, h, 2), dark = blur(Float32Array.from({ length: w * h }, (_, i) => p[i * 4 + 3]), w, h, 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, X = (tall[y * w + Math.max(0, x - 2)] - tall[y * w + Math.min(w - 1, x + 2)]) / 13, Y = (tall[Math.max(0, y - 2) * w + x] - tall[Math.min(h - 1, y + 2) * w + x]) / 13, l = Math.hypot(X, Y, 1);
    p[i * 4] = 127.5 + (127.5 * X) / l; p[i * 4 + 1] = 127.5 + (127.5 * Y) / l; p[i * 4 + 2] = 127.5 + 127.5 / l; p[i * 4 + 3] = dark[i];
  }
  return d;
}

if (typeof document === 'undefined' && typeof self !== 'undefined' && self.postMessage) self.onmessage = ({ data: { id, fg, z } }) => {
  let got = {};
  try { got = { bloom: bloomOf(fg), shape: shapeOf(z, fg) }; } catch { /* the page does it instead */ }
  self.postMessage({ id, ...got }, got.shape ? [got.bloom.data.buffer, got.shape.data.buffer] : []);
};

export { bloomOf, shapeOf };
