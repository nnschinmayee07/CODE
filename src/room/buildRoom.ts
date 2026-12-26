import * as THREE from 'three';
import { PALETTE } from './constants';
import { addEdges, disposeObject3D } from './geometry';
import { createFloorTexture, createGlowTexture, createPosterTexture } from './textures';
import { createCrtScreen, drawCrtScreen } from './crtScreen';

export interface RoomBuild {
  crtGlow: THREE.PointLight;
  crtOutline: THREE.LineSegments;
  drawCrt(elapsed: number, highlighted: boolean): void;
  setDeskHighlight(active: boolean): void;
  updateAmbient(elapsed: number, dt: number, reducedMotion: boolean): void;
  dispose(scene: THREE.Scene): void;
}

const CRT_DRAW_INTERVAL = 0.055;
const STEAM_COUNT = 14;
const PARTICLE_COUNT = 240;

// Build the whole CODE Club computer lab as one modular Three.js scene graph.
// Everything lives under a single root group so it can be disposed cleanly.
export function buildRoom(scene: THREE.Scene): RoomBuild {
  const root = new THREE.Group();
  root.name = 'lab-room';
  scene.add(root);

  // ------------------------------------------------------------------
  // 1. LIGHTS
  // ------------------------------------------------------------------
  const ambientLight = new THREE.AmbientLight(PALETTE.white, 0.42);
  root.add(ambientLight);

  const ceilingLight1 = new THREE.PointLight(PALETTE.white, 3.8, 16, 1.4);
  ceilingLight1.position.set(0, 4.7, 2.2);
  root.add(ceilingLight1);

  const ceilingLight2 = new THREE.PointLight(PALETTE.white, 2.6, 14, 1.4);
  ceilingLight2.position.set(0, 4.7, -3.5);
  root.add(ceilingLight2);

  const crtGlow = new THREE.PointLight(PALETTE.green, 5.5, 9.5, 1.6);
  crtGlow.position.set(0, 1.45, -3.65);
  root.add(crtGlow);

  const deskLampLight = new THREE.PointLight(PALETTE.white, 3.2, 6, 1.8);
  deskLampLight.position.set(-1.15, 1.45, -4.15);
  root.add(deskLampLight);

  // ------------------------------------------------------------------
  // 2. ARCHITECTURAL ROOM SHELL
  // ------------------------------------------------------------------
  const floorTex = createFloorTexture();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 14),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.72,
      metalness: 0.25,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({
    color: PALETTE.black,
    roughness: 0.9,
    metalness: 0.1,
  });

  // Front wall behind desk
  const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 5.2), wallMat);
  frontWall.position.set(0, 2.6, -7);
  addEdges(frontWall, PALETTE.white, 0.2);
  root.add(frontWall);

  // Back wall (entrance)
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 5.2), wallMat);
  backWall.position.set(0, 2.6, 7);
  backWall.rotation.y = Math.PI;
  addEdges(backWall, PALETTE.white, 0.18);
  root.add(backWall);

  // Left wall
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 5.2), wallMat);
  leftWall.position.set(-6, 2.6, 0);
  leftWall.rotation.y = Math.PI / 2;
  addEdges(leftWall, PALETTE.white, 0.16);
  root.add(leftWall);

  // Right wall
  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 5.2), wallMat);
  rightWall.position.set(6, 2.6, 0);
  rightWall.rotation.y = -Math.PI / 2;
  addEdges(rightWall, PALETTE.white, 0.16);
  root.add(rightWall);

  // Ceiling
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 14),
    new THREE.MeshStandardMaterial({ color: PALETTE.black, roughness: 0.95 })
  );
  ceiling.position.set(0, 5.2, 0);
  ceiling.rotation.x = Math.PI / 2;
  root.add(ceiling);

  // Vertical architectural wall ribs for strong depth cues when walking
  const ribMat = new THREE.MeshBasicMaterial({
    color: PALETTE.white,
    transparent: true,
    opacity: 0.12,
  });
  [-4.5, -1.5, 1.5, 4.5].forEach((z) => {
    const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 5.2, 0.08), ribMat);
    ribL.position.set(-5.94, 2.6, z);
    root.add(ribL);
    const ribR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 5.2, 0.08), ribMat);
    ribR.position.set(5.94, 2.6, z);
    root.add(ribR);
  });

  // Ceiling linear LED tubes (#66FF00 accent)
  [-2.5, 0.8, 3.8].forEach((z, idx) => {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.05, 0.09),
      new THREE.MeshBasicMaterial({ color: idx === 0 ? PALETTE.green : PALETTE.white })
    );
    bar.position.set(0, 5.12, z);
    root.add(bar);
  });

  // Baseboard glowing green edge along front wall
  const baseEdge = new THREE.Mesh(
    new THREE.BoxGeometry(11.8, 0.04, 0.04),
    new THREE.MeshBasicMaterial({ color: PALETTE.green })
  );
  baseEdge.position.set(0, 0.04, -6.92);
  root.add(baseEdge);

  // Fainter green trim low on the side walls for depth
  const sideEdgeMat = new THREE.MeshBasicMaterial({
    color: PALETTE.green,
    transparent: true,
    opacity: 0.4,
  });
  [-5.93, 5.93].forEach((x) => {
    const sideEdge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 13.8), sideEdgeMat);
    sideEdge.position.set(x, 0.03, 0);
    root.add(sideEdge);
  });

  // Soft additive light pools on the floor (ceiling lamps + desk glow)
  const makeLightPool = (
    tex: THREE.Texture,
    w: number,
    d: number,
    x: number,
    z: number,
    opacity: number
  ) => {
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x, 0.018, z);
    root.add(pool);
  };
  const whiteGlow = createGlowTexture('rgba(255,255,255,0.09)');
  const greenGlow = createGlowTexture('rgba(102,255,0,0.16)');
  makeLightPool(whiteGlow, 6.4, 5.2, 0, 2.2, 0.8);
  makeLightPool(greenGlow, 6.2, 5.4, 0, -1.4, 0.85);
  makeLightPool(greenGlow, 3.6, 3.2, -0.6, -4.3, 0.5);

  // Floor cable trace guiding the visitor from spawn to desk
  const guideLine = new THREE.Mesh(
    new THREE.PlaneGeometry(0.08, 7.6),
    new THREE.MeshBasicMaterial({ color: PALETTE.green, transparent: true, opacity: 0.72 })
  );
  guideLine.rotation.x = -Math.PI / 2;
  guideLine.position.set(0, 0.012, 0.9);
  root.add(guideLine);

  // Subtle pulsing interaction beacon ring in front of the desk
  const beaconMat = new THREE.MeshBasicMaterial({
    color: PALETTE.green,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const beaconRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 0.94, 48), beaconMat);
  beaconRing.rotation.x = -Math.PI / 2;
  beaconRing.position.set(0, 0.016, -2.6);
  root.add(beaconRing);

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.49, 48),
    new THREE.MeshBasicMaterial({
      color: PALETTE.white,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    })
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.set(0, 0.016, -2.6);
  root.add(innerRing);

  // ------------------------------------------------------------------
  // 3. HERO WORKSTATION DESK & RETRO CRT PC (interactive target)
  // ------------------------------------------------------------------
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, 0, -4.45);
  root.add(deskGroup);

  const darkSurfaceMat = new THREE.MeshStandardMaterial({
    color: 0x050505,
    roughness: 0.45,
    metalness: 0.35,
  });
  const whiteEdgeMat = new THREE.MeshStandardMaterial({
    color: PALETTE.white,
    roughness: 0.5,
    metalness: 0.2,
  });

  // Desk top slab
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.09, 1.45), darkSurfaceMat);
  deskTop.position.set(0, 0.78, 0);
  addEdges(deskTop, PALETTE.green, 0.65);
  deskGroup.add(deskTop);

  // Desk legs
  [
    [-1.58, 0.37, -0.58],
    [1.58, 0.37, -0.58],
    [-1.58, 0.37, 0.58],
    [1.58, 0.37, 0.58],
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.74, 0.09), whiteEdgeMat);
    leg.position.set(lx, ly, lz);
    addEdges(leg, PALETTE.green, 0.35);
    deskGroup.add(leg);
  });

  // Desk mat
  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.015, 0.65),
    new THREE.MeshBasicMaterial({ color: PALETTE.black })
  );
  deskMat.position.set(-0.08, 0.833, 0.32);
  addEdges(deskMat, PALETTE.white, 0.35);
  deskGroup.add(deskMat);

  // CRT monitor stand
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 0.44), whiteEdgeMat);
  stand.position.set(0, 0.87, -0.15);
  addEdges(stand, PALETTE.black, 0.8);
  deskGroup.add(stand);

  // CRT monitor outer bezel chassis
  const crtBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.92, 0.66),
    new THREE.MeshStandardMaterial({
      color: PALETTE.white,
      roughness: 0.42,
      metalness: 0.15,
    })
  );
  crtBody.position.set(0, 1.36, -0.16);
  const crtOutline = addEdges(crtBody, PALETTE.green, 0.9);
  const crtOutlineMat = crtOutline.material as THREE.LineBasicMaterial;
  deskGroup.add(crtBody);

  // Inner dark bezel frame
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.76, 0.05),
    new THREE.MeshBasicMaterial({ color: PALETTE.black })
  );
  bezel.position.set(0, 1.37, 0.165);
  deskGroup.add(bezel);

  // Live animated CRT screen plane
  const crt = createCrtScreen();
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 0.69),
    new THREE.MeshBasicMaterial({ map: crt.texture })
  );
  screenMesh.position.set(0, 1.37, 0.195);
  deskGroup.add(screenMesh);

  // Monitor front power LED
  const powerLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.025, 0.02),
    new THREE.MeshBasicMaterial({ color: PALETTE.green })
  );
  powerLed.position.set(0.45, 0.955, 0.175);
  deskGroup.add(powerLed);

  // PC tower with blinking green LED strip
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.62), darkSurfaceMat);
  tower.position.set(1.22, 1.16, -0.1);
  addEdges(tower, PALETTE.white, 0.55);
  deskGroup.add(tower);

  const towerLedBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.36, 0.02),
    new THREE.MeshBasicMaterial({ color: PALETTE.green })
  );
  towerLedBar.position.set(1.12, 1.2, 0.215);
  deskGroup.add(towerLedBar);

  // Mechanical keyboard
  const keyboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.045, 0.32),
    darkSurfaceMat
  );
  keyboard.position.set(-0.08, 0.855, 0.36);
  addEdges(keyboard, PALETTE.green, 0.55);
  deskGroup.add(keyboard);

  // Key row accent strips
  for (let r = 0; r < 3; r++) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.014, 0.05),
      new THREE.MeshBasicMaterial({
        color: r === 0 ? PALETTE.green : PALETTE.white,
        transparent: true,
        opacity: r === 0 ? 0.9 : 0.45,
      })
    );
    strip.position.set(-0.08, 0.885, 0.27 + r * 0.085);
    deskGroup.add(strip);
  }

  // Mouse
  const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.17), whiteEdgeMat);
  mouse.position.set(0.62, 0.85, 0.36);
  addEdges(mouse, PALETTE.green, 0.45);
  deskGroup.add(mouse);

  // Coffee mug
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.075, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: PALETTE.white, roughness: 0.35 })
  );
  mug.position.set(-1.12, 0.91, 0.32);
  addEdges(mug, PALETTE.green, 0.35);
  deskGroup.add(mug);

  // Rising steam wisps above the mug
  const steamPositions = new Float32Array(STEAM_COUNT * 3);
  for (let i = 0; i < STEAM_COUNT; i++) {
    steamPositions[i * 3] = -1.12 + (Math.random() - 0.5) * 0.05;
    steamPositions[i * 3 + 1] = 1.03 + (i / STEAM_COUNT) * 0.42;
    steamPositions[i * 3 + 2] = 0.32 + (Math.random() - 0.5) * 0.05;
  }
  const steamGeo = new THREE.BufferGeometry();
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));
  const steamPoints = new THREE.Points(
    steamGeo,
    new THREE.PointsMaterial({
      color: PALETTE.white,
      size: 0.032,
      transparent: true,
      opacity: 0.38,
    })
  );
  deskGroup.add(steamPoints);

  // Soft glow where the desk lamp hits the desk top
  const lampGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.9),
    new THREE.MeshBasicMaterial({
      map: createGlowTexture('rgba(255,255,255,0.13)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  lampGlow.rotation.x = -Math.PI / 2;
  lampGlow.position.set(-1.08, 0.842, 0.02);
  deskGroup.add(lampGlow);

  // Minimalist desk lamp
  const lampBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.24), whiteEdgeMat);
  lampBase.position.set(-1.32, 0.84, -0.25);
  deskGroup.add(lampBase);
  const lampStem = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.68, 0.04), whiteEdgeMat);
  lampStem.position.set(-1.32, 1.18, -0.25);
  deskGroup.add(lampStem);
  const lampHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.06, 0.16),
    new THREE.MeshBasicMaterial({ color: PALETTE.white })
  );
  lampHead.position.set(-1.18, 1.52, -0.18);
  deskGroup.add(lampHead);

  // Lab chair, offset right so the path to the PC stays clear
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0.75, 0, -2.95);
  chairGroup.rotation.y = -0.62;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.65), darkSurfaceMat);
  seat.position.set(0, 0.5, 0);
  addEdges(seat, PALETTE.white, 0.45);
  chairGroup.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.72, 0.06), darkSurfaceMat);
  back.position.set(0, 0.88, 0.3);
  addEdges(back, PALETTE.green, 0.4);
  chairGroup.add(back);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.08), whiteEdgeMat);
  post.position.set(0, 0.24, 0);
  chairGroup.add(post);
  const chairFoot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.55), whiteEdgeMat);
  chairFoot.position.set(0, 0.02, 0);
  addEdges(chairFoot, PALETTE.white, 0.3);
  chairGroup.add(chairFoot);
  root.add(chairGroup);

  // ------------------------------------------------------------------
  // 4. WALL POSTERS & STORYTELLING PROPS
  // ------------------------------------------------------------------
  // Front wall backlit emblem behind desk
  const frontPoster = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.7),
    new THREE.MeshBasicMaterial({
      map: createPosterTexture(
        '[ NODE // MLRIT ]',
        'CODE CLUB',
        ['> BUILD. BREAK. SHIP.', '> HACKATHONS · AI · SYSTEMS', '> STEP UP TO THE TERMINAL']
      ),
    })
  );
  frontPoster.position.set(0, 3.05, -6.92);
  root.add(frontPoster);

  // Left wall manifesto poster
  const leftPoster = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 2.6),
    new THREE.MeshBasicMaterial({
      map: createPosterTexture(
        '[ MANIFESTO // 01 ]',
        'LAB RULES',
        ['01. STAY CURIOUS', '02. SHIP IN PUBLIC', '03. HELP NEXT BUILDER']
      ),
    })
  );
  leftPoster.position.set(-5.92, 2.55, -0.5);
  leftPoster.rotation.y = Math.PI / 2;
  root.add(leftPoster);

  // Right wall server rack & blinking LEDs
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.8, 2.1), darkSurfaceMat);
  rack.position.set(5.35, 1.4, -1.6);
  addEdges(rack, PALETTE.white, 0.45);
  root.add(rack);

  const serverLeds: THREE.Mesh[] = [];
  for (let row = 0; row < 8; row++) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.06, 0.25),
      new THREE.MeshBasicMaterial({ color: row % 2 === 0 ? PALETTE.green : PALETTE.white })
    );
    led.position.set(4.86, 0.55 + row * 0.27, -2.2 + (row % 3) * 0.5);
    serverLeds.push(led);
    root.add(led);
  }

  // Floating wireframe icosahedron sculpture on a pedestal
  const polyGeo = new THREE.IcosahedronGeometry(0.58, 0);
  const polyWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(polyGeo),
    new THREE.LineBasicMaterial({ color: PALETTE.green, transparent: true, opacity: 0.78 })
  );
  polyWire.position.set(-3.5, 1.85, -4.3);
  root.add(polyWire);

  const polyPedestal = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 0.85), darkSurfaceMat);
  polyPedestal.position.set(-3.5, 0.45, -4.3);
  addEdges(polyPedestal, PALETTE.white, 0.3);
  root.add(polyPedestal);

  // Ambient floating particles
  const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 11;
    particlePositions[i * 3 + 1] = Math.random() * 4.8 + 0.2;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 12.5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({
      color: PALETTE.green,
      size: 0.045,
      transparent: true,
      opacity: 0.65,
    })
  );
  root.add(particles);

  // ------------------------------------------------------------------
  // 5. PER-FRAME ROOM BEHAVIOUR
  // ------------------------------------------------------------------
  let highlightTarget = 0;
  let highlightLevel = 0;
  let lastCrtDraw = -1;

  const drawCrt = (elapsed: number, highlighted: boolean) => {
    if (lastCrtDraw >= 0 && elapsed - lastCrtDraw < CRT_DRAW_INTERVAL) return;
    lastCrtDraw = elapsed;
    drawCrtScreen(crt.ctx, elapsed, highlighted);
    crt.texture.needsUpdate = true;
  };

  const setDeskHighlight = (active: boolean) => {
    highlightTarget = active ? 1 : 0;
  };

  const updateAmbient = (elapsed: number, dt: number, reducedMotion: boolean) => {
    highlightLevel += (highlightTarget - highlightLevel) * Math.min(1, dt * 8);

    if (reducedMotion) {
      // Static frame: no rotation, no steam drift, no pulsing.
      serverLeds.forEach((led) => {
        led.visible = true;
      });
      towerLedBar.visible = true;
      beaconMat.opacity = 0.6;
      beaconRing.scale.set(0.9, 0.9, 1);
    } else {
      polyWire.rotation.x = elapsed * 0.45;
      polyWire.rotation.y = elapsed * 0.62;
      particles.rotation.y = elapsed * 0.02;

      const steamArr = steamGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < STEAM_COUNT; i++) {
        steamArr[i * 3 + 1] += dt * 0.14;
        steamArr[i * 3] = -1.12 + Math.sin(elapsed * 2.1 + i * 0.8) * 0.028;
        if (steamArr[i * 3 + 1] > 1.48) {
          steamArr[i * 3 + 1] = 1.03;
        }
      }
      steamGeo.attributes.position.needsUpdate = true;

      const pulse = 0.85 + Math.sin(elapsed * 3.2) * 0.12;
      beaconRing.scale.set(pulse, pulse, 1);
      beaconMat.opacity = 0.55 + Math.sin(elapsed * 3.2) * 0.28;

      serverLeds.forEach((led, idx) => {
        led.visible = Math.sin(elapsed * (3 + idx * 0.7) + idx) > -0.25;
      });
      towerLedBar.visible = Math.sin(elapsed * 7.5) > -0.5;
    }

    crtOutlineMat.opacity = 0.65 + highlightLevel * 0.35;
    crtGlow.intensity = 5.2 + highlightLevel * 2.6;
  };

  const dispose = (targetScene: THREE.Scene) => {
    targetScene.remove(root);
    disposeObject3D(root);
  };

  return {
    crtGlow,
    crtOutline,
    drawCrt,
    setDeskHighlight,
    updateAmbient,
    dispose,
  };
}
