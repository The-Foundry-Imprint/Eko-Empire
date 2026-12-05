'use client';

import React, { useRef, useState, useEffect } from 'react';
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

function PlayerCar({
  playerName,
  onEnterZone,
  controls,
  onPositionBroadcast,
  onCollisionBump,
  carColor = '#eab308',
  carModelUrl = '/models/player-car.glb',
}) {
  // ... keep your existing useRef, useEffect, and useFrame code ...

  return (
    <group ref={carRef} position={[0, 0, 6]}>
      <Text
        position={[0, 2.8, 0]}
        rotation={[0, Math.PI, 0]}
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
  const carRef = useRef(null);
  const velocity = useRef(0);
  const rotationY = useRef(0);
  const lastSync = useRef(0);
  const lastBump = useRef(0);
  const currentZoneId = useRef('none');
  const keys = useRef({});

  useEffect(() => {
    const down = (e) => {
      keys.current[e.key.toLowerCase()] = true;
    };
    const up = (e) => {
      keys.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useFrame((state, delta) => {
    if (!carRef.current) return;
    const dt = Math.min(delta, 0.05);

    const forward = keys.current['w'] || keys.current['arrowup'] || controls.forward;
    const backward = keys.current['s'] || keys.current['arrowdown'] || controls.backward;

    let steerInput = 0;
    if (keys.current['a'] || keys.current['arrowleft'] || controls.left) steerInput += 1;
    if (keys.current['d'] || keys.current['arrowright'] || controls.right) steerInput -= 1;
    if (steerInput === 0 && Math.abs(controls.steer || 0) > 0.05) {
      steerInput = -(controls.steer || 0);
    }

    if (forward) velocity.current = Math.min(velocity.current + 25 * dt, 20);
    else if (backward) velocity.current = Math.max(velocity.current - 20 * dt, -11);
    else velocity.current *= Math.pow(0.08, dt);

    if (Math.abs(velocity.current) > 0.25 && Math.abs(steerInput) > 0.02) {
      const turnDir = velocity.current >= 0 ? 1 : -1;
      rotationY.current += 2.7 * steerInput * dt * turnDir;
    }

    carRef.current.rotation.y = rotationY.current;
    carRef.current.position.x -= Math.sin(rotationY.current) * velocity.current * dt;
    carRef.current.position.z -= Math.cos(rotationY.current) * velocity.current * dt;

    // City outer boundary (expanded to 58 for full Lagos district)
    const maxBound = 58;
    if (carRef.current.position.x < -maxBound || carRef.current.position.x > maxBound) {
      carRef.current.position.x = THREE.MathUtils.clamp(carRef.current.position.x, -maxBound, maxBound);
      velocity.current *= -0.35;
    }
    if (carRef.current.position.z < -maxBound || carRef.current.position.z > maxBound) {
      carRef.current.position.z = THREE.MathUtils.clamp(carRef.current.position.z, -maxBound, maxBound);
      velocity.current *= -0.35;
    }

    // Landmark collisions
    const hitBuilding = resolveLandmarkCollisions(carRef.current.position, 1.55);
    if (hitBuilding) {
      velocity.current *= -0.3;
      if (state.clock.elapsedTime - lastBump.current > 0.35) {
        lastBump.current = state.clock.elapsedTime;
        onCollisionBump?.();
      }
    }

    // Smooth Chase Camera
    const idealOffset = new THREE.Vector3(
      Math.sin(rotationY.current) * 12,
      8.2,
      Math.cos(rotationY.current) * 12
    );
    const targetCamPos = carRef.current.position.clone().add(idealOffset);
    state.camera.position.lerp(targetCamPos, Math.min(1, 8 * dt));
    state.camera.lookAt(
      carRef.current.position.x,
      carRef.current.position.y + 1.1,
      carRef.current.position.z
    );

    // Check glowing landmark zones
    let detectedId = 'none';
    for (const item of LAGOS_LANDMARKS) {
      if (!item.zonePos) continue;
      const dist = Math.hypot(
        carRef.current.position.x - item.zonePos[0],
        carRef.current.position.z - item.zonePos[2]
      );
      if (dist < 4.4) {
        detectedId = item.id;
        break;
      }
    }
    if (detectedId !== currentZoneId.current) {
      currentZoneId.current = detectedId;
      onEnterZone(detectedId);
    }

    // Multiplayer sync
    if (state.clock.elapsedTime - lastSync.current > 0.15) {
      lastSync.current = state.clock.elapsedTime;
      onPositionBroadcast(
        carRef.current.position.x,
        carRef.current.position.z,
        rotationY.current
      );
    }
  });

  return (
    <group ref={carRef} position={[0, 0, 6]}>
      <Text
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

  const handleBroadcast = (x, z, rotY) => {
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
            <Text
              position={[item.pos[0], item.fallbackSize[1] + 1.4, item.pos[2]]}
              rotation={[0, Math.PI, 0]}
              fontSize={0.72}
              color="#ffffff"
              anchorX="center"
              outlineWidth={0.05}
              outlineColor="#000000"
            >
              {`${item.category}: ${item.name}`}
            </Text>

            {/* Glowing Drive-In Ring */}
            {item.zonePos && (
              <group position={item.zonePos}>
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[2.9, 3.6, 32]} />
                  <meshBasicMaterial color={item.color} side={THREE.DoubleSide} />
                </mesh>
                <Text
                  position={[0, 1.35, 0]}
                  rotation={[0, Math.PI, 0]}
                  fontSize={0.55}
                  color={item.color}
                  anchorX="center"
                  outlineWidth={0.04}
                  outlineColor="#000000"
                >
                  {item.name.toUpperCase()}
                </Text>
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
