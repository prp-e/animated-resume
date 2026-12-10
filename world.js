import * as T from './vendor/three.module.min.js';

export const spawn = { x: 0, z: 17 };
export const sites = [
  { id: 'forge', name: 'The Emberforge', x: -15, z: -6, tint: 0xffaa5d, wall: 0x535e5a },
  { id: 'archive', name: 'The Rune Archive', x: 15, z: -6, tint: 0x8cccc3, wall: 0x46534d },
  { id: 'pass', name: 'Frostwatch', x: -15, z: -28, tint: 0x9ec9ff, wall: 0x526576 },
  { id: 'scriptorium', name: 'Lantern Scriptorium', x: 15, z: -28, tint: 0xffd385, wall: 0x574438 },
  { id: 'summit', name: 'Summit Beacon', x: 0, z: -51, tint: 0xffc475 },
];

const clamp = T.MathUtils.clamp;
const lerp = T.MathUtils.lerp;
const branches = [...new Set(sites.slice(0, 4).map(({ z }) => z + 5.2))];

function trailDistance(x, z) {
  const branchDistance = Math.min(...branches.map((branch) => Math.abs(z - branch)));
  return Math.min(Math.abs(x), Math.hypot(Math.max(0, Math.abs(x) - 15), branchDistance));
}

let seed = 39275;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

export function ground(x, z) {
  const edge = Math.max(0, Math.abs(x) - 25);
  let y = Math.max(0, -z - 34) * .17 + edge * .13;
  const noise = Math.sin(x * .2 + z * .15) * .22 + Math.sin(z * .27) * .12;
  const pad = Math.min(...sites.map((site) => Math.hypot(x - site.x, z - site.z)));
  y += noise * clamp((pad - 4.8) / 5, 0, 1);
  if (pad < 8 && Math.abs(x) < 8) {
    y = lerp(Math.max(0, -z - 34) * .17, 2.89, clamp((8 - pad) / 4, 0, 1));
  }
  return y;
}

function cone(radius, height, sides = 6) {
  return new T.ConeGeometry(radius, height, sides);
}

function standard(color, extra) {
  return new T.MeshStandardMaterial({ color, roughness: .88, flatShading: true, ...extra });
}

export function buildWorld(canvas) {
  seed = 39275;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.55));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.27;

  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0x9aafb8, .013);
  const camera = new T.PerspectiveCamera(69, 1, .07, 270);
  camera.rotation.order = 'YXZ';
  scene.add(camera);
  scene.add(new T.HemisphereLight(0xd0e6ff, 0x65746d, 2.25));
  const sun = new T.DirectionalLight(0xffdec0, 2.3);
  sun.position.set(44, 44, -58);
  scene.add(sun);

  const obstacles = [];
  const targets = [];
  const animated = [];
  const boxGeo = new T.BoxGeometry();
  const stone = standard(0x405257);
  const wood = standard(0x352a23);
  const roof = standard(0x343d3c);
  const roofSnow = standard(0xb7ccd4);
  const trim = standard(0x877761);
  const iron = standard(0x273337, { metalness: .4 });
  const lampGlass = standard(0xffc367, { emissive: 0xffa237, emissiveIntensity: 2 });
  const specimen = new T.OctahedronGeometry(.41);
  const brass = standard(0xa98250, { metalness: .4 });
  const trail = standard(0x5c6866);
  const scratch = new T.Object3D();

  function mesh(geo, mat, x, y, z, parent = scene) {
    const object = new T.Mesh(geo, mat);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }

  function box(mat, x, y, z, w, h, d, parent = scene) {
    const object = mesh(boxGeo, mat, x, y, z, parent);
    object.scale.set(w, h, d);
    return object;
  }

  function solid(x, z, w, d) {
    obstacles.push({ left: x - w / 2, right: x + w / 2, near: z - d / 2, far: z + d / 2 });
  }

  function configureInstances(geometry, material, instances) {
    const batch = new T.InstancedMesh(geometry, material, instances.length);
    instances.forEach(({ x, y, z, sx, sy, sz, angle = 0, color }, i) => {
      scratch.position.set(x, y, z);
      scratch.rotation.set(0, angle, 0);
      scratch.scale.set(sx, sy, sz);
      scratch.updateMatrix();
      batch.setMatrixAt(i, scratch.matrix);
      if (color) batch.setColorAt(i, color);
    });
    batch.computeBoundingSphere();
    scene.add(batch);
  }

  const sky = new T.Mesh(new T.SphereGeometry(215, 30, 18), new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      low: { value: new T.Color(0xc0ced2) },
      high: { value: new T.Color(0x374f68) },
    },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 low;
      uniform vec3 high;
      varying vec3 direction;
      void main() {
        vec3 ray = normalize(direction);
        float height = clamp(ray.y * 1.8, 0.0, 1.0);
        float sun = max(dot(ray, normalize(vec3(0.55, 0.32, -0.8))), 0.0);
        vec3 skyColor = mix(low, high, height);
        skyColor += vec3(0.65, 0.36, 0.15) * pow(sun, 14.0);
        skyColor += vec3(1.0, 0.80, 0.55) * smoothstep(0.9990, 0.9997, sun);
        gl_FragColor = vec4(skyColor, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  scene.add(sky);

  const terrain = new T.PlaneGeometry(185, 185, 148, 148);
  terrain.rotateX(-Math.PI / 2);
  terrain.translate(0, 0, -31);
  const vertices = terrain.attributes.position;
  const colors = [];
  const snowColor = new T.Color(0xc2d0d5);
  const stoneColor = new T.Color(0x6d7773);
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const z = vertices.getZ(i);
    const road = 1 - clamp((trailDistance(x, z) - 1.1) / 1.4, 0, 1);
    const color = snowColor.clone().lerp(stoneColor, road * (.63 + random() * .28)).multiplyScalar(.86 + random() * .24);
    vertices.setY(i, ground(x, z));
    colors.push(color.r, color.g, color.b);
  }
  terrain.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  terrain.computeVertexNormals();
  mesh(terrain, standard(0xffffff, { vertexColors: true }), 0, 0, 0);

  // The ridges use irregular, snow-capped facets to silhouette the playable valley.
  for (let i = 0; i < 38; i++) {
    const angle = i / 38 * Math.PI * 2;
    const distance = 79 + random() * 38;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance - 21;
    const width = 13 + random() * 18;
    const height = 13 + random() * 34;
    const ridge = cone(width, height, 7);
    const verts = ridge.attributes.position;
    const shade = [];
    for (let j = 0; j < verts.count; j++) {
      const px = verts.getX(j);
      const py = verts.getY(j);
      const pz = verts.getZ(j);
      const jagged = 1 + .26 * Math.sin(px * 2.4 + pz * .19);
      verts.setXYZ(j, px * jagged, py, pz * jagged);
      const color = new T.Color(py > 0 ? 0xb9cbd4 : 0x53656e);
      shade.push(color.r, color.g, color.b);
    }
    ridge.setAttribute('color', new T.Float32BufferAttribute(shade, 3));
    ridge.computeVertexNormals();
    const mountain = mesh(ridge, standard(0xffffff, { vertexColors: true }), x, height * .38, z);
    mountain.rotation.set(random() * .24 - .12, random() * 6.3, random() * .26 - .13);
  }

  const trunks = [];
  const leaves = [];
  const caps = [];
  const rocks = [];
  const pineColors = [0x293f3c, 0x35524b, 0x3f584e, 0x293d39].map((c) => new T.Color(c));
  for (let i = 0; i < 410; i++) {
    const x = (random() - .5) * 132;
    const z = random() * 103 - 77;
    const size = 1.5 + random() * 5.2;
    const nearTrail = trailDistance(x, z) < 3.2 || sites.some((site) => Math.hypot(x - site.x, z - site.z) < 7.6);
    if (nearTrail || Math.hypot(x, z - 17) < 4) continue;
    const y = ground(x, z);
    const angle = random() * 6.3;
    trunks.push({ x, z, y: y + size * .26, sx: size * .095, sz: size * .095, sy: size * .56, angle });
    for (let j = 0; j < 3; j++) {
      const radius = size * (.31 - j * .065);
      const height = size * (.6 - j * .08);
      const top = y + size * (.5 + j * .225);
      const color = pineColors[i % pineColors.length];
      leaves.push({ x, z, y: top, sx: radius, sz: radius, sy: height, angle, color });
      if ((i + j) % 4 !== 0) caps.push({ x, z, y: top + height * .12, sx: radius * .77, sz: radius * .77, sy: height * .79, angle });
    }
    if (Math.abs(x) < 33 && z > -65) solid(x, z, size * .21, size * .21);
  }
  for (let i = 0; i < 185; i++) {
    const x = (random() - .5) * 73;
    const z = random() * 93 - 68;
    if (trailDistance(x, z) < 3.0 || sites.some((site) => Math.hypot(x - site.x, z - site.z) < 6.5)) continue;
    const size = .2 + random() ** 3 * 1.32;
    rocks.push({ x, z, y: ground(x, z) + size * .22, sx: size * 1.1, sz: size, sy: size * .68, angle: random() * 6.3 });
    if (size > .83) solid(x, z, size * 1.5, size * 1.25);
  }
  configureInstances(new T.CylinderGeometry(.8, 1, 1, 5), wood, trunks);
  configureInstances(cone(1, 1, 6), standard(0xffffff), leaves);
  configureInstances(cone(1, 1, 6), roofSnow, caps);
  configureInstances(new T.DodecahedronGeometry(1, 0), stone, rocks);

  function lantern(x, z, tall = 2.6) {
    const y = ground(x, z);
    box(wood, x, y + tall * .48, z, .13, tall * .96, .13);
    box(brass, x, y + tall + .17, z, .43, .12, .43);
    box(iron, x, y + tall - .18, z, .4, .11, .4);
    box(lampGlass, x, y + tall, z, .29, .32, .29);
  }
  for (const z of [13, 3, -9, -19, -31, -42, -49]) {
    const x = z % 2 ? 2.4 : -2.4;
    lantern(x, z);
    if (z >= -19) lantern(-x, z);
  }

  function addTarget(site, y, z, size = 1) {
    const beacon = site.id === 'summit';
    const warm = standard(site.tint, { emissive: site.tint, emissiveIntensity: 1.16 });
    const object = mesh(specimen, warm, site.x, y, z);
    object.scale.setScalar(size);
    const trimRing = mesh(new T.TorusGeometry(.61 * size, .027, 5, 22), warm, site.x, y - .12, z);
    trimRing.rotation.x = Math.PI / 2;
    const item = { ...site, position: new T.Vector3(site.x, y, z), object, trimRing, beacon, activated: false };
    targets.push(item);
    animated.push(item);
    return item;
  }

  function lodge(site, index) {
    const { x, z, wall, tint } = site;
    const y = ground(x, z);
    const tall = index === 1 ? 4.7 : index === 2 ? 4.4 : 3.45;
    const span = index === 1 ? 8.8 : 7.7;
    const depth = 7.3;
    const a = span / 2;
    const b = depth / 2;
    const walls = standard(wall);
    const glass = standard(tint, { emissive: tint, emissiveIntensity: .88 });
    const floor = box(trail, x, y + .02, z, span + .32, .10, depth + .26);
    floor.receiveShadow = true;
    const wallDepth = .35;
    for (const side of [-1, 1]) {
      box(walls, x + side * a, y + tall / 2, z, wallDepth, tall, depth);
      solid(x + side * a, z, wallDepth, depth);
      const frontWidth = a - 1.36;
      const frontX = x + side * (1.36 + frontWidth / 2);
      box(walls, frontX, y + tall / 2, z + b, frontWidth, tall, wallDepth);
      solid(frontX, z + b, frontWidth, wallDepth);
      box(wood, x + side * 1.46, y + 1.18, z + b + .2, .2, 2.36, .44);
      box(trim, x + side * (a -.12), y + tall / 2, z + b + .17, .24, tall, .14);
      const wx = x + side * (a - .9);
      box(wood, wx, y + 1.87, z + b + .20, .92, 1.19, .12);
      box(glass, wx, y + 1.87, z + b + .28, .71, .94, .03);
      box(wood, wx, y + 1.87, z + b + .32, .73, .062, .08);
      box(wood, wx, y + 1.87, z + b + .32, .062, .97, .08);
      const slope = .55;
      const length = (a + .65) / Math.cos(slope);
      const rx = x + side * (a + .5) / 2;
      const ry = y + tall + Math.tan(slope) * (a + .8) / 2;
      box(roof, rx, ry, z, length, .32, depth + 1.03).rotation.z = -side * slope;
      box(roofSnow, rx, ry + .19, z, length * .96, .1, depth + 1.06).rotation.z = -side * slope;
      for (let r = 0; r < 3; r++) {
        const h = .46 + r * .8;
        box(index === 3 ? wood : trim, frontX, y + h, z + b + .19, frontWidth, .07, .06);
      }
    }
    box(walls, x, y + tall / 2, z - b, span, tall, wallDepth);
    solid(x, z - b, span, wallDepth);
    box(wood, x, y + (tall + 2.25) / 2, z + b, 2.75, tall - 2.25, .38);
    box(brass, x, y + 2.26, z + b + .23, 3.16, .15, .26);
    box(glass, x, y + tall - .45, z + b + .24, .38, .38, .11).rotation.z = Math.PI / 4;
    const chimneyX = x + (index === 0 ? -1 : 1) * 2.3;
    box(stone, chimneyX, y + tall + 1.9, z - 1.65, .93, 2.1, .93);
    box(trim, chimneyX, y + tall + 3, z - 1.65, 1.12, .18, 1.1);

    const lecternZ = z - 1.88;
    box(wood, x, y + .49, lecternZ, .72, .98, .62);
    box(brass, x, y + .92, lecternZ, 1.17, .15, .82).rotation.x = .18;
    solid(x, lecternZ, .79, .67);
    for (const side of [-1, 1]) {
      for (let n = 0; n < 3; n++) {
        box(index === 0 ? iron : wood, x + side * (a - .48), y + .31 + n * .57, z - 1.16, .45, .16, 2.38);
      }
      box(glass, x + side * (a - .27), y + 2.12, z - .24, .10, .45, .41);
    }
    lantern(x + 2.2, z + b + .58, 2.12);
    addTarget(site, y + 1.46, lecternZ, .87);
  }
  sites.slice(0, 4).forEach(lodge);

  // A pair of broken columns frame the route from the arrival ridge.
  for (const side of [-1, 1]) {
    const x = side * 3.8;
    const z = 9;
    const y = ground(x, z);
    box(stone, x, y + .15, z, 1.65, .3, 1.65);
    box(stone, x, y + 1, z, 1.02, 1.7, 1.02).rotation.y = .13 * side;
    box(trim, x, y + 1.9, z, 1.19, .26, 1.11);
    solid(x, z, 1.6, 1.6);
  }

  const summit = sites.at(-1);
  const y = ground(summit.x, summit.z);
  const stairs = new T.CylinderGeometry(3.55, 3.85, .23, 10);
  mesh(stairs, stone, 0, y + .06, summit.z);
  mesh(new T.CylinderGeometry(2.35, 2.6, .20, 10), trim, 0, y + .2, summit.z);
  for (const side of [-1, 1]) {
    const x = side * 2.2;
    box(stone, x, y + 1.85, summit.z - .7, .74, 3.7, .74);
    box(trim, x, y + 3.74, summit.z - .7, 1.02, .25, 1.02);
    solid(x, summit.z - .7, .8, .8);
    lantern(side * 3.1, summit.z + 2.8, 1.9);
  }
  box(stone, 0, y + 4.05, summit.z - .7, 5.5, .47, .77);
  mesh(new T.CylinderGeometry(.63, .8, .72, 8), stone, 0, y + .54, summit.z);
  mesh(new T.CylinderGeometry(.97, .56, .28, 8), iron, 0, y + .98, summit.z);
  solid(0, summit.z, 1.22, 1.22);
  const altar = addTarget(summit, y + 1.55, summit.z, 1.05);
  altar.object.material.emissiveIntensity = .28;
  const flame = mesh(new T.IcosahedronGeometry(.78, 0), lampGlass, 0, y + 1.83, summit.z);
  flame.visible = false;
  const beaconLight = new T.PointLight(0xff9a43, 0, 21, 1.8);
  beaconLight.position.set(0, y + 3, summit.z);
  scene.add(beaconLight);

  const held = new T.Group();
  held.position.set(.49, -.365, -.81);
  held.rotation.set(.11, -.22, -.11);
  camera.add(held);
  box(iron, 0, -.045, 0, .22, .051, .19, held);
  box(iron, 0, .138, 0, .22, .053, .19, held);
  box(lampGlass, 0, .047, 0, .151, .158, .129, held);
  for (const x of [-.093, .093]) for (const z of [-.077, .077]) {
    box(iron, x, .047, z, .034, .189, .035, held);
  }
  box(wood, .04, -.145, .028, .075, .19, .074, held).rotation.z = -.3;
  const handle = mesh(new T.TorusGeometry(.064, .012, 5, 12, Math.PI), brass, 0, .159, 0, held);
  handle.rotation.y = Math.PI / 4;
  held.visible = false;

  const flakes = new Float32Array(420 * 3);
  for (let i = 0; i < flakes.length; i += 3) {
    flakes[i] = (random() - .5) * 70;
    flakes[i + 1] = random() * 14;
    flakes[i + 2] = random() * 85 - 60;
  }
  const flakeGeo = new T.BufferGeometry();
  flakeGeo.setAttribute('position', new T.BufferAttribute(flakes, 3));
  const particles = new T.Points(flakeGeo, new T.PointsMaterial({ size: .065, color: 0xe7f7ff, opacity: .76, transparent: true, depthWrite: false }));
  scene.add(particles);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function update(time, delta, moving, playing) {
    held.visible = playing;
    held.position.x = Math.min(.49, camera.aspect * .38);
    if (!reducedMotion) {
      held.position.y = -.365 + Math.sin(time * (moving ? 11 : 2)) * (moving ? .015 : .004);
      for (const item of animated) {
        item.object.rotation.y = time * .8;
        item.object.position.y = item.position.y + Math.sin(time * 2 + item.x) * .085;
      }
      if (flame.visible) {
        flame.rotation.y = time * 1.3;
        flame.scale.set(.67 + Math.sin(time * 5) * .08, 1.55 + Math.cos(time * 8) * .14, .7);
        beaconLight.intensity = 30 + 8 * Math.sin(time * 6);
      }
      if (playing) {
        for (let i = 0; i < flakes.length; i += 3) {
          flakes[i + 1] -= delta * (.8 + i % 4 * .2);
          if (flakes[i + 1] < -.25) flakes[i + 1] += 14;
        }
        flakeGeo.attributes.position.needsUpdate = true;
      }
    }
  }

  function updateEmbers(earned, complete) {
    for (const item of targets) {
      item.activated = earned.includes(item.id);
      if (item.beacon) continue;
      item.object.scale.setScalar(item.activated ? .42 : .87);
      item.object.material.emissiveIntensity = item.activated ? .27 : 1.16;
    }
    flame.visible = complete;
    flame.scale.set(.7, 1.55, .7);
    altar.object.visible = !complete;
    beaconLight.intensity = complete ? 34 : 0;
  }

  function canWalk(x, z) {
    const radius = .32;
    if (Math.abs(x) > 33 || z < -65 || z > 22) return false;
    return obstacles.every(({ left, right, near, far }) => x <= left - radius || x >= right + radius || z <= near - radius || z >= far + radius);
  }

  return { renderer, scene, camera, targets, update, updateEmbers, canWalk };
}
