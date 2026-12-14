import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { MeshPreset } from '../data/studioData';
import { CadBlueprintPreview } from './CadBlueprintPreview';

export type ShadingMode = 'pbr' | 'clay' | 'wireframe';

interface ThreeViewportProps {
  preset: MeshPreset;
  title: string;
  shadingMode: ShadingMode;
  autoRotate: boolean;
  className?: string;
}

function buildPresetMesh(
  preset: MeshPreset,
  primaryMat: THREE.Material,
  accentMat: THREE.Material,
  darkMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  if (preset === 'spaceship') {
    const hull = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.9, 6), primaryMat);
    hull.rotation.x = Math.PI / 2;
    hull.scale.set(1.25, 1, 0.42);
    group.add(hull);

    const wingGeo = new THREE.BoxGeometry(3.1, 0.08, 0.95);
    const wings = new THREE.Mesh(wingGeo, darkMat);
    wings.position.set(0, -0.05, 0.25);
    group.add(wings);

    const canopy = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 1), accentMat);
    canopy.scale.set(0.75, 0.55, 1.45);
    canopy.position.set(0, 0.24, -0.2);
    group.add(canopy);

    [-0.55, 0.55].forEach((x) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 1.15, 12), primaryMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(x, -0.02, 0.68);
      group.add(pod);

      const thruster = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 16), accentMat);
      thruster.position.set(x, -0.02, 1.26);
      group.add(thruster);
    });
  } else if (preset === 'snowmobile') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 1.8), accentMat);
    body.position.set(0, 0.2, 0);
    group.add(body);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.95, 4), primaryMat);
    nose.rotation.x = -Math.PI / 2;
    nose.rotation.z = Math.PI / 4;
    nose.position.set(0, 0.16, -1.15);
    group.add(nose);

    const track = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.36, 1.55), darkMat);
    track.position.set(0, -0.25, 0.35);
    group.add(track);

    [-0.55, 0.55].forEach((x) => {
      const ski = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 1.1), primaryMat);
      ski.position.set(x, -0.4, -0.85);
      group.add(ski);

      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), darkMat);
      strut.position.set(x * 0.72, -0.1, -0.78);
      strut.rotation.z = x > 0 ? -0.35 : 0.35;
      group.add(strut);
    });
  } else if (preset === 'dragon') {
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const radius = 0.34 * (1 - t * 0.58);
      const seg = new THREE.Mesh(
        new THREE.DodecahedronGeometry(radius, 0),
        i % 2 === 0 ? primaryMat : darkMat
      );
      seg.position.set(Math.sin(t * Math.PI * 1.4) * 0.45, Math.cos(t * 2.2) * 0.12, -1.2 + i * 0.32);
      group.add(seg);

      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 4), accentMat);
      fin.position.set(seg.position.x, seg.position.y + radius + 0.08, seg.position.z);
      group.add(fin);
    }
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.6), primaryMat);
    head.position.set(0, 0.22, -1.55);
    group.add(head);
  } else if (preset === 'helmet') {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 18), primaryMat);
    shell.scale.set(0.92, 1.05, 1.05);
    group.add(shell);

    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.82, 0.44, 24, 1, false, -0.95, 1.9),
      accentMat
    );
    visor.position.set(0, 0.08, 0.08);
    group.add(visor);

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.48, 0.8), darkMat);
    jaw.position.set(0, -0.5, 0.24);
    group.add(jaw);

    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.9, 8), accentMat);
    antenna.position.set(0.75, 0.55, -0.2);
    group.add(antenna);
  } else if (preset === 'battleship') {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48, 2.8), primaryMat);
    group.add(hull);

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.8), darkMat);
    bridge.position.set(0, 0.48, 0.1);
    group.add(bridge);

    [-0.75, 0.75].forEach((z) => {
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 8), accentMat);
      turret.position.set(0, 0.34, z);
      group.add(turret);

      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 8), primaryMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.36, z + (z < 0 ? -0.42 : 0.42));
      group.add(barrel);
    });
  } else if (preset === 'vehicle') {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.45, 2.5), primaryMat);
    chassis.position.set(0, 0.05, 0);
    group.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.4, 1.25), darkMat);
    cabin.position.set(0, 0.44, 0.08);
    group.add(cabin);

    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 18);
    [
      [-0.64, -0.22, -0.78],
      [0.64, -0.22, -0.78],
      [-0.64, -0.22, 0.78],
      [0.64, -0.22, 0.78],
    ].forEach(([x, y, z]) => {
      const wheel = new THREE.Mesh(wheelGeo, accentMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, y, z);
      group.add(wheel);
    });
  } else if (preset === 'chronograph') {
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.14, 16, 36), primaryMat);
    group.add(bezel);

    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.2, 32), darkMat);
    dial.rotation.x = Math.PI / 2;
    group.add(dial);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), accentMat);
    hand.position.set(0, 0.18, 0.13);
    group.add(hand);

    [-1.08, 1.08].forEach((y) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.8, 0.14), darkMat);
      strap.position.set(0, y, 0);
      group.add(strap);
    });
  } else if (preset === 'character') {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.24, 24), darkMat);
    plinth.position.set(0, -0.85, 0);
    group.add(plinth);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.95, 12), primaryMat);
    torso.position.set(0, -0.22, 0);
    group.add(torso);

    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), primaryMat);
    head.position.set(0, 0.5, 0);
    group.add(head);

    const weapon = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.1, 8), accentMat);
    weapon.rotation.z = -0.55;
    weapon.position.set(0.25, 0.08, 0.2);
    group.add(weapon);
  } else {
    // weapon
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 1.75), primaryMat);
    group.add(receiver);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.4, 12), darkMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.06, -1.45);
    group.add(barrel);

    const ammoBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.46), accentMat);
    ammoBox.position.set(0, -0.44, 0.1);
    group.add(ammoBox);

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.8), darkMat);
    stock.position.set(0, -0.05, 1.2);
    group.add(stock);
  }

  return group;
}

export function ThreeViewport({
  preset,
  title,
  shadingMode,
  autoRotate,
  className = '',
}: ThreeViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const shadingRef = useRef<ShadingMode>(shadingMode);
  const autoRotateRef = useRef<boolean>(autoRotate);
  shadingRef.current = shadingMode;
  autoRotateRef.current = autoRotate;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EFECE5');
    scene.fog = new THREE.Fog('#EFECE5', 7, 16);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(3.2, 2.1, 3.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.2;
    controls.maxDistance = 7.5;

    // Soft-box light studio lighting
    const ambient = new THREE.AmbientLight('#FFFFFF', 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#FFFBF2', 2.2);
    keyLight.position.set(4, 6, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#CBD5E1', 1.25);
    fillLight.position.set(-5, 2, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#D96214', 1.6);
    rimLight.position.set(-2, 3.5, -5);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(10, 20, '#C7C1B5', '#DED9CE');
    grid.position.y = -1.05;
    scene.add(grid);

    const primaryMat = new THREE.MeshStandardMaterial({
      color: '#4A4843',
      metalness: 0.65,
      roughness: 0.3,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: '#D96214',
      metalness: 0.45,
      roughness: 0.35,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: '#1F1E1B',
      metalness: 0.35,
      roughness: 0.55,
    });

    const modelGroup = buildPresetMesh(preset, primaryMat, accentMat, darkMat);
    scene.add(modelGroup);

    const applyShading = (mode: ShadingMode) => {
      if (mode === 'wireframe') {
        primaryMat.wireframe = true;
        accentMat.wireframe = true;
        darkMat.wireframe = true;
        primaryMat.color.set('#2B2926');
        accentMat.color.set('#D96214');
        darkMat.color.set('#6E6B62');
      } else if (mode === 'clay') {
        primaryMat.wireframe = false;
        accentMat.wireframe = false;
        darkMat.wireframe = false;
        primaryMat.color.set('#D6D1C7');
        primaryMat.metalness = 0.05;
        primaryMat.roughness = 0.85;
        accentMat.color.set('#C5B4A9');
        accentMat.metalness = 0.05;
        accentMat.roughness = 0.85;
        darkMat.color.set('#9E9A90');
        darkMat.metalness = 0.05;
        darkMat.roughness = 0.85;
      } else {
        primaryMat.wireframe = false;
        accentMat.wireframe = false;
        darkMat.wireframe = false;
        primaryMat.color.set('#4A4843');
        primaryMat.metalness = 0.65;
        primaryMat.roughness = 0.3;
        accentMat.color.set('#D96214');
        accentMat.metalness = 0.45;
        accentMat.roughness = 0.35;
        darkMat.color.set('#1F1E1B');
        darkMat.metalness = 0.35;
        darkMat.roughness = 0.55;
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width === 0 || rect.height === 0) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
    });
    resizeObserver.observe(container);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastMode: ShadingMode | null = null;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (lastMode !== shadingRef.current) {
        applyShading(shadingRef.current);
        lastMode = shadingRef.current;
      }
      if (autoRotateRef.current && !prefersReducedMotion) {
        modelGroup.rotation.y += 0.0055;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      modelGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
      primaryMat.dispose();
      accentMat.dispose();
      darkMat.dispose();
      renderer.dispose();
    };
  }, [preset]);

  if (webglFailed) {
    return (
      <div className={`w-full h-full ${className}`}>
        <CadBlueprintPreview preset={preset} title={title} />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`w-full h-full cursor-grab active:cursor-grabbing ${className}`}
      aria-label={`Interactive 3D model viewport for ${title}`}
    />
  );
}
