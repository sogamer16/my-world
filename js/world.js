// The little world beside the wallet: Makkah, Swansea and Melbourne on one tray, as a real 3D model (assets/world/world.glb).
// It is lit the way a game is. Materials are physically based (colour, roughness, metal and normal maps) under an environment
// light and a sun with soft shadows. The frame is kept in high dynamic range, darkened in its corners (ambient occlusion),
// given bloom, and only then brought to the screen with a film curve (ACES). The water moves; at night the windows light up
// and the lighthouse turns. Drag turns it, a tap switches between golden hour and night. Until it has loaded, or where
// WebGL is missing, the picture of it (assets/world/poster.webp) stays.
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, k) => a + (b - a) * k;

// golden hour and night: everything the light does is one of these pairs
const SUN = { colour: [[1, 0.78, 0.53], [0.5, 0.64, 1]], power: [5.4, 0.75], sky: [0.62, 0.13] };
const LAMP = [-0.004, 0.272, -0.409]; // the lamp room of the lighthouse, in the model
const STREET = [[0.3, 0.13, 0.12], [0.62, 0.13, 0.02]]; // two street lamps' worth of light in Melbourne

const QUAD = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const AO = `varying vec2 u; uniform sampler2D depth; uniform mat4 proj, inv; uniform vec2 px;
  vec3 at(vec2 p){ vec4 v = inv * vec4(p * 2. - 1., texture2D(depth, p).r * 2. - 1., 1.); return v.xyz / v.w; }
  void main(){
    if (texture2D(depth, u).r > .9999) { gl_FragColor = vec4(1.); return; }
    vec3 p = at(u), r = at(u + vec2(px.x, 0.)) - p, l = p - at(u - vec2(px.x, 0.)), t = at(u + vec2(0., px.y)) - p, b = p - at(u - vec2(0., px.y));
    vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
    float spin = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))), dark = 0.;
    for (int i = 0; i < 14; i++) {
      float k = (float(i) + .5) / 14., a = spin + float(i) * 2.39996;
      vec3 s = at(u + vec2(cos(a), sin(a)) * sqrt(k) * .085 * vec2(proj[0][0], proj[1][1]) / -p.z) - p;
      float d = length(s); dark += max(dot(n, s) / (d + .0001) - .12, 0.) * smoothstep(.17, .02, d);
    }
    gl_FragColor = vec4(vec3(pow(clamp(1. - dark / 14. * 2.1, 0., 1.), 1.3)), 1.);
  }`;
const BRIGHT = `varying vec2 u; uniform sampler2D map; void main(){ vec3 c = min(texture2D(map, u).rgb, vec3(12.)); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.95, 2.2, l), 1.); }`;
const BLUR = `varying vec2 u; uniform sampler2D map; uniform vec2 way; void main(){ vec3 c = texture2D(map, u).rgb * .227;
  c += (texture2D(map, u + way * 1.385).rgb + texture2D(map, u - way * 1.385).rgb) * .316; c += (texture2D(map, u + way * 3.231).rgb + texture2D(map, u - way * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }`;
const FINAL = `varying vec2 u; uniform sampler2D map, ao, near, far; uniform vec2 px; uniform float bloom;
  vec3 film(vec3 c){ // ACES, the fit by Stephen Hill
    c = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * c;
    c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .432951) + .238081);
    return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c, 0., 1.); }
  vec3 screen(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(.41667)) - .055, step(.0031308, c)); }
  void main(){
    vec4 c = texture2D(map, u); float shade = 0.;
    for (int x = 0; x < 4; x++) for (int y = 0; y < 4; y++) shade += texture2D(ao, u + (vec2(x, y) - 1.5) * px).r; // a 4 by 4 blur takes the grain out
    vec3 glow = (texture2D(near, u).rgb * .55 + texture2D(far, u).rgb * .75) * bloom;
    vec3 light = (c.a > .001 ? c.rgb / c.a : vec3(0.)) * shade / 16. + glow;
    vec3 halo = screen(film(glow)) * (1. - c.a) * .5; // past the model the glow only adds light: anything else is a grey smudge on a light page
    float a = c.a, fade;
    vec2 edge = smoothstep(vec2(0.), vec2(.07, .05), min(u, 1. - u)); fade = edge.x * edge.y; // shadows and glow fade out before the picture ends
    float grain = (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) - .5) / 255.;
    gl_FragColor = vec4((screen(film(light)) + grain) * a + halo, a) * fade;
  }`;

export class World {
  constructor(host, { still, wake }) {
    Object.assign(this, { host, still, wake, night: 0, dark: 0, turn: still ? 0 : -2 * Math.PI, spin: 0, lean: { x: 0, y: 0 }, tip: { x: 0, y: 0 }, shown: true, scale: 1, slow: 0, frames: 0 });
    host.world = this; this.hold();
  }
  async load() {
    if (navigator.connection?.saveData) return;
    const canvas = document.createElement('canvas');
    if (!canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' })) return;
    const T = await import('../vendor/three.js?v=139');
    this.T = T; const r = this.r = new T.WebGLRenderer({ canvas, context: canvas.getContext('webgl2'), alpha: true });
    r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ready = false; this.host.classList.remove('live'); });
    canvas.addEventListener('webglcontextrestored', () => { this.ready = true; this.host.classList.add('live'); this.wake(); });

    const loader = new T.GLTFLoader(); loader.setMeshoptDecoder(T.MeshoptDecoder);
    const model = (await loader.loadAsync('assets/world/world.glb')).scene;
    const scene = this.scene = new T.Scene(), room = new T.RoomEnvironment(), pm = new T.PMREMGenerator(r);
    scene.environment = pm.fromScene(room, 0.03).texture; pm.dispose(); room.dispose();
    this.table = new T.Group(); this.table.add(model); scene.add(this.table);
    model.updateMatrixWorld(true);
    const small = matchMedia('(max-width: 1039px)').matches;
    model.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; this.surface(m); for (const t of [m.material.map, m.material.normalMap]) if (t) t.anisotropy = 8; } });

    const sun = this.sun = new T.DirectionalLight(0xffffff, 1); sun.position.set(-2.1, 1.75, 1.35); sun.castShadow = true;
    sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.radius = 3; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.006;
    Object.assign(sun.shadow.camera, { left: -1.15, right: 1.15, top: 1.05, bottom: -1.05, near: 0.5, far: 5.5 }); scene.add(sun);
    const rim = this.rim = new T.DirectionalLight(0x9fc0ff, 1); rim.position.set(1.8, 1.1, -2.2); scene.add(rim); // cool light from behind draws the edges

    // what shines at night: the lighthouse with its two beams, and the street
    this.street = STREET.map((p) => { const l = new T.PointLight(0xffa24d, 0, 0.75, 1.6); l.position.set(...p); this.table.add(l); return l; });
    this.lamp = new T.Group(); this.lamp.position.set(...LAMP); this.table.add(this.lamp);
    this.beams = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { power: { value: 0 } },
      vertexShader: 'varying float k; varying vec3 n, e; void main(){ k = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; e = -p.xyz; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying float k; varying vec3 n, e; uniform float power; void main(){ float f = abs(dot(normalize(n), normalize(e))); gl_FragColor = vec4(vec3(1., .86, .58) * 1.6, power * pow(k, 2.2) * smoothstep(.02, .7, f) * .55); }' });
    this.spots = [1, -1].map((way) => {
      const cone = new T.CylinderGeometry(0.008, 0.17, 1.1, 40, 1, true); cone.translate(0, -0.55, 0); cone.rotateZ((way * Math.PI) / 2); cone.rotateZ(-way * 0.1);
      this.lamp.add(new T.Mesh(cone, this.beams));
      const s = new T.SpotLight(0xffdc9a, 0, 2.2, 0.24, 0.7, 1.2); s.target.position.set(way, -0.17, 0); this.lamp.add(s, s.target); return s;
    });
    this.bulb = new T.Mesh(new T.SphereGeometry(0.017, 16, 12), new T.MeshBasicMaterial({ color: 0 })); this.lamp.add(this.bulb);

    // the page is the table it stands on: the sun's shadow, and a soft dark patch where it touches
    const floor = new T.Mesh(new T.PlaneGeometry(6, 6), new T.ShadowMaterial({ opacity: 0.2, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.323; floor.receiveShadow = true; scene.add(floor);
    const touch = new T.Mesh(new T.PlaneGeometry(3, 3), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; void main(){ gl_FragColor = vec4(0., 0., .02, .42 * pow(smoothstep(.41, .27, length(u)), 1.6)); }' }));
    touch.rotation.x = -Math.PI / 2; touch.position.y = -0.322; scene.add(touch);

    this.eye = new T.PerspectiveCamera(20, 1, 3, 10); this.eye.position.set(0, 2.02, 5.7); this.eye.lookAt(0, -0.045, 0);
    // the frame, its corners and its glow
    const half = { type: T.HalfFloatType, depthBuffer: false };
    this.frame = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType) });
    this.corners = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.glow = [0, 1, 2, 3].map(() => new T.WebGLRenderTarget(4, 4, half));
    const pass = (fragmentShader, uniforms) => new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, blending: T.NoBlending });
    this.p = {
      ao: pass(AO, { depth: this.frame.depthTexture, proj: this.eye.projectionMatrix, inv: this.eye.projectionMatrixInverse, px: new T.Vector2() }),
      bright: pass(BRIGHT, { map: this.frame.texture }), blur: pass(BLUR, { map: null, way: new T.Vector2() }),
      final: pass(FINAL, { map: this.frame.texture, ao: this.corners.texture, near: this.glow[0].texture, far: this.glow[2].texture, px: new T.Vector2(), bloom: 1 }),
    };
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.flat = new T.Scene(); this.flat.add(this.quad); this.flatEye = new T.Camera();
    this.host.append(canvas); this.resize(); this.light();
    if (r.compileAsync) await r.compileAsync(scene, this.eye).catch(() => {});
    this.ready = true; this.paint(performance.now(), true); this.wake();
    requestAnimationFrame(() => this.host.classList.add('live'));
  }
  // the model's own material, plus two things a texture can't do: water that moves and windows that light up
  surface(m) {
    const u = this.u = { time: { value: 0 }, lit: { value: 0 }, place: { value: m.matrixWorld.clone() }, turned: { value: new this.T.Matrix3() } };
    m.material.envMapIntensity = 1;
    m.material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform mat4 place;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = (place * vec4(position, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float time, lit; uniform mat3 turned;')
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          vec3 base = diffuseColor.rgb; float top = max(base.r, max(base.g, base.b));
          float sea = smoothstep(.12, .4, (base.b - base.r) / (top + .02)) * smoothstep(.02, -.03, vAt.y);
          roughnessFactor = mix(roughnessFactor, .1, sea);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          vec2 w = vAt.xz * 46.; vec2 wave = vec2(cos(w.x + w.y * .6 + time * 1.7) + .7 * cos(w.x * 1.9 - w.y * 1.3 - time * 2.3), cos(w.y * 1.1 - w.x * .5 + time * 1.4) + .7 * cos(w.y * 2.1 + w.x * 1.4 + time * 2.6));
          normal = normalize(normal + turned * vec3(wave.x, 0., wave.y) * .13 * sea);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float pane = smoothstep(.42, .62, (base.r - base.b) / (base.r + .001)) * smoothstep(.3, .5, base.g) * step(.08, vAt.x) * step(-.02, vAt.y) * step(vAt.z, .35);
          totalEmissiveRadiance += vec3(1., .56, .2) * pane * lit;`);
    };
  }
  resize() {
    if (!this.p) return; // still loading
    const w = this.host.offsetWidth, h = this.host.offsetHeight; if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2) * this.scale, W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (this.W === W && this.H === H) return;
    this.W = W; this.H = H; this.r.setPixelRatio(1); this.r.setSize(W, H, false);
    this.frame.setSize(W, H); this.corners.setSize(W >> 1, H >> 1); this.glow.forEach((g, i) => g.setSize(W >> (i < 2 ? 2 : 4), H >> (i < 2 ? 2 : 4)));
    this.p.ao.uniforms.px.value.set(1 / W, 1 / H); this.p.final.uniforms.px.value.set(2 / W, 2 / H);
    const a = w / h, across = Math.max(2.1, 1.33 * a); // as much of the scene as the tray needs, whatever the shape of the box
    this.eye.lookAt(0, a > 1.5 ? -0.105 : -0.045, 0); this.eye.aspect = a; this.eye.fov = (2 * Math.atan(across / a / 2 / this.eye.position.length()) * 180) / Math.PI; this.eye.updateProjectionMatrix();
  }
  light() {
    const k = this.dark, c = SUN.colour, s = this.sun;
    s.color.setRGB(...[0, 1, 2].map((i) => mix(c[0][i], c[1][i], k))); s.intensity = mix(...SUN.power, k);
    this.scene.environmentIntensity = mix(...SUN.sky, k); this.rim.intensity = mix(1.1, 0.7, k);
    this.u.lit.value = mix(0.5, 7, k); this.street.forEach((l) => { l.intensity = 0.55 * k; });
    this.beams.uniforms.power.value = k; this.spots.forEach((l) => { l.intensity = 5 * k; }); this.bulb.material.color.setRGB(9 * k, 7 * k, 4 * k); this.bulb.visible = k > 0.01;
  }
  // called on every frame of the wallet's clock; true while it is still moving
  step(dt) {
    if (this.grip) return true;
    if (this.rested) this.spin *= Math.exp(-2.4 * dt); // it stays where you leave it
    else this.spin += (-this.turn * 3 - this.spin * 3.4) * dt; // the first time, it turns once around and ends facing you
    this.turn += this.spin * dt;
    for (const a of ['x', 'y']) this.tip[a] += (this.lean[a] - this.tip[a]) * (1 - Math.exp(-7 * dt));
    const was = this.dark; this.dark = clamp(was + Math.sign(this.night - was) * dt * (this.still ? 99 : 1.1), 0, 1);
    if ((was - this.night) * (this.dark - this.night) < 0) this.dark = this.night;
    return Math.abs(this.spin) > 0.01 || this.dark !== this.night || Math.abs(this.lean.x - this.tip.x) + Math.abs(this.lean.y - this.tip.y) > 0.05 || (!this.rested && Math.abs(this.turn) > 0.01);
  }
  draw(material, target) { this.quad.material = material; this.r.setRenderTarget(target); this.r.render(this.flat, this.flatEye); }
  paint(now, force) {
    if (!this.ready || !(this.shown || force)) return;
    const { r, T, p, glow } = this, time = this.still ? 0 : now / 1000;
    this.pace(now); this.light();
    this.table.rotation.set((this.tip.x * Math.PI) / 180 * 0.5, this.turn + (this.tip.y * Math.PI) / 180 * 1.3, 0);
    this.lamp.rotation.y = time * 0.7; this.u.time.value = time;
    this.table.updateMatrixWorld(true); this.u.turned.value.setFromMatrix4(new T.Matrix4().multiplyMatrices(this.eye.matrixWorldInverse, this.table.matrixWorld));
    r.shadowMap.needsUpdate = true;
    r.setRenderTarget(this.frame); r.clear(); r.render(this.scene, this.eye);
    this.draw(p.ao, this.corners); this.draw(p.bright, glow[0]);
    const blur = (from, to, i) => { p.blur.uniforms.map.value = from.texture; p.blur.uniforms.way.value.set(i ? 0 : 1 / to.width, i ? 1 / to.height : 0); this.draw(p.blur, to); };
    blur(glow[0], glow[1], 0); blur(glow[1], glow[0], 1); blur(glow[0], glow[3], 0); blur(glow[3], glow[2], 1); blur(glow[2], glow[3], 0); blur(glow[3], glow[2], 1);
    p.final.uniforms.bloom.value = this.dark; // in daylight nothing glows, or the sun on a white wall would
    this.draw(p.final, null);
  }
  // a slower phone gets fewer pixels rather than fewer frames
  pace(now) {
    const ms = now - (this.last || now); this.last = now;
    if (ms <= 0 || ms > 200) return;
    this.slow += ms; if (++this.frames < 40) return;
    const mean = this.slow / this.frames; this.slow = this.frames = 0;
    if (mean > 24 && this.scale > 0.55) { this.scale = Math.max(0.5, this.scale * 0.8); this.resize(); }
  }
  flick() { this.night = this.night ? 0 : 1; this.host.setAttribute('aria-pressed', String(!!this.night)); this.wake(); }
  hold() {
    const el = this.host; let g = null;
    el.addEventListener('pointerdown', (e) => { if (!e.button) g = { id: e.pointerId, x: e.clientX, y: e.clientY, from: this.turn, px: e.clientX, t: e.timeStamp, way: '' }; });
    addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.way) { if (Math.hypot(dx, dy) < 6) return; g.way = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'; if (g.way === 'x') { this.grip = this.rested = true; this.spin = 0; el.classList.add('gripped'); g.from = this.turn - dx * 0.009; } }
      if (g.way !== 'x') return;
      this.turn = g.from + dx * 0.009; const dt = Math.max(e.timeStamp - g.t, 1);
      this.spin = clamp(this.spin * 0.6 + ((e.clientX - g.px) / dt) * 9 * 0.4, -9, 9); g.px = e.clientX; g.t = e.timeStamp; this.wake();
    });
    const end = (e) => { if (!g || e.pointerId !== g.id) return; if (e.timeStamp - g.t > 90) this.spin = 0; this.moved = !!g.way; g = null; this.grip = false; el.classList.remove('gripped'); this.wake(); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    el.addEventListener('click', (e) => { if (e.detail && this.moved) { this.moved = false; return; } this.flick(); });
    el.addEventListener('keydown', (e) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); this.rested = true; this.spin = by * 1.6; this.wake(); } });
  }
}
