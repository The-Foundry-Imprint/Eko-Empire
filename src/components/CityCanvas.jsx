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

function PlayerCar({ playerName, onEnterZone, touchControls, onPositionBroadcast }) {
  const carRef = useRef(null);
  const velocity = useRef(0);
  const rotationY = useRef(0);
  const lastSync = useRef(0);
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

    const forward = keys.current['w'] || keys.current['arrowup'] || touchControls.forward;
    const backward = keys.current['s'] || keys.current['arrowdown'] || touchControls.backward;
    const left = keys.current['a'] || keys.current['arrowleft'] || touchControls.left;
    const right = keys.current['d'] || keys.current['arrowright'] || touchControls.right;

    if (forward) velocity.current = Math.min(velocity.current + 22 * delta, 18);
    else if (backward) velocity.current = Math.max(velocity.current - 18 * delta, -10);
    else velocity.current *= 0.92;

    if (Math.abs(velocity.current) > 0.3) {
      const turnDir = velocity.current >= 0 ? 1 : -1;
      if (left) rotationY.current += 2.6 * delta * turnDir;
      if (right) rotationY.current -= 2.6 * delta * turnDir;
    }

    carRef.current.rotation.y = rotationY.current;
    carRef.current.position.x -= Math.sin(rotationY.current) * velocity.current * delta;
    carRef.current.position.z -= Math.cos(rotationY.current) * velocity.current * delta;

    carRef.current.position.x = THREE.MathUtils.clamp(carRef.current.position.x, -45, 45);
    carRef.current.position.z = THREE.MathUtils.clamp(carRef.current.position.z, -45, 45);

    const idealOffset = new THREE.Vector3(
      Math.sin(rotationY.current) * 11,
      7.5,
      Math.cos(rotationY.current) * 11
    );
    const targetCamPos = carRef.current.position.clone().add(idealOffset);
    state.camera.position.lerp(targetCamPos, 0.1);
    state.camera.lookAt(
      carRef.current.position.x,
      carRef.current.position.y + 1,
      carRef.current.position.z
    );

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

export function CityCanvas({ playerName, onEnterZone, touchControls }) {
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
    <div className="w-full h-screen">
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

        <PolyModel url="/models/suya-shop.glb" position={[-14, 0, -18]} scale={2} fallbackColor="#ea580c" fallbackSize={[7, 5, 6]} />
        <PolyModel url="/models/bank-building.glb" position={[14, 0, -18]} scale={2} fallbackColor="#059669" fallbackSize={[8, 9, 7]} />
        <PolyModel url="/models/arena-club.glb" position={[0, 0, -31]} scale={2.2} fallbackColor="#dc2626" fallbackSize={[10, 7, 7]} />
        <PolyModel url="/models/skyscraper.glb" position={[-26, 0, 6]} scale={2.5} fallbackColor="#3b82f6" fallbackSize={[8, 16, 8]} />
        <PolyModel url="/models/skyscraper-2.glb" position={[26, 0, 6]} scale={2.5} fallbackColor="#6366f1" fallbackSize={[8, 14, 8]} />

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
          touchControls={touchControls}
          onPositionBroadcast={handleBroadcast}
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
