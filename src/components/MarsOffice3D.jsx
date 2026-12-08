import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { getRoomStats } from '../engine/simulation.js';

function getSeatPosition(room, seatIndex, totalInRoom) {
  const { x, z, w, d } = room.bounds;
  const cols = Math.max(2, Math.ceil(Math.sqrt(Math.max(1, totalInRoom))));
  const row = Math.floor(seatIndex / cols);
  const col = seatIndex % cols;
  const spacingX = Math.min(1.4, (w - 1.4) / cols);
  const spacingZ = Math.min(1.3, (d - 1.4) / Math.max(1, Math.ceil(totalInRoom / cols)));
  const offsetX = (col - (cols - 1) / 2) * spacingX;
  const offsetZ = (row - 0.5) * spacingZ * 0.8 + 0.35;
  return {
    x: x + offsetX,
    z: z + Math.min(d / 2 - 0.6, Math.max(-d / 2 + 0.6, offsetZ)),
  };
}

function buildRoomFurniture(group, room) {
  const { x, z, w, d } = room.bounds;
  const matDesk = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const matWood = new THREE.MeshStandardMaterial({ color: 0xe2c799, roughness: 0.7 });
  const matDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const matScreen = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.5,
  });
  const matChair = new THREE.MeshStandardMaterial({
    color: new THREE.Color(room.color),
    roughness: 0.6,
  });

  if (room.furniture === 'gaming') {
    const table = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.35, 1.15),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 })
    );
    table.position.set(x - 0.6, 0.25, z + 0.3);
    table.castShadow = true;
    group.add(table);

    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.0, 0.12),
      new THREE.MeshStandardMaterial({
        color: 0xec4899,
        emissive: 0xa855f7,
        emissiveIntensity: 0.65,
      })
    );
    screen.position.set(x + 0.3, 0.85, z - d / 2 + 0.25);
    group.add(screen);

    for (let i = 0; i < 3; i++) {
      const arc = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.95, 0.55),
        new THREE.MeshStandardMaterial({
          color: i === 1 ? 0x06b6d4 : 0x8b5cf6,
          roughness: 0.4,
        })
      );
      arc.position.set(x + 1.4, 0.52, z - 0.9 + i * 0.95);
      arc.castShadow = true;
      group.add(arc);
    }
    return;
  }

  if (room.furniture === 'meeting') {
    const table = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 1.4), matWood);
    table.position.set(x, 0.42, z);
    table.castShadow = true;
    group.add(table);

    const leg = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.38, 0.5), matDark);
    leg.position.set(x, 0.2, z);
    group.add(leg);

    for (let i = -1; i <= 1; i++) {
      for (const side of [-1, 1]) {
        const chair = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.38), matChair);
        chair.position.set(x + i * 1.05, 0.25, z + side * 0.98);
        chair.castShadow = true;
        group.add(chair);
      }
    }

    const board = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 0.08), matScreen);
    board.position.set(x, 0.9, z - d / 2 + 0.18);
    group.add(board);
    return;
  }

  if (room.furniture === 'pantry') {
    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 0.75), matWood);
    counter.position.set(x - 0.6, 0.35, z - d / 2 + 0.6);
    counter.castShadow = true;
    group.add(counter);

    const coffeeMaker = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.45, 0.35),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4 })
    );
    coffeeMaker.position.set(x - 1.2, 0.85, z - d / 2 + 0.6);
    group.add(coffeeMaker);

    const fridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.25, 0.65),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
    );
    fridge.position.set(x + 1.5, 0.65, z - d / 2 + 0.55);
    fridge.castShadow = true;
    group.add(fridge);

    for (const bx of [-0.9, 0.9]) {
      const bistro = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.45, 14), matDesk);
      bistro.position.set(x + bx, 0.25, z + 0.75);
      bistro.castShadow = true;
      group.add(bistro);
    }
    return;
  }

  if (room.furniture === 'servers') {
    for (let i = 0; i < 3; i++) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.25, 0.65), matDark);
      rack.position.set(x - w / 2 + 0.85 + i * 0.9, 0.65, z - d / 2 + 0.65);
      rack.castShadow = true;
      group.add(rack);

      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.12, 0.05),
        new THREE.MeshStandardMaterial({
          color: 0x10b981,
          emissive: 0x10b981,
          emissiveIntensity: 0.9,
        })
      );
      led.position.set(x - w / 2 + 0.85 + i * 0.9, 0.95, z - d / 2 + 0.99);
      group.add(led);
    }
  }

  if (room.furniture === 'reception') {
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 0.75), matDesk);
    desk.position.set(x, 0.32, z - 0.3);
    desk.castShadow = true;
    group.add(desk);

    const sofa = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.45, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.7 })
    );
    sofa.position.set(x - 0.8, 0.25, z + 1.1);
    sofa.castShadow = true;
    group.add(sofa);
    return;
  }

  const deskCount = room.furniture === 'command' ? 2 : Math.min(3, Math.max(2, Math.floor(w / 2.2)));
  for (let i = 0; i < deskCount; i++) {
    const dx = x + (i - (deskCount - 1) / 2) * Math.min(1.65, (w - 1.5) / deskCount);
    const dz = z - 0.35;

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.62), matDesk);
    top.position.set(dx, 0.44, dz);
    top.castShadow = true;
    group.add(top);

    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.4, 0.55), matDark);
    legL.position.set(dx - 0.48, 0.22, dz);
    group.add(legL);

    const legR = legL.clone();
    legR.position.set(dx + 0.48, 0.22, dz);
    group.add(legR);

    const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.05), matScreen);
    monitor.position.set(dx, 0.66, dz - 0.15);
    group.add(monitor);

    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.36), matChair);
    chair.position.set(dx, 0.24, dz + 0.52);
    chair.castShadow = true;
    group.add(chair);
  }

  if (room.furniture === 'command') {
    const holo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.5, 0.12, 16),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xf97316,
        emissiveIntensity: 0.6,
      })
    );
    holo.position.set(x, 0.12, z + 1.0);
    group.add(holo);
  }
}

function createAgentMesh(agent) {
  const group = new THREE.Group();
  const accentColor = new THREE.Color(agent.color);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 16),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.18 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  group.add(shadow);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.38, 24),
    new THREE.MeshBasicMaterial({
      color: accentColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  ring.name = 'statusRing';
  group.add(ring);

  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.12), legMat);
  legL.position.set(-0.08, 0.16, 0);
  legL.castShadow = true;
  legL.name = 'legL';
  group.add(legL);

  const legR = legL.clone();
  legR.position.set(0.08, 0.16, 0);
  legR.name = 'legR';
  group.add(legR);

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.36, 0.22),
    new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.5 })
  );
  torso.position.y = 0.48;
  torso.castShadow = true;
  torso.name = 'torso';
  group.add(torso);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.25, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 })
  );
  head.position.y = 0.8;
  head.castShadow = true;
  group.add(head);

  const hair = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.1, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
  );
  hair.position.y = 0.94;
  group.add(hair);

  return group;
}

export function MarsOffice3D({
  rooms,
  agents,
  tasks,
  selectedRoomId,
  onSelectRoom,
  isRunning,
}) {
  const containerRef = useRef(null);
  const labelRefs = useRef({});
  const bubbleRefs = useRef({});
  const roomMeshesRef = useRef({});
  const agentMeshesRef = useRef({});
  const sceneStateRef = useRef({
    rooms,
    agents,
    tasks,
    selectedRoomId,
    isRunning,
  });

  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const [autoRotate, setAutoRotate] = useState(false);

  useEffect(() => {
    sceneStateRef.current = { rooms, agents, tasks, selectedRoomId, isRunning };

    Object.entries(roomMeshesRef.current).forEach(([id, obj]) => {
      const isSelected = id === selectedRoomId;
      if (obj.highlight) {
        obj.highlight.visible = isSelected;
      }
      if (obj.floor) {
        obj.floor.material.emissiveIntensity = isSelected ? 0.16 : 0.0;
      }
    });
  }, [rooms, agents, tasks, selectedRoomId, isRunning]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 560;
    const aspect = width / height;
    const frustumSize = 24;

    const scene = new THREE.Scene();

    const camera = new THREE.OrthographicCamera(
      (-frustumSize * aspect) / 2,
      (frustumSize * aspect) / 2,
      frustumSize / 2,
      -frustumSize / 2,
      0.1,
      160
    );
    camera.position.set(22, 20, 22);
    camera.lookAt(0, 0, 0);
    camera.zoom = 1.04;
    camera.updateProjectionMatrix();
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.8;
    controls.minZoom = 0.65;
    controls.maxZoom = 2.4;
    controls.minPolarAngle = 0.42;
    controls.maxPolarAngle = 1.15;
    controls.target.set(0, 0, 0.4);
    controls.update();
    controlsRef.current = controls;

    const ambient = new THREE.AmbientLight(0xfff7ed, 0.85);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffffff, 1.05);
    sun.position.set(16, 28, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.left = -20;
    sun.shadow.camera.right = 20;
    sun.shadow.camera.top = 20;
    sun.shadow.camera.bottom = -20;
    scene.add(sun);

    const rimLight = new THREE.DirectionalLight(0xfb923c, 0.35);
    rimLight.position.set(-18, 12, -16);
    scene.add(rimLight);

    const starGeo = new THREE.BufferGeometry();
    const starPositions = [];
    for (let i = 0; i < 650; i++) {
      const r = 42 + Math.random() * 45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.22, transparent: true, opacity: 0.78 })
    );
    scene.add(stars);

    const marsTop = new THREE.Mesh(
      new THREE.BoxGeometry(28.8, 0.85, 24.4),
      new THREE.MeshStandardMaterial({ color: 0xe97d3c, roughness: 0.92 })
    );
    marsTop.position.set(0, -0.45, 0.5);
    marsTop.receiveShadow = true;
    scene.add(marsTop);

    const marsRim = new THREE.Mesh(
      new THREE.BoxGeometry(29.2, 0.5, 24.8),
      new THREE.MeshStandardMaterial({ color: 0xc2541d, roughness: 0.95 })
    );
    marsRim.position.set(0, -1.0, 0.5);
    scene.add(marsRim);

    const craterCoords = [
      [-13.0, -10.3, 0.85],
      [-12.6, 10.6, 1.05],
      [12.7, -9.8, 0.9],
      [12.8, 10.5, 1.15],
      [13.4, 1.2, 0.75],
      [-13.4, -0.8, 0.7],
      [6.2, 11.4, 0.7],
    ];
    craterCoords.forEach(([cx, cz, cr]) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(cr, 0.14, 8, 18),
        new THREE.MeshStandardMaterial({ color: 0xc85d22, roughness: 0.95 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(cx, 0.0, cz);
      scene.add(ring);
    });

    const padGroup = new THREE.Group();
    padGroup.position.set(-0.2, 0.02, 11.1);
    const padBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.45, 0.16, 24),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 })
    );
    padGroup.add(padBase);

    const padMark = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 0.9, 24),
      new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide })
    );
    padMark.rotation.x = -Math.PI / 2;
    padMark.position.y = 0.09;
    padGroup.add(padMark);

    const rocketBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 1.4, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
    );
    rocketBody.position.y = 0.85;
    rocketBody.castShadow = true;
    padGroup.add(rocketBody);

    const rocketNose = new THREE.Mesh(
      new THREE.ConeGeometry(0.25, 0.55, 16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
    );
    rocketNose.position.y = 1.8;
    rocketNose.castShadow = true;
    padGroup.add(rocketNose);

    for (let i = 0; i < 3; i++) {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.35, 0.35),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
      );
      const angle = (i * Math.PI * 2) / 3;
      fin.position.set(Math.cos(angle) * 0.3, 0.32, Math.sin(angle) * 0.3);
      fin.rotation.y = -angle;
      padGroup.add(fin);
    }
    scene.add(padGroup);

    const courtyard = new THREE.Mesh(
      new THREE.BoxGeometry(25.4, 0.06, 20.6),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 })
    );
    courtyard.position.set(0.2, 0.01, 0.3);
    courtyard.receiveShadow = true;
    scene.add(courtyard);

    const clickableMeshes = [];
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });

    sceneStateRef.current.rooms.forEach((room) => {
      const { x, z, w, d } = room.bounds;
      const roomGroup = new THREE.Group();

      const floorMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(room.floorColor),
        emissive: new THREE.Color(room.color),
        emissiveIntensity: room.id === sceneStateRef.current.selectedRoomId ? 0.16 : 0.0,
        roughness: 0.85,
      });
      const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), floorMat);
      floor.position.set(x, 0.05, z);
      floor.receiveShadow = true;
      floor.userData.roomId = room.id;
      roomGroup.add(floor);
      clickableMeshes.push(floor);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.09, 0.16),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(room.color), roughness: 0.5 })
      );
      trim.position.set(x, 0.06, z + d / 2 - 0.08);
      roomGroup.add(trim);

      const highlight = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.12, 0.2, d + 0.12)),
        new THREE.LineBasicMaterial({ color: new THREE.Color(room.color), linewidth: 2 })
      );
      highlight.position.set(x, 0.14, z);
      highlight.visible = room.id === sceneStateRef.current.selectedRoomId;
      roomGroup.add(highlight);

      const wallH = 1.25;
      const wallT = 0.12;

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, wallT), wallMat);
      backWall.position.set(x, wallH / 2 + 0.05, z - d / 2 + wallT / 2);
      backWall.castShadow = true;
      backWall.receiveShadow = true;
      roomGroup.add(backWall);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, d), wallMat);
      leftWall.position.set(x - w / 2 + wallT / 2, wallH / 2 + 0.05, z);
      leftWall.castShadow = true;
      leftWall.receiveShadow = true;
      roomGroup.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH * 0.45, d), wallMat);
      rightWall.position.set(x + w / 2 - wallT / 2, (wallH * 0.45) / 2 + 0.05, z);
      roomGroup.add(rightWall);

      buildRoomFurniture(roomGroup, room);

      scene.add(roomGroup);
      roomMeshesRef.current[room.id] = { floor, highlight, group: roomGroup };
    });

    const roomLookup = Object.fromEntries(sceneStateRef.current.rooms.map((r) => [r.id, r]));
    sceneStateRef.current.agents.forEach((agent) => {
      const room = roomLookup[agent.roomId] || sceneStateRef.current.rooms[0];
      const sameRoom = sceneStateRef.current.agents.filter((a) => a.roomId === agent.roomId);
      const pos = getSeatPosition(room, agent.seatIndex || 0, sameRoom.length);

      const mesh = createAgentMesh(agent);
      mesh.position.set(pos.x, 0.06, pos.z);
      mesh.userData.roomId = agent.roomId;
      scene.add(mesh);

      agentMeshesRef.current[agent.id] = {
        mesh,
        currentPos: new THREE.Vector3(pos.x, 0.06, pos.z),
        phase: Math.random() * Math.PI * 2,
      };
    });

    const raycaster = new THREE.Raycaster();
    const pointerDown = { x: 0, y: 0 };

    const onPointerDown = (e) => {
      pointerDown.x = e.clientX;
      pointerDown.y = e.clientY;
    };

    const onPointerUp = (e) => {
      const dist = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
      if (dist > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.roomId) {
        onSelectRoom(hits[0].object.userData.roomId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      const asp = w / h;
      camera.left = (-frustumSize * asp) / 2;
      camera.right = (frustumSize * asp) / 2;
      camera.top = frustumSize / 2;
      camera.bottom = -frustumSize / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let animId = 0;
    const tempVec = new THREE.Vector3();
    let prevTime = performance.now();

    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      stars.rotation.y += dt * 0.008;
      controls.update();

      const { rooms: curRooms, agents: curAgents } = sceneStateRef.current;
      const curRoomMap = Object.fromEntries(curRooms.map((r) => [r.id, r]));

      const agentsByRoom = {};
      curAgents.forEach((a) => {
        if (!agentsByRoom[a.roomId]) agentsByRoom[a.roomId] = [];
        agentsByRoom[a.roomId].push(a);
      });

      const canvasW = renderer.domElement.clientWidth;
      const canvasH = renderer.domElement.clientHeight;

      // Sync newly added / deleted agents dynamically
      const activeIds = new Set(curAgents.map((a) => a.id));
      Object.keys(agentMeshesRef.current).forEach((id) => {
        if (!activeIds.has(id)) {
          scene.remove(agentMeshesRef.current[id].mesh);
          delete agentMeshesRef.current[id];
        }
      });

      curAgents.forEach((agent) => {
        if (!agentMeshesRef.current[agent.id]) {
          const targetRoom = curRoomMap[agent.roomId] || curRooms[0];
          const roomList = agentsByRoom[agent.roomId] || [agent];
          const idxInRoom = roomList.findIndex((a) => a.id === agent.id);
          const pos = getSeatPosition(targetRoom, Math.max(0, idxInRoom), roomList.length);
          const mesh = createAgentMesh(agent);
          mesh.position.set(pos.x, 0.06, pos.z);
          mesh.userData.roomId = agent.roomId;
          scene.add(mesh);
          agentMeshesRef.current[agent.id] = {
            mesh,
            currentPos: new THREE.Vector3(pos.x, 0.06, pos.z),
            phase: Math.random() * Math.PI * 2,
          };
        }
        const entry = agentMeshesRef.current[agent.id];
        const targetRoom = curRoomMap[agent.roomId] || curRooms[0];
        const roomList = agentsByRoom[agent.roomId] || [agent];
        const idxInRoom = roomList.findIndex((a) => a.id === agent.id);
        const targetXZ = getSeatPosition(targetRoom, idxInRoom, roomList.length);

        const dx = targetXZ.x - entry.currentPos.x;
        const dz = targetXZ.z - entry.currentPos.z;
        const dist = Math.hypot(dx, dz);

        const legL = entry.mesh.getObjectByName('legL');
        const legR = entry.mesh.getObjectByName('legR');
        const statusRing = entry.mesh.getObjectByName('statusRing');

        if (dist > 0.08) {
          const speed = 3.2;
          const step = Math.min(dist, speed * dt);
          entry.currentPos.x += (dx / dist) * step;
          entry.currentPos.z += (dz / dist) * step;
          entry.mesh.rotation.y = Math.atan2(dx, dz);
          entry.phase += dt * 12;
          const swing = Math.sin(entry.phase) * 0.45;
          if (legL) legL.rotation.x = swing;
          if (legR) legR.rotation.x = -swing;
          entry.currentPos.y = 0.06 + Math.abs(Math.sin(entry.phase)) * 0.05;
        } else {
          if (legL) legL.rotation.x = 0;
          if (legR) legR.rotation.x = 0;
          entry.currentPos.y =
            agent.status === 'working' ? 0.06 + Math.sin(now * 0.006 + entry.phase) * 0.03 : 0.06;
        }

        if (statusRing) {
          if (
            agent.status === 'working' ||
            agent.status === 'waiting_approval' ||
            agent.status === 'moving'
          ) {
            statusRing.material.opacity = 0.55 + Math.sin(now * 0.005) * 0.25;
          } else {
            statusRing.material.opacity = 0;
          }
        }

        entry.mesh.position.copy(entry.currentPos);

        const bubbleEl = bubbleRefs.current[agent.id];
        if (bubbleEl) {
          if (agent.bubble) {
            tempVec.set(entry.currentPos.x, entry.currentPos.y + 1.35, entry.currentPos.z);
            tempVec.project(camera);
            const sx = (tempVec.x * 0.5 + 0.5) * canvasW;
            const sy = (-tempVec.y * 0.5 + 0.5) * canvasH;
            bubbleEl.style.opacity = '1';
            bubbleEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
          } else {
            bubbleEl.style.opacity = '0';
          }
        }
      });

      curRooms.forEach((room) => {
        const labelEl = labelRefs.current[room.id];
        if (!labelEl) return;
        tempVec.set(room.bounds.x, 1.38, room.bounds.z - room.bounds.d * 0.12);
        tempVec.project(camera);
        const sx = (tempVec.x * 0.5 + 0.5) * canvasW;
        const sy = (-tempVec.y * 0.5 + 0.5) * canvasH;
        labelEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
      });

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleZoom = (delta) => {
    const cam = cameraRef.current;
    if (!cam) return;
    cam.zoom = Math.min(2.4, Math.max(0.65, cam.zoom + delta));
    cam.updateProjectionMatrix();
  };

  const handleResetView = () => {
    const cam = cameraRef.current;
    const ctrls = controlsRef.current;
    if (!cam || !ctrls) return;
    cam.position.set(22, 20, 22);
    cam.zoom = 1.04;
    cam.updateProjectionMatrix();
    ctrls.target.set(0, 0, 0.4);
    ctrls.update();
  };

  const quickRooms = rooms.filter((r) => !r.isShared).slice(0, 8);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-inner border border-slate-200/80 mars-space-bg select-none">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <div className="absolute top-3 left-3 z-20 pointer-events-none">
        <div className="bg-white/95 backdrop-blur-md text-slate-700 text-xs font-medium px-3 py-1.5 rounded-xl shadow-sm border border-slate-200/70">
          Kéo để xoay · cuộn để phóng to · bấm vào phòng để xem
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {rooms.map((room) => {
          const stats = getRoomStats(room, tasks, agents);
          const isSelected = room.id === selectedRoomId;
          return (
            <button
              key={room.id}
              ref={(el) => {
                labelRefs.current[room.id] = el;
              }}
              type="button"
              onClick={() => onSelectRoom(room.id)}
              className={`pointer-events-auto absolute top-0 left-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-md transition-colors whitespace-nowrap border ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-700 z-20 ring-2 ring-orange-400/50'
                  : 'bg-white/95 hover:bg-white text-slate-800 border-slate-200/80'
              }`}
              style={{ willChange: 'transform' }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: room.color }}
              />
              <span>{room.name}</span>
              <span className={isSelected ? 'text-slate-300 font-normal' : 'text-slate-400 font-normal'}>
                · {stats.statusText}
              </span>
              {room.badgeType && (
                <span
                  className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                    isSelected
                      ? 'bg-slate-700 text-slate-100'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {room.badgeType}
                </span>
              )}
            </button>
          );
        })}

        {agents.map((agent) => (
          <div
            key={`bubble-${agent.id}`}
            ref={(el) => {
              bubbleRefs.current[agent.id] = el;
            }}
            className="absolute top-0 left-0 bg-slate-900 text-white text-[11px] font-medium px-2.5 py-1 rounded-lg shadow-lg whitespace-nowrap transition-opacity duration-200 pointer-events-none"
            style={{ opacity: 0, willChange: 'transform' }}
          >
            {agent.bubble || ''}
            <div className="w-2 h-2 bg-slate-900 rotate-45 absolute left-1/2 -bottom-1 -translate-x-1/2" />
          </div>
        ))}
      </div>

      <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-xl shadow-md border border-slate-200/80 pointer-events-auto">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
              autoRotate ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            Tự xoay
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-0.18)}
            title="Thu nhỏ"
            className="w-7 h-7 flex items-center justify-center rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.18)}
            title="Phóng to"
            className="w-7 h-7 flex items-center justify-center rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            +
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Toàn cảnh
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-xl shadow-md border border-slate-200/80 pointer-events-auto text-xs">
          <span className="text-slate-500 font-medium">Văn phòng</span>
          <span className="bg-slate-900 text-white px-2.5 py-0.5 rounded-lg font-semibold">
            W1nd
          </span>
        </div>

        <div className="flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-xl shadow-md border border-slate-200/80 pointer-events-auto overflow-x-auto max-w-[440px] no-scrollbar">
          {quickRooms.map((r) => {
            const active = r.id === selectedRoomId;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelectRoom(r.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                  active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-sm shrink-0"
                  style={{ backgroundColor: r.color }}
                />
                <span>{r.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
