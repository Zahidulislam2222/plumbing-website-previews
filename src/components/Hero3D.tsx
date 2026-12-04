import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Physical material tints for the 3D scene (not brand colours, so not theme tokens).
const CHROME_TINT = 0xe8eff8;
const BRASS_TINT = 0xd99b38;
const WHITE_LIGHT = 0xffffff;

/** Reads a brand colour from the theme tokens in index.css so the scene matches the page. */
function themeColor(name: string): THREE.Color {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new THREE.Color(value || WHITE_LIGHT);
}

/** WebGL scene. Loaded only by HeroVisual when a wide screen, motion and WebGL are available. */
export const Hero3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return;
    const aqua = themeColor('--color-aqua');
    const sun = themeColor('--color-sun');

    const container = containerRef.current;
    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    // Software WebGL detection
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

    // Three.js Scene Setup
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.5);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    container.appendChild(renderer.domElement);

    // Studio Environment for high metalness reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Lighting
    const ambientLight = new THREE.AmbientLight(WHITE_LIGHT, 0.6);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(aqua, 2.5);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const warmFill = new THREE.DirectionalLight(sun, 1.2);
    warmFill.position.set(-6, -4, 4);
    scene.add(warmFill);

    const topRim = new THREE.PointLight(WHITE_LIGHT, 2, 10);
    topRim.position.set(0, 4, 2);
    scene.add(topRim);

    // Group for the entire plumbing manifold loop
    const pipeGroup = new THREE.Group();
    scene.add(pipeGroup);

    // Chrome Pipe Material
    const chromeMaterial = new THREE.MeshPhysicalMaterial({
      color: CHROME_TINT,
      metalness: 0.96,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.95,
    });

    // Copper / Brass Valve Material
    const brassMaterial = new THREE.MeshPhysicalMaterial({
      color: BRASS_TINT,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.6,
    });

    // Translucent Blue Water Droplet Material
    const waterMaterial = new THREE.MeshPhysicalMaterial({
      color: aqua,
      metalness: 0.1,
      roughness: 0.05,
      transmission: 0.85,
      thickness: 1.2,
      ior: 1.333,
      transparent: true,
      opacity: 0.88,
    });

    // 1. Main Curved Pipe Loop (3D S-curve manifold)
    const curvePoints = [
      new THREE.Vector3(-2.8, -1.8, 0.2),
      new THREE.Vector3(-1.8, -1.2, 0.6),
      new THREE.Vector3(-0.8, 0.8, 0.8),
      new THREE.Vector3(0.6, 1.6, 0.4),
      new THREE.Vector3(1.8, 0.8, -0.2),
      new THREE.Vector3(2.2, -0.6, -0.4),
      new THREE.Vector3(1.2, -1.6, 0.1),
      new THREE.Vector3(0.0, -1.4, 0.3),
      new THREE.Vector3(-0.6, -0.6, 0.2),
      new THREE.Vector3(0.0, 0.2, 0.0),
    ];
    const pipeCurve = new THREE.CatmullRomCurve3(curvePoints);
    const pipeGeometry = new THREE.TubeGeometry(pipeCurve, 90, 0.32, 24, false);
    const mainPipeMesh = new THREE.Mesh(pipeGeometry, chromeMaterial);
    pipeGroup.add(mainPipeMesh);

    // 2. Pipe Flanges & Connector Rings
    const flangeGeom = new THREE.CylinderGeometry(0.44, 0.44, 0.14, 24);
    const ringPositions = [0.1, 0.3, 0.5, 0.7, 0.9];
    ringPositions.forEach((t) => {
      const pt = pipeCurve.getPoint(t);
      const tangent = pipeCurve.getTangent(t);
      const ringMesh = new THREE.Mesh(flangeGeom, chromeMaterial);
      ringMesh.position.copy(pt);
      ringMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
      pipeGroup.add(ringMesh);
    });

    // 3. Brass Valve Wheel Accent
    const valveBaseGeom = new THREE.CylinderGeometry(0.2, 0.2, 0.4, 16);
    const valveBase = new THREE.Mesh(valveBaseGeom, brassMaterial);
    valveBase.position.set(0.6, 1.9, 0.4);
    pipeGroup.add(valveBase);

    const wheelGeom = new THREE.TorusGeometry(0.35, 0.06, 12, 24);
    const valveWheel = new THREE.Mesh(wheelGeom, brassMaterial);
    valveWheel.rotation.x = Math.PI / 2;
    valveWheel.position.set(0.6, 2.1, 0.4);
    pipeGroup.add(valveWheel);

    // 4. Flowing Water Droplets along pipe & falling
    const dropletGeom = new THREE.SphereGeometry(0.18, 18, 18);
    dropletGeom.scale(1, 1.4, 1); // teardrop elongation

    const droplets: { mesh: THREE.Mesh; progress: number; speed: number; mode: 'flow' | 'fall'; pos: THREE.Vector3 }[] = [];
    const DROPLET_COUNT = 6;

    for (let i = 0; i < DROPLET_COUNT; i++) {
      const dMesh = new THREE.Mesh(dropletGeom, waterMaterial);
      pipeGroup.add(dMesh);
      droplets.push({
        mesh: dMesh,
        progress: i / DROPLET_COUNT,
        speed: 0.16 + i * 0.02,
        mode: i % 2 === 0 ? 'flow' : 'fall',
        pos: new THREE.Vector3(),
      });
    }

    // 5. Falling Droplet with Spout at Bottom-Center
    const fallingDropGeom = new THREE.SphereGeometry(0.2, 16, 16);
    fallingDropGeom.scale(0.85, 1.3, 0.85);
    const fallingDroplet = new THREE.Mesh(fallingDropGeom, waterMaterial);
    pipeGroup.add(fallingDroplet);

    let fallingY = 0.2;

    // 6. Expanding Ripple Rings at bottom
    const rippleGeom = new THREE.RingGeometry(0.05, 0.12, 32);
    const rippleMat = new THREE.MeshBasicMaterial({
      color: aqua,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    const rippleRing = new THREE.Mesh(rippleGeom, rippleMat);
    rippleRing.rotation.x = Math.PI / 2;
    rippleRing.position.set(0, -2.4, 0);
    pipeGroup.add(rippleRing);

    // Mouse Tracking for subtle interactive tilt
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handlePointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouseX = x;
      mouseY = y;
      targetRotationY = mouseX * 0.45;
      targetRotationX = -mouseY * 0.3;
    };

    window.addEventListener('pointermove', handlePointerMove);

    // Animation Loop
    let animationFrameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Slow elegant base rotation + smooth mouse tilt
      pipeGroup.rotation.y = THREE.MathUtils.damp(pipeGroup.rotation.y, targetRotationY + Math.sin(time * 0.6) * 0.15, 3.5, delta);
      pipeGroup.rotation.x = THREE.MathUtils.damp(pipeGroup.rotation.x, targetRotationX + Math.cos(time * 0.5) * 0.08, 3.5, delta);

      // Animate flowing droplets along pipe
      droplets.forEach((d) => {
        d.progress += d.speed * delta;
        if (d.progress > 1) d.progress = 0;

        const pos = pipeCurve.getPoint(d.progress);
        const tangent = pipeCurve.getTangent(d.progress);
        // Offset slightly outward from pipe center
        pos.y += Math.sin(d.progress * Math.PI * 4) * 0.05;
        d.mesh.position.copy(pos);
        d.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
      });

      // Animate vertical falling droplet
      fallingY -= delta * 3.2;
      if (fallingY < -2.4) {
        fallingY = 0.2;
        // Trigger ripple
        rippleRing.scale.set(1, 1, 1);
        rippleMat.opacity = 0.7;
      }
      fallingDroplet.position.set(0, fallingY, 0);

      // Expand & fade ripple ring
      if (rippleMat.opacity > 0.01) {
        rippleRing.scale.addScalar(delta * 2.8);
        rippleMat.opacity -= delta * 0.9;
      }

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      pipeGeometry.dispose();
      chromeMaterial.dispose();
      brassMaterial.dispose();
      waterMaterial.dispose();
      flangeGeom.dispose();
      dropletGeom.dispose();
      fallingDropGeom.dispose();
      rippleGeom.dispose();
      rippleMat.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-[440px] lg:h-[540px] flex items-center justify-center" aria-hidden="true">
      <div className="absolute w-80 h-80 rounded-full bg-cyan-500/20 blur-[90px] -z-10 pointer-events-none" />
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};
