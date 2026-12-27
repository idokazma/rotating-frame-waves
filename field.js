// Live wave field of two in-phase point sources that rotate with the observer.
// First-order Green's function: exp(ikR) exp(i Phi), Phi = (w/c^2) Omega z.(r' x r).
// Lengths are in wavelengths and time in periods, so k0 = w = 2 pi and c = 1.
// The 1/R decay is softened so that the outer beams stay visible.
{
const $ = id => document.getElementById(id), cv = $('field'), cx = cv.getContext('2d');
const rate = $('rate'), out = $('out'), W = 2*Math.PI, D = 2, HALF = 9;   // sources at x = -D, +D
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let w, h, img, C, S, t = 0, on = !still, seen = true, last = 0, queued = false;

const LUT = new Uint32Array(256);                                           // dark teal, teal, chrome yellow
for (let i = 0; i < 256; i++) {
  const u = i/127.5 - 1, a = [10, 71, 77], b = u < 0 ? [2, 26, 30] : [250, 203, 48], f = Math.abs(u);
  const c = a.map((v, j) => Math.round(v + (b[j] - v)*f));
  LUT[i] = 255 << 24 | c[2] << 16 | c[1] << 8 | c[0];
}
function size() {
  const r = cv.getBoundingClientRect(), s = Math.min(1, 520/Math.max(r.width, r.height));
  w = cv.width = Math.max(2, Math.round(r.width*s)); h = cv.height = Math.max(2, Math.round(r.height*s));
  img = cx.createImageData(w, h); C = new Float32Array(w*h); S = new Float32Array(w*h); solve();
}
function solve() {                                                          // the complex field, without exp(-iwt)
  const q = rate.value/1000, px = 2*HALF/Math.min(w, h);
  for (let j = 0, n = 0; j < h; j++) for (let i = 0; i < w; i++, n++) {
    const x = (i - w/2)*px, y = (h/2 - j)*px; let a = 0, b = 0;
    for (const d of [-D, D]) {
      const R = Math.hypot(x - d, y), p = W*(R + W*q*d*y), m = 1/Math.sqrt(1 + R/3);
      a += m*Math.cos(p); b += m*Math.sin(p);
    }
    C[n] = a; S[n] = b;
  }
  const v = +rate.value;
  out.textContent = v ? `one turn every ${Math.round(1000/Math.abs(v))} wave cycles, ${v > 0 ? 'anticlockwise' : 'clockwise'}` : 'at rest';
  rate.setAttribute('aria-valuetext', out.textContent);
  $('rest').textContent = v ? 'Stop rotating' : 'Start rotating';
  draw();
}
function draw() {
  const px = new Uint32Array(img.data.buffer), c = Math.cos(W*t)*105, s = Math.sin(W*t)*105;
  for (let n = 0; n < px.length; n++) px[n] = LUT[Math.max(0, Math.min(255, 127.5 + C[n]*c + S[n]*s | 0))];
  cx.putImageData(img, 0, 0);
}
function tick(now) {
  queued = false;
  if (!on || !seen) return;
  t = (t + Math.min(50, now - last)/2600) % 1; last = now; draw(); go();
}
function go() { if (!queued && on && seen) { queued = true; requestAnimationFrame(tick); } }
function label() { $('play').textContent = on ? 'Pause wave' : 'Play wave'; }

rate.addEventListener('input', solve);
$('rest').addEventListener('click', () => { rate.value = +rate.value ? 0 : 6; solve(); });
$('play').addEventListener('click', () => { on = !on; label(); go(); });
const ro = new ResizeObserver(size); ro.observe(cv);
const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; go(); }); io.observe(cv);
label(); size(); go();
}
