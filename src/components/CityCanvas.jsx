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
    color: '#60a5fa',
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
    color: '#818cf8',
    fallbackSize: [8, 14, 8],
  },
];

// Gentle green islands & park strips to soften the grid blocks
const GREENERY_PLOTS = [
  { pos: [-9, 0.02, 0], size: [6, 0.04, 6] },
  { pos: [9, 0.02, 0], size: [6, 0.04, 6] },
  { pos: [-30, 0.02, -32], size: [8, 0.04, 5] },
  { pos: [30, 0.02, -32], size: [8, 0.04, 5] },
  { pos: [-30, 0.02, 34], size: [8, 0.04, 5] },
  { pos: [30, 0.02, 36], size: [8, 0.04, 5] },
];
// Residential houses across Lagos districts that players can buy & own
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
    id: 'house_lekki_villa',
    district: 'Lekki Phase 1 Lagoon',
    name: 'Lekki Lagoon Villa',
    price: 140000,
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
function resolveLandmarkCollisions(pos, radius = 1.55) {
  let collided = false;

 for (const b of [...LAGOS_LANDMARKS, ...LAGOS_HOUSES]) {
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
      outlineColor="#0b1320"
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
   for (const item of [...LAGOS_LANDMARKS, ...LAGOS_HOUSES]) {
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
        color="#f8fafc"
        anchorX="center"
        outlineWidth={0.05}
        outlineColor="#0b1320"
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
  ownedHouses = {},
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
        {/* Soothing Coastal Twilight Sky & Warm Horizon Fog */}
        <color attach="background" args={['#1b263b']} />
        <fog attach="fog" args={['#243447', 52, 145]} />

        {/* Balanced Daylight-Twilight Lighting */}
        <hemisphereLight args={['#bae6fd', '#2f3e46', 0.65]} />
        <ambientLight intensity={0.55} color="#fff7ed" />
        <directionalLight
          position={[32, 48, 26]}
          intensity={1.35}
          color="#ffedd5"
          castShadow
        />
        <Environment preset="city" />

        {/* Soothing District Base Ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[180, 180]} />
          <meshStandardMaterial color="#273542" roughness={0.9} />
        </mesh>

        {/* Main Paved Avenues (North-South & East-West) */}
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 132]} />
          <meshStandardMaterial color="#1f2733" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[132, 10]} />
          <meshStandardMaterial color="#1f2733" roughness={0.85} />
        </mesh>

        {/* Subtle Road Grid & Calm Street Lines */}
        <gridHelper args={[128, 16, '#475569', '#334155']} position={[0, 0.01, 0]} />

        {/* Soft Greenery & Median Plots */}
        {GREENERY_PLOTS.map((plot, idx) => (
          <mesh key={idx} position={plot.pos} receiveShadow>
            <boxGeometry args={plot.size} />
            <meshStandardMaterial color="#2d6a4f" roughness={0.92} />
          </mesh>
        ))}

        {/* Calm Lagos Lagoon Edge Along the South Horizon */}
        <mesh position={[0, -0.02, 78]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[180, 26]} />
          <meshStandardMaterial color="#1b4965" roughness={0.35} metalness={0.15} />
        </mesh>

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
              fontSize={0.68}
              color="#f8fafc"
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
                  fontSize={0.52}
                  color={item.color}
                  outlineWidth={0.04}
                >
                  {item.name.toUpperCase()}
                </BillboardText>
              </group>
            )}
          </group>
        ))}
{/* Buyable Houses & Ownership Labels */}
{LAGOS_HOUSES.map((house) => {
  const owner = ownedHouses[house.id];
  const ringColor = owner ? '#4ade80' : house.color;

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
        fontSize={0.62}
        color="#f8fafc"
        outlineWidth={0.05}
      >
        {owner
          ? `${house.name} (Owned by ${owner})`
          : `${house.name} — ₦${house.price.toLocaleString()}`}
      </BillboardText>

      {house.zonePos && (
        <group position={house.zonePos}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.6, 3.3, 32]} />
            <meshBasicMaterial color={ringColor} side={THREE.DoubleSide} />
          </mesh>
          <BillboardText
            position={[0, 1.25, 0]}
            fontSize={0.48}
            color={ringColor}
            outlineWidth={0.04}
          >
            {owner ? `HOME: ${owner.toUpperCase()}` : `BUY ₦${house.price.toLocaleString()}`}
          </BillboardText>
        </group>
      )}
    </group>
  );
})}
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
            <BillboardText position={[0, 2.8, 0]} fontSize={0.5} color="#7dd3fc" outlineWidth={0.04}>
              {p.name}
            </BillboardText>
            <PolyModel
              url="/models/player-car.glb"
              scale={1.2}
              fallbackColor="#38bdf8"
              fallbackSize={[2.1, 1.1, 4.2]}
            />
          </group>
        ))}

        <ContactShadows position={[0, 0.02, 0]} opacity={0.35} scale={90} blur={2.2} />
      </Canvas>
    </div>
  );
}
