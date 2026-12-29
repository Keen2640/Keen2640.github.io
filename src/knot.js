// The 3D scene at the top of the homepage: the 8,000 Gaussians splatcore trained, drawn live with WebGL2.
// The projection is the one in splatcore's own viewer (github.com/Keen2640/splatcore, web/viewer.js).
// It only draws when somebody turns it or moves the slider. Until it's ready, or without WebGL2, the
// picture underneath stays visible.
export function startKnot(root) {
  const N = 8000, REC = 20, TEX = 1024
  const STEPS = [0, 30, 80, 160, 300, 650, 1500, 3000]
  const PSNR = [11.6, 13.1, 15.6, 20.1, 24.6, 27.7, 29.5, 30.3]
  const scene = root.querySelector('.scene')
  const canvas = scene.querySelector('canvas')
  const train = root.querySelector('#train')
  const turn = root.querySelector('#turn')
  const readout = root.querySelector('#readout')
  const START = 0.6

  const VS = `#version 300 es
  precision highp float; precision highp int;
  uniform highp sampler2D uData; uniform mat3 uR; uniform vec3 uT; uniform float uF, uS;
  in vec2 aCorner; in uint aIndex; out vec4 vColor; out vec3 vConic; out vec2 vOff;
  vec4 get(uint k) { uint p = aIndex * 4u + k; return texelFetch(uData, ivec2(int(p % ${TEX}u), int(p / ${TEX}u)), 0); }
  void main() {
    vec4 c0 = get(0u), c1 = get(1u), c2 = get(2u), col = get(3u);
    vec3 tc = uR * c0.xyz + uT;
    gl_Position = vec4(0, 0, 2, 1);
    if (tc.z < 0.2 || col.a < 1.0 / 255.0) return;
    mat3 S = mat3(c1.x, c1.y, c1.z, c1.y, c1.w, c2.x, c1.z, c2.x, c2.y);
    float iz = 1.0 / tc.z;
    vec3 t0 = vec3(uF * iz, 0.0, -uF * tc.x * iz * iz) * uR, t1 = vec3(0.0, uF * iz, -uF * tc.y * iz * iz) * uR;
    float a = dot(t0, S * t0) + 0.3, b = dot(t0, S * t1), c = dot(t1, S * t1) + 0.3, det = a * c - b * b;
    if (det <= 0.0) return;
    float mid = 0.5 * (a + c), lam = mid + sqrt(max(0.1, mid * mid - det));
    float r = min(ceil(min(3.0, sqrt(2.0 * log(max(1.0001, 255.0 * col.a)))) * sqrt(lam)), 2048.0);
    vOff = aCorner * r;
    vec2 px = uF * tc.xy * iz + vOff;
    gl_Position = vec4(px.x / uS * 2.0, -px.y / uS * 2.0, 0.0, 1.0);
    vConic = vec3(c, -b, a) / det; vColor = col;
  }`
  const FS = `#version 300 es
  precision highp float; in vec4 vColor; in vec3 vConic; in vec2 vOff; out vec4 o;
  void main() {
    float p = -0.5 * (vConic.x * vOff.x * vOff.x + vConic.z * vOff.y * vOff.y) - vConic.y * vOff.x * vOff.y;
    float a = min(0.99, vColor.a * exp(min(p, 0.0)));
    if (a < 1.0 / 255.0) discard;
    o = vec4(vColor.rgb * a, a);
  }`

  // 20 bytes per Gaussian: position and log size (int16), rotation (int8), color and opacity (uint8)
  const decode = (buf) => {
    const i16 = new Int16Array(buf), i8 = new Int8Array(buf), u8 = new Uint8Array(buf), out = []
    for (let s = 0; s < buf.byteLength / REC / N; s++) {
      const f = new Float32Array(N * 14)
      for (let i = 0; i < N; i++) {
        const b = (s * N + i) * REC, o = i * 14
        for (let k = 0; k < 3; k++) { f[o + k] = (i16[b / 2 + k] / 32767) * 4; f[o + 3 + k] = (i16[b / 2 + 3 + k] / 32767) * 10 }
        for (let k = 0; k < 4; k++) { f[o + 6 + k] = i8[b + 12 + k] / 127; f[o + 10 + k] = u8[b + 16 + k] / 255 }
      }
      out.push(f)
    }
    return out
  }
  const load = async (url) => {
    const r = await fetch(url)
    if (!r.ok) throw new Error(`${url}: ${r.status}`)
    return decode(await r.arrayBuffer())
  }

  let stopped = false
  const controls = root.querySelector('.knot-controls')
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, preserveDrawingBuffer: true })
  const start = async () => {
    let shots = null
    const [done] = await load(`${import.meta.env.BASE_URL}data/knot.bin`)
    if (stopped) return
    const prog = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s)
    }
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('shader')
    gl.useProgram(prog)
    const rows = Math.ceil((4 * N) / TEX), packed = new Float32Array(rows * TEX * 4), order = new Uint32Array(N), z = new Float32Array(N)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, TEX, rows)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const corner = gl.getAttribLocation(prog, 'aCorner'), index = gl.getAttribLocation(prog, 'aIndex')
    gl.enableVertexAttribArray(corner); gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, order.byteLength, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(index); gl.vertexAttribIPointer(index, 1, gl.UNSIGNED_INT, 0, 0); gl.vertexAttribDivisor(index, 1)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const u = Object.fromEntries(['uR', 'uT', 'uF', 'uS'].map((k) => [k, gl.getUniformLocation(prog, k)]))

    // fills the texture with the scene part-way between two saved training steps
    const pack = (A, B, t) => {
      const v = new Float32Array(14)
      for (let i = 0; i < N; i++) {
        const o = i * 14, p = i * 16
        const flip = A[o + 6] * B[o + 6] + A[o + 7] * B[o + 7] + A[o + 8] * B[o + 8] + A[o + 9] * B[o + 9] < 0 ? -1 : 1
        for (let k = 0; k < 14; k++) v[k] = A[o + k] + ((k > 5 && k < 10 ? flip : 1) * B[o + k] - A[o + k]) * t
        const l = Math.hypot(v[6], v[7], v[8], v[9]) || 1
        const w = v[6] / l, x = v[7] / l, y = v[8] / l, q = v[9] / l, a = Math.exp(v[3]), b = Math.exp(v[4]), c = Math.exp(v[5])
        const m = [
          (1 - 2 * (y * y + q * q)) * a, 2 * (x * y - w * q) * b, 2 * (x * q + w * y) * c,
          2 * (x * y + w * q) * a, (1 - 2 * (x * x + q * q)) * b, 2 * (y * q - w * x) * c,
          2 * (x * q - w * y) * a, 2 * (y * q + w * x) * b, (1 - 2 * (x * x + y * y)) * c,
        ]
        const cov = (r, s) => m[r] * m[s] + m[r + 1] * m[s + 1] + m[r + 2] * m[s + 2]
        packed.set([v[0], v[1], v[2], 0, cov(0, 0), cov(0, 3), cov(0, 6), cov(3, 3), cov(3, 6), cov(6, 6), 0, 0, v[10], v[11], v[12], v[13]], p)
      }
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TEX, rows, gl.RGBA, gl.FLOAT, packed)
    }

    const draw = () => {
      const size = Math.min(1400, Math.round(scene.clientWidth * Math.min(devicePixelRatio, 2)))
      if (canvas.width !== size) canvas.width = canvas.height = size
      const az = START + (turn.value * Math.PI) / 180, el = 0.42, d = 5.1
      const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el)
      const eye = [d * ce * ca, 0.1 - d * se, d * ce * sa]
      const R = [-sa, 0, ca, se * ca, ce, se * sa, -ce * ca, se, -ce * sa]
      const T = [0, 3, 6].map((r) => -(R[r] * eye[0] + R[r + 1] * eye[1] + R[r + 2] * eye[2]))
      for (let i = 0; i < N; i++) { order[i] = i; z[i] = R[6] * packed[i * 16] + R[7] * packed[i * 16 + 1] + R[8] * packed[i * 16 + 2] }
      order.sort((a, b) => z[b] - z[a])
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, order)
      gl.viewport(0, 0, size, size)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniformMatrix3fv(u.uR, true, R); gl.uniform3fv(u.uT, T); gl.uniform1f(u.uS, size)
      gl.uniform1f(u.uF, (0.5 * size) / Math.tan((25 * Math.PI) / 180))
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N)
    }
    let waiting = false
    const redraw = () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; draw() }) } }

    const setStep = () => {
      const at = +train.value, i = Math.min(STEPS.length - 2, Math.floor(at)), t = at - i
      const mix = (l) => l[i] + (l[i + 1] - l[i]) * t
      readout.textContent = `Step ${Math.round(mix(STEPS)).toLocaleString('en-US')} of 3,000`
      train.setAttribute('aria-valuetext', `${readout.textContent}, about ${mix(PSNR).toFixed(1)} decibels`)
      if (shots) { pack(shots[i], shots[i + 1], t); redraw() }
    }
    let loading
    const getShots = () => (loading ??= load(`${import.meta.env.BASE_URL}data/knot-training.bin`).then((s) => { shots = [...s, done]; setStep() }, () => { loading = null; readout.textContent = "The training steps didn't load. Try again." }))
    for (const e of ['pointerenter', 'pointerdown', 'focus']) train.addEventListener(e, getShots)
    train.addEventListener('input', () => { getShots(); setStep() })

    turn.addEventListener('input', redraw)
    const turnBy = (deg) => { turn.value = ((((+turn.value + deg + 180) % 360) + 360) % 360) - 180; redraw() }
    let last = null
    scene.addEventListener('pointerdown', (e) => { last = e.clientX; scene.setPointerCapture(e.pointerId) })
    scene.addEventListener('pointermove', (e) => { if (last !== null) { turnBy((e.clientX - last) * 0.45); last = e.clientX } })
    for (const e of ['pointerup', 'pointercancel']) scene.addEventListener(e, () => (last = null))
    addEventListener('resize', redraw)

    pack(done, done, 0); draw()
    scene.classList.add('live')
    controls.style.visibility = 'visible'
  }
  // The slider's space is reserved from the start so nothing shifts when it appears; no scene, no slider
  if (gl) start().catch(() => (controls.hidden = true))
  else controls.hidden = true
  return () => {
    stopped = true
  }
}
