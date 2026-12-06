'use client';

import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, ContactShadows, Text, Line } from '@react-three/drei';
import * as THREE from 'three';
import { PolyModel } from './PolyModel';
import { supabase } from '../lib/supabase';

export const LAGOS_LANDMARKS = [
  {
    id: 'tycoon',
    category: 'Company HQ',
    name: 'Yaba Suya & Logistics HQ',
    url: '/models/suya-shop.glb',
    pos: [-18, 0, -18],
    zonePos: [-18, 0.05, -10.5],
    scale: 2,
    halfW: 4.5,
    halfD: 4.0,
    color: '#fb923c',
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
    color: '#34d399',
    fallbackSize: [8, 9, 7.5],
  },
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
    color: '#fbbf24',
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
    color: '#facc15',
    fallbackSize: [11, 3.2, 8.5],
  },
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
    color: '#7dd3fc',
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
    color: '#c084fc',
    fallbackSize: [8, 5.5, 7],
  },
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
    color: '#f472b6',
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
    color: '#2dd4bf',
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
    color: '#fb7185',
    fallbackSize: [9, 6, 8],
  },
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
    color: '#4ade80',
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
    color: '#93c5fd',
    fallbackSize: [9, 9.5, 10.5],
  },
];

export const LAGOS_HOUSES = [
  {
    id: 'house_yaba_bungalow',
    district: 'Yaba Quiet Close',
    name: 'Yaba Cozy Bungalow',
    price: 35000,
    url: '/models/house-bungalow.glb',
    pos: [-18, 0, 14],
    zonePos: [-18, 0.05, 8.5],
    scale: 1.8,
    halfW: 3.8,
    halfD: 3.6,
    color: '#38bdf8',
    fallbackSize: [6.5, 4.2, 6.2],
  },
  {
    id: 'house_ikeja_duplex',
    district: 'Ikeja GRA Annex',
    name: 'Ikeja Modern Duplex',
    price: 75000,
    url: '/models/house-duplex.glb',
    pos: [-42, 0, 0],
    zonePos: [-34.5, 0.05, 0],
    scale: 2.0,
    halfW: 4.5,
    halfD: 4.2,
    color: '#a78bfa',
    fallbackSize: [7.8, 6.8, 7.2],
  },
  {
    id: 'house_banana_villa',
    district: 'Banana Island Waterfront',
    name: 'Banana Island Villa',
    price: 150000,
    url: '/models/house-villa.glb',
    pos: [42, 0, 4],
    zonePos: [34.5, 0.05, 4],
    scale: 2.2,
    halfW: 5.2,
    halfD: 4.8,
    color: '#34d399',
    fallbackSize: [9.0, 7.5, 8.4],
  },
];

export const HOME_FURNITURE_ITEMS = [
  {
    id: 'sofa_lounge',
    name: 'Lagos Velvet Sofa',
    category: 'Comfort',
    price: 12000,
    color: '#c084fc',
    size: [2.6, 0.9, 1.1],
    homePos: [-2.2, 0.45, -1.2],
    actionLabel: 'Sit & Chill',
    rewardCash: 1500,
    comfortGain: 15,
    statusText: 'Chilling on the velvet sofa',
  },
  {
    id: 'smart_tv',
    name: '65" Smart Media Wall',
    category: 'Comfort',
    price: 18000,
    color: '#38bdf8',
    size: [2.4, 1.3, 0.25],
    homePos: [-2.2, 0.7, -3.5],
    actionLabel: 'Watch & Vibe',
    rewardCash: 2500,
    comfortGain: 20,
    statusText: 'Watching Afrobeats & football highlights',
  },
  {
    id: 'king_bed',
    name: 'King Suite Bed',
    category: 'Sleep',
    price: 22000,
    color: '#f472b6',
    size: [2.2, 0.75, 2.4],
    homePos: [2.5, 0.38, -2.4],
    actionLabel: 'Power Nap',
    rewardCash: 2000,
    comfortGain: 25,
    statusText: 'Resting in the king suite',
  },
  {
    id: 'island_kitchen',
    name: 'Chef Kitchen Island',
    category: 'Kitchen',
    price: 25000,
    color: '#fbbf24',
    size: [2.4, 0.95, 1.2],
    homePos: [2.5, 0.48, 2.1],
    actionLabel: 'Cook & Sell',
    rewardCash: 4500,
    comfortGain: 15,
    statusText: 'Cooking jollof & suya plates at the island',
  },
  {
    id: 'palm_decor',
    name: 'Indoor Palm & Rug Set',
    category: 'Styles',
    price: 8000,
    color: '#34d399',
    size: [1.2, 1.7, 1.2],
    homePos: [-2.5, 0.85, 2.2],
    actionLabel: 'Enjoy Decor',
    rewardCash: 1000,
    comfortGain: 10,
    statusText: 'Admiring the indoor palm & rug setup',
  },
];

const GREENERY_PLOTS = [
  { pos: [-9, 0.02, 0], size: [6, 0.04, 6] },
  { pos: [9, 0.02, 0], size: [6, 0.04, 6] },
  { pos: [-30, 0.02, -32], size: [8, 0.04, 5] },
  { pos: [30, 0.02, -32], size: [8, 0.04, 5] },
  { pos: [-30, 0.02, 34], size: [8, 0.04, 5] },
  { pos: [30, 0.02, 36], size: [8, 0.04, 5] },
];

function resolveCollisions(pos, radius = 1.55) {
  let collided = false;
  for (const b of [...LAGOS_LANDMARKS, ...LAGOS_HOUSES]) {
    const minX = b.pos[0] - b.halfW;
    const maxX = b.pos[0] + b.halfW;
    const minZ = b.pos[2] - b.halfD;
    const maxZ = b.pos[2] + b.halfD;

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
      }
    }
  }
  return collided;
}

function moveTowards(current, target, maxDelta) {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

function BillboardText({ position, fontSize, color, outlineWidth = 0.05, children }) {
  const textRef = useRef();
  useFrame(({ camera }) => {
    if (textRef.current) textRef.current.lookAt(camera.position);
  });

  return (
    <Text
      ref={textRef}
      position={position}
      fontSize={fontSize}
      color={color}
      anchorX="center"
      outlineWidth={outlineWidth}
      outlineColor="#0b1320"
    >
      {children}
    </Text>
  );
}

function WalkingAvatar({ color = '#38bdf8' }) {
  return (
    <group>
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[0.7, 0.85, 0.4]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.72, 0]} castShadow>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.7} />
      </mesh>
      <mesh position={[-0.18, 0.35, 0]} castShadow>
        <boxGeometry args={[0.24, 0.7, 0.28]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      <mesh position={[0.18, 0.35, 0]} castShadow>
        <boxGeometry args={[0.24, 0.7, 0.28]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
    </group>
  );
}

function PlayerMover({
  playerName,
  onEnterZone,
  controls,
  travelMode = 'walk',
  isAtHome = true,
  onPositionBroadcast,
  onPositionUpdate,
  onCollisionBump,
  carColor = '#eab308',
  carModelUrl = '/models/player-car.glb',
}) {
  const actorRef = useRef();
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
    const onDown = (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keysRef.current.up = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keysRef.current.down = true;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keysRef.current.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keysRef.current.right = true;
    };
    const onUp = (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keysRef.current.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keysRef.current.down = false;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keysRef.current.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useFrame((state, rawDelta) => {
    const actor = actorRef.current;
    if (!actor) return;

    const dt = Math.min(rawDelta, 0.05);
    if (bumpCooldownRef.current > 0) {
      bumpCooldownRef.current = Math.max(0, bumpCooldownRef.current - dt);
    }

    const forwardPressed = Boolean(controls?.gas || controls?.forward || keysRef.current.up);
    const revPressed = Boolean(controls?.rev || controls?.backward || keysRef.current.down);
    const leftPressed = Boolean(controls?.left || keysRef.current.left);
    const rightPressed = Boolean(controls?.right || keysRef.current.right);

    const isWalking = travelMode === 'walk' || isAtHome;
    const maxSpeed = isAtHome ? 5.5 : isWalking ? 8.5 : 24;
    const accel = isWalking ? 24 : 32;
    const drag = isWalking ? 8 : 4.5;

    const throttle = forwardPressed ? 1 : revPressed ? -0.65 : 0;
    const steerInput = (leftPressed ? 1 : 0) - (rightPressed ? 1 : 0);

    if (throttle !== 0) {
      speedRef.current += throttle * accel * dt;
      speedRef.current = THREE.MathUtils.clamp(speedRef.current, -maxSpeed * 0.5, maxSpeed);
    } else {
      speedRef.current = moveTowards(speedRef.current, 0, drag * dt);
    }

    if ((Math.abs(speedRef.current) > 0.1 || isWalking) && steerInput !== 0) {
      const turnRate = isWalking ? 2.8 : 2.1;
      const reverseSign = speedRef.current >= 0 ? 1 : -1;
      headingRef.current += steerInput * turnRate * reverseSign * dt;
    }

    const bound = isAtHome ? 5.0 : 62;
    actor.position.x = THREE.MathUtils.clamp(
      actor.position.x + Math.sin(headingRef.current) * speedRef.current * dt,
      -bound,
      bound
    );
    actor.position.z = THREE.MathUtils.clamp(
      actor.position.z + Math.cos(headingRef.current) * speedRef.current * dt,
      -bound,
      bound
    );

    if (!isAtHome) {
      const hitBuilding = resolveCollisions(actor.position, isWalking ? 0.9 : 1.55);
      if (hitBuilding) {
        speedRef.current *= -0.25;
        if (bumpCooldownRef.current <= 0) {
          bumpCooldownRef.current = 0.6;
          onCollisionBump?.();
        }
      }
    }

    actor.rotation.y = headingRef.current + Math.PI;

    if (isAtHome) {
      camTargetVec.set(actor.position.x + 7.5, 7.5, actor.position.z + 8.5);
      state.camera.position.lerp(camTargetVec, 1 - Math.exp(-6 * dt));
      lookAtVec.set(actor.position.x, 0.8, actor.position.z);
      state.camera.lookAt(lookAtVec);
    } else {
      const camDist = isWalking ? 7.5 : 11;
      const camHeight = isWalking ? 4.2 : 6.5;
      camTargetVec.set(
        actor.position.x - Math.sin(headingRef.current) * camDist,
        actor.position.y + camHeight,
        actor.position.z - Math.cos(headingRef.current) * camDist
      );
      state.camera.position.lerp(camTargetVec, 1 - Math.exp(-8 * dt));
      lookAtVec.set(actor.position.x, actor.position.y + 1.2, actor.position.z);
      state.camera.lookAt(lookAtVec);
    }

    nameTextRef.current?.lookAt(state.camera.position);

    if (!isAtHome) {
      let currentZone = 'none';
      for (const item of [...LAGOS_LANDMARKS, ...LAGOS_HOUSES]) {
        if (!item.zonePos) continue;
        const dist = Math.hypot(
          actor.position.x - item.zonePos[0],
          actor.position.z - item.zonePos[2]
        );
        if (dist < 4.2) {
          currentZone = item.id;
          break;
        }
      }
      if (currentZone !== lastZoneRef.current) {
        lastZoneRef.current = currentZone;
        onEnterZone?.(currentZone);
      }
    }

    const now = state.clock.elapsedTime;
    if (now - lastBroadcastRef.current > 0.1) {
      lastBroadcastRef.current = now;
      const posPayload = {
        x: Number(actor.position.x.toFixed(2)),
        z: Number(actor.position.z.toFixed(2)),
        rotY: Number(headingRef.current.toFixed(2)),
        mode: isWalking ? 'walk' : 'drive',
      };
      onPositionUpdate?.(posPayload);
      onPositionBroadcast?.({ name: playerName, ...posPayload });
    }
  });

  const isWalking = travelMode === 'walk' || isAtHome;

  return (
    <group ref={actorRef} position={[0, 0, isAtHome ? 1.5 : 6]}>
      <Text
        ref={nameTextRef}
        position={[0, isWalking ? 2.35 : 2.8, 0]}
        fontSize={0.55}
        color="#f8fafc"
        anchorX="center"
        outlineWidth={0.05}
        outlineColor="#0b1320"
      >
        {playerName}
      </Text>

      {isWalking ? (
        <WalkingAvatar color={carColor} />
      ) : (
        <PolyModel
          url={carModelUrl}
          scale={1.2}
          fallbackColor={carColor}
          fallbackSize={[2.1, 1.1, 4.2]}
        />
      )}
    </group>
  );
}

export function CityCanvas({
  playerName,
  onEnterZone,
  controls,
  travelMode = 'walk',
  isAtHome = true,
  ownedFurniture = [],
  activeHomeActivity = null,
  ownedCars = ['danfo'],
  carColor = '#eab308',
  carModelUrl = '/models/player-car.glb',
  ownedHouses = {},
  navTarget = null,
  playerPos = { x: 0, z: 6, rotY: 0 },
  onPlayerPositionChange,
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
        if (!payload?.name) return;
        setOtherPlayers((prev) => ({ ...prev, [payload.name]: payload }));
      })
      .subscribe();

    channelRef.current = channel;
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleBroadcast = (payload) => {
    channelRef.current?.send({
      type: 'broadcast',
      event: 'player-move',
      payload,
    });
  };

  const floorRoutePoints = useMemo(() => {
    if (!navTarget || isAtHome) return null;
    const start = [playerPos.x || 0, 0.08, playerPos.z || 6];
    const mid = [navTarget.pos[0], 0.08, start[2]];
    const end = [navTarget.pos[0], 0.08, navTarget.pos[2]];
    return [start, mid, end];
  }, [navTarget, isAtHome, playerPos.x, playerPos.z]);

  return (
    <div className="w-full h-full">
      <Canvas shadows camera={{ position: [8, 8, 10], fov: 50 }}>
        <color attach="background" args={['#1b263b']} />
        <fog attach="fog" args={['#243447', 52, 145]} />

        <hemisphereLight args={['#bae6fd', '#2f3e46', 0.65]} />
        <ambientLight intensity={0.55} color="#fff7ed" />
        <directionalLight position={[32, 48, 26]} intensity={1.35} color="#ffedd5" castShadow />
        <Environment preset="city" />

        {isAtHome ? (
          <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[60, 60]} />
              <meshStandardMaterial color="#2d6a4f" roughness={0.92} />
            </mesh>

            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[12, 10]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
            </mesh>

            <mesh position={[0, 1.3, -5]} castShadow receiveShadow>
              <boxGeometry args={[12, 2.6, 0.25]} />
              <meshStandardMaterial color="#334155" roughness={0.75} />
            </mesh>
            <mesh position={[-6, 1.3, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.25, 2.6, 10]} />
              <meshStandardMaterial color="#334155" roughness={0.75} />
            </mesh>

            {HOME_FURNITURE_ITEMS.filter((f) => ownedFurniture.includes(f.id)).map((item) => {
              const isActive = activeHomeActivity === item.id;
              return (
                <group key={item.id}>
                  <mesh position={item.homePos} castShadow receiveShadow>
                    <boxGeometry args={item.size} />
                    <meshStandardMaterial
                      color={item.color}
                      emissive={isActive ? item.color : '#000000'}
                      emissiveIntensity={isActive ? 0.35 : 0}
                      roughness={0.6}
                    />
                  </mesh>
                  {isActive && (
                    <BillboardText
                      position={[
                        item.homePos[0],
                        item.homePos[1] + item.size[1] + 0.55,
                        item.homePos[2],
                      ]}
                      fontSize={0.42}
                      color="#fde047"
                    >
                      {item.statusText}
                    </BillboardText>
                  )}
                </group>
              );
            })}

            {ownedCars.map((carId, idx) => (
              <mesh
                key={carId}
                position={[-4 + idx * 3.4, 0.55, 7.5]}
                castShadow
              >
                <boxGeometry args={[2.0, 1.0, 3.8]} />
                <meshStandardMaterial
                  color={idx === 0 ? carColor : '#60a5fa'}
                  roughness={0.4}
                />
              </mesh>
            ))}

            <BillboardText position={[0, 3.2, -4.5]} fontSize={0.65} color="#f8fafc">
              {`${playerName}'s Home (${ownedFurniture.length} items)`}
            </BillboardText>
          </group>
        ) : (
          <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[180, 180]} />
              <meshStandardMaterial color="#273542" roughness={0.9} />
            </mesh>

            <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[10, 132]} />
              <meshStandardMaterial color="#1f2733" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[132, 10]} />
              <meshStandardMaterial color="#1f2733" roughness={0.85} />
            </mesh>

            <gridHelper args={[128, 16, '#475569', '#334155']} position={[0, 0.01, 0]} />

            {GREENERY_PLOTS.map((plot, idx) => (
              <mesh key={idx} position={plot.pos} receiveShadow>
                <boxGeometry args={plot.size} />
                <meshStandardMaterial color="#2d6a4f" roughness={0.92} />
              </mesh>
            ))}

            <mesh position={[0, -0.02, 78]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[180, 26]} />
              <meshStandardMaterial color="#1b4965" roughness={0.35} metalness={0.15} />
            </mesh>

            {floorRoutePoints && (
              <>
                <Line points={floorRoutePoints} color="#38bdf8" lineWidth={5} />
                <mesh position={[navTarget.pos[0], 0.12, navTarget.pos[2]]}>
                  <cylinderGeometry args={[1.6, 1.6, 0.25, 24]} />
                  <meshBasicMaterial color="#38bdf8" />
                </mesh>
              </>
            )}

            {LAGOS_LANDMARKS.map((item) => (
              <group key={item.id}>
                <PolyModel
                  url={item.url}
                  position={item.pos}
                  scale={item.scale}
                  fallbackColor={item.color}
                  fallbackSize={item.fallbackSize}
                />
                <BillboardText
                  position={[item.pos[0], item.fallbackSize[1] + 1.4, item.pos[2]]}
                  fontSize={0.68}
                  color="#f8fafc"
                >
                  {`${item.category}: ${item.name}`}
                </BillboardText>
                {item.zonePos && (
                  <group position={item.zonePos}>
                    <mesh rotation={[-Math.PI / 2, 0, 0]}>
                      <ringGeometry args={[2.9, 3.6, 32]} />
                      <meshBasicMaterial color={item.color} side={THREE.DoubleSide} />
                    </mesh>
                  </group>
                )}
              </group>
            ))}

            {LAGOS_HOUSES.map((house) => {
              const owner = ownedHouses[house.id];
              return (
                <group key={house.id}>
                  <PolyModel
                    url={house.url}
                    position={house.pos}
                    scale={house.scale}
                    fallbackColor={house.color}
                    fallbackSize={house.fallbackSize}
                  />
                  <BillboardText
                    position={[house.pos[0], house.fallbackSize[1] + 1.3, house.pos[2]]}
                    fontSize={0.6}
                    color="#f8fafc"
                  >
                    {owner
                      ? `${house.name} (${owner})`
                      : `${house.name} — ₦${house.price.toLocaleString()}`}
                  </BillboardText>
                </group>
              );
            })}

            {Object.values(otherPlayers).map((p) => (
              <group key={p.name} position={[p.x, 0, p.z]} rotation={[0, p.rotY, 0]}>
                <BillboardText position={[0, 2.5, 0]} fontSize={0.5} color="#7dd3fc">
                  {p.name}
                </BillboardText>
                <WalkingAvatar color="#38bdf8" />
              </group>
            ))}
          </group>
        )}

        <PlayerMover
          playerName={playerName}
          onEnterZone={onEnterZone}
          controls={controls}
          travelMode={travelMode}
          isAtHome={isAtHome}
          onPositionUpdate={onPlayerPositionChange}
          onPositionBroadcast={handleBroadcast}
          onCollisionBump={onCollisionBump}
          carColor={carColor}
          carModelUrl={carModelUrl}
        />

        <ContactShadows position={[0, 0.02, 0]} opacity={0.35} scale={90} blur={2.2} />
      </Canvas>
    </div>
  );
}
