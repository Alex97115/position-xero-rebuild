import * as THREE from 'three';

/* ------------------------------------------------------------------ *
 *  Own-code WebGL scene: orb hero, curved "wall of work", line tunnel,
 *  plus a tiny post pass (chromatic split / grain) driven by scroll speed.
 * ------------------------------------------------------------------ */

const WORKS = [
  { name: 'Cognexa', tag: 'AI SYSTEMS', c1: '#0b1020', c2: '#2a1a5e', accent: '#2EE6FF', kind: 'grid' },
  { name: 'Tiny Homes SA', tag: 'ONLINE QUOTES', c1: '#1b130c', c2: '#6a4326', accent: '#FFB36B', kind: 'house' },
  { name: 'Otaku Kulture', tag: 'ONLINE ORDERS', c1: '#150a1f', c2: '#c0206b', accent: '#ffe14d', kind: 'burst' },
  { name: 'Cajee Botes', tag: 'WHATSAPP BOOKINGS', c1: '#06201f', c2: '#14867a', accent: '#d7fff6', kind: 'rings' },
  { name: 'VITAL', tag: 'ONLINE STORE', c1: '#0a2cc4', c2: '#1747ff', accent: '#ffffff', kind: 'blue' },
  { name: 'AUSTEK', tag: 'QUOTE REQUESTS', c1: '#101214', c2: '#3a4046', accent: '#ff6a1f', kind: 'steel' },
  { name: 'PEAK LEADS', tag: 'BOOKED CALLS', c1: '#2b0a4a', c2: '#7a1fa2', accent: '#ffffff', kind: 'peak' },
];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function poster(w, h, item) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, item.c1); grad.addColorStop(1, item.c2);
  g.fillStyle = grad; g.fillRect(0, 0, w, h);

  g.save();
  g.globalAlpha = 0.18; g.strokeStyle = item.accent; g.lineWidth = 1;
  for (let x = 0; x <= w; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y <= h; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.restore();

  // decorative geometry per kind (all drawn here, original artwork)
  g.save();
  g.globalAlpha = 0.9;
  if (item.kind === 'blue') {
    g.fillStyle = '#fff';
    g.font = `700 ${h * 0.62}px Archivo, Arial`;
    g.textAlign = 'left'; g.fillText('DAL', w * 0.02, h * 0.74);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = ['#e63946', '#f1e3c8', '#222', '#b79cd9'][i];
      g.save(); g.translate(w * (0.22 + i * 0.13), h * 0.56); g.rotate(-0.06 + i * 0.03);
      g.beginPath(); g.roundRect(-26, -90 + i * 10, 52, 190, 26); g.fill();
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-26, 60 + i * 10, 52, 40);
      g.restore();
    }
  } else if (item.kind === 'peak') {
    g.fillStyle = item.accent;
    g.fillRect(w * 0.06, h * 0.32, w * 0.34, h * 0.14);
    g.fillRect(w * 0.06, h * 0.55, w * 0.26, h * 0.14);
    g.fillRect(w * 0.06, h * 0.78, w * 0.4, h * 0.1);
    g.beginPath(); g.moveTo(w * 0.52, h * 0.9); g.lineTo(w * 0.72, h * 0.2); g.lineTo(w * 0.94, h * 0.9); g.closePath();
    g.fillStyle = 'rgba(255,255,255,.14)'; g.fill();
  } else if (item.kind === 'rings') {
    g.strokeStyle = item.accent; g.lineWidth = 3;
    for (let r = 60; r < 420; r += 46) { g.globalAlpha = 0.55 - r / 900; g.beginPath(); g.arc(w * 0.72, h * 0.5, r, 0, Math.PI * 2); g.stroke(); }
  } else if (item.kind === 'burst') {
    g.translate(w * 0.72, h * 0.5);
    for (let i = 0; i < 28; i++) { g.rotate((Math.PI * 2) / 28); g.fillStyle = i % 2 ? item.accent : '#ff3d8b'; g.fillRect(40, -5, 300, 10); }
  } else if (item.kind === 'house') {
    g.fillStyle = 'rgba(255,255,255,.12)';
    g.beginPath(); g.moveTo(w * 0.52, h * 0.55); g.lineTo(w * 0.72, h * 0.25); g.lineTo(w * 0.92, h * 0.55); g.closePath(); g.fill();
    g.fillRect(w * 0.55, h * 0.55, w * 0.34, h * 0.32);
    g.fillStyle = item.accent; g.fillRect(w * 0.68, h * 0.66, w * 0.07, h * 0.21);
  } else if (item.kind === 'steel') {
    for (let i = 0; i < 9; i++) {
      g.fillStyle = `rgba(255,255,255,${0.04 + (i % 3) * 0.04})`;
      g.fillRect(w * 0.5 + i * 60, 0, 28, h);
    }
    g.fillStyle = item.accent; g.beginPath(); g.arc(w * 0.78, h * 0.55, 54, 0, Math.PI * 2); g.fill();
  } else {
    g.strokeStyle = item.accent; g.globalAlpha = 0.5; g.lineWidth = 2;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w * 0.74, h * 0.5, 40 + i * 52, 0, Math.PI * 2); g.stroke(); }
  }
  g.restore();

  g.fillStyle = item.accent === '#ffffff' ? '#ffffff' : item.accent;
  g.font = `400 ${Math.round(h * 0.034)}px "IBM Plex Mono", monospace`;
  g.textAlign = 'left';
  g.fillText(item.tag, w * 0.06, h * 0.12);
  g.fillStyle = '#ffffff';
  g.font = `700 ${Math.round(h * (item.name.length > 9 ? 0.15 : 0.19))}px Archivo, Arial, sans-serif`;
  g.fillText(item.name, w * 0.06, h * 0.9);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.x = -1;
  t.anisotropy = 4;
  return t;
}

const noiseGlsl = /* glsl */`
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+7.1; a*=.5; } return s; }
`;

export function createScene(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x05070a, 1);
  const pr = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(pr);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 400);
  camera.position.set(0, 0, 6.2);

  /* ---------- orb ---------- */
  const orb = new THREE.Group();
  const orbMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uT: { value: 0 }, uA: { value: 1 } },
    vertexShader: `varying vec3 vN; varying vec3 vP; varying vec3 vV;
      void main(){ vN = normalize(normalMatrix*normal); vP = position; vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `${noiseGlsl}
      uniform float uT; uniform float uA; varying vec3 vN; varying vec3 vP; varying vec3 vV;
      void main(){
        vec3 n = normalize(vN); vec3 v = normalize(vV);
        float fr = pow(1.-max(dot(n,v),0.), 3.);
        vec3 col = mix(vec3(.015,.02,.03), vec3(.11,.13,.16), n.y*.5+.5);
        col += fr*vec3(.05,.28,.38);
        vec3 r = reflect(-v,n);
        float s1 = pow(max(dot(r,normalize(vec3(-.55,.35,.75))),0.), 14.);
        float s2 = pow(max(dot(r,normalize(vec3(.65,-.45,.6))),0.), 10.);
        float grain = vn(gl_FragCoord.xy*.35 + uT*3.);
        col += step(grain, s1*1.4) * vec3(1.) + step(grain*.9, s2*1.3) * vec3(1.);
        // brushed white ring band
        vec3 p = normalize(vP);
        float ph = atan(p.z,p.x) + uT*.16;
        float band = smoothstep(.62,.18, abs(p.y + .05*sin(ph*3.)));
        float st = fbm(vec2(ph*2.6, p.y*5.)+uT*.05) * (.7+.6*vn(vec2(ph*20., p.y*60.)));
        float m = step(.52, st) * band * step(.1, n.z);
        col = mix(col, vec3(1.), m);
        gl_FragColor = vec4(col, uA);
      }`,
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1.55, 96, 64), orbMat);
  orb.add(sphere);

  const haloMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uA: { value: 1 } },
    vertexShader: `varying vec2 vU; varying vec3 vP; void main(){ vU = uv; vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `${noiseGlsl}
      uniform float uT; uniform float uA; varying vec3 vP;
      void main(){
        float r = length(vP.xy); float a = atan(vP.y,vP.x);
        float rim = smoothstep(1.75,2.0,r) * (1.-smoothstep(2.55,3.05,r));
        float st = fbm(vec2(a*2.2+uT*.1, r*3.)) * (.65+.7*vn(vec2(a*28., r*30.)));
        float m = step(.5, st) * rim;
        // dither the outer edge
        m *= step(vn(gl_FragCoord.xy*.5), 1.-smoothstep(2.2,3.0,r)+.1);
        gl_FragColor = vec4(vec3(1.), m*uA);
      }`,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), haloMat);
  halo.position.z = -.4;
  orb.add(halo);

  // angular wire frame around the orb
  const wirePts = [-2.6,1.7,0, 0,2.4,0,  0,2.4,0, 2.6,1.7,0,  -2.6,1.7,0, -3.1,-1.2,0,  2.6,1.7,0, 3.1,-1.2,0,
    -3.1,-1.2,0, -1.4,-2.3,0,  3.1,-1.2,0, 1.4,-2.3,0,  -1.4,-2.3,0, 0,-2.7,0,  1.4,-2.3,0, 0,-2.7,0];
  const wireGeo = new THREE.BufferGeometry();
  wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(wirePts, 3));
  const wire = new THREE.LineSegments(wireGeo, new THREE.LineBasicMaterial({ color: 0x9fb2c4, transparent: true, opacity: .28 }));
  wire.position.z = -.8;
  orb.add(wire);
  scene.add(orb);

  /* ---------- wall of work (inside of a cylinder, 7 segments) ---------- */
  const wallGroup = new THREE.Group();
  const R = 9, H = 5.2;
  const arc = (Math.PI * 2) / 7.4;
  const panels = [];
  const wallMats = [];
  WORKS.forEach((w, i) => {
    const geo = new THREE.CylinderGeometry(R, R, H, 48, 1, true, Math.PI - (arc * 0.96) / 2, arc * 0.96);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.y = -i * arc;
    wallGroup.add(mesh);
    panels.push(mesh); wallMats.push(mat);
  });
  // faint floor grid under the wall
  const grid = new THREE.GridHelper(40, 40, 0x2ee6ff, 0x2ee6ff);
  grid.material.transparent = true; grid.material.opacity = .08; grid.position.y = -H / 2;
  wallGroup.add(grid);
  wallGroup.position.set(0, 0, -60);
  scene.add(wallGroup);

  /* ---------- tunnel ---------- */
  const tunnel = new THREE.Group();
  const tpos = [];
  const S = 3.2, N = 26, SP = 2.4;
  for (let i = 0; i < N; i++) {
    const z = -i * SP; const s = S;
    tpos.push(-s,-s,z, s,-s,z,  s,-s,z, s,s,z,  s,s,z, -s,s,z,  -s,s,z, -s,-s,z);
  }
  for (const [x, y] of [[-S,-S],[S,-S],[S,S],[-S,S]]) tpos.push(x, y, 0, x, y, -N * SP);
  const tGeo = new THREE.BufferGeometry();
  tGeo.setAttribute('position', new THREE.Float32BufferAttribute(tpos, 3));
  const tMat = new THREE.LineBasicMaterial({ color: 0x2ee6ff, transparent: true, opacity: 0 });
  const tLines = new THREE.LineSegments(tGeo, tMat);
  tunnel.add(tLines);
  tunnel.position.set(0, 0, -200);
  scene.add(tunnel);

  /* ---------- post pass ---------- */
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 0 });
  const post = new THREE.ShaderMaterial({
    uniforms: { tD: { value: rt.texture }, uV: { value: 0 }, uT: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) } },
    vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy,0.,1.); }`,
    fragmentShader: `uniform sampler2D tD; uniform float uV; uniform float uT; varying vec2 vU;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec2 c = vU-.5; float d = dot(c,c);
        vec2 uv = vU + c*d*.05;
        float k = .0012 + uV*.014;
        vec3 col; col.r = texture2D(tD, uv + c*k*2.).r; col.g = texture2D(tD, uv).g; col.b = texture2D(tD, uv - c*k*2.).b;
        float tear = step(.985, h(vec2(floor(vU.y*60.), floor(uT*8.)))) * uV * .04;
        col.r = mix(col.r, texture2D(tD, uv + vec2(tear,0.)).r, .8);
        col *= 1. - d*.55;
        col += (h(vU*900.+uT)-.5)*.035;
        gl_FragColor = vec4(col, 1.);
      }`,
    depthTest: false, depthWrite: false,
  });
  const quadScene = new THREE.Scene();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));

  function resize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    rt.setSize(Math.floor(w * pr), Math.floor(h * pr));
    const portrait = camera.aspect < 0.9;
    camera.fov = portrait ? 62 : 48; camera.updateProjectionMatrix();
    orb.scale.setScalar(portrait ? 0.78 : 1);
  }
  resize();

  // textures need the web fonts; draw when ready
  const ready = (document.fonts && document.fonts.load
    ? Promise.all([document.fonts.load('700 40px Archivo'), document.fonts.load('400 14px "IBM Plex Mono"')]).catch(() => {})
    : Promise.resolve()
  ).then(() => {
    WORKS.forEach((w, i) => { wallMats[i].map = poster(1024, 640, w); wallMats[i].needsUpdate = true; });
  });

  let t = 0;
  const target = new THREE.Vector3();

  /**
   * s: { time, orb:0-1, fly:0-1, wall:0-1, pos:float 0-6, tunnel:0-1, tz:float, vel:0-1, px, py }
   */
  function render(s) {
    t = s.time;
    orbMat.uniforms.uT.value = t; haloMat.uniforms.uT.value = t;
    orbMat.uniforms.uA.value = s.orb; haloMat.uniforms.uA.value = s.orb;
    orb.visible = s.orb > 0.01;
    orb.rotation.y = Math.sin(t * .2) * .12 + s.px * .12 + s.fly * 1.2;
    orb.rotation.x = s.py * .08;
    wire.material.opacity = .28 * s.orb;

    wallGroup.visible = s.wall > 0.01;
    wallMats.forEach(m => { m.opacity = s.wall; });
    tunnel.visible = s.tunnel > 0.01;
    tMat.opacity = .55 * s.tunnel;
    tunnel.position.z = -200 + (s.tz % SP);

    // camera: orb view -> fly -> wall interior (-> tunnel)
    const e = s.fly * s.fly * (3 - 2 * s.fly);
    if (s.tunnel > 0.01 && s.wall < 0.5) {
      camera.position.set(Math.sin(t * .3) * .05, Math.cos(t * .25) * .05, -200 + 4);
      camera.rotation.set(0, Math.PI * 0 + s.px * .02, 0);
    } else {
      const z = 6.2 + (-60 - 6.2) * e;
      camera.position.set(s.px * .08, -s.py * .05, z);
      camera.rotation.order = 'YXZ';
      const yaw = s.fly > 0.5 ? (-s.pos * arc) : 0;
      const wob = Math.sin(t * .4) * .01;
      camera.rotation.set(wob + s.py * .01, yaw + s.px * .015, 0);
    }
    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    post.uniforms.uV.value = s.vel; post.uniforms.uT.value = t;
    renderer.render(quadScene, quadCam);
  }

  return { render, resize, ready, dispose() { renderer.dispose(); } };
}
