import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { AssemblyType, ViewMode } from '../types/simulation';

interface CadViewport3DProps {
  assembly: AssemblyType;
  viewMode: ViewMode;
  explodePercent: number;
  autoOrbit: boolean;
  maxStressMPa: number;
  mhdActive: boolean;
  customCadName: string | null;
}

export const CadViewport3D: React.FC<CadViewport3DProps> = ({
  assembly,
  viewMode,
  explodePercent,
  autoOrbit,
  maxStressMPa,
  mhdActive,
  customCadName
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    assembly,
    viewMode,
    explodePercent,
    autoOrbit,
    maxStressMPa,
    mhdActive
  });

  useEffect(() => {
    stateRef.current = {
      assembly,
      viewMode,
      explodePercent,
      autoOrbit,
      maxStressMPa,
      mhdActive
    };
  }, [assembly, viewMode, explodePercent, autoOrbit, maxStressMPa, mhdActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement!;

    const scene = new THREE.Scene();

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
    keyLight.position.set(12, 18, 15);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.5);
    rimLight.position.set(-12, -10, -12);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(22, 22, 0x2563eb, 0x1e293b);
    grid.position.y = -4.2;
    scene.add(grid);

    const camera = new THREE.PerspectiveCamera(
      45,
      parent.clientWidth / parent.clientHeight,
      0.1,
      1000
    );

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(parent.clientWidth, parent.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Build 3 Assemblies
    const spaceshipGroup = new THREE.Group();
    const tensegrityGroup = new THREE.Group();
    const suitGroup = new THREE.Group();

    const nozzleRings: THREE.Mesh[] = [];
    const tensegrityStruts: THREE.Mesh[] = [];
    const smaCoils: THREE.Mesh[] = [];

    // --- 1. SPACESHIP ASSEMBLY ---
    const noseGeo = new THREE.ConeGeometry(1.65, 2.3, 32, 8);
    noseGeo.rotateX(Math.PI);
    const noseMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.5 });
    const noseMesh = new THREE.Mesh(noseGeo, noseMat);
    noseMesh.position.z = 5.1;
    noseMesh.userData = {
      explodeDir: new THREE.Vector3(0, 0, 3.2),
      originalPos: noseMesh.position.clone(),
      stressWeight: 0.92
    };
    spaceshipGroup.add(noseMesh);

    // MEESST MHD Bow Shock Plasma Envelope
    const shockGeo = new THREE.SphereGeometry(2.25, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.2);
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xfa903e,
      wireframe: true,
      transparent: true,
      opacity: 0.65
    });
    const mhdShockMesh = new THREE.Mesh(shockGeo, shockMat);
    mhdShockMesh.position.z = 5.4;
    mhdShockMesh.rotation.x = -Math.PI / 2;
    mhdShockMesh.userData = { isEffect: true };
    spaceshipGroup.add(mhdShockMesh);

    const hullGeo = new THREE.CylinderGeometry(1.65, 1.45, 5.8, 32, 12);
    hullGeo.rotateX(Math.PI / 2);
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.5 });
    const hullMesh = new THREE.Mesh(hullGeo, hullMat);
    hullMesh.position.z = 1.1;
    hullMesh.userData = {
      explodeDir: new THREE.Vector3(0, 0, 0),
      originalPos: hullMesh.position.clone(),
      stressWeight: 0.55
    };
    spaceshipGroup.add(hullMesh);

    for (let i = 0; i < 4; i++) {
      const finGeo = new THREE.BoxGeometry(0.1, 2.3, 2.8);
      const finMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4, metalness: 0.4 });
      const finMesh = new THREE.Mesh(finGeo, finMat);
      const angle = (i * Math.PI) / 2;
      finMesh.position.set(Math.cos(angle) * 2.15, Math.sin(angle) * 2.15, 0.9);
      finMesh.rotation.z = angle;
      finMesh.userData = {
        explodeDir: new THREE.Vector3(Math.cos(angle) * 2.2, Math.sin(angle) * 2.2, 0),
        originalPos: finMesh.position.clone(),
        stressWeight: 0.4
      };
      spaceshipGroup.add(finMesh);
    }

    // 8 Current-Carrying HTS Magnetic Nozzle Rings
    const nozzleGroup = new THREE.Group();
    nozzleGroup.position.z = -2.1;
    nozzleGroup.userData = {
      explodeDir: new THREE.Vector3(0, 0, -2.6),
      originalPos: nozzleGroup.position.clone()
    };

    for (let r = 0; r < 8; r++) {
      const ringRadius = 1.35 + r * 0.14;
      const ringGeo = new THREE.TorusGeometry(ringRadius, 0.085, 16, 32);
      const ringMat = new THREE.MeshStandardMaterial({ color: 0x1a73e8, roughness: 0.25, metalness: 0.7 });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.z = -(r * 0.44);
      ringMesh.userData = { stressWeight: 0.75 + r * 0.03 };
      nozzleGroup.add(ringMesh);
      nozzleRings.push(ringMesh);
    }

    const plumeGeo = new THREE.CylinderGeometry(0.35, 1.65, 4.0, 16, 8, true);
    plumeGeo.rotateX(Math.PI / 2);
    const plumeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.75
    });
    const plumeMesh = new THREE.Mesh(plumeGeo, plumeMat);
    plumeMesh.position.z = -1.7;
    plumeMesh.userData = { isEffect: true };
    nozzleGroup.add(plumeMesh);

    spaceshipGroup.add(nozzleGroup);
    scene.add(spaceshipGroup);

    // --- 2. TENSEGRITY LANDER ASSEMBLY (6-Strut, 24-Cable SuperBallBot) ---
    const strutPairs = [
      { p1: [-2.2, -1.8, 0], p2: [2.2, -1.8, 0] },
      { p1: [-2.2, 1.8, 0], p2: [2.2, 1.8, 0] },
      { p1: [0, -2.2, -1.8], p2: [0, 2.2, -1.8] },
      { p1: [0, -2.2, 1.8], p2: [0, 2.2, 1.8] },
      { p1: [-1.8, 0, -2.2], p2: [-1.8, 0, 2.2] },
      { p1: [1.8, 0, -2.2], p2: [1.8, 0, 2.2] }
    ];

    strutPairs.forEach((cfg, idx) => {
      const v1 = new THREE.Vector3(...cfg.p1);
      const v2 = new THREE.Vector3(...cfg.p2);
      const len = v1.distanceTo(v2);

      const strutGeo = new THREE.CylinderGeometry(0.12, 0.12, len, 16, 6);
      const strutMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.6 });
      const strutMesh = new THREE.Mesh(strutGeo, strutMat);

      const mid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5);
      strutMesh.position.copy(mid);
      strutMesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3().subVectors(v2, v1).normalize()
      );

      // Helical Regolith Drill Anchor Tips
      const anchorGeo = new THREE.ConeGeometry(0.18, 0.45, 8);
      const anchorMat = new THREE.MeshStandardMaterial({ color: 0xfa903e, roughness: 0.4 });
      const tip1 = new THREE.Mesh(anchorGeo, anchorMat);
      tip1.position.y = len / 2;
      const tip2 = new THREE.Mesh(anchorGeo, anchorMat);
      tip2.position.y = -len / 2;
      tip2.rotation.z = Math.PI;
      strutMesh.add(tip1);
      strutMesh.add(tip2);

      strutMesh.userData = {
        explodeDir: mid.clone().normalize().multiplyScalar(2.2),
        originalPos: mid.clone(),
        stressWeight: 0.65 + (idx % 3) * 0.1
      };
      tensegrityGroup.add(strutMesh);
      tensegrityStruts.push(strutMesh);
    });

    const cableMat = new THREE.LineBasicMaterial({ color: 0x12b5cb });
    for (let i = 0; i < strutPairs.length; i++) {
      for (let j = i + 1; j < strutPairs.length; j++) {
        const pts = [new THREE.Vector3(...strutPairs[i].p1), new THREE.Vector3(...strutPairs[j].p2)];
        const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        tensegrityGroup.add(new THREE.Line(lineGeo, cableMat));
      }
    }

    const corePayloadGeo = new THREE.DodecahedronGeometry(0.95, 1);
    const corePayloadMat = new THREE.MeshStandardMaterial({ color: 0x1a73e8, roughness: 0.3, metalness: 0.4 });
    const corePayloadMesh = new THREE.Mesh(corePayloadGeo, corePayloadMat);
    corePayloadMesh.userData = {
      explodeDir: new THREE.Vector3(0, 2.4, 0),
      originalPos: new THREE.Vector3(0, 0, 0),
      stressWeight: 0.3
    };
    tensegrityGroup.add(corePayloadMesh);
    scene.add(tensegrityGroup);

    // --- 3. ADAPTIVE MCP BIO-SUIT ASSEMBLY ---
    const helmetGeo = new THREE.SphereGeometry(0.65, 32, 24);
    const helmetMat = new THREE.MeshStandardMaterial({ color: 0xfcc934, roughness: 0.15, metalness: 0.85 });
    const helmetMesh = new THREE.Mesh(helmetGeo, helmetMat);
    helmetMesh.position.set(0, 2.3, 0);
    helmetMesh.userData = {
      explodeDir: new THREE.Vector3(0, 1.8, 0),
      originalPos: helmetMesh.position.clone(),
      stressWeight: 0.45
    };
    suitGroup.add(helmetMesh);

    const torsoGeo = new THREE.CylinderGeometry(0.85, 0.65, 1.85, 20, 8);
    const torsoMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.3 });
    const torsoMesh = new THREE.Mesh(torsoGeo, torsoMat);
    torsoMesh.position.set(0, 0.88, 0);
    torsoMesh.userData = {
      explodeDir: new THREE.Vector3(0, 0.4, 0),
      originalPos: torsoMesh.position.clone(),
      stressWeight: 0.7
    };
    suitGroup.add(torsoMesh);

    const packGeo = new THREE.BoxGeometry(1.1, 1.3, 0.55);
    const packMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.5 });
    const packMesh = new THREE.Mesh(packGeo, packMat);
    packMesh.position.set(0, 0.95, -0.65);
    packMesh.userData = {
      explodeDir: new THREE.Vector3(0, 0, -1.9),
      originalPos: packMesh.position.clone(),
      stressWeight: 0.35
    };
    suitGroup.add(packMesh);

    const limbs = [
      { geo: [0.22, 0.18, 1.6], pos: [-1.15, 0.8, 0], rot: [0, 0, 0.2], exp: [-1.4, 0, 0] },
      { geo: [0.22, 0.18, 1.6], pos: [1.15, 0.8, 0], rot: [0, 0, -0.2], exp: [1.4, 0, 0] },
      { geo: [0.28, 0.2, 2.2], pos: [-0.48, -1.1, 0], rot: [0, 0, 0.05], exp: [-0.8, -1.0, 0] },
      { geo: [0.28, 0.2, 2.2], pos: [0.48, -1.1, 0], rot: [0, 0, -0.05], exp: [0.8, -1.0, 0] }
    ];

    limbs.forEach((ld, idx) => {
      const lGeo = new THREE.CylinderGeometry(ld.geo[0], ld.geo[1], ld.geo[2], 16, 10);
      const lMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.3 });
      const lMesh = new THREE.Mesh(lGeo, lMat);
      lMesh.position.set(ld.pos[0], ld.pos[1], ld.pos[2]);
      lMesh.rotation.set(ld.rot[0], ld.rot[1], ld.rot[2]);
      lMesh.userData = {
        explodeDir: new THREE.Vector3(ld.exp[0], ld.exp[1], ld.exp[2]),
        originalPos: lMesh.position.clone(),
        stressWeight: 0.85
      };

      // Helical SMA Micro-Spring Coils
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 36; k++) {
        const t = k / 36;
        const ang = t * Math.PI * 10;
        pts.push(
          new THREE.Vector3(
            Math.cos(ang) * ld.geo[0] * 1.06,
            (t - 0.5) * ld.geo[2],
            Math.sin(ang) * ld.geo[0] * 1.06
          )
        );
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const coilGeo = new THREE.TubeGeometry(curve, 56, 0.024, 6, false);
      const coilMat = new THREE.MeshBasicMaterial({ color: 0x81c995, wireframe: true });
      const coilMesh = new THREE.Mesh(coilGeo, coilMat);
      coilMesh.userData = { isEffect: true };
      lMesh.add(coilMesh);
      smaCoils.push(coilMesh);

      suitGroup.add(lMesh);
    });
    scene.add(suitGroup);

    // Pointer Orbit & Zoom State
    let isDragging = false;
    let prevPos = { x: 0, y: 0 };
    const targetRot = { x: 0.28, y: -0.65 };
    const currentRot = { x: 0.28, y: -0.65 };
    let distance = 13.5;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevPos = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => {
      isDragging = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      targetRot.y += (e.clientX - prevPos.x) * 0.008;
      targetRot.x = Math.max(
        -Math.PI / 2.2,
        Math.min(Math.PI / 2.2, targetRot.x + (e.clientY - prevPos.y) * 0.008)
      );
      prevPos = { x: e.clientX, y: e.clientY };
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      distance = Math.max(6.0, Math.min(24.0, distance + e.deltaY * 0.014));
    };

    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!parent) return;
      camera.aspect = parent.clientWidth / parent.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(parent.clientWidth, parent.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // Helper for 0-500 MPa stress color mapping
    const getHeatmapColor = (stressRatio: number, isThermal: boolean): number => {
      if (isThermal) {
        if (stressRatio < 0.35) return 0x12b5cb;
        if (stressRatio < 0.65) return 0xfa903e;
        return 0xd93025;
      }
      if (stressRatio < 0.25) return 0x1a73e8;
      if (stressRatio < 0.5) return 0x12b5cb;
      if (stressRatio < 0.72) return 0x81c995;
      if (stressRatio < 0.88) return 0xfcc934;
      return 0xd93025;
    };

    let clock = 0;
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      clock += 0.025;

      const st = stateRef.current;

      spaceshipGroup.visible = st.assembly === 'spaceship';
      tensegrityGroup.visible = st.assembly === 'tensegrity';
      suitGroup.visible = st.assembly === 'suit';

      const activeGroup =
        st.assembly === 'spaceship'
          ? spaceshipGroup
          : st.assembly === 'tensegrity'
          ? tensegrityGroup
          : suitGroup;

      mhdShockMesh.visible =
        st.assembly === 'spaceship' &&
        (st.viewMode === 'thermal' || st.viewMode === 'animation' || st.mhdActive);

      // Update Exploded View and Shader Colors
      const expFactor = st.explodePercent / 100;
      const baseRatio = Math.min(1.0, st.maxStressMPa / 500.0);

      activeGroup.traverse((obj) => {
        if (obj.userData?.explodeDir && obj.userData?.originalPos) {
          const offset = obj.userData.explodeDir.clone().multiplyScalar(expFactor);
          obj.position.copy(obj.userData.originalPos).add(offset);
        }

        if ((obj as THREE.Mesh).isMesh && !obj.userData?.isEffect) {
          const mesh = obj as THREE.Mesh;
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.wireframe = st.viewMode === 'wireframe';

          if (st.viewMode === 'fea' || st.viewMode === 'thermal') {
            const localWeight = mesh.userData?.stressWeight ?? 0.6;
            const localRatio = Math.min(1.0, baseRatio * (0.65 + localWeight * 0.5));
            mat.color.setHex(getHeatmapColor(localRatio, st.viewMode === 'thermal'));
          } else {
            mat.color.setHex(0x94a3b8);
          }
        }
      });

      // Dynamic Multi-Physics Kinematic Animations
      if (st.assembly === 'spaceship') {
        nozzleRings.forEach((ring, i) => {
          const p = 1.0 + Math.sin(clock * 5.5 - i * 0.45) * 0.04;
          ring.scale.set(p, p, 1.0);
        });
        const shockScale = (st.mhdActive ? 1.16 : 0.95) + Math.sin(clock * 3.0) * 0.04;
        mhdShockMesh.scale.set(shockScale, shockScale, shockScale);
        plumeMesh.rotation.z += 0.04;
      } else if (st.assembly === 'tensegrity' && st.viewMode === 'animation') {
        tensegrityGroup.rotation.x += 0.012;
        tensegrityGroup.rotation.y += 0.009;
        tensegrityStruts.forEach((strut, i) => {
          const s = 1.0 + Math.sin(clock * 4.0 + i) * 0.07;
          strut.scale.set(1, s, 1);
        });
      } else if (st.assembly === 'suit') {
        smaCoils.forEach((coil, i) => {
          const c = 1.0 + Math.sin(clock * 4.5 + i) * 0.06;
          coil.scale.set(c, 1.0, c);
        });
      }

      if (st.autoOrbit && !isDragging) {
        targetRot.y += 0.0045;
      }

      currentRot.x += (targetRot.x - currentRot.x) * 0.1;
      currentRot.y += (targetRot.y - currentRot.y) * 0.1;

      camera.position.x = distance * Math.sin(currentRot.y) * Math.cos(currentRot.x);
      camera.position.z = distance * Math.cos(currentRot.y) * Math.cos(currentRot.x);
      camera.position.y = distance * Math.sin(currentRot.x);
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-96 rounded-xl overflow-hidden border border-slate-700 bg-gradient-to-b from-slate-900 to-slate-950 flex flex-col">
      {/* Top Non-Overlapping HUD Status Strip */}
      <div className="flex items-center justify-between px-3 py-2 bg-slate-900/90 border-b border-slate-800 text-xs font-mono">
        <div className="flex items-center gap-2 text-cyan-400">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>
            {customCadName
              ? `CUSTOM CAD // ${customCadName.toUpperCase()}`
              : `DIGITAL TWIN // ${assembly.toUpperCase()}`}
          </span>
        </div>
        <div className="text-amber-400">
          MODE: {viewMode.toUpperCase()} | PEAK: {maxStressMPa} MPa
        </div>
      </div>

      {/* Three.js WebGL Canvas */}
      <div className="relative flex-1 w-full">
        <canvas ref={canvasRef} className="w-full h-full cursor-grab active:cursor-grabbing block" />
      </div>

      {/* Bottom Non-Overlapping Viewport Control Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/90 border-t border-slate-800 text-[11px] font-mono text-slate-400">
        <span>Drag: 3D Orbit | Scroll: Zoom | Slider: Explode</span>
        <span className="text-emerald-400">WebGL 2.0 // 60 FPS</span>
      </div>
    </div>
  );
};