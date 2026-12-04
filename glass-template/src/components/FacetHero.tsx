import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Point2D,
  createRoundedPolygonShape,
  assignPanelUVs,
  getHomographyMatrix3D,
} from '../utils/geometry.ts';
import { PanelTextureManager, NavTextureManager } from '../utils/textCanvas.ts';
import { DefinitionsView } from './DefinitionsView.tsx';

interface ShardState {
  group: THREE.Group;
  glassMesh: THREE.Mesh;
  textMesh: THREE.Mesh;
  baseCenter: THREE.Vector3;
  // Hover spring physics
  currentLift: number;
  liftVelocity: number;
  currentRotX: number;
  rotXVelocity: number;
  currentRotY: number;
  rotYVelocity: number;
  currentIridescence: number;
  currentEnvMap: number;
  // Shatter physics
  shatterVelocity: THREE.Vector3;
  shatterGravity: number;
  shatterRotAxis: THREE.Vector3;
  shatterRotAngle: number;
  staggerDelay: number;
}

export const FacetHero: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const domOverlayRef = useRef<HTMLDivElement | null>(null);

  // App UI state
  const [appView, setAppView] = useState<'hero' | 'definitions'>('hero');
  const [definitionsOpacity, setDefinitionsOpacity] = useState(0);
  const [domOverlayOpacity, setDomOverlayOpacity] = useState(0);
  const [isBackHovered, setIsBackHovered] = useState(false);
  const [isOpenStudioHovered, setIsOpenStudioHovered] = useState(false);
  const [isReadPaperHovered, setIsReadPaperHovered] = useState(false);
  const [isNavLinksHovered, setIsNavLinksHovered] = useState(false);
  const [isSignInHovered, setIsSignInHovered] = useState(false);

  // Shared ref for high-frequency access in animation loop
  const stateRef = useRef({
    appView: 'hero' as 'hero' | 'definitions',
    animPhase: 'initial_flyin' as 'initial_flyin' | 'idle' | 'shattering' | 'reassembling',
    animStartTime: 0,
    isPointerInside: false,
    pointerScreen: { x: 0, y: 0 },
    pointerNorm: { x: 0, y: 0 },
    pointerPanelNorm: { x: 0.5, y: 0.5 },
    hoveredIndex: -1, // 0: nav, 1..5: cells A..E
    isBackHovered: false,
    isOpenStudioHovered: false,
    isReadPaperHovered: false,
    isNavLinksHovered: false,
    isSignInHovered: false,
  });

  // Keep stateRef in sync with React state
  useEffect(() => {
    stateRef.current.isBackHovered = isBackHovered;
    stateRef.current.isOpenStudioHovered = isOpenStudioHovered;
    stateRef.current.isReadPaperHovered = isReadPaperHovered;
    stateRef.current.isNavLinksHovered = isNavLinksHovered;
    stateRef.current.isSignInHovered = isSignInHovered;
  }, [isBackHovered, isOpenStudioHovered, isReadPaperHovered, isNavLinksHovered, isSignInHovered]);

  const triggerShatter = useCallback(() => {
    if (stateRef.current.animPhase === 'shattering') return;
    stateRef.current.animPhase = 'shattering';
    stateRef.current.animStartTime = performance.now() / 1000;
    stateRef.current.appView = 'definitions';
    setAppView('definitions');
    setDomOverlayOpacity(0);
    document.body.style.cursor = 'default';
  }, []);

  const triggerReassemble = useCallback(() => {
    if (stateRef.current.animPhase === 'reassembling') return;
    stateRef.current.animPhase = 'reassembling';
    stateRef.current.animStartTime = performance.now() / 1000;
    stateRef.current.appView = 'hero';
    setAppView('hero');
    setDefinitionsOpacity(0);
    document.body.style.cursor = 'default';
  }, []);

  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl) return;

    // Detect software WebGL
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let width = mountEl.clientWidth || window.innerWidth;
    let height = mountEl.clientHeight || window.innerHeight;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050507);

    // Camera: perspective, fov 30°, placed so 1 world unit = 1 CSS px at z = 0
    const fov = 30;
    const camera = new THREE.PerspectiveCamera(fov, width / height, 1, 10000);
    const cameraZ = (height / 2) / Math.tan((fov * Math.PI / 180) / 2);
    camera.position.set(0, 0, cameraZ);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    mountEl.appendChild(renderer.domElement);

    // 2. PMREM RoomEnvironment & Key Light
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environmentIntensity = 0.42;
    pmremGenerator.dispose();

    // Soft white-blue key light from the top-left
    const keyLight = new THREE.DirectionalLight(0xdce7ff, 1.5);
    keyLight.position.set(-width * 0.45, height * 0.65, 450);
    scene.add(keyLight);

    const ambientFill = new THREE.AmbientLight(0x0a0a0e, 0.5);
    scene.add(ambientFill);

    // 3. Texture Managers
    const panelTextureMgr = new PanelTextureManager();
    const navTextureMgr = new NavTextureManager();

    // 4. Custom Glass Shader Uniforms for Cursor Glow
    const glowUniforms = {
      uPointerWorld: { value: new THREE.Vector3(0, 0, 0) },
      uGlowOpacity: { value: 0.0 },
      uS: { value: 1.0 },
    };

    const injectGlowShader = (shader: THREE.WebGLProgramParametersWithUniforms) => {
      shader.uniforms.uPointerWorld = glowUniforms.uPointerWorld;
      shader.uniforms.uGlowOpacity = glowUniforms.uGlowOpacity;
      shader.uniforms.uS = glowUniforms.uS;

      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWorldPosition;`
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vWorldPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uPointerWorld;
        uniform float uGlowOpacity;
        uniform float uS;
        varying vec3 vWorldPosition;`
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float dGlow = length(vWorldPosition.xy - uPointerWorld.xy);
        float glowRadius = max(300.0 * uS, 10.0);
        float glowFactor = uGlowOpacity * 0.16 * exp(-1.6 * pow(dGlow / glowRadius, 2.0));
        totalEmissiveRadiance += vec3(0.42, 0.37, 0.62) * glowFactor;`
      );
    };

    const createGlassMaterial = (withGlow: boolean = true, baseIridescence: number = 0.55) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0x17171b,
        roughness: 0.36,
        clearcoat: 0.7,
        clearcoatRoughness: 0.12,
        specularIntensity: 0.7,
        iridescence: baseIridescence,
        iridescenceIOR: 1.3,
        iridescenceThicknessRange: [250, 650],
        envMapIntensity: 1.0,
      });
      if (withGlow) {
        mat.onBeforeCompile = injectGlowShader;
      }
      return mat;
    };

    const panelTextMaterial = new THREE.MeshBasicMaterial({
      map: panelTextureMgr.texture,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      side: THREE.DoubleSide,
    });

    const navTextMaterial = new THREE.MeshBasicMaterial({
      map: navTextureMgr.texture,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      side: THREE.DoubleSide,
    });

    // 5. Slab Group Setup
    const slabGroup = new THREE.Group();
    scene.add(slabGroup);

    let sideMargin = width < 600 ? 16 : width * 0.055;
    let vertMargin = width < 600 ? 16 : height * 0.085;
    let blockWidth = width - sideMargin * 2;
    let blockHeight = height - vertMargin * 2;
    let S = blockWidth / 1730;
    glowUniforms.uS.value = S;

    let navHeight = blockHeight * 0.108;
    let gap = 14 * S;
    let panelHeight = blockHeight - navHeight - gap;
    let panelWidth = blockWidth;

    let panelCenterY = -(navHeight + gap) * 0.5;
    let navCenterY = (panelHeight + gap) * 0.5;

    // 6 Shard instances: 0 = nav, 1..5 = cells A..E
    const shardPieces: ShardState[] = [];

    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      slabGroup.add(g);

      const glassMat = createGlassMaterial(true, 0.55);
      const glassMesh = new THREE.Mesh(new THREE.BufferGeometry(), glassMat);
      glassMesh.userData = { shardIndex: i };
      g.add(glassMesh);

      const textMesh = new THREE.Mesh(
        new THREE.BufferGeometry(),
        i === 0 ? navTextMaterial : panelTextMaterial
      );
      textMesh.renderOrder = 10;
      g.add(textMesh);

      // Pre-assign outward/downward/forward shatter trajectories
      const seed = i * 1.618;
      const angle = (i / 6) * Math.PI * 2 + Math.sin(seed) * 0.5;
      const outwardDist = (280 + (i % 3) * 120) * S;
      const shatterVel = new THREE.Vector3(
        Math.cos(angle) * outwardDist,
        -200 * S - Math.abs(Math.sin(seed)) * 140 * S,
        (480 + (i % 4) * 85) * S
      );
      const rotAxis = new THREE.Vector3(
        Math.sin(seed * 2.1),
        Math.cos(seed * 1.7),
        Math.sin(seed * 3.3)
      ).normalize();
      const rotAngle = 2.0 + (i % 3) * 0.6;
      const staggerDelay = i === 0 ? 0 : 0.025 * i;

      shardPieces.push({
        group: g,
        glassMesh,
        textMesh,
        baseCenter: new THREE.Vector3(),
        currentLift: 0,
        liftVelocity: 0,
        currentRotX: 0,
        rotXVelocity: 0,
        currentRotY: 0,
        rotYVelocity: 0,
        currentIridescence: 0.55,
        currentEnvMap: 1.0,
        shatterVelocity: shatterVel,
        shatterGravity: -480 * S,
        shatterRotAxis: rotAxis,
        shatterRotAngle: rotAngle,
        staggerDelay,
      });
    }

    // 6. "← Back" Sliver Mesh Setup
    const sliverGroup = new THREE.Group();
    scene.add(sliverGroup);
    sliverGroup.scale.set(0, 0, 0);

    const sliverGlassMat = createGlassMaterial(false, 0.35);
    const sliverGlassMesh = new THREE.Mesh(new THREE.BufferGeometry(), sliverGlassMat);
    sliverGlassMesh.userData = { isBackSliver: true };
    sliverGroup.add(sliverGlassMesh);

    const sliverCanvas = document.createElement('canvas');
    sliverCanvas.width = 512;
    sliverCanvas.height = 256;
    const sliverCtx = sliverCanvas.getContext('2d')!;
    const sliverTexture = new THREE.CanvasTexture(sliverCanvas);
    sliverTexture.colorSpace = THREE.SRGBColorSpace;

    const sliverTextMat = new THREE.MeshBasicMaterial({
      map: sliverTexture,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      side: THREE.DoubleSide,
    });
    const sliverTextMesh = new THREE.Mesh(new THREE.BufferGeometry(), sliverTextMat);
    sliverTextMesh.renderOrder = 10;
    sliverGroup.add(sliverTextMesh);

    const renderSliverText = (isHovered: boolean) => {
      sliverCtx.clearRect(0, 0, sliverCanvas.width, sliverCanvas.height);
      sliverCtx.font = `500 38px "Inter", sans-serif`;
      sliverCtx.fillStyle = isHovered ? '#b9abff' : '#ffffff';
      sliverCtx.textAlign = 'center';
      sliverCtx.textBaseline = 'middle';
      sliverCtx.fillText('← Back', sliverCanvas.width * 0.5, sliverCanvas.height * 0.5);
      sliverTexture.needsUpdate = true;
    };
    renderSliverText(false);

    // Geometries
    const rebuildNavGeometry = () => {
      const cornerR = 20 * S;
      const depth = 13 * S;
      const bevel = 2.6 * S;
      const inset = gap * 0.5;

      const halfW = panelWidth * 0.5;
      const halfH = navHeight * 0.5;
      const navPts: Point2D[] = [
        { x: -halfW, y: -halfH },
        { x: halfW, y: -halfH },
        { x: halfW, y: halfH },
        { x: -halfW, y: halfH },
      ];

      const shape = createRoundedPolygonShape(navPts, inset, cornerR);
      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 3,
        curveSegments: 12,
      });
      extrudeGeo.computeVertexNormals();

      const textGeo = new THREE.ShapeGeometry(shape, 12);
      assignPanelUVs(textGeo, -halfW, -halfH, panelWidth, navHeight);

      const navShard = shardPieces[0];
      navShard.glassMesh.geometry.dispose();
      navShard.glassMesh.geometry = extrudeGeo;

      navShard.textMesh.geometry.dispose();
      navShard.textMesh.geometry = textGeo;
      navShard.textMesh.position.set(0, 0, depth + bevel + 1.2 * S);

      navShard.baseCenter.set(0, navCenterY, 0);
      navShard.group.position.set(0, navCenterY, 0);
    };

    const rebuildSliverGeometry = () => {
      const k = width / 1918;
      const ptsFrac: Point2D[] = [
        { x: 0.147, y: 0.243 },
        { x: 0.252, y: 0.169 },
        { x: 0.287, y: 0.277 },
        { x: 0.151, y: 0.258 },
      ];

      const centerXFrac = 0.219;
      const centerYFrac = 0.238;
      const cxWorld = centerXFrac * width - width * 0.5;
      const cyWorld = height * 0.5 - centerYFrac * height;

      sliverGroup.position.set(cxWorld, cyWorld, 15);
      sliverGroup.rotation.set(0.08, -0.16, 0);

      const sliverLocalPts: Point2D[] = ptsFrac.map((p) => ({
        x: p.x * width - centerXFrac * width,
        y: centerYFrac * height - p.y * height,
      }));

      const shape = createRoundedPolygonShape(sliverLocalPts, 2 * k, 6 * k);
      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 11 * k,
        bevelEnabled: true,
        bevelThickness: 2.2 * k,
        bevelSize: 2.2 * k,
        bevelSegments: 3,
        curveSegments: 10,
      });
      extrudeGeo.computeVertexNormals();

      const textGeo = new THREE.ShapeGeometry(shape, 10);
      const minX = Math.min(...sliverLocalPts.map((p) => p.x));
      const maxX = Math.max(...sliverLocalPts.map((p) => p.x));
      const minY = Math.min(...sliverLocalPts.map((p) => p.y));
      const maxY = Math.max(...sliverLocalPts.map((p) => p.y));
      assignPanelUVs(textGeo, minX, minY, maxX - minX, maxY - minY);

      sliverGlassMesh.geometry.dispose();
      sliverGlassMesh.geometry = extrudeGeo;

      sliverTextMesh.geometry.dispose();
      sliverTextMesh.geometry = textGeo;
      sliverTextMesh.position.set(0, 0, 11 * k + 2.2 * k + 0.8 * k);
    };

    const rebuildCellGeometries = (time: number) => {
      const isPortrait = height > width;

      // Base points with slow sine drifts
      let tAB = 0.22 + 0.03 * Math.sin(time / 14 + 1.1);
      let tBC = 0.515 + 0.03 * Math.sin(time / 17 + 2.4);
      let tCE = 0.84 + 0.03 * Math.sin(time / 12 + 0.7);
      let bAD = 0.34 + 0.03 * Math.sin(time / 16 + 3.1);
      let bDE = 0.865 + 0.03 * Math.sin(time / 19 + 4.5);

      let J0 = {
        x: 0.385 + 0.03 * Math.sin(time / 15 + 1.8),
        y: 0.72 + 0.05 * Math.sin(time / 18 + 0.9),
      };
      let J1 = {
        x: 0.48 + 0.03 * Math.sin(time / 13 + 3.7),
        y: 0.62 + 0.05 * Math.sin(time / 16 + 2.2),
      };
      let J2 = {
        x: 0.716 + 0.03 * Math.sin(time / 20 + 4.9),
        y: 0.49 + 0.05 * Math.sin(time / 14 + 5.1),
      };

      // Cursor push: points within 0.6 are pushed away by up to 0.05
      const pNorm = stateRef.current.pointerPanelNorm;
      const applyPush = (pt: Point2D, lockY?: number) => {
        const dx = pt.x - pNorm.x;
        const dy = pt.y - pNorm.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.6 && dist > 1e-4) {
          const factor = (1 - dist / 0.6) * 0.05;
          pt.x += (dx / dist) * factor;
          if (lockY === undefined) {
            pt.y += (dy / dist) * factor;
          }
        }
        if (lockY !== undefined) {
          pt.y = lockY;
        }
      };

      const pt_tAB: Point2D = { x: tAB, y: 0 };
      const pt_tBC: Point2D = { x: tBC, y: 0 };
      const pt_tCE: Point2D = { x: tCE, y: 0 };
      const pt_bAD: Point2D = { x: bAD, y: 1 };
      const pt_bDE: Point2D = { x: bDE, y: 1 };

      applyPush(pt_tAB, 0);
      applyPush(pt_tBC, 0);
      applyPush(pt_tCE, 0);
      applyPush(pt_bAD, 1);
      applyPush(pt_bDE, 1);
      applyPush(J0);
      applyPush(J1);
      applyPush(J2);

      pt_tAB.x = Math.max(0.12, Math.min(0.35, pt_tAB.x));
      pt_tBC.x = Math.max(pt_tAB.x + 0.15, Math.min(0.68, pt_tBC.x));
      pt_tCE.x = Math.max(pt_tBC.x + 0.15, Math.min(0.92, pt_tCE.x));

      pt_bAD.x = Math.max(0.18, Math.min(0.50, pt_bAD.x));
      pt_bDE.x = Math.max(pt_bAD.x + 0.20, Math.min(0.94, pt_bDE.x));

      // 5 Cells definition in normalized coords
      const rawCells: Point2D[][] = [
        // Cell A (hero): TL, tAB, J0, bAD, BL
        [
          { x: 0, y: 0 },
          pt_tAB,
          J0,
          pt_bAD,
          { x: 0, y: 1 },
        ],
        // Cell B: tAB, tBC, J1, J0
        [pt_tAB, pt_tBC, J1, J0],
        // Cell C: tBC, tCE, J2, J1
        [pt_tBC, pt_tCE, J2, J1],
        // Cell D: J0, J1, J2, bDE, bAD
        [J0, J1, J2, pt_bDE, pt_bAD],
        // Cell E: tCE, TR, BR, bDE, J2
        [
          pt_tCE,
          { x: 1, y: 0 },
          { x: 1, y: 1 },
          pt_bDE,
          J2,
        ],
      ];

      const cornerR = 20 * S;
      const depth = 13 * S;
      const bevel = 2.6 * S;
      const inset = gap * 0.5;

      for (let cIdx = 0; cIdx < 5; cIdx++) {
        const shard = shardPieces[cIdx + 1];
        let normPts = rawCells[cIdx];

        if (isPortrait) {
          normPts = normPts.map((p) => ({ x: p.y, y: p.x }));
        }

        const worldPts: Point2D[] = normPts.map((p) => ({
          x: (p.x - 0.5) * panelWidth,
          y: (0.5 - p.y) * panelHeight,
        }));

        let cx = 0, cy = 0;
        for (const wp of worldPts) {
          cx += wp.x;
          cy += wp.y;
        }
        cx /= worldPts.length;
        cy /= worldPts.length;

        const localPts: Point2D[] = worldPts.map((p) => ({
          x: p.x - cx,
          y: p.y - cy,
        }));

        const shape = createRoundedPolygonShape(localPts, inset, cornerR);
        const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
          depth,
          bevelEnabled: true,
          bevelThickness: bevel,
          bevelSize: bevel,
          bevelSegments: 3,
          curveSegments: 12,
        });
        extrudeGeo.computeVertexNormals();

        const textGeo = new THREE.ShapeGeometry(shape, 12);
        assignPanelUVs(
          textGeo,
          -panelWidth * 0.5 - cx,
          -panelHeight * 0.5 - cy,
          panelWidth,
          panelHeight
        );

        shard.glassMesh.geometry.dispose();
        shard.glassMesh.geometry = extrudeGeo;

        shard.textMesh.geometry.dispose();
        shard.textMesh.geometry = textGeo;
        shard.textMesh.position.set(0, 0, depth + bevel + 1.2 * S);

        shard.baseCenter.set(cx, cy + panelCenterY, 0);
        shard.group.position.set(cx, cy + panelCenterY, 0);
      }
    };

    const handleResize = () => {
      width = mountEl.clientWidth || window.innerWidth;
      height = mountEl.clientHeight || window.innerHeight;

      camera.aspect = width / height;
      const newCamZ = (height / 2) / Math.tan((fov * Math.PI / 180) / 2);
      camera.position.set(0, 0, newCamZ);
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

      sideMargin = width < 600 ? 16 : width * 0.055;
      vertMargin = width < 600 ? 16 : height * 0.085;
      blockWidth = width - sideMargin * 2;
      blockHeight = height - vertMargin * 2;
      S = blockWidth / 1730;
      glowUniforms.uS.value = S;

      navHeight = blockHeight * 0.108;
      gap = 14 * S;
      panelHeight = blockHeight - navHeight - gap;
      panelWidth = blockWidth;

      panelCenterY = -(navHeight + gap) * 0.5;
      navCenterY = (panelHeight + gap) * 0.5;

      if (domOverlayRef.current) {
        domOverlayRef.current.style.width = `${panelWidth}px`;
        domOverlayRef.current.style.height = `${panelHeight}px`;
      }

      panelTextureMgr.resize(panelWidth, panelHeight, S);
      navTextureMgr.resize(panelWidth, navHeight, S);

      rebuildNavGeometry();
      rebuildCellGeometries(0);
      rebuildSliverGeometry();
    };

    handleResize();

    // Raycaster for hover inspection
    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2();

    const onPointerMove = (e: MouseEvent) => {
      stateRef.current.isPointerInside = true;
      const rect = renderer.domElement.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const clientY = e.clientY - rect.top;

      stateRef.current.pointerScreen.x = clientX;
      stateRef.current.pointerScreen.y = clientY;

      stateRef.current.pointerNorm.x = (clientX / width) * 2 - 1;
      stateRef.current.pointerNorm.y = -(clientY / height) * 2 + 1;

      const panelLeftScreen = (width - panelWidth) * 0.5;
      const panelTopScreen = (height - blockHeight) * 0.5 + navHeight + gap;
      const pNormX = (clientX - panelLeftScreen) / panelWidth;
      const pNormY = (clientY - panelTopScreen) / panelHeight;
      stateRef.current.pointerPanelNorm.x = Math.max(0, Math.min(1, pNormX));
      stateRef.current.pointerPanelNorm.y = Math.max(0, Math.min(1, pNormY));

      const worldPx = clientX - width * 0.5;
      const worldPy = height * 0.5 - clientY;
      glowUniforms.uPointerWorld.value.set(worldPx, worldPy, 20);

      // Hit-testing CTAs and links
      if (stateRef.current.appView === 'hero') {
        const layout = panelTextureMgr.getActionLayout();
        const overReadPaper =
          pNormX >= layout.readPaper.x0 &&
          pNormX <= layout.readPaper.x1 &&
          pNormY >= layout.readPaper.y0 &&
          pNormY <= layout.readPaper.y1;

        const overOpenStudio =
          pNormX >= layout.openStudio.x0 &&
          pNormX <= layout.openStudio.x1 &&
          pNormY >= layout.openStudio.y0 &&
          pNormY <= layout.openStudio.y1;

        stateRef.current.isReadPaperHovered = overReadPaper;
        setIsReadPaperHovered(overReadPaper);

        stateRef.current.isOpenStudioHovered = overOpenStudio;
        setIsOpenStudioHovered(overOpenStudio);

        // Raycasting for shard lift
        mouseNDC.set(stateRef.current.pointerNorm.x, stateRef.current.pointerNorm.y);
        raycaster.setFromCamera(mouseNDC, camera);

        const testMeshes = shardPieces.map((p) => p.glassMesh);
        const intersects = raycaster.intersectObjects(testMeshes, false);
        if (intersects.length > 0) {
          stateRef.current.hoveredIndex = intersects[0].object.userData.shardIndex ?? -1;
        } else {
          stateRef.current.hoveredIndex = -1;
        }

        // Nav slab links hit testing
        if (stateRef.current.hoveredIndex === 0) {
          const navMidY = (height - blockHeight) * 0.5 + navHeight * 0.5;
          const distToNavMid = Math.abs(clientY - navMidY);
          if (distToNavMid < navHeight * 0.5) {
            const normXFromCenter = (clientX - width * 0.5) / (panelWidth * 0.5);
            const overNavLinks = Math.abs(normXFromCenter) < 0.35;
            const overSignIn = normXFromCenter > 0.65;
            stateRef.current.isNavLinksHovered = overNavLinks;
            setIsNavLinksHovered(overNavLinks);
            stateRef.current.isSignInHovered = overSignIn;
            setIsSignInHovered(overSignIn);
          }
        } else {
          stateRef.current.isNavLinksHovered = false;
          setIsNavLinksHovered(false);
          stateRef.current.isSignInHovered = false;
          setIsSignInHovered(false);
        }

        // Set cursor
        if (
          overReadPaper ||
          overOpenStudio ||
          stateRef.current.isNavLinksHovered ||
          stateRef.current.isSignInHovered
        ) {
          document.body.style.cursor = 'pointer';
        } else {
          document.body.style.cursor = 'default';
        }
      } else {
        // Definitions view
        mouseNDC.set(stateRef.current.pointerNorm.x, stateRef.current.pointerNorm.y);
        raycaster.setFromCamera(mouseNDC, camera);
        const sliverHits = raycaster.intersectObject(sliverGlassMesh, false);
        const overSliver = sliverHits.length > 0;
        stateRef.current.isBackHovered = overSliver;
        setIsBackHovered(overSliver);

        if (overSliver) {
          document.body.style.cursor = 'pointer';
        } else {
          document.body.style.cursor = 'default';
        }
      }
    };

    const onPointerLeave = () => {
      stateRef.current.isPointerInside = false;
      stateRef.current.hoveredIndex = -1;
      stateRef.current.isBackHovered = false;
      stateRef.current.isReadPaperHovered = false;
      stateRef.current.isOpenStudioHovered = false;
      setIsBackHovered(false);
      setIsReadPaperHovered(false);
      setIsOpenStudioHovered(false);
      document.body.style.cursor = 'default';
    };

    const onCanvasClick = (e: MouseEvent) => {
      if (stateRef.current.appView === 'hero') {
        const layout = panelTextureMgr.getActionLayout();
        const rect = renderer.domElement.getBoundingClientRect();
        const clientX = e.clientX - rect.left;
        const clientY = e.clientY - rect.top;
        const panelLeftScreen = (width - panelWidth) * 0.5;
        const panelTopScreen = (height - blockHeight) * 0.5 + navHeight + gap;
        const pNormX = (clientX - panelLeftScreen) / panelWidth;
        const pNormY = (clientY - panelTopScreen) / panelHeight;

        const overReadPaper =
          stateRef.current.isReadPaperHovered ||
          (pNormX >= layout.readPaper.x0 &&
            pNormX <= layout.readPaper.x1 &&
            pNormY >= layout.readPaper.y0 &&
            pNormY <= layout.readPaper.y1);

        if (overReadPaper) {
          triggerShatter();
        }
      } else if (stateRef.current.appView === 'definitions') {
        mouseNDC.set(stateRef.current.pointerNorm.x, stateRef.current.pointerNorm.y);
        raycaster.setFromCamera(mouseNDC, camera);
        const sliverHits = raycaster.intersectObject(sliverGlassMesh, false);
        if (sliverHits.length > 0 || stateRef.current.isBackHovered) {
          triggerReassemble();
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && stateRef.current.appView === 'definitions') {
        triggerReassemble();
      }
    };

    const domElement = renderer.domElement;
    window.addEventListener('mousemove', onPointerMove);
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    window.addEventListener('keydown', onKeyDown);
    domElement.addEventListener('click', onCanvasClick);
    window.addEventListener('resize', handleResize);

    stateRef.current.animStartTime = performance.now() / 1000;

    // 8. Animation Loop
    let animationFrameId = 0;
    let lastTime = performance.now() / 1000;
    let cutRebuildTimer = 0;

    let currentTiltX = 0;
    let currentTiltY = 0;

    const _pTL = new THREE.Vector3();
    const _pTR = new THREE.Vector3();
    const _pBR = new THREE.Vector3();
    const _pBL = new THREE.Vector3();

    const tick = () => {
      const now = performance.now() / 1000;
      const dt = Math.min(now - lastTime, 0.05);
      lastTime = now;

      // Update texture managers with hover state
      panelTextureMgr.updateHover({
        isOpenStudioHovered: stateRef.current.isOpenStudioHovered,
        isReadPaperHovered: stateRef.current.isReadPaperHovered,
      });
      navTextureMgr.updateHover({
        isNavLinksHovered: stateRef.current.isNavLinksHovered,
        isSignInHovered: stateRef.current.isSignInHovered,
      });
      renderSliverText(stateRef.current.isBackHovered);

      // Rebuild cut lines ONLY when idle
      cutRebuildTimer += dt;
      if (cutRebuildTimer > 1 / 45 && stateRef.current.animPhase === 'idle') {
        cutRebuildTimer = 0;
        rebuildCellGeometries(now);
      }

      // Cursor glow intensity
      const targetGlow =
        stateRef.current.isPointerInside && stateRef.current.appView === 'hero' ? 1.0 : 0.0;
      glowUniforms.uGlowOpacity.value +=
        (targetGlow - glowUniforms.uGlowOpacity.value) * (1 - Math.exp(-dt / 0.15));

      // Global Tilt: rotateY = x·7° − 1.2°, rotateX = −y·5.5° + .8°
      let targetTiltY = 0;
      let targetTiltX = 0;
      if (stateRef.current.isPointerInside && stateRef.current.appView === 'hero') {
        targetTiltY = (stateRef.current.pointerNorm.x * 7.0 - 1.2) * (Math.PI / 180);
        targetTiltX = (-stateRef.current.pointerNorm.y * 5.5 + 0.8) * (Math.PI / 180);
      }
      const tiltDamp = 1 - Math.exp(-dt / 0.30);
      currentTiltX += (targetTiltX - currentTiltX) * tiltDamp;
      currentTiltY += (targetTiltY - currentTiltY) * tiltDamp;
      slabGroup.rotation.set(currentTiltX, currentTiltY, 0);

      // Animation phase management
      const animPhase = stateRef.current.animPhase;
      const animElapsed = now - stateRef.current.animStartTime;

      if (animPhase === 'initial_flyin') {
        const duration = 0.72;
        let allSettled = true;

        for (let i = 0; i < shardPieces.length; i++) {
          const shard = shardPieces[i];
          const localT = animElapsed - shard.staggerDelay;
          if (localT < duration) {
            allSettled = false;
            const progress = Math.max(0, Math.min(1, localT / duration));
            const s = 1.15;
            const p = progress - 1;
            const ease = 1 + (s + 1) * p * p * p + s * p * p;
            const flyDist = 1 - ease;

            shard.group.position.x = shard.baseCenter.x + shard.shatterVelocity.x * flyDist * 0.7;
            shard.group.position.y =
              shard.baseCenter.y +
              (shard.shatterVelocity.y + shard.shatterGravity) * flyDist * 0.7;
            shard.group.position.z = shard.baseCenter.z + shard.shatterVelocity.z * flyDist * 0.8;
            shard.group.setRotationFromAxisAngle(
              shard.shatterRotAxis,
              shard.shatterRotAngle * flyDist * 0.5
            );
          } else {
            shard.group.position.copy(shard.baseCenter);
            shard.group.rotation.set(0, 0, 0);
          }
        }

        if (allSettled && animElapsed > duration + 0.15) {
          stateRef.current.animPhase = 'idle';
          setDomOverlayOpacity(1);
        }
      } else if (animPhase === 'shattering') {
        const duration = 0.72;

        for (let i = 0; i < shardPieces.length; i++) {
          const shard = shardPieces[i];
          const localT = animElapsed - shard.staggerDelay;
          const progress = Math.max(0, Math.min(1, localT / duration));
          // easeInCubic
          const ease = progress * progress * progress;

          shard.group.position.x = shard.baseCenter.x + shard.shatterVelocity.x * ease;
          shard.group.position.y =
            shard.baseCenter.y +
            shard.shatterVelocity.y * ease +
            shard.shatterGravity * ease * ease;
          shard.group.position.z = shard.baseCenter.z + shard.shatterVelocity.z * ease;
          shard.group.setRotationFromAxisAngle(shard.shatterRotAxis, shard.shatterRotAngle * ease);
        }

        // Definitions view fades in over 0.4s starting at 0.28s
        if (animElapsed >= 0.28) {
          const defP = Math.min(1, (animElapsed - 0.28) / 0.40);
          setDefinitionsOpacity(defP);
        }

        // "← Back" sliver grows in from 0.30s
        if (animElapsed >= 0.30) {
          const sliverP = Math.min(1, (animElapsed - 0.30) / 0.35);
          const p = sliverP - 1;
          const s = 1.4;
          const ease = 1 + (s + 1) * p * p * p + s * p * p;
          sliverGroup.scale.setScalar(Math.max(0, ease));
        }
      } else if (animPhase === 'reassembling') {
        const duration = 0.72;
        let allSettled = true;

        for (let i = 0; i < shardPieces.length; i++) {
          const shard = shardPieces[i];
          const localT = animElapsed - shard.staggerDelay;
          if (localT < duration) {
            allSettled = false;
            const progress = Math.max(0, Math.min(1, localT / duration));
            // easeOutBack
            const s = 1.15;
            const p = progress - 1;
            const ease = 1 + (s + 1) * p * p * p + s * p * p;
            const flyDist = 1 - ease;

            shard.group.position.x = shard.baseCenter.x + shard.shatterVelocity.x * flyDist;
            shard.group.position.y =
              shard.baseCenter.y +
              (shard.shatterVelocity.y + shard.shatterGravity) * flyDist;
            shard.group.position.z = shard.baseCenter.z + shard.shatterVelocity.z * flyDist;
            shard.group.setRotationFromAxisAngle(
              shard.shatterRotAxis,
              shard.shatterRotAngle * flyDist
            );
          } else {
            shard.group.position.copy(shard.baseCenter);
            shard.group.rotation.set(0, 0, 0);
          }
        }

        // Sliver shrinks away in 0.25s
        const shrinkP = Math.min(1, animElapsed / 0.25);
        sliverGroup.scale.setScalar(Math.max(0, 1 - shrinkP));

        if (allSettled && animElapsed > duration + 0.15) {
          stateRef.current.animPhase = 'idle';
          setDomOverlayOpacity(1);
        }
      } else if (animPhase === 'idle') {
        // Individual Shard Hover Springs (k: 170, c: 19)
        const springK = 170;
        const springC = 19;

        for (let i = 0; i < shardPieces.length; i++) {
          const shard = shardPieces[i];
          const isHovered = stateRef.current.hoveredIndex === i;

          const targetLift = isHovered ? (i === 0 ? 32 * S : 50 * S) : 0;
          let targetRotX = 0;
          let targetRotY = 0;

          if (isHovered) {
            const worldPx = stateRef.current.pointerScreen.x - width * 0.5;
            const worldPy = height * 0.5 - stateRef.current.pointerScreen.y;
            const dx = worldPx - shard.baseCenter.x;
            const dy = worldPy - shard.baseCenter.y;
            const dist = Math.hypot(dx, dy) || 1;
            // Edge nearest the pointer dipping away
            targetRotX = -(dy / dist) * 0.24;
            targetRotY = (dx / dist) * 0.24;
          }

          const liftForce =
            -springK * (shard.currentLift - targetLift) - springC * shard.liftVelocity;
          shard.liftVelocity += liftForce * dt;
          shard.currentLift += shard.liftVelocity * dt;

          const rotForceX =
            -springK * (shard.currentRotX - targetRotX) - springC * shard.rotXVelocity;
          shard.rotXVelocity += rotForceX * dt;
          shard.currentRotX += shard.rotXVelocity * dt;

          const rotForceY =
            -springK * (shard.currentRotY - targetRotY) - springC * shard.rotYVelocity;
          shard.rotYVelocity += rotForceY * dt;
          shard.currentRotY += shard.rotYVelocity * dt;

          shard.group.position.x = shard.baseCenter.x;
          shard.group.position.y = shard.baseCenter.y;
          shard.group.position.z = shard.baseCenter.z + shard.currentLift;
          shard.group.rotation.set(shard.currentRotX, shard.currentRotY, 0);

          // Iridescence 0.55 -> 1.0, envMap 1.0 -> 1.9 on hover
          const targetIridescence = isHovered ? 1.0 : 0.55;
          const targetEnvMap = isHovered ? 1.9 : 1.0;
          shard.currentIridescence +=
            (targetIridescence - shard.currentIridescence) * (1 - Math.exp(-dt / 0.12));
          shard.currentEnvMap +=
            (targetEnvMap - shard.currentEnvMap) * (1 - Math.exp(-dt / 0.12));

          const mat = shard.glassMesh.material as THREE.MeshPhysicalMaterial;
          mat.iridescence = shard.currentIridescence;
          mat.envMapIntensity = shard.currentEnvMap;
        }
      }

      // Sliver wobble and tip
      if (sliverGroup.scale.x > 0.01) {
        const isHovered = stateRef.current.isBackHovered;
        const idleWobbleY = Math.sin(now * 6.28) * 0.035;
        const idleWobbleX = Math.cos(now * 5.1) * 0.030;
        const hoverTipY = isHovered ? 0.14 : 0.0;

        sliverGroup.rotation.y = -0.16 + idleWobbleY + hoverTipY;
        sliverGroup.rotation.x = 0.08 + idleWobbleX;
      }

      // Update DOM homography
      if (domOverlayRef.current && stateRef.current.animPhase === 'idle') {
        const halfW = panelWidth * 0.5;
        const halfH = panelHeight * 0.5;

        _pTL.set(-halfW, panelCenterY + halfH, 0);
        _pTR.set(halfW, panelCenterY + halfH, 0);
        _pBR.set(halfW, panelCenterY - halfH, 0);
        _pBL.set(-halfW, panelCenterY - halfH, 0);

        slabGroup.localToWorld(_pTL);
        slabGroup.localToWorld(_pTR);
        slabGroup.localToWorld(_pBR);
        slabGroup.localToWorld(_pBL);

        const projectToScreen = (v: THREE.Vector3): Point2D => {
          v.project(camera);
          return {
            x: (v.x + 1) * 0.5 * width,
            y: (-v.y + 1) * 0.5 * height,
          };
        };

        const qTL = projectToScreen(_pTL);
        const qTR = projectToScreen(_pTR);
        const qBR = projectToScreen(_pBR);
        const qBL = projectToScreen(_pBL);

        const matrixStr = getHomographyMatrix3D(panelWidth, panelHeight, [qTL, qTR, qBR, qBL]);
        domOverlayRef.current.style.transform = matrixStr;
      }

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      window.removeEventListener('keydown', onKeyDown);
      domElement.removeEventListener('click', onCanvasClick);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (mountEl.contains(domElement)) {
        mountEl.removeChild(domElement);
      }
    };
  }, [triggerShatter, triggerReassemble]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#050507]">
      {/* 3D WebGL Canvas */}
      <div ref={mountRef} className="absolute inset-0 z-0 cursor-default" />

      {/* Selectable transparent DOM Overlay Layer synced with Homography */}
      <div
        ref={domOverlayRef}
        className="absolute top-0 left-0 z-20 pointer-events-none origin-top-left transition-opacity duration-300"
        style={{
          width: '1000px',
          height: '600px',
          opacity: domOverlayOpacity,
        }}
      >
        <div className="relative w-full h-full select-text">
          {/* Eyebrow */}
          <div
            className="absolute font-medium uppercase text-transparent tracking-[0.22em] pointer-events-auto cursor-text select-text"
            style={{
              left: '5.2%',
              top: '13.5%',
              fontSize: '11px',
            }}
          >
            REAL-TIME MATERIAL STUDIO
          </div>

          {/* Headline */}
          <h1
            className="absolute font-medium tracking-[-0.045em] leading-[0.97] pointer-events-auto cursor-text select-text text-transparent"
            style={{
              left: '5.2%',
              top: '20.5%',
              fontSize: 'clamp(28px, 6.2vw, 68px)',
            }}
          >
            Designed<br />in glass.
          </h1>

          {/* Subtitle */}
          <p
            className="absolute font-normal text-transparent tracking-[-0.015em] leading-[1.5] max-w-lg pointer-events-auto cursor-text select-text"
            style={{
              left: '5.2%',
              top: '55%',
              fontSize: '14px',
            }}
          >
            Author dispersion, transmission, and refraction in the browser. Live previews, real materials.
          </p>

          {/* Action CTAs */}
          <div
            className="absolute flex items-center gap-6 pointer-events-auto"
            style={{
              left: '5.2%',
              top: '74%',
            }}
          >
            {/* "Open studio" pill */}
            <button
              onMouseEnter={() => setIsOpenStudioHovered(true)}
              onMouseLeave={() => setIsOpenStudioHovered(false)}
              className="pointer-events-auto cursor-pointer rounded-[6px] font-medium text-transparent bg-transparent focus:outline-none"
              style={{
                minWidth: '116px',
                height: '40px',
              }}
              aria-label="Open studio"
            >
              Open studio
            </button>

            {/* "Read paper →" link */}
            <button
              onClick={triggerShatter}
              onMouseEnter={() => setIsReadPaperHovered(true)}
              onMouseLeave={() => setIsReadPaperHovered(false)}
              className="pointer-events-auto cursor-pointer font-medium text-transparent bg-transparent hover:underline focus:outline-none"
              style={{
                fontSize: '13.5px',
                height: '40px',
                padding: '0 8px',
              }}
              aria-label="Read paper"
            >
              Read paper →
            </button>
          </div>

          {/* Footers */}
          <div
            className="absolute font-normal text-transparent pointer-events-auto cursor-text select-text text-[11px]"
            style={{
              left: '5.2%',
              bottom: '4.5%',
            }}
          >
            © Facet Lab
          </div>
          <div
            className="absolute font-normal text-transparent pointer-events-auto cursor-text select-text text-[11px]"
            style={{
              right: '5.2%',
              bottom: '4.5%',
            }}
          >
            KHR_materials_dispersion
          </div>
        </div>
      </div>

      {/* Nav Slab Interactive DOM Hit Overlays */}
      <div
        className="absolute top-0 left-0 w-full z-20 pointer-events-none transition-opacity duration-300"
        style={{
          height: '10.8vh',
          opacity: domOverlayOpacity,
        }}
      >
        <div className="w-full h-full max-w-[1600px] mx-auto px-[5.5%] flex items-center justify-between">
          <div className="pointer-events-auto cursor-pointer flex items-center gap-2">
            <span className="sr-only">Facet Studio</span>
          </div>
          <div
            onMouseEnter={() => setIsNavLinksHovered(true)}
            onMouseLeave={() => setIsNavLinksHovered(false)}
            className="pointer-events-auto cursor-pointer text-xs md:text-sm text-transparent hover:text-white/80 transition-colors"
          >
            <span className="opacity-0">Studio · Materials · Pricing</span>
          </div>
          <div
            onMouseEnter={() => setIsSignInHovered(true)}
            onMouseLeave={() => setIsSignInHovered(false)}
            className="pointer-events-auto cursor-pointer text-xs md:text-sm font-medium text-transparent hover:text-white transition-colors"
          >
            <span className="opacity-0">Sign in</span>
          </div>
        </div>
      </div>

      {/* Second View: Definitions ("Real-time glass, in five terms.") */}
      <DefinitionsView
        opacity={definitionsOpacity}
        onBack={triggerReassemble}
        isBackHovered={isBackHovered}
        setIsBackHovered={setIsBackHovered}
      />
    </div>
  );
};
