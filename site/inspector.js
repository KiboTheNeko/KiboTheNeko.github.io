// Interactive 3D inspector. Loaded only when a visitor opens a model.
import * as T from './vendor/three.min.js';

const MODELS = {
  drone: {
    file: 'models/drone.glb', view: [-0.62, 0.42, 0.95], zoom: .84, rise: .1, drop: .05,
    hideExploded: /^wiring/,
    parts: [
      ['LiDAR', 'Spinning sensor on the top deck. It measures the distance to everything around the drone.', /^lidar/, [0, .18, 0]],
      ['ESP32', 'Reads the LiDAR and sends obstacle distances to the flight controller.', /^mcu/, [-.05, .12, 0]],
      ['Radio', 'Air unit that carries video down, and telemetry and commands both ways.', /^radio/, [0, .13, 0]],
      ['Flight controller', 'Pixhawk 6C running PX4. It stabilises the drone and limits motion towards obstacles.', /^fc/, [0, .04, 0]],
      ['GNSS', 'Satellite positioning, raised on a mast away from the power electronics.', /^gnss/, [0, .07, .09]],
      ['Camera', 'Forward view for the pilot and for person tracking.', /^camera/, [0, 0, .11]],
      ['Propulsion', 'Four brushless motors with carbon propellers.', /^motor/, 'out'],
      ['Battery', 'Slung under the frame on rails.', /^battery/, [0, -.05, 0]],
      ['Frame', 'X500 carbon-fibre frame and landing gear.', /^(frame|legs|antenna|deck)/, n => /^(legs|antenna)/.test(n) ? [0, -.05, 0] : n === 'deck' ? [0, .08, 0] : [0, 0, 0]],
    ],
  },
  quadruped: {
    file: 'models/quadruped.glb', view: [0.95, 0.38, 0.75], zoom: 1.12, rise: .035, drop: .12, zUp: true, walks: true,
    parts: [
      ['Body', 'Enclosure for the ESP32-C6 controller, power and wiring.', /^v_Body/, [0, 0]],
      ['Hip', 'Swings the leg sideways, for balance and turning.', /^v_.._(Servo|HIP)/, n => /HIP/.test(n) ? [.05, 0] : [.025, 0]],
      ['Upper leg', 'Driven by the shoulder joint, which sweeps the leg to make each step.', /^v_.*_Arm$/, [.08, -.03]],
      ['Knee servo', 'Bends the knee to lift the foot clear of the ground.', /^v_.*_Knee_servo$/i, [.08, -.075]],
      ['Lower leg', 'Rounded foot that touches down at any leg angle.', /^v_.*_Foot$/, [.08, -.12]],
    ],
  },
};

// Trot gait: diagonal legs step together. Returns the foot position relative to its neutral point, in metres.
const CYCLE = 1, STEP = .11, LIFT = .04, CROUCH = .045;
function trot(leg, phase) {
  const u = (phase + (leg === 'FR' || leg === 'BL' ? 0 : .5)) % 1;
  if (u < .5) return [STEP * (.5 - 2 * u), 0];                     // on the ground, moving back at a steady speed
  const t = 2 * u - 1;                                             // in the air, leaving and landing at ground speed
  return [STEP * (-.5 - t + 6 * t * t - 4 * t * t * t), LIFT * Math.sin(Math.PI * t) ** 2];
}
// Pitch of a limb segment: 0 points straight down, positive swings the lower end backwards.
const pitch = (x, y) => Math.atan2(-x, -y);

export async function open(root) {
  const cfg = MODELS[root.dataset.model], stage = root.querySelector('.stage');
  const loader = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  const { scene: model } = await loader.loadAsync(cfg.file);

  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new T.Scene();
  scene.background = new T.Color('#eef1f5');
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), .04).texture;
  const sun = new T.DirectionalLight('#fff', 1.6);
  sun.position.set(1, 3, 2);
  scene.add(sun);

  // Stand the model on the ground, centred on the origin.
  const rig = new T.Group();
  rig.add(model);
  scene.add(rig);
  if (cfg.zUp) model.rotation.x = -Math.PI / 2;
  rig.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(model, true), centre = box.getCenter(new T.Vector3());
  model.position.set(-centre.x, -box.min.y, -centre.z);
  rig.updateMatrixWorld(true);
  const size = box.getSize(new T.Vector3()), radius = size.length() / 2;
  const CELL = radius / 4, grid = new T.GridHelper(CELL * 24, 24, '#c9d2dc', '#d9e0e7');
  scene.add(grid);

  // Work out which part each mesh belongs to, and where it goes in the exploded view.
  const meshes = [], q = new T.Quaternion();
  model.traverse(o => {
    if (!o.isMesh) return;
    let node = o;
    while (node && !cfg.parts.some(p => p[2].test(node.name)) && !cfg.hideExploded?.test(node.name)) node = node.parent;
    if (!node) return;
    const index = cfg.parts.findIndex(p => p[2].test(node.name));
    // A part with several materials loads as a group of meshes: move the group, not its pieces.
    while (index >= 0 && cfg.parts[index][2].test(node.parent.name)) node = node.parent;
    o.material = o.material.clone();
    o.material.transparent = true;
    let item = meshes.find(m => m.node === node);
    if (!item) {
      const bounds = new T.Box3().setFromObject(node, true);
      item = { node, index, list: [], home: node.position.clone(), shift: new T.Vector3(), out: new T.Vector3(), bounds,
        side: node.name.match(/lf|rf|lb|rb|FL|FR|BL|BR/)?.[0] };
      if (index >= 0) {
        let e = cfg.parts[index][3];
        if (typeof e === 'function') e = e(node.name);
        const c = bounds.getCenter(new T.Vector3());
        if (e === 'out') item.shift.set(Math.sign(c.x) * .07, .03, Math.sign(c.z) * .07);
        else if (e.length === 3) item.shift.fromArray(e);
        else item.shift.set(Math.sign(c.x) * e[0], e[1], Math.sign(c.z) * e[0]).multiplyScalar(index ? 1 : 0);
        item.out.copy(item.shift);
        node.parent.getWorldQuaternion(q).invert();
        item.shift.applyQuaternion(q).divide(node.parent.getWorldScale(new T.Vector3()));
      }
      meshes.push(item);
    }
    item.list.push(o);
  });

  // Measure each leg in its rest pose, so the walk can be solved with inverse kinematics.
  const joints = {}, legs = [];
  if (cfg.walks) {
    model.traverse(o => {
      if (!o.userData.joint) return;
      const axis = new T.Vector3(...o.userData.axis);
      joints[o.userData.joint] = { o, axis, rest: o.quaternion.clone(), at: o.getWorldPosition(new T.Vector3()),
        sign: -Math.sign(axis.clone().applyQuaternion(o.getWorldQuaternion(q)).z) };
    });
    for (const leg of ['FR', 'FL', 'BL', 'BR']) {
      const mesh = meshes.find(m => m.node.name === `v_${leg}_Foot`).list[0], g = mesh.geometry.attributes.position, pts = [], ball = new T.Box3();
      for (let i = 0; i < g.count; i += 6) pts.push(new T.Vector3().fromBufferAttribute(g, i));
      const world = pts.map(p => p.clone().applyMatrix4(mesh.matrixWorld)), low = Math.min(...world.map(p => p.y));
      world.forEach(p => { if (p.y < low + .05) ball.expandByPoint(p); });
      const S = joints[leg + '_Shoulder'], K = joints[leg + '_Knee'], F = ball.getCenter(new T.Vector3());
      legs.push({ leg, S, K, mesh, pts, foot: low + .025, L1: Math.hypot(K.at.x - S.at.x, K.at.y - S.at.y), L2: Math.hypot(F.x - K.at.x, low + .025 - K.at.y),
        a0: pitch(K.at.x - S.at.x, K.at.y - S.at.y), b0: pitch(F.x - K.at.x, low + .025 - K.at.y) });
    }
  }
  const footY = legs.reduce((a, l) => a + l.foot / 4, 0) + CROUCH;
  function step(l, phase, amount) {
    const [dx, dy] = trot(l.leg, phase), y = footY + dy - l.S.at.y, D = Math.hypot(dx, y);
    const a = pitch(dx, y) + Math.acos((l.L1 ** 2 + D * D - l.L2 ** 2) / (2 * l.L1 * D));    // knees point backwards
    const b = pitch(dx + l.L1 * Math.sin(a), y + l.L1 * Math.cos(a));
    turn(l.S, (a - l.a0) * amount);
    turn(l.K, (b - a - l.b0 + l.a0) * amount);
  }
  const turn = (j, angle) => j.o.quaternion.copy(j.rest).multiply(q.setFromAxisAngle(j.axis, j.sign * angle));

  const camera = new T.PerspectiveCamera(30, 1, radius / 50, radius * 40);
  const controls = new T.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false;                      // the page keeps its scroll wheel; use the buttons
  controls.maxPolarAngle = Math.PI * .52;
  renderer.domElement.style.touchAction = 'pan-y';  // vertical swipes still scroll on phones
  const dist = () => radius * cfg.zoom / Math.sin(15 * Math.PI / 180) / Math.min(1, camera.aspect);
  // The camera glides to a goal: the whole model, or the chosen part.
  const goal = { target: new T.Vector3(), dist: 0, done: true };
  function aim(items, keepDistance) {
    if (items) {
      const b = new T.Box3();
      for (const m of items) b.union(m.bounds.clone().translate(m.out.clone().multiplyScalar(explodeTo)));
      b.getCenter(goal.target);
      goal.target.y += explodeTo * cfg.drop - (walking ? CROUCH : 0);
      goal.dist = Math.min(dist(), Math.max(dist() * .2, b.getSize(new T.Vector3()).length() / 2 * 1.35 / Math.sin(15 * Math.PI / 180) / Math.min(1, camera.aspect)));
    } else {
      goal.target.set(0, size.y * .48 + explodeTo * cfg.rise, 0);
      if (!keepDistance) goal.dist = dist();
    }
    goal.done = false;
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function glide(dt) {
    if (goal.done) return false;
    const k = still ? 1 : 1 - Math.exp(-dt * 6), off = camera.position.clone().sub(controls.target);
    controls.target.lerp(goal.target, k);
    const d = off.length() + (goal.dist - off.length()) * k;
    camera.position.copy(controls.target).add(off.setLength(d));
    goal.done = controls.target.distanceTo(goal.target) < radius * .001 && Math.abs(d - goal.dist) < radius * .002;
    return true;
  }
  const home = () => {
    aim();
    controls.target.copy(goal.target);
    camera.position.fromArray(cfg.view).normalize().multiplyScalar(goal.dist).add(goal.target);
    goal.done = true;
    controls.update();
  };
  const zoom = k => {
    goal.dist = Math.min(dist() * 1.6, Math.max(dist() * .15, goal.dist * k));
    goal.done = false;
    wake();
  };

  let explode = 0, explodeTo = 0, walking = false, stride = 0, phase = 0, last = 0, frame = 0, visible = true;
  const v = new T.Vector3();
  function pose(dt) {
    const k = 1 - Math.exp(-dt * 7);
    explode += (explodeTo - explode) * k;
    if (Math.abs(explodeTo - explode) < .001) explode = explodeTo;
    for (const m of meshes) {
      m.node.position.copy(m.home).addScaledVector(m.shift, explode);
      if (m.index < 0) m.node.visible = explode < .05;
    }
    let moving = explode !== explodeTo;
    if (cfg.walks) {
      stride += (walking - stride) * k;
      if (Math.abs(walking - stride) < .002) stride = +walking;
      phase = (phase + dt / CYCLE) % 1;
      for (const l of legs) step(l, phase, stride);
      // Keep the lowest foot on the ground, and move the ground at walking speed.
      rig.position.y = 0;
      rig.updateMatrixWorld(true);
      let ground = Infinity;
      for (const l of legs) for (const p of l.pts) ground = Math.min(ground, v.copy(p).applyMatrix4(l.mesh.matrixWorld).y);
      rig.position.y = -ground;
      grid.position.x = (grid.position.x - 2 * STEP / CYCLE * dt * stride) % CELL;
      moving ||= stride > 0;
    } else rig.position.y = cfg.drop * explode;
    return moving;
  }
  function tick(now) {
    frame = 0;
    const dt = Math.min(.05, (now - last) / 1000 || .016);
    last = now;
    const gliding = glide(dt), moving = pose(dt) || gliding, turning = controls.update();
    renderer.render(scene, camera);
    if (moving || turning) wake();
  }
  function wake() { if (!frame && visible) frame = requestAnimationFrame(tick); }
  controls.addEventListener('change', wake);
  controls.addEventListener('start', () => { last = performance.now(); });

  // Interface
  const info = root.querySelector('.part-info'), tools = root.querySelector('.tools'), list = root.querySelector('.parts');
  const button = (text, label, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = text;
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', () => { last = performance.now(); fn(b); wake(); });
    return b;
  };
  const press = (b, on) => b.setAttribute('aria-pressed', on);
  let picked = -1, side;
  const hint = info.textContent;
  // Parts that repeat on every corner: zoom to one of them, the clicked one or the nearest to the camera.
  function group() {
    const all = meshes.filter(m => m.index === picked);
    if (!all.some(m => m.side)) return all;
    const near = m => m.bounds.getCenter(new T.Vector3()).distanceTo(camera.position);
    side ??= all.reduce((a, b) => near(a) < near(b) ? a : b).side;
    return all.filter(m => m.side === side);
  }
  function pick(i, at) {
    picked = i === picked && (!at || at === side) ? -1 : i;
    side = at;
    [...list.children].forEach((b, n) => press(b, n === picked));
    for (const m of meshes) for (const o of m.list) {
      const on = m.index === picked;
      o.material.emissive.set(on ? '#1b6fc0' : '#000');
      o.material.emissiveIntensity = .3;
      o.material.opacity = picked < 0 || on ? 1 : .14;           // fade the rest so inner parts can be seen
      o.material.depthWrite = picked < 0 || on;
    }
    info.textContent = picked < 0 ? hint : '';
    if (picked >= 0) {
      const b = document.createElement('strong');
      b.textContent = cfg.parts[picked][0] + '. ';
      info.append(b, cfg.parts[picked][1]);
    }
    aim(picked < 0 ? null : group());
    wake();
  }
  const modes = [button('Assembled', '', () => mode(0)), button('Exploded', '', () => mode(1))];
  if (cfg.walks) modes.push(button('Walk', '', () => mode(2)));
  function mode(n) {
    explodeTo = n === 1 ? 1 : 0; walking = n === 2;
    modes.forEach((b, i) => press(b, i === n));
    aim(picked < 0 ? null : group(), true);
  }
  mode(0);
  tools.replaceChildren(...modes, Object.assign(document.createElement('span'), { className: 'gap' }),
    button('−', 'Zoom out', () => zoom(1.2)), button('+', 'Zoom in', () => zoom(1 / 1.2)), button('Reset', 'Reset view', () => { if (picked >= 0) pick(picked, side); mode(0); home(); }));
  list.replaceChildren(...cfg.parts.map((p, i) => button(p[0], '', () => pick(i))));
  press(list.firstChild, false);
  [...list.children].forEach(b => press(b, false));

  // Click a part on the model itself (a drag only rotates).
  const ray = new T.Raycaster(), mouse = new T.Vector2();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
    const hit = ray.intersectObject(model, true).find(h => h.object.visible);
    const m = hit && meshes.find(x => x.list.includes(hit.object));
    if (m && m.index >= 0) pick(m.index, m.side);
  });

  let first = true;
  const fit = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (first) { home(); first = false; }
    pose(0); renderer.render(scene, camera); wake();
  };
  stage.replaceChildren(renderer.domElement);
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute('aria-label', root.dataset.label);
  new ResizeObserver(fit).observe(stage);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); wake(); }).observe(stage);
  fit();
  root.dataset.open = '';
  return { mode, pick, home, pose, legs };
}
