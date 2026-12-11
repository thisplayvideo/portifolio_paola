window.initScene = async function (projects) {
  let THREE;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
  } catch (e) {
    console.warn('[scene] Three.js não carregou (provavelmente file://). Use Live Server.', e);
    return;
  }

  const canvas = document.getElementById('scene-canvas');
  if (!canvas) return;

  const COLORS = {
    background: '#0b0718', foreground: '#f5f1ff',
    primary: '#ff2d8f', violet: '#8a3dff', blue: '#3d5bff', aqua: '#22e6c3',
  };
  const DEPTH = 70, FRAME_COUNT = 32;
  const ACCENTS = [COLORS.primary, COLORS.aqua, COLORS.violet, COLORS.blue];
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1 : 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(COLORS.background, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(COLORS.background, 10, 46);

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0, 8);

  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const dir = new THREE.DirectionalLight(0xffffff, 2.2);
  dir.position.set(4, 6, 6);
  scene.add(dir);
  const lights = [
    [COLORS.primary, -6, 0, 2],
    [COLORS.aqua,     6, -2, 2],
    [COLORS.violet,   0,  5, 0],
  ];
  for (const [c, x, y, z] of lights) {
    const pl = new THREE.PointLight(c, 30, 30, 2);
    pl.position.set(x, y, z);
    scene.add(pl);
  }

  const input = { x: 0, y: 0, scroll: 0 };
  const rng = (() => { let a = 7; return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };})();

  const planeGeo = new THREE.PlaneGeometry(1, 1);
  const edgeGeo  = new THREE.EdgesGeometry(planeGeo);
  const horizontal = projects.filter(p => p.orientation === 'horizontal');
  const vertical   = projects.filter(p => p.orientation === 'vertical');

  const frames = [];
  for (let i = 0; i < FRAME_COUNT; i++) {
    const isV = rng() < 0.5;
    const scale = 1.1 + rng() * 1.3;
    const side = rng() < 0.5 ? -1 : 1;
    const pool = isV ? vertical : horizontal;
    const textured = i % 2 === 0;
    const spec = {
      position: [side * (2.6 + rng() * 6.5), (rng() - 0.5) * 8, 3 - (i / FRAME_COUNT) * DEPTH - rng() * 1.5],
      rotation: -side * (0.25 + rng() * 0.5),
      width: (isV ? 0.5625 : 1) * scale * (isV ? 1.6 : 1.3),
      height: (isV ? 1 : 0.5625) * scale * (isV ? 1.6 : 1.3),
      phase: rng() * Math.PI * 2,
      speed: 0.3 + rng() * 0.5,
      project: textured ? pool[Math.floor(rng() * pool.length)] : null,
    };
    const accent = ACCENTS[Math.floor(spec.phase * 10) % ACCENTS.length];
    const group = new THREE.Group();
    group.position.set(...spec.position);
    group.scale.set(spec.width, spec.height, 1);

    const mesh = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({
      color: accent, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false,
    }));
    group.add(mesh);

    const edges = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({
      color: accent, transparent: true, opacity: 0.8,
    }));
    group.add(edges);

    if (spec.project) {
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin('anonymous');
      loader.load(window.postPath(spec.project.id), (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        mesh.material.dispose();
        mesh.material = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false });
        edges.material.opacity = 1;
      }, undefined, () => { /* silencioso: mantém o plane colorido */ });
    }

    scene.add(group);
    frames.push({ group, spec });
  }

  const prismShape = new THREE.Shape();
  prismShape.moveTo(-0.5, -0.6); prismShape.lineTo(0.7, 0); prismShape.lineTo(-0.5, 0.6); prismShape.closePath();
  const prismGeo = new THREE.ExtrudeGeometry(prismShape, { depth: 0.35, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 });
  prismGeo.center();

  const prisms = [
    { pos: [3.4, -1.2, 2.2],   size: 1.5, spin: 0.5,  color: COLORS.primary },
    { pos: [-4.2, 2.2, -12],   size: 1.1, spin: -0.4, color: COLORS.aqua    },
    { pos: [4, 1.5, -27],      size: 1.6, spin: 0.35, color: COLORS.violet  },
    { pos: [-3.6, -1.8, -43],  size: 1.3, spin: -0.5, color: COLORS.blue    },
    { pos: [2.6, 0.4, -58],    size: 2,   spin: 0.3,  color: COLORS.primary },
  ].map(({ pos, size, spin, color }) => {
    const m = new THREE.Mesh(prismGeo, new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.22 }));
    m.position.set(...pos);
    m.scale.setScalar(size);
    scene.add(m);
    return { mesh: m, spin, base: pos };
  });

  const dustCount = isMobile ? 200 : 400;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3]     = (rng() - 0.5) * 26;
    dustPos[i * 3 + 1] = (rng() - 0.5) * 14;
    dustPos[i * 3 + 2] = 8 - rng() * (DEPTH + 10);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: COLORS.foreground, size: 0.05, transparent: true, opacity: 0.9, sizeAttenuation: true }));
  scene.add(dust);

  window.addEventListener('pointermove', (e) => {
    input.x = (e.clientX / window.innerWidth) * 2 - 1;
    input.y = -((e.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });

  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    input.scroll = max > 0 ? window.scrollY / max : 0;
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', updateScroll);
  updateScroll();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  });

  const clock = new THREE.Clock();
  const lookAt = new THREE.Vector3();

  function animate() {
    const t = clock.getElapsedTime();

    for (const { group, spec } of frames) {
      group.position.y = spec.position[1] + Math.sin(t * spec.speed + spec.phase) * 0.25;
      group.rotation.y = spec.rotation + input.x * 0.35;
      group.rotation.x = -input.y * 0.2 + Math.sin(t * spec.speed * 0.7 + spec.phase) * 0.05;
    }

    for (const { mesh, spin, base } of prisms) {
      mesh.rotation.y += 0.016 * spin;
      mesh.rotation.x = Math.sin(t * 0.6 + base[2]) * 0.35 - input.y * 0.5;
      mesh.rotation.z = input.x * 0.4;
    }

    dust.rotation.z = t * 0.01;

    const targetZ = 8 - input.scroll * DEPTH;
    const k = 0.08;
    camera.position.z += (targetZ - camera.position.z) * k;
    camera.position.x += (input.x * 1.4 - camera.position.x) * k;
    camera.position.y += (input.y * 0.9 - camera.position.y) * k;
    const roll = input.x * -0.05;
    lookAt.set(camera.position.x * 0.4, camera.position.y * 0.4, camera.position.z - 10);
    camera.lookAt(lookAt);
    camera.rotation.z = roll;

    renderer.render(scene, camera);
  }

  renderer.setAnimationLoop(animate);
  document.addEventListener('visibilitychange', () => {
    renderer.setAnimationLoop(document.hidden ? null : animate);
  });
};