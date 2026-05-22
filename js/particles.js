/**
 * NovaCore — Digital Galaxy Particle System
 * 数字星河：螺旋星云结构，粒子形成光带，缓慢旋转
 */

(function () {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.5, 100);
  camera.position.z = 35;

  // --- Colors ---
  const accentColor = new THREE.Color('#00d4aa');   // 青绿
  const emphasisColor = new THREE.Color('#c75b39'); // 砖红（少量点缀）
  const whiteColor = new THREE.Color('#ffffff');
  const blueWhite = new THREE.Color('#c8e6ff');     // 冷白/蓝白

  // --- Galaxy Parameters ---
  const PARTICLE_COUNT = 2400;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const sizes = new Float32Array(PARTICLE_COUNT);

  // Each particle's orbital data for animation
  const orbitalData = new Float32Array(PARTICLE_COUNT * 3); // angle, radius, speed

  const arms = 3;          // 旋臂数量
  const armSpread = 0.45;  // 旋臂宽度
  const coreRadius = 2.5;  // 核心半径
  const galaxyRadius = 18; // 星系半径

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Decide if this particle is in the core, arms, or halo
    const typeRandom = Math.random();

    let radius, angle, height;

    if (typeRandom < 0.15) {
      // --- Core: dense bright center ---
      radius = Math.random() * coreRadius;
      angle = Math.random() * Math.PI * 2;
      height = (Math.random() - 0.5) * 1.5;
    } else if (typeRandom < 0.75) {
      // --- Spiral arms ---
      radius = coreRadius + Math.pow(Math.random(), 0.7) * (galaxyRadius - coreRadius);
      const armIndex = Math.floor(Math.random() * arms);
      const baseAngle = (armIndex / arms) * Math.PI * 2;
      // Spiral formula: angle increases with radius
      const spiralAngle = radius * 0.6;
      angle = baseAngle + spiralAngle + (Math.random() - 0.5) * armSpread * (radius / galaxyRadius);
      height = (Math.random() - 0.5) * 2.5 * (1 - radius / galaxyRadius);
    } else {
      // --- Halo: scattered stars around the galaxy ---
      radius = galaxyRadius + Math.random() * 8;
      angle = Math.random() * Math.PI * 2;
      height = (Math.random() - 0.5) * 4;
    }

    const x = Math.cos(angle) * radius;
    const y = height;
    const z = Math.sin(angle) * radius;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    orbitalData[i * 3] = angle;
    orbitalData[i * 3 + 1] = radius;
    // Differential rotation: inner particles orbit faster
    orbitalData[i * 3 + 2] = 0.08 / (radius + 0.5) + (Math.random() - 0.5) * 0.02;

    // --- Size: larger in core, smaller in halo ---
    const sizeFactor = 1 - Math.min(radius / galaxyRadius, 1);
    sizes[i] = (sizeFactor * 1.8 + Math.random() * 1.2) * 1.5;

    // --- Color ---
    const distNorm = radius / galaxyRadius;
    let color;

    if (typeRandom < 0.15) {
      // Core: bright white
      color = whiteColor.clone().multiplyScalar(0.7 + Math.random() * 0.3);
    } else if (typeRandom < 0.75) {
      // Arms: mix of accent teal and cool white
      if (Math.random() < 0.6) {
        color = accentColor.clone().multiplyScalar(0.3 + Math.random() * 0.7);
        color.lerp(blueWhite, Math.random() * 0.5);
      } else {
        color = blueWhite.clone().multiplyScalar(0.4 + Math.random() * 0.6);
      }
    } else {
      // Halo: dimmer, scattered warm points
      if (Math.random() < 0.2) {
        color = emphasisColor.clone().multiplyScalar(0.2 + Math.random() * 0.4);
      } else {
        color = accentColor.clone().multiplyScalar(0.1 + Math.random() * 0.3);
      }
    }

    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  // --- Stardust: tiny background particles (separate system) ---
  const STARDUST_COUNT = 600;
  const stardustGeom = new THREE.BufferGeometry();
  const stardustPos = new Float32Array(STARDUST_COUNT * 3);

  for (let i = 0; i < STARDUST_COUNT; i++) {
    stardustPos[i * 3] = (Math.random() - 0.5) * 50;
    stardustPos[i * 3 + 1] = (Math.random() - 0.5) * 30;
    stardustPos[i * 3 + 2] = (Math.random() - 0.5) * 15 - 3;
  }

  stardustGeom.setAttribute('position', new THREE.BufferAttribute(stardustPos, 3));
  const stardustMat = new THREE.PointsMaterial({
    color: 0x445566,
    size: 0.04,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stardust = new THREE.Points(stardustGeom, stardustMat);
  scene.add(stardust);

  // --- Main Galaxy Particles ---
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  // Create circular glow texture procedurally via canvas
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 64;
  glowCanvas.height = 64;
  const ctx = glowCanvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.08, 'rgba(255, 255, 255, 0.9)');
  gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.6)');
  gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.15)');
  gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.02)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);

  const glowTexture = new THREE.CanvasTexture(glowCanvas);

  const material = new THREE.PointsMaterial({
    size: 0.55,
    map: glowTexture,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.85,
  });

  const galaxy = new THREE.Points(geometry, material);
  scene.add(galaxy);

  // --- Ambient glow in core (large transparent sphere) ---
  const coreGlowGeom = new THREE.SphereGeometry(coreRadius * 1.3, 32, 32);
  const coreGlowMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      varying vec3 vNormal;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vPos = worldPos.xyz;
        vNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vPos;
      varying vec3 vNormal;
      uniform float uTime;
      void main() {
        vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
        float fresnel = 1.0 - abs(dot(vNormal, viewDir));
        fresnel = pow(fresnel, 3.0);
        float alpha = fresnel * 0.18;
        alpha += 0.04;
        vec3 color = mix(vec3(0.0, 0.83, 0.67), vec3(0.78, 0.9, 1.0), fresnel);
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const coreGlow = new THREE.Mesh(coreGlowGeom, coreGlowMat);
  scene.add(coreGlow);

  // --- Rotate galaxy to be viewed at a slight angle ---
  galaxy.rotation.x = 0.45; // tilt for dramatic effect
  coreGlow.rotation.x = 0.45;
  stardust.rotation.x = 0.45;

  // --- Mouse interaction (subtle parallax) ---
  let mouseX = 0, mouseY = 0;
  let targetMouseX = 0, targetMouseY = 0;

  window.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // --- Scroll-driven behavior ---
  let targetOpacity = 0.85;
  let targetSpeed = 0.2; // rotation speed

  function onScroll() {
    const scrollY = window.scrollY;
    const vh = window.innerHeight;
    if (scrollY > vh * 0.5) {
      targetOpacity = 0.2;
      targetSpeed = 0.05;
    } else {
      targetOpacity = 0.85;
      targetSpeed = 0.2;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // --- Resize ---
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  window.addEventListener('resize', resize);

  // --- Animation ---
  let time = 0;

  function animate() {
    requestAnimationFrame(animate);

    time += 0.004;
    coreGlowMat.uniforms.uTime.value = time;

    // Smooth mouse follow
    mouseX += (targetMouseX - mouseX) * 0.02;
    mouseY += (targetMouseY - mouseY) * 0.02;

    // Smooth opacity & speed transitions
    const currentOpacity = material.opacity;
    material.opacity += (targetOpacity - currentOpacity) * 0.03;
    stardustMat.opacity = material.opacity * 0.7;

    const currentSpeed = orbitalData[2]; // approximate
    // Adjust rotation speed
    galaxy.rotation.y += targetSpeed * 0.01;

    // Gentle mouse-driven tilt
    const tiltX = mouseY * 0.2;
    const tiltY = mouseX * 0.2;
    galaxy.rotation.x += (0.45 + tiltX - galaxy.rotation.x) * 0.02;
    galaxy.rotation.z += (tiltY - galaxy.rotation.z) * 0.02;

    // Update stardust rotation (slower, opposite direction)
    stardust.rotation.y -= targetSpeed * 0.003;

    // Animate individual particles along their orbit
    const pos = geometry.attributes.position.array;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = orbitalData[i * 3];
      const radius = orbitalData[i * 3 + 1];
      const speed = orbitalData[i * 3 + 2];

      const newAngle = angle + speed * targetSpeed * 0.5;
      orbitalData[i * 3] = newAngle;

      pos[i * 3] = Math.cos(newAngle) * radius;
      pos[i * 3 + 1] = pos[i * 3 + 1]; // y stays
      pos[i * 3 + 2] = Math.sin(newAngle) * radius;
    }
    geometry.attributes.position.needsUpdate = true;

    // Subtle core glow pulsation
    const pulse = 1 + Math.sin(time * 1.5) * 0.08 + Math.sin(time * 2.7) * 0.05;
    coreGlow.scale.setScalar(pulse);

    renderer.render(scene, camera);
  }

  resize();
  animate();
})();
