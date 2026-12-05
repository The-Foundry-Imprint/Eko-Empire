'use client';

import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';
import { PolyModel } from './PolyModel';
import { supabase } from '../lib/supabase';

// Lagos landmarks & interactive zones
// Each item has:
// - pos: [x, y, z] of the 3D landmark
// - zonePos: [x, y, z] of the glowing drive-in ring
// - halfW, halfD: collision box half-extents so cars cannot drive through buildings
export const LAGOS_LANDMARKS = [
  // Core Tycoon & Bank
  {
    id: 'tycoon',
    category: 'Empire HQ',
    name: 'Yaba Suya & Logistics HQ',
    url: '/models/suya-shop.glb',
    pos: [-18, 0, -18],
    zonePos: [-18, 0.05, -10.5],
    scale: 2,
    halfW: 4.5,
    halfD: 4.0,
    color: '#f97316',
    fallbackSize: [7.5, 5, 6.5],
  },
  {
    id: 'bank',
    category: 'Bank',
    name: 'Eko Safe Vault Bank',
    url: '/models/bank-building.glb',
    pos: [18, 0, -18],
    zonePos: [18, 0.05, -10.5],
    scale: 2,
    halfW: 4.8,
    halfD: 4.5,
    color: '#10b981',
    fallbackSize: [8, 9, 7.5],
  },

  // Market & Car Park
  {
    id: 'market',
    category: 'Market',
    name: 'Balogun & Ikeja Market',
    url: '/models/market.glb',
    pos: [-42, 0, -18],
    zonePos: [-42, 0.05, -9.5],
    scale: 2.2,
    halfW: 6.2,
    halfD: 5.0,
    color: '#f59e0b',
    fallbackSize: [11, 4.5, 9],
  },
  {
    id: 'car_park',
    category: 'Car Park',
    name: 'Oshodi Motor Park',
    url: '/models/car-park.glb',
    pos: [-42, 0, 18],
    zonePos: [-42, 0.05, 10.5],
    scale: 2.2,
    halfW: 6.2,
    halfD: 4.8,
    color: '#eab308',
    fallbackSize: [11, 3.2, 8.5],
  },

  // Station & Game Spot
  {
    id: 'station',
    category: 'Station',
    name: 'Lagos Rail & Fuel Station',
    url: '/models/station.glb',
    pos: [0, 0, -44],
    zonePos: [0, 0.05, -35.5],
    scale: 2.2,
    halfW: 6.5,
    halfD: 4.5,
    color: '#38bdf8',
    fallbackSize: [12, 5, 8],
  },
  {
    id: 'game_spot',
    category: 'Game Spot',
    name: 'Yaba Arcade & Game Spot',
    url: '/models/game-spot.glb',
    pos: [0, 0, -22],
    zonePos: [0, 0.05, -15],
    scale: 2,
    halfW: 4.6,
    halfD: 4.2,
    color: '#a855f7',
    fallbackSize: [8, 5.5, 7],
  },

  // Hotels, Resorts & Clubs
  {
    id: 'hotel',
    category: 'Hotel',
    name: 'VI Grand Hotel',
    url: '/models/hotel.glb',
    pos: [42, 0, -18],
    zonePos: [42, 0.05, -9.5],
    scale: 2.4,
    halfW: 5.5,
    halfD: 5.5,
    color: '#ec4899',
    fallbackSize: [9.5, 13, 9.5],
  },
  {
    id: 'resort',
    category: 'Resort',
    name: 'Lekki Beach & Lagoon Resort',
    url: '/models/resort.glb',
    pos: [42, 0, 22],
    zonePos: [42, 0.05, 13.5],
    scale: 2.4,
    halfW: 6.5,
    halfD: 5.5,
    color: '#14b8a6',
    fallbackSize: [11.5, 5.5, 9.5],
  },
  {
    id: 'club',
    category: 'Club',
    name: 'Eko Vibes Nightclub',
    url: '/models/club.glb',
    pos: [20, 0, 26],
    zonePos: [20, 0.05, 18.5],
    scale: 2.1,
    halfW: 5.0,
    halfD: 4.6,
    color: '#f43f5e',
    fallbackSize: [9, 6, 8],
  },

  // Mosques & Churches
  {
    id: 'mosque',
    category: 'Mosque',
    name: 'Lagos Central Mosque',
    url: '/models/mosque.glb',
    pos: [-20, 0, 26],
    zonePos: [-20, 0.05, 18.5],
    scale: 2.2,
    halfW: 5.5,
    halfD: 5.2,
    color: '#22c55e',
    fallbackSize: [9.5, 8, 9],
  },
  {
    id: 'church',
    category: 'Church',
    name: 'Lagos Grace Cathedral',
    url: '/models/church.glb',
    pos: [0, 0, 38],
    zonePos: [0, 0.05, 30.5],
    scale: 2.2,
    halfW: 5.2,
    halfD: 5.8,
    color: '#60a5fa',
    fallbackSize: [9, 9.5, 10.5],
  },

  // Extra City Towers (Collision-only skyline blocks)
  {
    id: 'sky1',
    category: 'Tower',
    name: 'Eko Atlantic Tower',
    url: '/models/skyscraper.glb',
    pos: [-28, 0, 4],
    zonePos: null,
    scale: 2.5,
    halfW: 4.8,
    halfD: 4.8,
    color: '#3b82f6',
    fallbackSize: [8, 16, 8],
  },
  {
    id: 'sky2',
    category: 'Tower',
    name: 'Marina Business Hub',
    url: '/models/skyscraper-2.glb',
    pos: [28, 0, 4],
    zonePos: null,
    scale: 2.5,
    halfW: 4.8,
    halfD: 4.8,
    color: '#6366f1',
    fallbackSize: [8, 14, 8],
  },
];

function resolveLandmarkCollisions(pos, radius = 1.55) {
  let collided = false;

  for (const b of LAGOS_LANDMARKS) {
    const bx = b.pos[0];
    const bz = b.pos[2];
    const minX = bx - b.halfW;
    const maxX = bx + b.halfW;
    const minZ = bz - b.halfD;
    const maxZ = bz + b.halfD;

    const closestX = THREE.MathUtils.clamp(pos.x, minX, maxX);
    const closestZ = THREE.MathUtils.clamp(pos.z, minZ, maxZ);

    const dx = pos.x - closestX;
    const dz = pos.z - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      collided = true;
      const dist = Math.sqrt(distSq);

      if (dist > 0.0001) {
        const overlap = radius - dist;
        pos.x += (dx / dist) * overlap;
        pos.z += (dz / dist) * overlap;
      } else {
        const penLeft = Math.abs(pos.x - minX);
        const penRight = Math.abs(maxX - pos.x);
        const penTop = Math.abs(pos.z - minZ);
        const penBottom = Math.abs(maxZ - pos.z);
        const minPen = Math.min(penLeft, penRight, penTop, penBottom);

        if (minPen === penLeft) pos.x = minX - radius;
        else if (minPen === penRight) pos.x = maxX + radius;
        else if (minPen === penTop) pos.z = minZ - radius;
        else pos.z = maxZ + radius;
      }
    }
  }

  return collided;
}
function moveTowards(current, target, maxDelta) {
  if (Math.abs(target - current) <= maxDelta) {
    return target;
  }
  return current + Math.sign(target - current) * maxDelta;
}
function BillboardText({ position, fontSize, color, outlineWidth = 0.05, children }) {
  const textRef = useRef();

  useFrame(({ camera }) => {
    if (textRef.current) {
      textRef.current.lookAt(camera.position);
    }
  });

  return (
    <Text
      ref={textRef}
      position={position}
      fontSize={fontSize}
      color={color}
      anchorX="center"
      outlineWidth={outlineWidth}
      outlineColor="#000000"
    >
      {children}
    </Text>
  );
}
function PlayerCar({
  playerName,
  onEnterZone,
  controls,
  onPositionBroadcast,
  onCollisionBump,
  carColor = '#eab308',
  carModelUrl = '/models/player-car.glb',
}) {
  const carRef = useRef();
  const nameTextRef = useRef();
  const speedRef = useRef(0);
  const headingRef = useRef(0);
  const lastZoneRef = useRef('none');
  const lastBroadcastRef = useRef(0);
  const bumpCooldownRef = useRef(0);
  const camTargetVec = useMemo(() => new THREE.Vector3(), []);
  const lookAtVec = useMemo(() => new THREE.Vector3(), []);

  const keysRef = useRef({ up: false, down: false, left: false, right: false });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keysRef.current.up = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keysRef.current.down = true;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keysRef.current.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keysRef.current.right = true;
    };
    const handleKeyUp = (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keysRef.current.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keysRef.current.down = false;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keysRef.current.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keysRef.current.right = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useFrame((state, rawDelta) => {
    const car = carRef.current;
    if (!car) return;

    const dt = Math.min(rawDelta, 0.05);
    if (bumpCooldownRef.current > 0) {
      bumpCooldownRef.current = Math.max(0, bumpCooldownRef.current - dt);
    }

    const gasPressed = Boolean(controls?.gas || keysRef.current.up);
    const revPressed = Boolean(controls?.rev || keysRef.current.down);
    const leftPressed = Boolean(controls?.left || keysRef.current.left);
    const rightPressed = Boolean(controls?.right || keysRef.current.right);

    const throttle = gasPressed ? 1 : revPressed ? -0.65 : 0;
    const steerInput = (leftPressed ? 1 : 0) - (rightPressed ? 1 : 0);

    const maxSpeed = 24;
    const accel = 32;
    const brakeDecel = 38;
    const drag = 4.5;

    if (throttle !== 0) {
      const rate =
        Math.sign(throttle) !== Math.sign(speedRef.current) && speedRef.current !== 0
          ? brakeDecel
          : accel;
      speedRef.current += throttle * rate * dt;
      speedRef.current = THREE.MathUtils.clamp(speedRef.current, -12, maxSpeed);
    } else {
      speedRef.current = moveTowards(speedRef.current, 0, drag * dt);
    }

    if (Math.abs(speedRef.current) > 0.15 && steerInput !== 0) {
      const reverseSign = speedRef.current >= 0 ? 1 : -1;
      headingRef.current += steerInput * 2.1 * reverseSign * dt;
    }

    const forwardX = Math.sin(headingRef.current);
    const forwardZ = Math.cos(headingRef.current);

    const bound = 62;
    car.position.x = THREE.MathUtils.clamp(
      car.position.x + forwardX * speedRef.current * dt,
      -bound,
      bound
    );
    car.position.z = THREE.MathUtils.clamp(
      car.position.z + forwardZ * speedRef.current * dt,
      -bound,
      bound
    );

    const hitBuilding = resolveLandmarkCollisions(car.position, 1.55);
    if (hitBuilding) {
      speedRef.current *= -0.25;
      if (bumpCooldownRef.current <= 0) {
        bumpCooldownRef.current = 0.6;
        onCollisionBump?.();
      }
    }

    car.rotation.y = headingRef.current + Math.PI;

    // Chase camera behind car
    const camDist = 11;
    const camHeight = 6.5;
    const desiredCamX = car.position.x - Math.sin(headingRef.current) * camDist;
    const desiredCamZ = car.position.z - Math.cos(headingRef.current) * camDist;

    camTargetVec.set(desiredCamX, car.position.y + camHeight, desiredCamZ);
    state.camera.position.lerp(camTargetVec, 1 - Math.exp(-8 * dt));

    lookAtVec.set(car.position.x, car.position.y + 1.2, car.position.z);
    state.camera.lookAt(lookAtVec);
    nameTextRef.current?.lookAt(state.camera.position);

    // Check drive-in zones
    let currentZone = 'none';
    for (const item of LAGOS_LANDMARKS) {
      if (!item.zonePos) continue;
      const dx = car.position.x - item.zonePos[0];
      const dz = car.position.z - item.zonePos[2];
      if (Math.hypot(dx, dz) < 4.2) {
        currentZone = item.id;
        break;
      }
    }

    if (currentZone !== lastZoneRef.current) {
      lastZoneRef.current = currentZone;
      onEnterZone?.(currentZone);
    }

    // Broadcast player position ~10 times per second
    const now = state.clock.elapsedTime;
    if (now - lastBroadcastRef.current > 0.1) {
      lastBroadcastRef.current = now;
      onPositionBroadcast?.({
        x: Number(car.position.x.toFixed(2)),
        z: Number(car.position.z.toFixed(2)),
        rotY: Number(headingRef.current.toFixed(2)),
      });
    }
  });

  return (
    <group ref={carRef} position={[0, 0, 6]}>
      <Text
        ref={nameTextRef}
        position={[0, 2.8, 0]}
        fontSize={0.58}
        color="#ffffff"
        anchorX="center"
        outlineWidth={0.05}
        outlineColor="#000000"
      >
        {playerName}
      </Text>
      <PolyModel
        url={carModelUrl}
        scale={1.2}
        fallbackColor={carColor}
        fallbackSize={[2.1, 1.1, 4.2]}
      />
    </group>
  );
}

export function CityCanvas({
  playerName,
  onEnterZone,
  controls,
  onCollisionBump,
  carColor = '#eab308',
  carModelUrl = '/models/player-car.glb',
}) {
  const [otherPlayers, setOtherPlayers] = useState({});
  const channelRef = useRef(null);

  useEffect(() => {
    if (!supabase) return;

    const channel = supabase.channel('lagos-city-live', {
      config: { broadcast: { self: false } },
    });

    channel
      .on('broadcast', { event: 'player-move' }, ({ payload }) => {
        if (!payload?.name) return;
        setOtherPlayers((prev) => ({
          ...prev,
          [payload.name]: payload,
        }));
      })
      .subscribe();

    channelRef.current = channel;
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleBroadcast = ({ x, z, rotY }) => {
    channelRef.current?.send({
      type: 'broadcast',
      event: 'player-move',
      payload: { name: playerName, x, z, rotY },
    });
  };

  return (
    <div className="w-full h-full">
      <Canvas shadows camera={{ position: [0, 12, 22], fov: 50 }}>
        <color attach="background" args={['#0f172a']} />
        <fog attach="fog" args={['#0f172a', 42, 115]} />

        <ambientLight intensity={0.7} />
        <directionalLight position={[30, 45, 25]} intensity={1.45} castShadow />
        <Environment preset="city" />

        {/* Lagos District Ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[140, 140]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>

        {/* Street Grid */}
        <gridHelper args={[124, 24, '#334155', '#334155']} position={[0, 0.01, 0]} />

        {/* All Lagos Landmarks + Drive-In Zones */}
        {LAGOS_LANDMARKS.map((item) => (
          <group key={item.id}>
            <PolyModel
              url={item.url}
              position={item.pos}
              scale={item.scale}
              fallbackColor={item.color}
              fallbackSize={item.fallbackSize}
            />

            {/* Landmark Title Floating Above Building */}
<BillboardText
  position={[item.pos[0], item.fallbackSize[1] + 1.4, item.pos[2]]}
  fontSize={0.72}
  color="#ffffff"
  outlineWidth={0.05}
>
  {`${item.category}: ${item.name}`}
</BillboardText>

            {/* Glowing Drive-In Ring */}
            {item.zonePos && (
              <group position={item.zonePos}>
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[2.9, 3.6, 32]} />
                  <meshBasicMaterial color={item.color} side={THREE.DoubleSide} />
                </mesh>
<BillboardText
  position={[0, 1.35, 0]}
  fontSize={0.55}
  color={item.color}
  outlineWidth={0.04}
>
  {item.name.toUpperCase()}
</BillboardText>
              </group>
            )}
          </group>
        ))}

        {/* Player Car */}
        <PlayerCar
          playerName={playerName}
          onEnterZone={onEnterZone}
          controls={controls}
          onPositionBroadcast={handleBroadcast}
          onCollisionBump={onCollisionBump}
          carColor={carColor}
          carModelUrl={carModelUrl}
        />

        {/* Other Live Multiplayer Cars */}
        {Object.values(otherPlayers).map((p) => (
          <group key={p.name} position={[p.x, 0, p.z]} rotation={[0, p.rotY, 0]}>
            <Text position={[0, 2.8, 0]} fontSize={0.5} color="#38bdf8" anchorX="center">
              {p.name}
            </Text>
            <PolyModel
              url="/models/player-car.glb"
              scale={1.2}
              fallbackColor="#38bdf8"
              fallbackSize={[2.1, 1.1, 4.2]}
            />
          </group>
        ))}

        <ContactShadows position={[0, 0.02, 0]} opacity={0.4} scale={80} blur={2} />
      </Canvas>
    </div>
  );
}
