import * as THREE from './vendor/three.module.js';

// Original, code-built WALL-E study. No external model, texture, or CDN requests.
export function mountWalle(slot, review=null) {
  const button = slot.querySelector('.research-robot');
  const stage = slot.querySelector('.walle-stage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({alpha: true, antialias: true, powerPreference: 'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  stage.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-5, 5, 1.8, -1.8, .1, 35);
  camera.position.set(0, 3.9, 12);
  camera.lookAt(0, 1.2, 0);
  const fill = new THREE.HemisphereLight(0xe5f3ff, 0x8a7762, 2.6);
  scene.add(fill);
  const key = new THREE.DirectionalLight(0xfff2d9, 3.1);
  key.position.set(-3, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xc8e7ff, 2.7);
  rim.position.set(3, 3, -4);
  scene.add(rim);

  const textures = [];
  function texture(width, height, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = width;canvas.height = height;
    paint(canvas.getContext('2d'), width, height);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    textures.push(map);
    return map;
  }
  const studio = texture(512, 256, (ctx, w, h) => {
    const fill = ctx.createLinearGradient(0, 0, 0, h);
    fill.addColorStop(0, '#eaf5ff');fill.addColorStop(.5, '#b8c5cd');fill.addColorStop(1, '#655b50');
    ctx.fillStyle = fill;ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';ctx.fillRect(40, 20, 75, 160);ctx.fillRect(300, 10, 130, 110);
  });
  studio.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = studio;
  const material = (color, metalness = .3, roughness = .55) => new THREE.MeshStandardMaterial({color, metalness, roughness});
  const yellow = material(0xd8a533, .45, .55);
  const edge = material(0x87642f, .55, .64);
  const steel = material(0x8b9496, .75, .36);
  const silver = material(0xbfc5c2, .72, .34);
  const dark = material(0x393d3d, .5, .67);
  const rubber = material(0x282d2c, .12, .83);
  const inset = material(0x1b2327, .6, .42);
  const lens = material(0x101e29, .8, .12);
  const blue = material(0x4685a0, .7, .2);
  const bolt = new THREE.CylinderGeometry(.023, .023, .018, 8);
  const boxCache = new Map();
  function roundedBox(w, h, d, radius) {
    const id = [w, h, d, radius].join(',');
    if (boxCache.has(id)) return boxCache.get(id);
    const geo = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4);
    const p = geo.attributes.position;
    const core = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.set(p.getX(i) * w, p.getY(i) * h, p.getZ(i) * d);
      core.set(THREE.MathUtils.clamp(v.x, -w / 2 + radius, w / 2 - radius), THREE.MathUtils.clamp(v.y, -h / 2 + radius, h / 2 - radius), THREE.MathUtils.clamp(v.z, -d / 2 + radius, d / 2 - radius));
      v.sub(core).normalize().multiplyScalar(radius).add(core);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();boxCache.set(id, geo);
    return geo;
  }
  function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
    const item = new THREE.Mesh(geo, mat);item.position.set(x, y, z);parent.add(item);
    return item;
  }
  function box(parent, w, h, d, mat, x = 0, y = 0, z = 0, r = .02) {
    return mesh(parent, roundedBox(w, h, d, Math.min(r, w / 2, h / 2, d / 2)), mat, x, y, z);
  }
  function cylinder(parent, radius, length, mat, x, y, z, axis = 'z') {
    const item = mesh(parent, new THREE.CylinderGeometry(radius, radius, length, 24), mat, x, y, z);
    if (axis === 'z') item.rotation.x = Math.PI / 2;
    if (axis === 'x') item.rotation.z = Math.PI / 2;
    return item;
  }
  function rod(parent, from, to, radius, mat) {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const item = mesh(parent, new THREE.CylinderGeometry(radius, radius, a.distanceTo(b), 12), mat);
    item.position.copy(a).add(b).multiplyScalar(.5);
    item.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
    return item;
  }
  const robot = new THREE.Group();scene.add(robot);
  const chassis = new THREE.Group();robot.add(chassis);

  // Layered compactor housing, service door, charge meter, vents and fasteners.
  const shell=box(chassis, 1.35, 1.06, .99, yellow, 0, 1.15, 0, .065);
  box(chassis, 1.39, .1, 1.01, edge, 0, .64, 0, .025);
  box(chassis, 1.38, .1, 1.03, steel, 0, 1.69, 0, .025);
  box(chassis, 1.12, .66, .035, edge, 0, 1.08, .512);
  const doorMap = texture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#cba144';ctx.fillRect(0, 0, w, h);
    let seed = 13;
    const random = () => {seed = seed * 16807 % 2147483647;return seed / 2147483647;};
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(69,51,30,.14)' : 'rgba(248,223,146,.18)';
      ctx.fillRect(random() * w, random() * h, 1 + random() * 14, 1 + random() * 2);
    }
    ctx.strokeStyle = '#876832';ctx.lineWidth = 5;ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#534b36';ctx.font = 'bold 52px Arial';ctx.fillText('WALL', 35, 255);
    ctx.beginPath();ctx.arc(220, 236, 29, 0, Math.PI * 2);ctx.fillStyle = '#b95339';ctx.fill();
    ctx.font = 'bold 40px Arial';ctx.fillStyle = '#eadfbb';ctx.fillText('E', 207, 250);
    ctx.fillStyle = '#76653e';ctx.font = '12px monospace';ctx.fillText('WASTE ALLOCATION LOAD LIFTER', 35, 286);
    ctx.fillStyle = '#8a713c';ctx.fillRect(355, 30, 110, 45);
    ctx.fillStyle = '#ddd2a8';ctx.font = '12px monospace';ctx.fillText('BNL  723', 363, 58);
  });
  mesh(chassis, new THREE.PlaneGeometry(1.07, .62), new THREE.MeshStandardMaterial({map: doorMap, roughness: .75, metalness: .2}), 0, 1.08, .534);
  box(chassis, .42, .17, .04, dark, -.28, 1.54, .526);
  box(chassis, .38, .12, .047, inset, -.28, 1.54, .55);
  const charge = material(0xaac0b2, .1);
  for (let i = 0; i < 5; i++) box(chassis, .045, .07, .012, i < 4 ? charge : edge, -.41 + i * .065, 1.54, .58, .005);
  cylinder(chassis, .043, .04, material(0xb94735), .38, 1.54, .55);
  box(chassis, .19, .09, .018, steel, .14, 1.54, .55, .006);
  for (let i = 0; i < 7; i++) box(chassis, .018, .23, .025, dark, -.19 + i * .063, .91, -.507, .004);
  for (const x of [-.49, .49]) for (const y of [.84, 1.33]) {
    const screw = mesh(chassis, bolt, steel, x, y, .554);screw.rotation.x = Math.PI / 2;
  }
  for (const s of [-1, 1]) {
    box(chassis, .03, .66, .72, edge, s * .682, 1.13, 0);
    for (let i = 0; i < 5; i++) box(chassis, .04, .03, .49, dark, s * .704, 1.05 + i * .065, -.03, .005);
  }

  // Tread shoes follow a closed track; phase is driven by actual travel distance.
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, .15, -.61), new THREE.Vector3(0, .11, .4),
    new THREE.Vector3(0, .23, .66), new THREE.Vector3(0, .43, .61),
    new THREE.Vector3(0, .77, -.27), new THREE.Vector3(0, .76, -.48),
    new THREE.Vector3(0, .53, -.68)
  ], true, 'centripetal');
  const circumference = curve.getLength();
  const samples = Array.from({length: 512}, (_, i) => ({p: curve.getPointAt(i / 512), t: curve.getTangentAt(i / 512)}));
  const tracks = [], wheels = [], dummy = new THREE.Object3D();
  for (const side of [-1, 1]) {
    const group = new THREE.Group();group.position.x = side * .79;robot.add(group);
    box(group, .24, .28, 1.02, dark, 0, .37, -.02);
    for (const [y, z, r] of [[.35, .41, .23], [.36, -.47, .25], [.65, -.28, .15]]) {
      const wheel = new THREE.Group();wheel.position.set(0, y, z);group.add(wheel);
      cylinder(wheel, r, .23, rubber, 0, 0, 0, 'x');
      cylinder(wheel, r * .72, .25, edge, 0, 0, 0, 'x');
      cylinder(wheel, r * .38, .27, steel, 0, 0, 0, 'x');
      for (let j = 0; j < 5; j++) cylinder(wheel, .022, .282, dark, 0, Math.cos(j * Math.PI * .4) * r * .51, Math.sin(j * Math.PI * .4) * r * .51, 'x');
      wheels.push({wheel, side, radius: r});
    }
    const shoes = new THREE.InstancedMesh(roundedBox(.35, .1, .125, .012), rubber, 42);
    const ribs = new THREE.InstancedMesh(roundedBox(.38, .035, .036, .006), steel, 42);
    shoes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);ribs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    shoes.frustumCulled = ribs.frustumCulled = false;
    group.add(shoes, ribs);tracks.push({shoes, ribs, side});
  }
  function treadPose(phaseLeft, phaseRight, feed=1) {
    for (const track of tracks) {
      const phase = track.side < 0 ? phaseLeft : phaseRight;
      for (let i = 0; i < 42; i++) {
        const progress=feed-(41-i)/42;
        const u = ((progress + phase / circumference) % 1 + 1) % 1;
        const sample = samples[Math.floor(u * 512)];
        dummy.position.copy(sample.p);dummy.rotation.set(Math.atan2(-sample.t.y, sample.t.z), 0, 0);
        if(progress<0){
          const start=samples[0];
          dummy.position.copy(start.p).addScaledVector(start.t,progress*circumference);
          dummy.rotation.x=Math.atan2(-start.t.y,start.t.z);
        }
        dummy.updateMatrix();track.shoes.setMatrixAt(i, dummy.matrix);
        dummy.translateY(-.061);dummy.updateMatrix();track.ribs.setMatrixAt(i, dummy.matrix);
      }
      track.shoes.instanceMatrix.needsUpdate = track.ribs.instanceMatrix.needsUpdate = true;
    }
  }

  // Exposed neck pistons and the two independent binocular eye housings.
  cylinder(chassis, .15, .15, dark, 0, 1.79, -.07, 'y');
  rod(chassis, [-.12, 1.79, -.12], [-.12, 2.12, .03], .066, yellow);
  rod(chassis, [.12, 1.79, -.12], [.12, 2.12, .03], .066, yellow);
  rod(chassis, [0, 1.8, .14], [0, 2.08, .18], .039, steel);
  const head = new THREE.Group();head.position.set(0, 2.12, .08);chassis.add(head);
  box(head, .5, .12, .22, dark, 0, 0, -.06);
  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();eye.position.x = side * .42;eye.rotation.z = side * -.13;head.add(eye);eyes.push(eye);
    const shape = new THREE.Shape();
    shape.moveTo(-.34, -.22);shape.quadraticCurveTo(-.43, -.17, -.43, .03);
    shape.quadraticCurveTo(-.43, .24, -.32, .28);shape.lineTo(.24, .33);
    shape.quadraticCurveTo(.39, .31, .39, .17);shape.lineTo(.33, -.18);
    shape.quadraticCurveTo(.28, -.3, .12, -.28);shape.lineTo(-.34, -.22);
    const housing = new THREE.ExtrudeGeometry(shape, {depth: .22, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: .04, bevelThickness: .035, curveSegments: 12});
    mesh(eye, housing, silver, 0, 0, -.11);
    cylinder(eye, .253, .07, dark, -.015, .018, .172);
    cylinder(eye, .215, .08, steel, -.015, .018, .217);
    cylinder(eye, .184, .084, inset, -.015, .018, .255);
    cylinder(eye, .146, .086, lens, -.015, .018, .274);
    mesh(eye, new THREE.TorusGeometry(.128, .009, 8, 32), blue, -.015, .018, .322);
    cylinder(eye, .097, .008, lens, -.015, .018, .324);
    const glint = mesh(eye, new THREE.SphereGeometry(.047, 12, 8), new THREE.MeshBasicMaterial({color: 0xe0f1f6}), -.053, .077, .333);
    glint.scale.set(.65, .35, .08);
    const reflection = mesh(eye, new THREE.SphereGeometry(.024, 10, 8), blue, .045, -.044, .335);reflection.scale.z = .1;
    for (const x of [-.29, .26]) {const screw = mesh(eye, bolt, dark, x, .21, .16);screw.rotation.x = Math.PI / 2;}
  }

  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group();shoulder.position.set(side * .74, 1.44, .06);chassis.add(shoulder);
    cylinder(shoulder, .12, .17, steel, 0, 0, 0, 'x');
    box(shoulder, .17, .39, .17, edge, side * .04, -.16, .04);
    box(shoulder, .11, .32, .12, silver, side * .04, -.27, .1);
    const hand = new THREE.Group();hand.position.set(side * .05, -.46, .17);shoulder.add(hand);
    box(hand, .25, .11, .25, steel);
    for (const x of [-.08, .08]) {
      box(hand, .075, .25, .12, silver, x, -.11, .07);
      box(hand, .075, .055, .17, dark, x, -.22, .1);
    }
    shoulder.rotation.x = -.22;arms.push(shoulder);
  }
  const props = {};
  for (const name of ['read', 'work', 'game']) {
    props[name] = new THREE.Group();props[name].visible = false;chassis.add(props[name]);
  }
  const paper = material(0xe4e0d0, .05, .85);
  const cover = material(0x42687d, .15, .65);
  for (const side of [-1, 1]) {
    const leaf = new THREE.Group();leaf.position.set(side * .2, 1.02, .85);leaf.rotation.y = -side * .22;props.read.add(leaf);
    box(leaf, .39, .47, .05, cover);
    box(leaf, .35, .43, .03, paper, 0, 0, .04);
    for (let i = 0; i < 6; i++) box(leaf, .24, .008, .006, steel, 0, .13 - i * .047, .058, .001);
  }
  props.work.position.set(0, .94, .85);
  box(props.work, .79, .46, .055, steel, 0, .16, 0);
  box(props.work, .7, .36, .015, inset, 0, .16, .035);
  for (let i = 0; i < 5; i++) box(props.work, .27 + i % 3 * .1, .012, .006, blue, -.08, .28 - i * .055, .048, .001);
  box(props.work, .82, .04, .43, silver, 0, -.08, .16);
  props.game.position.set(0, 1.02, .88);
  box(props.game, .68, .22, .2, dark, 0, 0, 0, .06);
  box(props.game, .04, .12, .025, silver, -.2, 0, .11, .004);
  box(props.game, .12, .04, .025, silver, -.2, 0, .112, .004);
  cylinder(props.game, .025, .025, blue, .18, .04, .115);
  cylinder(props.game, .025, .025, edge, .25, -.025, .115);
  const shadowMap = texture(128, 128, (ctx, w, h) => {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gradient.addColorStop(0, 'rgba(47,62,67,.24)');gradient.addColorStop(1, 'rgba(47,62,67,0)');
    ctx.fillStyle = gradient;ctx.fillRect(0, 0, w, h);
  });
  const shadow = mesh(scene, new THREE.PlaneGeometry(3.6, 2.2), new THREE.MeshBasicMaterial({map: shadowMap, transparent: true, depthWrite: false}));
  shadow.rotation.x = -Math.PI / 2;shadow.position.y = .025;

  let width = 0, height = 0, bound = 2, x = -.7, direction = 1, speed = 0, yaw = .7;
  let phaseLeft = 0, phaseRight = 0, previousYaw = yaw, time = 0, waveUntil = 0;
  let pointer = null, visible = false, frame = 0, previous = 0, lastPaint = 0, disposed = false;
  let action = 'drive';
  const activities = [['drive', 12], ['read', 4], ['drive', 9], ['work', 4], ['drive', 9], ['game', 4], ['drive', 9], ['sleep', 4]];
  let activityIndex = 0, activityTime = 0;
  const damp = (a, b, dt, rate = 6) => THREE.MathUtils.lerp(a, b, 1 - Math.exp(-dt * rate));
  function resize() {
    const rect = stage.getBoundingClientRect();width = rect.width;height = rect.height;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const halfHeight = Math.max(review?2.04:1.55,1.76*height/width), halfWidth = halfHeight * width / height;
    camera.left = -halfWidth;camera.right = halfWidth;camera.top = halfHeight;camera.bottom = -halfHeight;camera.updateProjectionMatrix();
    bound = Math.max(.35, halfWidth - 1.45);x = THREE.MathUtils.clamp(x, -bound, bound);
    if (paused) renderer.render(scene,camera);
  }
  const sizeObserver = new ResizeObserver(resize);sizeObserver.observe(stage);
  function update(dt) {
    time += dt;
    const close = pointer && Math.abs(pointer.x - x) < 1.6 && Math.abs(pointer.y - 1.25) < 1.8;
    if (!close && time >= waveUntil) {
      activityTime += dt;
      if (activityTime > activities[activityIndex][1]) {activityIndex = (activityIndex + 1) % activities.length;activityTime = 0;}
    }
    action = time < waveUntil ? 'wave' : close ? 'watch' : activities[activityIndex][0];
    const distance = bound - direction * x;
    if (distance < .045 && action === 'drive') direction *= -1;
    const targetYaw = action === 'drive' ? direction * 1.03 : THREE.MathUtils.clamp((pointer?.x ?? x) - x, -.8, .8) * .25;
    yaw = damp(yaw, targetYaw, dt, 4.2);
    const turning = Math.abs(yaw - targetYaw) > .35;
    const targetSpeed = action === 'drive' && !turning ? direction * Math.min(.72, Math.max(.16, distance * 1.5)) : 0;
    speed = damp(speed, targetSpeed, dt, 5);x = THREE.MathUtils.clamp(x + speed * dt, -bound, bound);
    robot.position.x = x;robot.rotation.y = yaw;
    chassis.position.y = Math.sin(time * 10) * Math.min(.008, Math.abs(speed) * .012);
    const turningDistance = (yaw - previousYaw) * .8;previousYaw = yaw;
    phaseLeft += Math.abs(speed) * dt - turningDistance;
    phaseRight += Math.abs(speed) * dt + turningDistance;
    treadPose(phaseLeft, phaseRight);
    for (const {wheel, radius, side} of wheels) wheel.rotation.x = (side < 0 ? phaseLeft : phaseRight) / radius;
    const gaze = pointer ? THREE.MathUtils.clamp((pointer.x - x) * .28 - yaw, -.9, .9) : -yaw * .7;
    head.rotation.y = damp(head.rotation.y, gaze, dt);
    const usingProp = ['read', 'game', 'work'].includes(action);
    const headTilt = action === 'sleep' ? .47 : usingProp ? .25 : pointer ? THREE.MathUtils.clamp((1.8 - pointer.y) * .2, -.35, .3) : -.06;
    head.rotation.x = damp(head.rotation.x, headTilt, dt);
    head.rotation.z = damp(head.rotation.z, action === 'watch' ? Math.sin(time * 1.4) * .08 : Math.sin(time * .7) * .025, dt);
    arms[1].rotation.z = damp(arms[1].rotation.z, action === 'wave' ? 2.4 + Math.sin(time * 10) * .28 : -.05, dt, 8);
    for (const arm of arms) arm.rotation.x = damp(arm.rotation.x, usingProp ? -.97 + Math.sin(time * (action === 'work' ? 14 : 3)) * .045 : -.22, dt);
    for (const [name, prop] of Object.entries(props)) prop.visible = name === action;
    for (const eye of eyes) eye.rotation.z = damp(eye.rotation.z, Math.sign(eye.position.x) * (action === 'sleep' ? -.32 : -.13), dt);
    shadow.position.x = x;slot.dataset.action = action;
  }
  const bayTime=5,duration=7+bayTime;
  const rate=2;
  let elapsed=0,paused=reduced.matches;
  let outer=0;
  const ease=(start,duration,clock=elapsed)=>{
    const t=THREE.MathUtils.clamp((clock-start)/duration,0,1);
    return t*t*t*(10+t*(6*t-15));
  };
  // The service bay sits behind the removable front hatch. Only render it while open.
  const bay=new THREE.Group();chassis.add(bay);
  const brass=material(0xcb8733,.72,.32), board=material(0x09403e,.32,.47);
  const copper=material(0xc36032,.62,.31), graphite=material(0x172027,.62,.42);
  const power=material(0xa12a18,.18), jacket=material(0x194b61,.35);
  const lights=[0x4df1ca,0x79bbff,0xffb636].map(color=>({lamp:material(0x102627),tint:new THREE.Color(color)}));
  const carriage=(parent,x,y,z)=>{
    const g=new THREE.Group();parent.add(g);g.position.set(x,y,z);return g;
  };
  const rack=carriage(bay,0,1.16,0);
  box(rack,1.22,.94,.14,inset,0,0,-.28);
  for(const side of [-1,1]){
    box(rack,.064,.93,.72,steel,.58*side,0,0);
    for(const y of [-.37,.37])cylinder(rack,.036,.54,brass,side*.5,y,.058);
  }
  box(rack,1.1,.06,.55,dark,0,-.42,.045);
  const pack=carriage(bay,.24,1.16,-.04);
  const motor=carriage(bay,-.293,1.026,0);
  const loom=carriage(bay,0,0,0);
  const cooler=carriage(bay,.24,1.19,.427);
  const rotor=carriage(cooler,0,0,.01);
  const wires=[];
  function tube(parent,mat,r,points){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    const geo=new THREE.TubeGeometry(path,48,r,8,false);
    mesh(parent,geo,mat);
    wires.push(geo);
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*.116;
    cylinder(pack,.055,.637,jacket,x,0,0,'y');
    for(const sign of [-1,1]){
      cylinder(pack,.055,.045,steel,x,sign*.328,0,'y');
      cylinder(pack,.037,.012,copper,x,sign*.356,0,'y');
      box(pack,.084,.018,.006,silver,x,sign*.264,.054,.002);
    }
    box(pack,.011,.305,.006,blue,x,.045,.055,.002);
  }
  for(const sign of [-1,1]){
    box(pack,.60,.044,.195,graphite,0,sign*.374,0);
    box(pack,.59,.056,.035,brass,0,sign*.21,.073,.006);
  }
  // Two coaxial bearing stacks: motor winding, steel rotor, reduction stage.
  for(const [y,r] of [[0,.191],[.36,.128]]){
    cylinder(motor,r,.43,graphite,0,y,.024);
    for(let j=0;j<8;j++)cylinder(motor,r+.008,.017,j%3===0?steel:copper,0,y,-.14+j*.043);
    cylinder(motor,r,.036,steel,0,y,.241);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      box(motor,r*.26,r*.47,.067,copper,Math.sin(a)*r*.72,y+Math.cos(a)*r*.72,.28,.008).rotation.z=-a;
    }
    cylinder(motor,r*.45,.074,steel,0,y,.285);
    cylinder(motor,r*.34,.08,graphite,0,y,.293);
  }
  for(let i=0;i<3;i++){
    const h=1.56+i*.018,x=.468+i*.019;
    tube(loom,[power,copper,rubber][i],.008,[
      [-.453,1.13,.17],[-.49-i*.018,1.26,.18],[-.49-i*.018,1.47,.19],
      [-.416,h,.205],[-.285,h,.21],[-.075,h,.22],[.055,h,.24],[.156+i*.04,1.55,.29]]);
    tube(loom,[copper,jacket,rubber][i],.008,[
      [.405,1.46+i*.018,.35],[x,1.423,.36],[x,1.26,.36],
      [x,.927,.36],[.435,.839-i*.018,.36],[.337,.826-i*.018,.344]]);
  }
  const clips=carriage(bay,0,0,0);
  for(const x of [-.355,-.094])box(clips,.028,.067,.05,graphite,x,1.578,.22,.005);
  for(const y of [1.35,1.07,.934])box(clips,.068,.028,.053,graphite,.487,y,.36,.005);
  for(const [x,y] of [[.405,1.478],[.337,.808]])box(clips,.042,.066,.048,steel,x,y,.34,.004);
  const circuit=carriage(bay,.24,1.16,.29);
  box(circuit,.56,.75,.056,board);
  const pcb=texture(512,680,(ctx,w,h)=>{
    ctx.fillStyle='#093739';ctx.fillRect(0,0,w,h);
    ctx.lineWidth=2;
    for(let j=0;j<4;j++){
      ctx.save();ctx.translate(w/2,h/2-26);ctx.rotate(j*Math.PI/2);
      for(let i=-14;i<=14;i++){
        const x=i*9,dy=155+(i+14)%6*9,l=x+Math.sign(x)*38;
        ctx.strokeStyle=i%4?'#438379':'#cb9956';ctx.beginPath();
        ctx.moveTo(x,107);ctx.lineTo(x,dy);ctx.lineTo(l,dy+38);ctx.lineTo(l,dy+82);ctx.stroke();
        ctx.fillStyle='#d5b775';ctx.beginPath();ctx.arc(l,dy+82,3.5,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
    ctx.fillStyle='#efffe7';ctx.font='bold 16px monospace';ctx.fillText('CTRL   /   07    REV. B',26,43);
    for(let i=0;i<8;i++)for(const x of [16,440]){
      ctx.fillStyle='#c5b892';ctx.fillRect(x,110+i*62,53,3);
      ctx.fillStyle='#80948a';ctx.fillRect(x,119+i*62,28,4);
    }
  });
  mesh(circuit,new THREE.PlaneGeometry(.554,.744),new THREE.MeshStandardMaterial({map:pcb,roughness:.56}),0,0,.029);
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      for(const k of [-1,1])box(circuit,.045,.009,.018,steel,.221*s,(j-2)*.108+k*.043,.041,.002);
      box(circuit,.027,.016,.008,steel,.221*s,(j-2)*.108,.062,.002);
    }
    for(let i=0;i<4;i++){
      const x=s*(.055+.052*i);
      cylinder(circuit,.018,.042,graphite,x,-.245,.053);
      cylinder(circuit,.016,.004,steel,x,-.245,.075);
    }
    for(const h of [-.342,.342])cylinder(circuit,.017,.026,steel,s*.247,h,.042);
  }
  lights.forEach(({lamp},i)=>{
    const x=.067+i*.055;
    box(circuit,.052,.039,.024,graphite,x,.323,.049,.005);
    box(circuit,.038,.018,.012,lamp,x,.323,.064,.004);
  });
  box(circuit,.163,.045,.074,inset,-.04,.374,.018,.006);
  for(let i=-4;i<=4;i++)box(circuit,.012,.031,.01,brass,i*.016-.04,.373,.055,.002);
  const chip=carriage(bay,.24,1.19,.36);
  box(chip,.313,.31,.058,inset);
  box(chip,.227,.221,.02,steel,0,0,.038);
  box(chip,.155,.155,.012,blue,0,0,.052);
  for(let i=-3;i<=3;i++)box(chip,.011,.137,.003,jacket,i*.021,0,.059,.001);
  for(let j=0;j<4;j++){
    const edge=carriage(cooler,0,0,0);edge.rotation.z=j*Math.PI/2;
    box(edge,.305,.022,.034,graphite,0,.146,0,.004);
    cylinder(edge,.013,.018,steel,.135,.135,.018);
    for(let i=-5;i<=5;i++)box(edge,.009,.034,.016,steel,i*.021,.131,-.005,.002);
  }
  mesh(cooler,new THREE.TorusGeometry(.114,.009,8,48),steel,0,0,.008);
  for(let i=0;i<9;i++){
    const blade=carriage(rotor,0,0,0);blade.rotation.z=i*Math.PI*2/9;
    box(blade,.037,.076,.012,graphite,.013,.068,0,.005).rotation.z=.32;
  }
  cylinder(rotor,.038,.026,steel,0,0,0);
  cylinder(rotor,.022,.008,copper,0,0,.016);
  for(const side of [-1,1]){
    for(let j=-4;j<=4;j++){
      box(chip,.012,.046,.016,brass,j*.031,side*.173,0,.003);
      box(chip,.046,.012,.016,brass,side*.173,j*.031,0,.003);
      box(circuit,.008,.145,.006,brass,j*.031,.03+side*.226,.032,.002);
    }
    for(let i=0;i<5;i++)box(circuit,.054,.08,.032,dark,side*.221,(i-2)*.108,.044,.006);
  }
  for(let i=0;i<6;i++)box(circuit,.05,.04,.022,brass,-.19+i*.076,-.32,.04,.004);
  function gear(x,y,teeth,metal){
    const radius=teeth*.009;
    cylinder(motor,.032,.19,steel,0,y-1.026,.319);
    const g=carriage(bay,x,y,.349),profile=new THREE.Shape();
    for(let j=0;j<teeth;j++)for(const [k,h] of [[-.5,-.02],[-.32,-.02],[-.17,.016],[.17,.016],[.32,-.02]]){
      const a=(j+k)*2*Math.PI/teeth;
      profile[j===0&&k===-.5?'moveTo':'lineTo']((radius+h)*Math.cos(a),(radius+h)*Math.sin(a));
    }
    for(let i=0;i<6;i++){
      const hole=new THREE.Path(),a=i*Math.PI/3;
      hole.absarc(radius*.57*Math.cos(a),radius*.57*Math.sin(a),radius*.165,0,Math.PI*2,true);
      profile.holes.push(hole);
    }
    mesh(g,new THREE.ExtrudeGeometry(profile,{depth:.042,bevelThickness:.002,bevelSize:.002,bevelSegments:1,curveSegments:5}),metal);
    cylinder(g,.061,.052,dark,0,0,.025);
    cylinder(g,.035,.021,steel,0,0,.061);
    mesh(g,new THREE.TorusGeometry(radius*.8,.005,6,48),metal===brass?copper:dark,0,0,.044);
    for(let i=0;i<6;i++)cylinder(g,.008,.008,silver,.048*Math.cos(i*Math.PI/3),.048*Math.sin(i*Math.PI/3),.054);
    return g;
  }
  const drive=gear(-.293,1.026,24,brass),idler=gear(-.293,1.386,16,silver);
  const bayMoves=[
    [rack,2.44,.54,0,2.5,0],[pack,2.94,.61,0,2.4,0],[motor,3.28,.61,0,0,2.2],
    [drive,3.94,.53,0,0,2.25],[idler,4.15,.53,0,0,2.25],
    [circuit,4.52,.55,0,0,2.5],[chip,5.11,.56,0,0,2.9],
    [clips,6.04,.32,0,0,.081],[cooler,6.13,.52,0,0,.78]
  ].map(([node,start,duration,x,y,z])=>({node,start,duration,rest:node.position.clone(),offset:new THREE.Vector3(x,y,z)}));
  // Batch repeated fins, pins and windings within each independently moving part.
  for(const {node} of bayMoves){
    const batches=new Map();
    for(const child of node.children){
      if(!child.isMesh)continue;
      const key=child.geometry.id+':'+child.material.id;
      if(!batches.has(key))batches.set(key,[]);
      batches.get(key).push(child);
    }
    for(const items of batches.values()){
      if(items.length<3)continue;
      const instances=new THREE.InstancedMesh(items[0].geometry,items[0].material,items.length);
      items.forEach((item,i)=>{
        item.updateMatrix();instances.setMatrixAt(i,item.matrix);node.remove(item);
      });
      node.add(instances);
    }
  }
  function serviceBay(){
    const focus=ease(2.18,1.58)*(1-ease(6.9,1.46));
    fill.intensity=2.6-1.48*focus;
    rim.intensity=2.7+1.6*focus;
    key.position.x=-3+focus*4.8*ease(4.4,3.3);
    bay.visible=elapsed>=2.44 && elapsed<bayTime+3.13;
    if(bay.visible){
      // Thread each cable along its seated spline, never through the case.
      loom.visible=elapsed>5.38;
      wires.forEach((geo,i)=>geo.setDrawRange(0,48*Math.floor(48*ease(5.38+i*.042,.62))));
      for(const {node,start,duration,rest,offset} of bayMoves){
        node.visible=elapsed>=start;
        node.position.copy(rest).addScaledVector(offset,1-ease(start,duration));
      }
      drive.rotation.z=5.6*ease(4.68,3.4);
      idler.rotation.z=Math.PI/16-drive.rotation.z*24/16;
      const spin=Math.max(0,elapsed-6.65);
      rotor.rotation.z=-7*(spin-(1-Math.exp(-5*spin))/5);
      lights.forEach(({lamp,tint},i)=>lamp.emissive.copy(tint).multiplyScalar(1.6*ease(6.24+.25*i,.12)));
    }
    const zoom=1+(review?1.02:.74)*focus;
    if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix();}
  }
  const moves=[];
  function slide(node,start,duration,dx,dy,dz,twist=0){
    moves.push({node,start,duration,rest:node.position.clone(),offset:new THREE.Vector3(dx,dy,dz),twist});
  }
  for(const {shoes,ribs,side} of tracks){
    const frame=shoes.parent;
    slide(frame.children[0],0,.69,side*3.7,0,0);
    frame.children.filter(o=>o.isGroup).forEach((wheel,i)=>slide(wheel,.54+.12*i,.55,side*2.7,0,0));
    // Reveal only the contiguous section already threaded around each sprocket.
    shoes.count=ribs.count=0;
  }
  // Close the five skins around the mechanism, then swap to the original
  // single-piece rounded housing once the front hatch seals the cavity.
  const skins=carriage(chassis,0,0,0);
  for(const side of [-1,1]){
    slide(box(skins,.055,.99,.94,yellow,side*.646,1.15,0),2.36,.55,side*2.6,0,0);
  }
  slide(box(skins,1.3,.99,.035,yellow,0,1.15,-.477),2.38,.53,0,1.9,0);
  slide(box(skins,1.33,1.02,.046,yellow,0,1.15,.472),2.51,.62,0,2.3,0);
  const panels=chassis.children.filter(o=>o.isMesh && o!==shell);
  for(const o of panels){
    const {x,y,z}=o.position;
    if(y>1.74)slide(o,y<1.85?4.03:4.36,.63,0,2.6,y<1.85?0:-.46);
    else if(y<.7)slide(o,1.74,.61,0,3.2,0);
    else if(y>1.66)slide(o,2.83,.74,0,3.2,0);
    else if(o.geometry===bolt)slide(o,3.36+.08*(x>0)+.05*(y>1),.54,0,0,1.65,Math.PI*4);
    else if(Math.abs(x)>.65)slide(o,2.88,.66,Math.sign(x)*2.6,0,0);
    else if(Math.abs(z)>.49)slide(o,2.94+(y>1.45?.18:0),.69,0,0,Math.sign(z)*3.1);
  }
  arms.forEach((arm,i)=>{
    const side=i?1:-1;
    slide(arm,3.58+.09*i,.69,side*2.8,0,0);
    const hand=arm.children.find(o=>o.isGroup);
    slide(hand,4.04+.08*i,.52,0,0,1.72);
  });
  slide(head.children[0],4.8,.53,0,2.8,0);
  eyes.forEach((eye,i)=>{
    const side=i?1:-1;
    slide(eye,5.03+.09*i,.58,side*2.25,0,0);
    eye.children.slice(1).forEach((o,j)=>{
      if(o.geometry===bolt)slide(o,5.76,.48,0,0,1.4,Math.PI*3);
      else slide(o,5.54+Math.min(3,j)*.12,.59,0,0,1.8+Math.min(3,j)*.13);
    });
  });
  const labels=['底盘','轮毂','履带','底板','机身','面板','机械臂','液压颈座','双目外壳','镜组','启动'];
  function assemble(t){
    elapsed=t;
    serviceBay();
    // Hold the original housing sequence while the drivetrain is exposed.
    outer=t-Math.min(bayTime,Math.max(0,t-2.35));
    shell.visible=outer>=3.13;
    skins.visible=!shell.visible;
    time=activityTime=activityIndex=waveUntil=phaseLeft=phaseRight=speed=x=0;
    direction=1;pointer=null;action='drive';
    robot.position.x=shadow.position.x=chassis.position.y=0;
    yaw=previousYaw=robot.rotation.y=-.61+.83*ease(.25,duration-.25);
    head.rotation.set(.16*(1-ease(6.45,.48,outer))-.06*ease(6.45,.48,outer),-.7*yaw*ease(6.4,.6,outer),0);
    arms.forEach((o,i)=>o.rotation.set(-.22,0,i?-.05*ease(6.4,.6,outer):0));
    Object.values(props).forEach(o=>o.visible=false);
    eyes.forEach((eye,i)=>eye.rotation.z=(i?1:-1)*(-.13-.16*(1-ease(6.39,.48,outer))));
    for(const {node,start,duration,rest,offset,twist} of moves){
      const k=ease(start,duration,outer);
      node.visible=outer>=start;
      node.position.copy(rest).addScaledVector(offset,1-k);
      if(twist)node.rotation.y=twist*(1-k);
    }
    for(const {wheel} of wheels)wheel.rotation.x=0;
    const feed=1-1.58*(1-ease(1.08,1.22));
    treadPose(0,0,feed);
    for(const {shoes,ribs} of tracks)shoes.count=ribs.count=elapsed<1.08?0:42;
    shadow.material.opacity=ease(0,.65);
    charge.emissive.setHex(0x6cb497).multiplyScalar(ease(6.32,.42,outer)*.65);
    blue.emissive.setHex(0x53c3ff).multiplyScalar(ease(6.4,.29,outer)*(1-ease(6.69,.31,outer)));
    if(review){
      const label=t>=duration?'自主巡游':t>=2.44&&t<2.35+bayTime?
        ['机架','电池组','驱动电机','传动齿轮','主板','芯片','线束','散热器','联动测试'][[2.94,3.28,3.94,4.52,5.11,5.59,6.13,6.65].filter(v=>t>=v).length]:
        labels[[.54,1.22,1.84,2.35,2.94,3.58,4.26,5.03,5.63,6.48].filter(v=>outer>=v).length];
      review.show(t/rate,label);
    }
    slot.dataset.action='assembly';
  }
  function advance(dt){
    if(elapsed<duration){assemble(Math.min(duration,elapsed+dt*rate));return;}
    update(dt);
    review?.show(duration/rate,({drive:'自主巡游',watch:'注视',wave:'挥手',sleep:'休眠',work:'工作',game:'游戏',read:'阅读'})[action]);
  }
  function pause(value){
    paused=value;
    review?.paused(value);
    activity();
  }
  review?.connect(duration/rate,t=>{assemble(t*rate);pause(true);},()=>pause(!paused),()=>{assemble(0);pause(false);});
  function draw(stamp) {
    frame = 0;
    if (!visible || document.hidden || disposed) return;
    if (stamp - lastPaint >= (review?15:30)) {
      // Assembly samples an absolute pose; only the drive integrator needs a step cap.
      const dt = previous ? (stamp - previous) / 1000 : 1 / 30;
      previous = lastPaint = stamp;
      if (!paused) advance(elapsed<duration ? dt : Math.min(dt,.06));
      renderer.render(scene, camera);
    }
    if (!paused) frame = requestAnimationFrame(draw);
  }
  function activity() {
    cancelAnimationFrame(frame);frame = 0;previous = lastPaint = 0;
    if (visible && !document.hidden && !disposed) frame = requestAnimationFrame(draw);
  }
  const visibility = new IntersectionObserver(entries => {visible=entries[0].intersectionRatio>=.55;activity();}, {threshold:.55});visibility.observe(stage);
  function motionChanged(){
    if(reduced.matches)assemble(duration);
    pause(reduced.matches);
  }
  document.addEventListener('visibilitychange', activity);reduced.addEventListener('change', motionChanged);
  const ray = new THREE.Raycaster(), point = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const onMove = event => {
    if (elapsed<duration || paused) return;
    const rect = stage.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1), camera);
    if (ray.ray.intersectPlane(plane, point)) pointer = {x: point.x, y: point.y};
  };
  const onLeave = () => {pointer = null;};
  const onClick = () => {
    if(paused)return;
    if(elapsed<duration)assemble(duration);
    waveUntil = time + 2.6;
  };
  button.addEventListener('pointermove', onMove, {passive: true});button.addEventListener('pointerleave', onLeave, {passive: true});button.addEventListener('click', onClick);
  const label = () => button.setAttribute('aria-label', document.documentElement.lang === 'zh-CN' ? '\u548c\u74e6\u529b\u6253\u62db\u547c' : 'Say hello to WALL-E');
  const language = new MutationObserver(label);language.observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});label();
  renderer.domElement.addEventListener('webglcontextlost', event => {event.preventDefault();cancelAnimationFrame(frame);slot.hidden = true;});
  function dispose() {
    disposed = true;cancelAnimationFrame(frame);visibility.disconnect();sizeObserver.disconnect();language.disconnect();
    document.removeEventListener('visibilitychange', activity);reduced.removeEventListener('change', motionChanged);
    button.removeEventListener('pointermove', onMove);button.removeEventListener('pointerleave', onLeave);button.removeEventListener('click', onClick);
    const geometries = new Set(), materials = new Set();
    scene.traverse(item => {if(item.isInstancedMesh)item.dispose();if (item.geometry) geometries.add(item.geometry);if (item.material) materials.add(item.material);});
    geometries.forEach(geo => geo.dispose());materials.forEach(mat => mat.dispose());textures.forEach(map => map.dispose());renderer.dispose();
  }
  window.addEventListener('pagehide', event => {if (!event.persisted) dispose();});
  resize();assemble(paused?duration:0);pause(paused);
  renderer.render(scene, camera);slot.classList.add('is-loaded');
}
