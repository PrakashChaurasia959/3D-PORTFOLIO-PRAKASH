import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../context/useTheme';

function createSoftParticleTexture(): THREE.CanvasTexture | null {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.35, 'rgba(255, 255, 255, 0.78)');
  gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.2)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function InteractiveBackground3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const paletteUpdaterRef = useRef<((mode: 'dark' | 'light') => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    paletteUpdaterRef.current?.(theme);
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      120,
    );
    camera.position.z = 11.2;

    // 1. Multi-depth particle field spanning scroll depth
    const particleCount = window.innerWidth < 768 ? 340 : 660;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const baseZ = new Float32Array(particleCount);
    const driftOffsets = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 30;
      positions[i3 + 1] = (Math.random() - 0.5) * 26;
      const z = (Math.random() - 0.5) * 20;
      positions[i3 + 2] = z;
      baseZ[i] = z;
      driftOffsets[i] = Math.random() * Math.PI * 2;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleTexture = createSoftParticleTexture();
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.16,
      map: particleTexture ?? undefined,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // 2. Hero Focal 3D Lattice Core with glowing vertex nodes
    const latticeGroup = new THREE.Group();
    const isMobile = window.innerWidth < 1024;
    latticeGroup.position.set(isMobile ? 0 : 4.2, isMobile ? 1.0 : 0.15, -1.6);

    const outerGeo = new THREE.IcosahedronGeometry(2.4, 1);
    const outerWireGeo = new THREE.WireframeGeometry(outerGeo);
    const outerMaterial = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.22,
    });
    const outerMesh = new THREE.LineSegments(outerWireGeo, outerMaterial);
    latticeGroup.add(outerMesh);

    const vertexNodeMaterial = new THREE.PointsMaterial({
      size: 0.12,
      map: particleTexture ?? undefined,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    const vertexNodes = new THREE.Points(outerGeo, vertexNodeMaterial);
    latticeGroup.add(vertexNodes);

    const innerGeo = new THREE.OctahedronGeometry(1.3, 0);
    const innerWireGeo = new THREE.WireframeGeometry(innerGeo);
    const innerMaterial = new THREE.LineBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.28,
    });
    const innerMesh = new THREE.LineSegments(innerWireGeo, innerMaterial);
    latticeGroup.add(innerMesh);

    const ringGeo = new THREE.TorusGeometry(3.2, 0.015, 12, 96);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.18,
    });
    const orbitRing = new THREE.Mesh(ringGeo, ringMaterial);
    orbitRing.rotation.x = Math.PI * 0.36;
    orbitRing.rotation.y = Math.PI * 0.15;
    latticeGroup.add(orbitRing);

    scene.add(latticeGroup);

    // 3. Secondary deep constellation torus revealed smoothly during scroll
    const deepGroup = new THREE.Group();
    deepGroup.position.set(isMobile ? 0 : -4.8, -5.5, -6.0);

    const deepTorusGeo = new THREE.TorusKnotGeometry(1.75, 0.38, 72, 12);
    const deepWireGeo = new THREE.WireframeGeometry(deepTorusGeo);
    const deepMaterial = new THREE.LineBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.14,
    });
    const deepMesh = new THREE.LineSegments(deepWireGeo, deepMaterial);
    deepGroup.add(deepMesh);
    scene.add(deepGroup);

    const applyThemePalette = (mode: 'dark' | 'light') => {
      const palette =
        mode === 'dark'
          ? [new THREE.Color('#22d3ee'), new THREE.Color('#818cf8'), new THREE.Color('#34d399')]
          : [new THREE.Color('#0891b2'), new THREE.Color('#4f46e5'), new THREE.Color('#0f766e')];

      const colorAttr = particleGeometry.getAttribute('color') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const picked = palette[i % palette.length];
        colorAttr.setXYZ(i, picked.r, picked.g, picked.b);
      }
      colorAttr.needsUpdate = true;

      particleMaterial.opacity = mode === 'dark' ? 0.75 : 0.42;
      outerMaterial.color.set(mode === 'dark' ? 0x22d3ee : 0x0e7490);
      outerMaterial.opacity = mode === 'dark' ? 0.2 : 0.13;
      vertexNodeMaterial.color.set(mode === 'dark' ? 0x67e8f9 : 0x0e7490);
      vertexNodeMaterial.opacity = mode === 'dark' ? 0.78 : 0.45;
      innerMaterial.color.set(mode === 'dark' ? 0x818cf8 : 0x4338ca);
      innerMaterial.opacity = mode === 'dark' ? 0.28 : 0.16;
      ringMaterial.color.set(mode === 'dark' ? 0x38bdf8 : 0x0284c7);
      ringMaterial.opacity = mode === 'dark' ? 0.16 : 0.11;
      deepMaterial.color.set(mode === 'dark' ? 0x34d399 : 0x0f766e);
      deepMaterial.opacity = mode === 'dark' ? 0.14 : 0.1;
    };

    paletteUpdaterRef.current = applyThemePalette;
    applyThemePalette(themeRef.current);

    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;
    let targetScrollRatio = 0;
    let smoothScrollRatio = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      targetScrollRatio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    };

    const onResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);

      const mobileNow = width < 1024;
      latticeGroup.position.x = mobileNow ? 0 : 4.2;
      deepGroup.position.x = mobileNow ? 0 : -4.8;
    };

    const onReducedMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    reducedMotionQuery.addEventListener('change', onReducedMotionChange);
    onScroll();

    let animationFrameId = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      animationFrameId = window.requestAnimationFrame(animate);
      if (document.visibilityState === 'hidden') {
        lastTime = now;
        return;
      }

      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReducedMotion) {
        elapsed += delta;
        currentMouseX += (targetMouseX - currentMouseX) * 0.05;
        currentMouseY += (targetMouseY - currentMouseY) * 0.05;
        smoothScrollRatio += (targetScrollRatio - smoothScrollRatio) * 0.065;

        particles.rotation.y = elapsed * 0.022 + currentMouseX * 0.14 + smoothScrollRatio * 0.45;
        particles.rotation.x = -currentMouseY * 0.08 + smoothScrollRatio * 0.3;

        const posAttr = particleGeometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          const zDrift = Math.sin(elapsed * 0.65 + driftOffsets[i]) * 0.35;
          posAttr.setZ(i, baseZ[i] + zDrift);
        }
        posAttr.needsUpdate = true;

        outerMesh.rotation.y = elapsed * 0.14 + currentMouseX * 0.32 + smoothScrollRatio * Math.PI * 0.9;
        outerMesh.rotation.x = elapsed * 0.09 - currentMouseY * 0.25 + smoothScrollRatio * 0.6;
        vertexNodes.rotation.copy(outerMesh.rotation);

        innerMesh.rotation.y = -elapsed * 0.22 - smoothScrollRatio * Math.PI;
        innerMesh.rotation.z = elapsed * 0.16;

        orbitRing.rotation.z = elapsed * 0.1 + smoothScrollRatio * 1.2;

        const mobileNow = window.innerWidth < 1024;
        const baseHeroY = mobileNow ? 1.0 : 0.15;
        latticeGroup.position.y = baseHeroY + Math.sin(elapsed * 0.8) * 0.16 - smoothScrollRatio * 3.8;
        latticeGroup.position.x = (mobileNow ? 0 : 4.2) - smoothScrollRatio * (mobileNow ? 0 : 1.6);
        latticeGroup.scale.setScalar(Math.max(0.62, 1 - smoothScrollRatio * 0.34));

        // Secondary 3D geometry glides upward into mid-scene on scroll
        deepGroup.position.y = -5.8 + smoothScrollRatio * 7.2 + Math.cos(elapsed * 0.6) * 0.18;
        deepGroup.position.z = -6.2 + smoothScrollRatio * 3.2;
        deepMesh.rotation.x = elapsed * 0.1 + smoothScrollRatio * 1.6;
        deepMesh.rotation.y = elapsed * 0.15 - currentMouseX * 0.22;

        // Cinematic curved camera motion during scroll
        camera.position.x = currentMouseX * 0.5 + Math.sin(smoothScrollRatio * Math.PI) * 0.55;
        camera.position.y = -currentMouseY * 0.35 - smoothScrollRatio * 1.4;
        camera.position.z = 11.2 - Math.sin(smoothScrollRatio * Math.PI) * 1.35;
        camera.lookAt(0, -smoothScrollRatio * 1.2, 0);
      }

      renderer.render(scene, camera);
    };

    animationFrameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
      paletteUpdaterRef.current = null;

      particleGeometry.dispose();
      particleMaterial.dispose();
      particleTexture?.dispose();
      outerGeo.dispose();
      outerWireGeo.dispose();
      outerMaterial.dispose();
      vertexNodeMaterial.dispose();
      innerGeo.dispose();
      innerWireGeo.dispose();
      innerMaterial.dispose();
      ringGeo.dispose();
      ringMaterial.dispose();
      deepTorusGeo.dispose();
      deepWireGeo.dispose();
      deepMaterial.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
