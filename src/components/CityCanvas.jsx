'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';
import { PolyModel } from './PolyModel';
import { supabase } from '../lib/supabase';

const ZONES = [
  { id: 'tycoon', label: 'SUYA & LOGISTICS HQ', pos: [-14, 0.05, -12], color: '#f97316' },
  { id: 'bank', label: 'EKO SAFE VAULT BANK', pos: [14, 0.05, -12], color: '#10b981' },
  { id: 'duel', label: '1V1 STREET ARENA', pos: [0, 0.05, -24], color: '#ef4444' },
];

// Building colliders: [x, z, halfWidth, halfDepth]
const BUILDING_COLLIDERS = [
  { id: 'suya', url: '/models/suya-shop.glb', pos: [-14, 0, -18], scale: 2, halfW: 4.4, halfD: 3.8, fallbackColor: '#ea580c', fallbackSize: [7, 5, 6] },
  { id: 'bank', url: '/models/bank-building.glb', pos: [14, 0, -18], scale: 2, halfW: 4.8, halfD: 4.4, fallbackColor: '#059669', fallbackSize: [8, 9, 7] },
  { id: 'arena', url: '/models/arena-club.glb', pos: [0, 0, -31], scale: 2.2, halfW: 5.8, halfD: 4.4, fallbackColor: '#dc2626', fallbackSize: [10, 7, 7] },
  { id: 'sky1', url: '/models/skyscraper.glb', pos: [-26, 0, 6], scale: 2.5, halfW: 4.8, halfD: 4.8, fallbackColor: '#3b82f6', fallbackSize: [8, 16, 8] },
  { id: 'sky2', url: '/models/skyscraper-2.glb', pos: [26, 0, 6], scale: 2.5, halfW: 4.8, halfD: 4.8, fallbackColor: '#6366f1', fallbackSize: [8, 14, 8] },
];

function resolveBuildingCollisions(pos, radius = 1.45) {
  let collided = false;

  for (const b of BUILDING_COLLIDERS) {
    const bx = b.pos[0];
    const bz = b.pos[2];
    const minX = bx - b.halfW;
    const maxX = bx + b.halfW;
    const minZ = bz - b.halfD;
    const maxZ = bz + b.halfD;

    // Closest point on AABB to car center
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
        // Car center somehow inside box: push out along nearest edge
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
}) {
  const carRef = useRef(null);
  const velocity = useRef(0);
  const rotationY = useRef(0);
  const lastSync = useRef(0);
  const lastBump = useRef(0);
  const currentZone = useRef('none');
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

    // Steering input: -1 (left) to +1 (right)
    let steerInput = 0;
    if (keys.current['a'] || keys.current['arrowleft'] || controls.left) steerInput += 1;
    if (keys.current['d'] || keys.current['arrowright'] || controls.right) steerInput -= 1;
    if (steerInput === 0 && Math.abs(controls.steer || 0) > 0.05) {
      steerInput = -(controls.steer || 0);
    }

    if (forward) velocity.current = Math.min(velocity.current + 24 * dt, 19);
    else if (backward) velocity.current = Math.max(velocity.current - 20 * dt, -11);
    else velocity.current *= Math.pow(0.08, dt);

    if (Math.abs(velocity.current) > 0.25 && Math.abs(steerInput) > 0.02) {
      const turnDir = velocity.current >= 0 ? 1 : -1;
      rotationY.current += 2.7 * steerInput * dt * turnDir;
    }

    carRef.current.rotation.y = rotationY.current;
    carRef.current.position.x -= Math.sin(rotationY.current) * velocity.current * dt;
    carRef.current.position.z -= Math.cos(rotationY.current) * velocity.current * dt;

    // World boundary clamp with bounce damping
    const maxBound = 45;
    if (carRef.current.position.x < -maxBound || carRef.current.position.x > maxBound) {
      carRef.current.position.x = THREE.MathUtils.clamp(carRef.current.position.x, -maxBound, maxBound);
      velocity.current *= -0.35;
    }
    if (carRef.current.position.z < -maxBound || carRef.current.position.z > maxBound) {
      carRef.current.position.z = THREE.MathUtils.clamp(carRef.current.position.z, -maxBound, maxBound);
      velocity.current *= -0.35;
    }

    // Building collision resolution
    const hitBuilding = resolveBuildingCollisions(carRef.current.position, 1.45);
    if (hitBuilding) {
      velocity.current *= -0.3;
      if (state.clock.elapsedTime - lastBump.current > 0.35) {
        lastBump.current = state.clock.elapsedTime;
        onCollisionBump?.();
      }
    }

    // Smooth Chase Camera
    const idealOffset = new THREE.Vector3(
      Math.sin(rotationY.current) * 11,
      7.5,
      Math.cos(rotationY.current) * 11
    );
    const targetCamPos = carRef.current.position.clone().add(idealOffset);
    state.camera.position.lerp(targetCamPos, Math.min(1, 8 * dt));
    state.camera.lookAt(
      carRef.current.position.x,
      carRef.current.position.y + 1,
      carRef.current.position.z
    );

    // Zone detection
    let detectedZone = 'none';
    for (const z of ZONES) {
      const dist = Math.hypot(
        carRef.current.position.x - z.pos[0],
        carRef.current.position.z - z.pos[2]
      );
      if (dist < 4.2) {
        detectedZone = z.id;
        break;
      }
    }
    if (detectedZone !== currentZone.current) {
      currentZone.current = detectedZone;
      onEnterZone(detectedZone);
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
    <group ref={carRef} position={[0, 0, 8]}>
      <Text
        position={[0, 2.7, 0]}
        fontSize={0.55}
        color="#ffffff"
        anchorX="center"
        outlineWidth={0.05}
        outlineColor="#000000"
      >
        {playerName}
      </Text>
      <PolyModel
        url="/models/player-car.glb"
        scale={1.2}
        fallbackColor="#eab308"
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
      <Canvas shadows camera={{ position: [0, 10, 20], fov: 50 }}>
        <color attach="background" args={['#0f172a']} />
        <fog attach="fog" args={['#0f172a', 35, 95]} />

        <ambientLight intensity={0.65} />
        <directionalLight position={[25, 40, 20]} intensity={1.4} castShadow />
        <Environment preset="city" />

        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[120, 120]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>

        <gridHelper args={[100, 20, '#334155', '#334155']} position={[0, 0.01, 0]} />

        {BUILDING_COLLIDERS.map((b) => (
          <PolyModel
            key={b.id}
            url={b.url}
            position={b.pos}
            scale={b.scale}
            fallbackColor={b.fallbackColor}
            fallbackSize={b.fallbackSize}
          />
        ))}

        {ZONES.map((zone) => (
          <group key={zone.id} position={zone.pos}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[2.8, 3.5, 32]} />
              <meshBasicMaterial color={zone.color} side={THREE.DoubleSide} />
            </mesh>
            <Text
              position={[0, 1.5, 0]}
              fontSize={0.6}
              color={zone.color}
              anchorX="center"
              outlineWidth={0.04}
              outlineColor="#000"
            >
              {zone.label}
            </Text>
          </group>
        ))}

        <PlayerCar
          playerName={playerName}
          onEnterZone={onEnterZone}
          controls={controls}
          onPositionBroadcast={handleBroadcast}
          onCollisionBump={onCollisionBump}
        />

        {Object.values(otherPlayers).map((p) => (
          <group key={p.name} position={[p.x, 0, p.z]} rotation={[0, p.rotY, 0]}>
            <Text position={[0, 2.7, 0]} fontSize={0.5} color="#38bdf8" anchorX="center">
              {p.name}
            </Text>
            <PolyModel url="/models/player-car.glb" scale={1.2} fallbackColor="#38bdf8" fallbackSize={[2.1, 1.1, 4.2]} />
          </group>
        ))}

        <ContactShadows position={[0, 0.02, 0]} opacity={0.4} scale={60} blur={2} />
      </Canvas>
    </div>
  );
}
