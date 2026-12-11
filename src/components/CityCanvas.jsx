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
    district: 'rural',
    archType: 'townhouse',
    category: 'Company HQ',
    name: 'Yaba Suya & Logistics HQ',
    url: '/models/suya-shop.glb',
    pos: [-18, 0, -18],
    zonePos: [-18, 0.05, -10.5],
    scale: 2,
    halfW: 4.5,
    halfD: 4.0,
    color: '#d97706',
    roofColor: '#9a3412',
    fallbackSize: [7.5, 5.2, 6.5],
  },
  {
    id: 'market',
    district: 'rural',
    archType: 'townhouse',
    category: 'Market',
    name: 'Balogun & Old-Town Market',
    url: '/models/market.glb',
    pos: [-42, 0, -18],
    zonePos: [-42, 0.05, -9.5],
    scale: 2.2,
    halfW: 6.2,
    halfD: 5.0,
    color: '#e7d5b8',
    roofColor: '#b45309',
    fallbackSize: [11, 5.0, 9],
  },
  {
    id: 'car_park',
    district: 'rural',
    archType: 'townhouse',
    category: 'Car Park',
    name: 'Oshodi Old-Town Terminal',
    url: '/models/car-park.glb',
    pos: [-42, 0, 18],
    zonePos: [-42, 0.05, 10.5],
    scale: 2.2,
    halfW: 6.2,
    halfD: 4.8,
    color: '#fde68a',
    roofColor: '#7c2d12',
    fallbackSize: [11, 4.4, 8.5],
  },
  {
    id: 'mosque',
    district: 'rural',
    archType: 'townhouse',
    category: 'Mosque',
    name: 'Lagos Central Mosque',
    url: '/models/mosque.glb',
    pos: [-20, 0, 26],
    zonePos: [-20, 0.05, 18.5],
    scale: 2.2,
    halfW: 5.5,
    halfD: 5.2,
    color: '#f5f5f4',
    roofColor: '#15803d',
    fallbackSize: [9.5, 7.5, 9],
  },
  {
    id: 'bank',
    district: 'urban',
    archType: 'skyscraper',
    category: 'Bank',
    name: 'Eko Safe Vault Tower',
    url: '/models/bank-building.glb',
    pos: [18, 0, -18],
    zonePos: [18, 0.05, -10.5],
    scale: 2,
    halfW: 4.8,
    halfD: 4.5,
    color: '#f8fafc',
    roofColor: '#0f172a',
    fallbackSize: [8, 13, 7.5],
  },
  {
    id: 'station',
    district: 'urban',
    archType: 'airport',
    category: 'Airport & Rail',
    name: 'Murtala Airport & Rail Hub',
    url: '/models/station.glb',
    pos: [0, 0, -44],
    zonePos: [0, 0.05, -35.5],
    scale: 2.2,
    halfW: 6.5,
    halfD: 4.5,
    color: '#e2e8f0',
    roofColor: '#334155',
    fallbackSize: [13, 5.5, 8],
  },
  {
    id: 'game_spot',
    district: 'urban',
    archType: 'stadium',
    category: 'Stadium & Arcade',
    name: 'Teslim Arena & Game Spot',
    url: '/models/game-spot.glb',
    pos: [0, 0, -22],
    zonePos: [0, 0.05, -15],
    scale: 2,
    halfW: 5.4,
    halfD: 4.8,
    color: '#cbd5e1',
    roofColor: '#16a34a',
    fallbackSize: [10, 4.5, 8.5],
  },
  {
    id: 'hotel',
    district: 'urban',
    archType: 'skyscraper',
    category: 'Hotel',
    name: 'VI Grand Skyscraper Hotel',
    url: '/models/hotel.glb',
    pos: [42, 0, -18],
    zonePos: [42, 0.05, -9.5],
    scale: 2.4,
    halfW: 5.5,
    halfD: 5.5,
    color: '#f1f5f9',
    roofColor: '#1e293b',
    fallbackSize: [9.5, 16, 9.5],
  },
  {
    id: 'resort',
    district: 'urban',
    archType: 'midrise',
    category: 'Resort',
    name: 'Lekki Marina & Resort',
    url: '/models/resort.glb',
    pos: [42, 0, 22],
    zonePos: [42, 0.05, 13.5],
    scale: 2.4,
    halfW: 6.5,
    halfD: 5.5,
    color: '#ffffff',
    roofColor: '#0284c7',
    fallbackSize: [11.5, 7.5, 9.5],
  },
  {
    id: 'club',
    district: 'urban',
    archType: 'midrise',
    category: 'Club',
    name: 'Eko Vibes Rooftop Club',
    url: '/models/club.glb',
    pos: [20, 0, 26],
    zonePos: [20, 0.05, 18.5],
    scale: 2.1,
    halfW: 5.0,
    halfD: 4.6,
    color: '#b91c1c',
    roofColor: '#1e293b',
    fallbackSize: [9, 8.5, 8],
  },
  {
    id: 'church',
    district: 'urban',
    archType: 'midrise',
    category: 'Church',
    name: 'Lagos Grace Cathedral',
    url: '/models/church.glb',
    pos: [0, 0, 38],
    zonePos: [0, 0.05, 30.5],
    scale: 2.2,
    halfW: 5.2,
    halfD: 5.8,
    color: '#e2e8f0',
    roofColor: '#1d4ed8',
    fallbackSize: [9, 10, 10.5],
  },
];

export const LAGOS_HOUSES = [
  {
    id: 'home_rank1_meadow',
    rank: 1,
    tierLabel: 'Rank 1 • Starter Home',
    district: 'Rural Close',
    archType: 'townhouse',
    name: 'Meadow Starter Flat',
    price: 500000, // ₦500k
    url: '/models/house-interior.glb', // Check your exact /models/ filename
    pos: [-18, 0, 14],
    zonePos: [-18, 0.05, 8.5],
    scale: 1.8,
    halfW: 3.8,
    halfD: 3.6,
    color: '#84cc16',
    roofColor: '#9a3412',
    fallbackSize: [6.5, 4.8, 6.2],
    interiorType: 'meadow_flat',
  },
  {
    id: 'home_rank2_split',
    rank: 2,
    tierLabel: 'Rank 2 • Family House',
    district: 'Midtown Terrace',
    archType: 'townhouse',
    name: 'Split-Level Family House',
    price: 2500000, // ₦2.5M
    url: '/models/apartment-2.glb', // Check your exact /models/ filename
    pos: [-42, 0, 0],
    zonePos: [-34.5, 0.05, 0],
    scale: 2.0,
    halfW: 4.5,
    halfD: 4.2,
    color: '#0284c7',
    roofColor: '#7c2d12',
    fallbackSize: [7.8, 6.4, 7.2],
    interiorType: 'split_house',
  },
  {
    id: 'home_rank3_blocks',
    rank: 3,
    tierLabel: 'Rank 3 • Prestige Home',
    district: 'Urban Skyline',
    archType: 'skyscraper',
    name: 'Home Blocks Penthouse',
    price: 8500000, // ₦8.5M
    url: '/models/home-blocks.glb', // Check your exact /models/ filename
    pos: [42, 0, 4],
    zonePos: [34.5, 0.05, 4],
    scale: 2.2,
    halfW: 5.2,
    halfD: 4.8,
    color: '#d97706',
    roofColor: '#0f172a',
    fallbackSize: [9.0, 12.5, 8.4],
    interiorType: 'blocks_home',
  },
];

export const RANKED_HOME_INTERIORS = {
  home_rank1_meadow: {
    floorColor: '#65a30d',
    roomColor: '#ead8b7',
    wallColor: '#f8fafc',
    props: [
      {
        id: 'mat_welcome',
        name: 'Welcome Mat',
        pos: [-0.4, 0.06, 0.6],
        size: [1.3, 0.08, 0.9],
        color: '#e2e8f0',
        actionLabel: 'Step In & Greet',
        rewardCash: 900,
        comfortGain: 8,
        statusText: 'Stepping onto the welcome mat',
      },
      {
        id: 'sofa_bookshelf',
        name: 'Lounge Sofa & Shelf',
        pos: [-3.2, 0.55, -1.0],
        size: [1.4, 1.1, 2.8],
        color: '#451a03',
        actionLabel: 'Relax on Sofa',
        rewardCash: 1600,
        comfortGain: 14,
        statusText: 'Lounging by the bookshelf',
      },
      {
        id: 'dining_nook',
        name: 'Dining Table',
        pos: [-0.6, 0.45, -1.4],
        size: [1.6, 0.85, 1.3],
        color: '#92400e',
        actionLabel: 'Have a Meal',
        rewardCash: 2000,
        comfortGain: 16,
        statusText: 'Enjoying a meal at the dining table',
      },
      {
        id: 'kitchen_tv_wall',
        name: 'Kitchen & Wall TV',
        pos: [2.2, 0.75, -1.8],
        size: [2.2, 1.5, 1.1],
        color: '#cbd5e1',
        actionLabel: 'Prep & Watch',
        rewardCash: 2600,
        comfortGain: 18,
        statusText: 'Cooking & watching the wall screen',
      },
    ],
  },
  home_rank2_split: {
    floorColor: '#0284c7',
    roomColor: '#e7c98a',
    wallColor: '#fffbeb',
    props: [
      {
        id: 'staircase_hall',
        name: 'Upper Staircase',
        pos: [-2.8, 0.8, 1.2],
        size: [1.8, 1.6, 3.2],
        color: '#b45309',
        actionLabel: 'Climb Stairs',
        rewardCash: 1800,
        comfortGain: 12,
        statusText: 'Heading up the staircase',
      },
      {
        id: 'split_kitchen',
        name: 'Full Cabinet Kitchen',
        pos: [-2.2, 0.55, -2.8],
        size: [3.2, 1.1, 1.8],
        color: '#1e293b',
        actionLabel: 'Cook Feast',
        rewardCash: 3800,
        comfortGain: 20,
        statusText: 'Cooking in the full kitchen',
      },
      {
        id: 'split_living',
        name: 'Main Hall Lounge',
        pos: [0.5, 0.45, 0.8],
        size: [2.4, 0.9, 2.2],
        color: '#d97706',
        actionLabel: 'Host Guests',
        rewardCash: 2800,
        comfortGain: 18,
        statusText: 'Hosting guests in the main hall',
      },
      {
        id: 'split_bedroom',
        name: 'East Suite Bed',
        pos: [2.6, 0.45, -2.2],
        size: [2.3, 0.9, 2.1],
        color: '#38bdf8',
        actionLabel: 'Rest in Suite',
        rewardCash: 3200,
        comfortGain: 24,
        statusText: 'Resting in the suite bedroom',
      },
    ],
  },
  home_rank3_blocks: {
    floorColor: '#b45309',
    roomColor: '#f3e8d2',
    wallColor: '#f8fafc',
    props: [
      {
        id: 'blocks_lounge',
        name: 'Corner Sofa & Piano',
        pos: [-1.2, 0.5, -2.5],
        size: [2.8, 1.0, 1.6],
        color: '#64748b',
        actionLabel: 'Play & Chill',
        rewardCash: 4200,
        comfortGain: 22,
        statusText: 'Vibing by the lounge & keys',
      },
      {
        id: 'blocks_dining',
        name: 'Six-Seat Dining Room',
        pos: [2.6, 0.5, -1.6],
        size: [2.2, 1.0, 2.2],
        color: '#78350f',
        actionLabel: 'VIP Dinner',
        rewardCash: 5200,
        comfortGain: 24,
        statusText: 'Hosting dinner in the dining room',
      },
      {
        id: 'blocks_bookshelf',
        name: 'Library & Study Desk',
        pos: [-2.4, 0.65, 1.2],
        size: [1.5, 1.3, 2.6],
        color: '#92400e',
        actionLabel: 'Plan Empire',
        rewardCash: 6000,
        comfortGain: 20,
        statusText: 'Planning empire moves at the study desk',
      },
      {
        id: 'blocks_wardrobe',
        name: 'Designer Wardrobe & Bed',
        pos: [1.2, 0.6, 2.4],
        size: [2.4, 1.2, 1.6],
        color: '#f472b6',
        actionLabel: 'Style & Rest',
        rewardCash: 4800,
        comfortGain: 28,
        statusText: 'Getting styled in the penthouse suite',
      },
    ],
  },
};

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

const RURAL_TREES = [
  [-11, -6], [-11, 6], [-28, -8], [-28, 12], [-34, -28], [-34, 30], [-14, 34], [-50, -6], [-50, 8],
];

const URBAN_TREES = [
  [10, -6], [10, 6], [28, -8], [28, 12], [32, -30], [32, 32], [12, 34], [52, -6],
];

const CAFE_SETS = [
  { pos: [-23, 0, -11], umbrellaColor: '#dc2626', radius: 1.4 },
  { pos: [-35, 0, -11], umbrellaColor: '#d97706', radius: 1.4 },
];

const STREET_LAMPS = [
  { pos: [-12, 0, -10], radius: 0.45 },
  { pos: [-12, 0, 10], radius: 0.45 },
];

const RUNWAY_PLANES = [
  { pos: [-12, 0.9, -52], halfW: 3.6, halfD: 3.4 },
  { pos: [12, 0.9, -52], halfW: 3.6, halfD: 3.4 },
];
const RURAL_MEADOWS = [
  { pos: [-26, 0.005, -26], size: [14, 0.01, 12], color: '#65a30d' },
  { pos: [-52, 0.005, -10], size: [12, 0.01, 18], color: '#4d7c0f' },
  { pos: [-28, 0.005, 22], size: [16, 0.01, 14], color: '#65a30d' },
  { pos: [-52, 0.005, 24], size: [12, 0.01, 16], color: '#4d7c0f' },
];

const RURAL_GARDEN_BEDS = [
  { pos: [-14, 0.12, -14], size: [2.6, 0.24, 1.4], color: '#16a34a' },
  { pos: [-36, 0.12, -14], size: [3.0, 0.24, 1.4], color: '#22c55e' },
  { pos: [-14, 0.12, 18], size: [2.6, 0.24, 1.4], color: '#16a34a' },
];

const RURAL_FENCES = [
  { pos: [-12, 0.45, -24], halfW: 4.5, halfD: 0.35, size: [9, 0.9, 0.35] },
  { pos: [-12, 0.45, 8], halfW: 4.5, halfD: 0.35, size: [9, 0.9, 0.35] },
];

function pushOutOfCircle(pos, cx, cz, obstacleRadius, entityRadius) {
  const minDist = obstacleRadius + entityRadius;
  const dx = pos.x - cx;
  const dz = pos.z - cz;
  const distSq = dx * dx + dz * dz;
  if (distSq < minDist * minDist) {
    const dist = Math.sqrt(distSq);
    if (dist > 0.0001) {
      const overlap = minDist - dist;
      pos.x += (dx / dist) * overlap;
      pos.z += (dz / dist) * overlap;
    } else {
      pos.z += minDist;
    }
    return true;
  }
  return false;
}

function pushOutOfBox(pos, cx, cz, halfW, halfD, entityRadius) {
  const minX = cx - halfW;
  const maxX = cx + halfW;
  const minZ = cz - halfD;
  const maxZ = cz + halfD;

  const closestX = THREE.MathUtils.clamp(pos.x, minX, maxX);
  const closestZ = THREE.MathUtils.clamp(pos.z, minZ, maxZ);

  const dx = pos.x - closestX;
  const dz = pos.z - closestZ;
  const distSq = dx * dx + dz * dz;

  if (distSq < entityRadius * entityRadius) {
    const dist = Math.sqrt(distSq);
    if (dist > 0.0001) {
      const overlap = entityRadius - dist;
      pos.x += (dx / dist) * overlap;
      pos.z += (dz / dist) * overlap;
    }
    return true;
  }
  return false;
}

function resolveCollisions(pos, radius = 1.55) {
  let collided = false;

  // Buildings & houses
  for (const b of [...LAGOS_LANDMARKS, ...LAGOS_HOUSES]) {
    if (pushOutOfBox(pos, b.pos[0], b.pos[2], b.halfW, b.halfD, radius)) {
      collided = true;
    }
  }

  // Every rural & urban tree trunk/canopy footprint
  for (const [tx, tz] of [...RURAL_TREES, ...URBAN_TREES]) {
    if (pushOutOfCircle(pos, tx, tz, 0.75, radius)) {
      collided = true;
    }
  }

  // Street lamps
  for (const lamp of STREET_LAMPS) {
    if (pushOutOfCircle(pos, lamp.pos[0], lamp.pos[2], lamp.radius, radius)) {
      collided = true;
    }
  }

  // Cafe tables & umbrellas
  for (const cafe of CAFE_SETS) {
    if (pushOutOfCircle(pos, cafe.pos[0], cafe.pos[2], cafe.radius, radius)) {
      collided = true;
    }
  }

  // Parked aircraft on the airport runway
  for (const plane of RUNWAY_PLANES) {
    if (pushOutOfBox(pos, plane.pos[0], plane.pos[2], plane.halfW, plane.halfD, radius)) {
      collided = true;
    }
  }
  // Rural wooden/stone fences
  for (const fence of RURAL_FENCES) {
    if (pushOutOfBox(pos, fence.pos[0], fence.pos[2], fence.halfW, fence.halfD, radius)) {
      collided = true;
    }
  }

  // Rural raised garden beds
  for (const bed of RURAL_GARDEN_BEDS) {
    if (
      pushOutOfBox(
        pos,
        bed.pos[0],
        bed.pos[2],
        bed.size[0] / 2,
        bed.size[2] / 2,
        radius
      )
    ) {
      collided = true;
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

function StylizedTree({ position = [0, 0, 0], lush = true }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.32, 2.2, 8]} />
        <meshStandardMaterial color={lush ? '#e2e8f0' : '#78350f'} roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.9, 0]} castShadow>
        <dodecahedronGeometry args={[1.45, 0]} />
        <meshStandardMaterial color={lush ? '#4ade80' : '#22c55e'} roughness={0.65} />
      </mesh>
      {lush && (
        <mesh position={[0.75, 2.4, 0.45]} castShadow>
          <dodecahedronGeometry args={[0.95, 0]} />
          <meshStandardMaterial color="#86efac" roughness={0.65} />
        </mesh>
      )}
    </group>
  );
}

function CafeSet({ position = [0, 0, 0], umbrellaColor = '#ef4444' }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.65, 0.65, 0.1, 14]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.55, 8]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0, 1.35, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 2.5, 8]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 2.45, 0]} castShadow>
        <coneGeometry args={[1.45, 0.65, 12]} />
        <meshStandardMaterial color={umbrellaColor} roughness={0.6} />
      </mesh>
    </group>
  );
}

function StreetLamp({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.14, 3.6, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.7, 0]}>
        <sphereGeometry args={[0.26, 12, 12]} />
        <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

function StylizedArchitecture({ item }) {
  const [w, h, d] = item.fallbackSize;
  const wallColor = item.color || '#f8fafc';
  const roofColor = item.roofColor || '#334155';

  if (item.archType === 'townhouse') {
    const levels = Math.max(2, Math.round(h / 2.4));
    return (
      <group>
        <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color={wallColor} roughness={0.75} />
        </mesh>
        <mesh position={[0, h + 0.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[Math.max(w, d) * 0.72, 1.9, 4]} />
          <meshStandardMaterial color={roofColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.8, d / 2 + 0.45]} rotation={[0.35, 0, 0]} castShadow>
          <boxGeometry args={[w * 0.72, 0.14, 1.1]} />
          <meshStandardMaterial color="#dc2626" roughness={0.6} />
        </mesh>
        {Array.from({ length: levels }).map((_, row) =>
          [-w * 0.26, 0, w * 0.26].map((wx, col) => (
            <mesh key={`${row}-${col}`} position={[wx, 1.5 + row * 1.9, d / 2 + 0.04]}>
              <boxGeometry args={[0.85, 1.05, 0.08]} />
              <meshStandardMaterial color="#38bdf8" roughness={0.25} />
            </mesh>
          ))
        )}
      </group>
    );
  }

  if (item.archType === 'stadium') {
    return (
      <group>
        <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
        </mesh>
        <mesh position={[0, h + 0.05, 0]}>
          <boxGeometry args={[w * 0.78, 0.15, d * 0.74]} />
          <meshStandardMaterial color="#16a34a" roughness={0.8} />
        </mesh>
        <mesh position={[0, h + 0.45, -d * 0.38]} castShadow>
          <boxGeometry args={[w * 0.92, 0.9, 1.1]} />
          <meshStandardMaterial color="#15803d" />
        </mesh>
        <mesh position={[0, h + 0.45, d * 0.38]} castShadow>
          <boxGeometry args={[w * 0.92, 0.9, 1.1]} />
          <meshStandardMaterial color="#15803d" />
        </mesh>
      </group>
    );
  }

  if (item.archType === 'airport') {
    return (
      <group>
        <mesh position={[-2.2, h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[w * 0.65, h, d]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
        </mesh>
        <mesh position={[w * 0.35, h * 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.85, 1.1, h * 1.7, 12]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
        </mesh>
        <mesh position={[w * 0.35, h * 1.75, 0]}>
          <cylinderGeometry args={[1.4, 1.1, 1.1, 12]} />
          <meshStandardMaterial color="#0284c7" roughness={0.2} />
        </mesh>
      </group>
    );
  }

  const floors = Math.max(3, Math.floor(h / 2.1));
  return (
    <group>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={wallColor} roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[0, h + 0.35, 0]} castShadow>
        <boxGeometry args={[w * 0.84, 0.7, d * 0.84]} />
        <meshStandardMaterial color={roofColor} roughness={0.5} />
      </mesh>
      {Array.from({ length: floors }).map((_, idx) => (
        <mesh key={idx} position={[0, 1.5 + idx * 1.95, 0]}>
          <boxGeometry args={[w + 0.12, 0.75, d + 0.12]} />
          <meshStandardMaterial
            color={item.archType === 'skyscraper' ? '#38bdf8' : '#334155'}
            roughness={0.2}
            metalness={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

function PlayerMover({
  playerName,
  onEnterZone,
  controls,
  travelMode = 'walk',
  isAtHome = true,
  zoomDist = 11,
  camYaw = 0,
  camPitch = 0.68,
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
      const hitObstacle = resolveCollisions(actor.position, isWalking ? 0.95 : 1.65);
      if (hitObstacle) {
        speedRef.current *= -0.25;
        if (bumpCooldownRef.current <= 0) {
          bumpCooldownRef.current = 0.55;
          onCollisionBump?.();
        }
      }
    }

    actor.rotation.y = headingRef.current + Math.PI;

const effectiveZoom = THREE.MathUtils.clamp(zoomDist, 4.5, 38);
  const clampedPitch = THREE.MathUtils.clamp(camPitch, 0.18, 1.32);
  const orbitAngle = headingRef.current + camYaw;
  const horizDist = Math.max(2.5, Math.cos(clampedPitch) * effectiveZoom);
  const vertHeight = Math.max(1.8, Math.sin(clampedPitch) * effectiveZoom);

  if (isAtHome) {
    const homeScale = effectiveZoom / 11;
    const baseAngle = Math.atan2(7.5, 8.5) + camYaw;
    camTargetVec.set(
      actor.position.x + Math.sin(baseAngle) * horizDist,
      Math.max(2.2, vertHeight * homeScale),
      actor.position.z + Math.cos(baseAngle) * horizDist
    );
    state.camera.position.lerp(camTargetVec, 1 - Math.exp(-7 * dt));
    lookAtVec.set(actor.position.x, 0.8, actor.position.z);
    state.camera.lookAt(lookAtVec);
  } else {
    camTargetVec.set(
      actor.position.x - Math.sin(orbitAngle) * horizDist,
      actor.position.y + vertHeight,
      actor.position.z - Math.cos(orbitAngle) * horizDist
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
  zoomDist = 11,
  onZoomChange,
  camYaw = 0,
  onCamYawChange,
  camPitch = 0.68,
  onCamPitchChange,
  ownedFurniture = [],
  activeHomeActivity = null,
  activeHomeId = 'home_rank1_meadow',
  onInteractHomeProp,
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
  const pinchStartDistRef = useRef(null);
  const pinchStartZoomRef = useRef(zoomDist);
const dragLastXRef = useRef(null);
  const dragLastYRef = useRef(null);
  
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

  const handleWheel = (e) => {
    const delta = e.deltaY * 0.015;
    const next = Math.max(4.5, Math.min(38, zoomDist + delta));
    onZoomChange?.(next);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchStartZoomRef.current = zoomDist;
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = pinchStartDistRef.current / Math.max(20, dist);
      const next = Math.max(4.5, Math.min(38, pinchStartZoomRef.current * ratio));
      onZoomChange?.(next);
    }
  };

  const handleTouchEnd = () => {
    pinchStartDistRef.current = null;
  };
const handlePointerDown = (e) => {
    if (e.touches && e.touches.length === 2) return;
    const point = e.touches ? e.touches[0] : e;
    dragLastXRef.current = point.clientX;
    dragLastYRef.current = point.clientY;
  };

  const handlePointerMove = (e) => {
    if (e.touches && e.touches.length === 2) return;
    if (dragLastXRef.current === null || dragLastYRef.current === null) return;
    const point = e.touches ? e.touches[0] : e;
    const dx = point.clientX - dragLastXRef.current;
    const dy = point.clientY - dragLastYRef.current;
    dragLastXRef.current = point.clientX;
    dragLastYRef.current = point.clientY;

    if (Math.abs(dx) > 0.5) {
      onCamYawChange?.(camYaw - dx * 0.008);
    }
    if (Math.abs(dy) > 0.5) {
      onCamPitchChange?.(THREE.MathUtils.clamp(camPitch + dy * 0.006, 0.18, 1.32));
    }
  };

  const handlePointerUp = () => {
    dragLastXRef.current = null;
    dragLastYRef.current = null;
  };
  return (
 <div
      onWheel={handleWheel}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={(e) => {
        handleTouchStart(e);
        handlePointerDown(e);
      }}
      onTouchMove={(e) => {
        handleTouchMove(e);
        handlePointerMove(e);
      }}
      onTouchEnd={(e) => {
        handleTouchEnd(e);
        handlePointerUp();
      }}
      className="w-full h-full cursor-grab active:cursor-grabbing"
    >
      <Canvas shadows camera={{ position: [8, 8, 10], fov: 50 }}>
        <color attach="background" args={['#7dd3fc']} />
        <fog attach="fog" args={['#bae6fd', 75, 190]} />

        <hemisphereLight args={['#e0f2fe', '#4d7c0f', 0.85]} />
        <ambientLight intensity={0.65} color="#fffbeb" />
        <directionalLight position={[36, 54, 28]} intensity={1.65} color="#fef3c7" castShadow />
        <Environment preset="city" />

        {isAtHome ? (
          <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[60, 60]} />
              <meshStandardMaterial color="#4d7c0f" roughness={0.9} />
            </mesh>

            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[12, 10]} />
              <meshStandardMaterial color="#f5f5f4" roughness={0.4} />
            </mesh>

            <mesh position={[0, 1.3, -5]} castShadow receiveShadow>
              <boxGeometry args={[12, 2.6, 0.25]} />
              <meshStandardMaterial color="#d6c3a5" roughness={0.75} />
            </mesh>
            <mesh position={[-6, 1.3, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.25, 2.6, 10]} />
              <meshStandardMaterial color="#d6c3a5" roughness={0.75} />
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
              <mesh key={carId} position={[-4 + idx * 3.4, 0.55, 7.5]} castShadow>
                <boxGeometry args={[2.0, 1.0, 3.8]} />
                <meshStandardMaterial
                  color={idx === 0 ? carColor : '#60a5fa'}
                  roughness={0.4}
                />
              </mesh>
            ))}
  {(RANKED_HOME_INTERIORS[activeHomeId]?.props || []).map((prop) => {
              const isActive = activeHomeActivity === prop.id;
              const icon = prop.id.includes('mat')
                ? '🚪'
                : prop.id.includes('sofa') || prop.id.includes('lounge')
                ? '🛋️'
                : prop.id.includes('dining')
                ? '🍽️'
                : prop.id.includes('kitchen')
                ? '🍳'
                : prop.id.includes('stair')
                ? '🪜'
                : prop.id.includes('bed') || prop.id.includes('wardrobe')
                ? '🛏️'
                : '✨';

              return (
                <group key={prop.id}>
                  <mesh
                    position={prop.pos}
                    castShadow
                    receiveShadow
                    onClick={(e) => {
                      e.stopPropagation();
                      onInteractHomeProp?.(prop);
                    }}
                  >
                    <boxGeometry args={prop.size} />
                    <meshStandardMaterial
                      color={prop.color}
                      emissive={isActive ? prop.color : '#000000'}
                      emissiveIntensity={isActive ? 0.35 : 0}
                      roughness={0.55}
                    />
                  </mesh>
                  <BillboardText
                    position={[
                      prop.pos[0],
                      prop.pos[1] + prop.size[1] / 2 + 0.5,
                      prop.pos[2],
                    ]}
                    fontSize={0.42}
                    color={isActive ? '#fde047' : '#f8fafc'}
                  >
                    {icon}
                  </BillboardText>
                </group>
              );
            })}
            <BillboardText position={[0, 3.2, -4.5]} fontSize={0.65} color="#f8fafc">
              {`${playerName}'s Home (${ownedFurniture.length} items)`}
            </BillboardText>
          </group>
        ) : (
          <group>
            <mesh position={[-45, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[90, 180]} />
              <meshStandardMaterial color="#d6c3a5" roughness={0.88} />
            </mesh>
{RURAL_MEADOWS.map((m, idx) => (
            <mesh
              key={`rm-${idx}`}
              position={m.pos}
              rotation={[-Math.PI / 2, 0, 0]}
              receiveShadow
            >
              <planeGeometry args={[m.size[0], m.size[2]]} />
              <meshStandardMaterial color={m.color} roughness={0.9} />
            </mesh>
          ))}

          {RURAL_GARDEN_BEDS.map((bed, idx) => (
            <mesh key={`rgb-${idx}`} position={bed.pos} castShadow receiveShadow>
              <boxGeometry args={bed.size} />
              <meshStandardMaterial color={bed.color} roughness={0.75} />
            </mesh>
          ))}

          {RURAL_FENCES.map((fence, idx) => (
            <mesh key={`rf-${idx}`} position={fence.pos} castShadow receiveShadow>
              <boxGeometry args={fence.size} />
              <meshStandardMaterial color="#78350f" roughness={0.85} />
            </mesh>
          ))}
            <mesh position={[45, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[90, 180]} />
              <meshStandardMaterial color="#64748b" roughness={0.85} />
            </mesh>

            <gridHelper
              args={[84, 24, '#a89070', '#bfa98a']}
              position={[-44, 0.004, 0]}
            />

            {[0, 30].map((rx) => (
              <group key={`road-v-${rx}`} position={[rx, 0.01, 0]}>
                <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                  <planeGeometry args={[9.5, 134]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.8} />
                </mesh>
                {Array.from({ length: 16 }).map((_, i) => (
                  <mesh
                    key={i}
                    position={[0, 0.01, -60 + i * 8]}
                    rotation={[-Math.PI / 2, 0, 0]}
                  >
                    <planeGeometry args={[0.35, 3.4]} />
                    <meshBasicMaterial color="#f8fafc" />
                  </mesh>
                ))}
              </group>
            ))}

            {[-30, 0, 22].map((rz) => (
              <group key={`road-h-${rz}`} position={[0, 0.01, rz]}>
                <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                  <planeGeometry args={[134, 9.5]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.8} />
                </mesh>
                {Array.from({ length: 16 }).map((_, i) => (
                  <mesh
                    key={i}
                    position={[-60 + i * 8, 0.01, 0]}
                    rotation={[-Math.PI / 2, 0, 0]}
                  >
                    <planeGeometry args={[3.4, 0.35]} />
                    <meshBasicMaterial color="#f8fafc" />
                  </mesh>
                ))}
              </group>
            ))}

            <group position={[0, 0.02, -52]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[52, 8]} />
                <meshStandardMaterial color="#0f172a" roughness={0.75} />
              </mesh>
              {RUNWAY_PLANES.map((plane, idx) => (
                <group key={idx} position={plane.pos}>
                  <mesh castShadow>
                    <boxGeometry args={[6.5, 1.1, 1.2]} />
                    <meshStandardMaterial color="#ffffff" />
                  </mesh>
                  <mesh>
                    <boxGeometry args={[1.4, 0.2, 6.2]} />
                    <meshStandardMaterial color="#e2e8f0" />
                  </mesh>
                </group>
              ))}
            </group>

            <mesh position={[0, -0.02, 78]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[180, 26]} />
              <meshStandardMaterial color="#0284c7" roughness={0.3} metalness={0.2} />
            </mesh>

            {RURAL_TREES.map(([tx, tz], idx) => (
              <StylizedTree key={`rt-${idx}`} position={[tx, 0, tz]} lush />
            ))}
            {CAFE_SETS.map((cafe, idx) => (
              <CafeSet key={`cafe-${idx}`} position={cafe.pos} umbrellaColor={cafe.umbrellaColor} />
            ))}
            {STREET_LAMPS.map((lamp, idx) => (
              <StreetLamp key={`lamp-${idx}`} position={lamp.pos} />
            ))}

            {URBAN_TREES.map(([tx, tz], idx) => (
              <StylizedTree key={`ut-${idx}`} position={[tx, 0, tz]} lush={false} />
            ))}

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
                <group position={item.pos}>
                  <StylizedArchitecture item={item} />
                </group>
                <BillboardText
                  position={[item.pos[0], item.fallbackSize[1] + 2.1, item.pos[2]]}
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
                  <group position={house.pos}>
                    <StylizedArchitecture item={house} />
                  </group>
                  <BillboardText
                    position={[house.pos[0], house.fallbackSize[1] + 2.0, house.pos[2]]}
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
          zoomDist={zoomDist}
          camYaw={camYaw}
          camPitch={camPitch}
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
