'use client';

import React, { useState, useRef } from 'react';
import {
  MapPin,
  Home,
  Building2,
  Briefcase,
  Wallet,
  Smartphone,
  Plus,
  Car,
  Footprints,
  X,
  CheckCircle2,
  Armchair,
  Navigation,
  Sparkles,
} from 'lucide-react';
import {
  LAGOS_LANDMARKS,
  LAGOS_HOUSES,
  HOME_FURNITURE_ITEMS,
} from './CityCanvas';
import { RANKED_HOME_INTERIORS } from './CityCanvas';
const MAP_BOUND = 66;

function toPercent(coord) {
  const clamped = Math.max(-MAP_BOUND, Math.min(MAP_BOUND, coord));
  return ((clamped + MAP_BOUND) / (MAP_BOUND * 2)) * 100;
}

function formatCompact(n) {
  if (n >= 1_000_000) return `₦${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `₦${Math.round(n / 1_000)}k`;
  return `₦${n.toLocaleString()}`;
}

function WalkStick({ onMove }) {
  const baseRef = useRef(null);
  const knobRef = useRef(null);
  const dragging = useRef(false);

  const reset = () => {
    dragging.current = false;
    if (knobRef.current) knobRef.current.style.transform = 'translate(0px, 0px)';
    onMove({ forward: false, backward: false, left: false, right: false });
  };

  const update = (clientX, clientY) => {
    const rect = baseRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.34;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    if (knobRef.current) {
      knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    onMove({
      forward: dy < -10,
      backward: dy > 10,
      left: dx < -10,
      right: dx > 10,
    });
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        dragging.current = true;
        update(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (dragging.current) update(e.clientX, e.clientY);
      }}
      onPointerUp={reset}
      onPointerCancel={reset}
      className="w-24 h-24 rounded-full bg-slate-950/60 border-2 border-white/40 backdrop-blur-sm flex items-center justify-center touch-none select-none cursor-grab shadow-xl"
    >
      <div
        ref={knobRef}
        className="w-10 h-10 rounded-full bg-slate-900 border border-white/30 pointer-events-none transition-transform duration-75"
      />
    </div>
  );
}

export function EkoSocialHUD({
  playerName = 'Chief_Eko',
  cash = 50000,
  vault = 20000,
  gems = 15,
  comfort = 60,
  activeZone = 'none',
  onOpenZone,
  onOpenStore,
  onTransferVault,
  isAtHome = true,
  onToggleHome,
  travelMode = 'walk',
  zoomDist = 11,
  onZoomChange,
  camYaw = 0,
  onCamYawChange,
  camPitch = 0.68,
  onCamPitchChange,
  onChangeTravelMode,
  controlMode = 'arrows',
  onCycleControlMode,
  setControls,
  playerPos = { x: 0, z: 6, rotY: 0 },
  navTarget = null,
  onSelectNavTarget,
  ownedHouses = {},
  onBuyHouse,
  activeHomeId = 'home_rank1_meadow',
  onSelectActiveHome,
  onInteractHomeProp,
  ownedFurniture = [],
  onBuyFurniture,
  activeHomeActivity = null,
  homeVibeText = '',
  onUseFurniture,
  ownedCars = ['danfo'],
  suyaLevel = 1,
  logisticsLevel = 0,
  uncollectedProfit = 0,
  onCollectProfit,
  onUpgradeCompany,
}) {
  const [mapExpanded, setMapExpanded] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phoneApp, setPhoneApp] = useState('house');

  const allPlaces = [...LAGOS_HOUSES, ...LAGOS_LANDMARKS];
  const px = toPercent(playerPos.x || 0);
  const py = toPercent(playerPos.z || 6);
  const tx = navTarget ? toPercent(navTarget.pos[0]) : null;
  const ty = navTarget ? toPercent(navTarget.pos[2]) : null;

  return (
    <>
      {/* COMPACT TOP-LEFT WALLET & COMFORT PILL */}
      <div className="fixed top-3 left-3 z-30 flex items-center gap-2 bg-slate-950/85 border border-white/10 backdrop-blur-md px-2.5 py-1.5 rounded-2xl shadow-lg text-xs">
        <div>
          <span className="text-[9px] uppercase text-slate-400 block leading-none">Cash</span>
          <span className="font-extrabold text-emerald-400">{formatCompact(cash)}</span>
        </div>
        <div className="h-5 w-[1px] bg-slate-800" />
        <div>
          <span className="text-[9px] uppercase text-slate-400 block leading-none">Vault</span>
          <span className="font-extrabold text-sky-400">{formatCompact(vault)}</span>
        </div>
        <div className="hidden sm:block h-5 w-[1px] bg-slate-800" />
        <div className="hidden sm:block">
          <span className="text-[9px] uppercase text-slate-400 block leading-none">Vibe</span>
          <span className="font-extrabold text-purple-200">{comfort}%</span>
        </div>
        <button
          type="button"
          onClick={() => onOpenStore?.()}
          className="flex items-center gap-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-2 py-1 rounded-xl text-[11px] cursor-pointer"
        >
          <span>💎 {gems}</span>
          <Plus className="w-3 h-3" />
        </button>
      </div>

      {/* HOME VIBE BANNER WHEN AT HOME */}
      {isAtHome && homeVibeText && (
        <div className="fixed top-16 left-3 z-30 px-3 py-1 rounded-full bg-slate-950/85 border border-purple-300/30 text-[11px] font-bold text-purple-200 shadow-lg pointer-events-none max-w-[60vw] truncate">
          🏡 {homeVibeText}
        </div>
      )}

      {/* EXPANDABLE TOP-RIGHT MAP */}
      <div
        onClick={() => setMapExpanded((prev) => !prev)}
        className={`fixed top-3 right-3 z-30 rounded-2xl bg-slate-950/90 border border-white/15 backdrop-blur-md shadow-2xl overflow-hidden transition-all cursor-pointer select-none ${
          mapExpanded
            ? 'w-72 h-72 sm:w-80 sm:h-80'
            : 'w-28 h-28 sm:w-32 sm:h-32'
        }`}
        title="Tap to expand map & pick a destination"
      >
        <div className="px-2 py-1 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between text-[10px] font-bold text-slate-200">
          <span className="flex items-center gap-1">
            <Navigation className="w-3 h-3 text-sky-400" />
            {mapExpanded ? 'Lagos Map (Tap to shrink)' : 'Map'}
          </span>
          {navTarget && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectNavTarget?.(null);
              }}
              className="text-[9px] text-rose-300 hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        <div className="relative w-full h-[calc(100%-22px)] bg-[#1e293b]">
          <div className="absolute inset-x-0 bottom-0 h-[14%] bg-sky-900/75 border-t border-sky-500/30" />
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-2 bg-slate-700/80" />
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-2 bg-slate-700/80" />

          {navTarget && tx !== null && ty !== null && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
            >
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.4"
                strokeDasharray="3 2"
                points={`${px},${py} ${tx},${py} ${tx},${ty}`}
              />
            </svg>
          )}

          {allPlaces.map((place) => {
            const xPct = toPercent(place.pos[0]);
            const yPct = toPercent(place.pos[2]);
            const isSelected = navTarget?.id === place.id;
            return (
              <button
                key={place.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectNavTarget?.(place);
                }}
                style={{ left: `${xPct}%`, top: `${yPct}%` }}
                className="-translate-x-1/2 -translate-y-1/2 absolute z-20 flex flex-col items-center"
              >
                <span
                  style={{ backgroundColor: isSelected ? '#38bdf8' : place.color }}
                  className="w-2.5 h-2.5 rounded-full border border-slate-950 block shadow"
                />
                {mapExpanded && (
                  <span className="mt-0.5 px-1.5 py-0.5 rounded bg-slate-950/90 border border-white/15 text-[8px] font-bold text-white whitespace-nowrap shadow">
                    {place.name}
                  </span>
                )}
              </button>
            );
          })}

          <div
            style={{
              left: `${px}%`,
              top: `${py}%`,
              transform: `translate(-50%, -50%) rotate(${-(playerPos.rotY || 0)}rad)`,
            }}
            className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 border border-white flex items-center justify-center z-30 absolute shadow-md pointer-events-none"
          >
            {travelMode === 'drive' && !isAtHome ? (
              <Car className="w-3 h-3" />
            ) : (
              <Footprints className="w-3 h-3" />
            )}
          </div>
        </div>
      </div>
<div className="fixed top-32 sm:top-36 right-3 z-30 flex items-center gap-1 bg-slate-950/90 border border-white/15 rounded-full px-1.5 py-1 shadow-lg pointer-events-auto">
      <button
        type="button"
        onClick={() => onZoomChange?.(Math.max(4.5, zoomDist - 4))}
        className="w-6 h-6 rounded-full bg-slate-800 hover:bg-slate-700 text-xs font-extrabold text-white flex items-center justify-center cursor-pointer"
        title="Zoom In"
      >
        +
      </button>
      <span className="text-[10px] font-bold text-slate-300 px-1">
        {Math.round((11 / Math.max(4.5, zoomDist)) * 100)}%
      </span>
      <button
        type="button"
        onClick={() => onZoomChange?.(Math.min(38, zoomDist + 4))}
        className="w-6 h-6 rounded-full bg-slate-800 hover:bg-slate-700 text-xs font-extrabold text-white flex items-center justify-center cursor-pointer"
        title="Zoom Out"
      >
        -
      </button>
    </div>
      <div className="fixed top-40 sm:top-44 right-3 z-30 flex items-center gap-1 bg-slate-950/90 border border-white/15 rounded-full px-1.5 py-1 shadow-lg pointer-events-auto">
      <button
        type="button"
        onClick={() => onCamYawChange?.(camYaw - 0.35)}
        className="w-6 h-6 rounded-full bg-slate-800 hover:bg-slate-700 text-xs font-extrabold text-white flex items-center justify-center cursor-pointer"
        title="Rotate Left"
      >
        ↺
      </button>
      <button
        type="button"
        onClick={() => onCamYawChange?.(0)}
        className="text-[10px] font-bold text-slate-300 px-1 hover:text-white cursor-pointer"
        title="Reset Angle"
      >
        Rot
      </button>
      <button
        type="button"
        onClick={() => onCamYawChange?.(camYaw + 0.35)}
        className="w-6 h-6 rounded-full bg-slate-800 hover:bg-slate-700 text-xs font-extrabold text-white flex items-center justify-center cursor-pointer"
        title="Rotate Right"
      >
        ↻
      </button>
    </div>
      <div className="fixed top-48 sm:top-52 right-3 z-30 flex items-center gap-1 bg-slate-950/90 border border-white/15 rounded-full px-1.5 py-1 shadow-lg pointer-events-auto">
      <button
        type="button"
        onClick={() => onCamPitchChange?.(Math.min(1.32, camPitch + 0.18))}
        className="w-6 h-6 rounded-full bg-slate-800 hover:bg-slate-700 text-[10px] font-extrabold text-white flex items-center justify-center cursor-pointer"
        title="Slant Higher (Top-Down)"
      >
        ▲
      </button>
      <button
        type="button"
        onClick={() => onCamPitchChange?.(0.68)}
        className="text-[10px] font-bold text-slate-300 px-1 hover:text-white cursor-pointer"
        title="Reset Slant"
      >
        Slant
      </button>
      <button
        type="button"
        onClick={() => onCamPitchChange?.(Math.max(0.18, camPitch - 0.18))}
        className="w-6 h-6 rounded-full bg-slate-800 hover:bg-slate-700 text-[10px] font-extrabold text-white flex items-center justify-center cursor-pointer"
        title="Slant Lower (Street Level)"
      >
        ▼
      </button>
    </div>
      {/* WALKING JOYSTICK */}
      {(travelMode === 'walk' || isAtHome) && (
        <div className="fixed bottom-20 left-4 z-30 pointer-events-auto">
          <WalkStick
            onMove={(dir) =>
              setControls?.((prev) => ({
                ...prev,
                forward: dir.forward,
                backward: dir.backward,
                left: dir.left,
                right: dir.right,
                gas: dir.forward,
                rev: dir.backward,
              }))
            }
          />
        </div>
      )}

      {/* SINGLE DRIVING CONTROLS */}
      {travelMode === 'drive' && !isAtHome && (
        <>
          <div className="fixed bottom-20 left-4 z-30 flex items-center gap-2 pointer-events-auto">
            {controlMode === 'arrows' && (
              <>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setControls?.((c) => ({ ...c, left: true }));
                  }}
                  onPointerUp={() => setControls?.((c) => ({ ...c, left: false }))}
                  onPointerLeave={() => setControls?.((c) => ({ ...c, left: false }))}
                  onPointerCancel={() => setControls?.((c) => ({ ...c, left: false }))}
                  className="w-12 h-12 rounded-2xl bg-slate-900/90 active:bg-sky-400 active:text-slate-950 border border-slate-700 font-bold text-base touch-none select-none shadow-lg"
                >
                  ◀
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setControls?.((c) => ({ ...c, right: true }));
                  }}
                  onPointerUp={() => setControls?.((c) => ({ ...c, right: false }))}
                  onPointerLeave={() => setControls?.((c) => ({ ...c, right: false }))}
                  onPointerCancel={() => setControls?.((c) => ({ ...c, right: false }))}
                  className="w-12 h-12 rounded-2xl bg-slate-900/90 active:bg-sky-400 active:text-slate-950 border border-slate-700 font-bold text-base touch-none select-none shadow-lg"
                >
                  ▶
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => onCycleControlMode?.()}
              className="px-2.5 py-2 rounded-xl bg-slate-900/90 border border-white/15 text-[10px] font-bold text-slate-200 cursor-pointer"
            >
              {controlMode === 'arrows' ? 'Arrows' : 'Tilt'}
            </button>
          </div>

      <div className="fixed bottom-20 right-4 z-30 flex gap-2 pointer-events-auto">
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                setControls?.((c) => ({ ...c, rev: true, backward: true }));
              }}
              onPointerUp={() => setControls?.((c) => ({ ...c, rev: false, backward: false }))}
              onPointerLeave={() => setControls?.((c) => ({ ...c, rev: false, backward: false }))}
              onPointerCancel={() => setControls?.((c) => ({ ...c, rev: false, backward: false }))}
              className="w-12 h-12 rounded-2xl bg-rose-600/90 active:bg-rose-500 font-bold text-xs touch-none select-none shadow-lg"
            >
              REV
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                setControls?.((c) => ({ ...c, gas: true, forward: true }));
              }}
              onPointerUp={() => setControls?.((c) => ({ ...c, gas: false, forward: false }))}
              onPointerLeave={() => setControls?.((c) => ({ ...c, gas: false, forward: false }))}
              onPointerCancel={() => setControls?.((c) => ({ ...c, gas: false, forward: false }))}
              className="w-12 h-12 rounded-2xl bg-emerald-600/90 active:bg-emerald-500 font-bold text-xs touch-none select-none shadow-lg"
            >
              GAS
            </button>
          </div>
        </>
      )}

{/* DESTINATION ACTION BUTTON WHEN INSIDE A LANDMARK RING */}
      {!isAtHome && activeZone && activeZone !== 'none' && (
        <div
          className={`fixed right-3 z-30 pointer-events-auto ${
            travelMode === 'drive' ? 'bottom-48' : 'bottom-32'
          }`}
        >
          <button
            type="button"
            onClick={() => onOpenZone?.(activeZone)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-extrabold shadow-xl cursor-pointer"
          >
            <span>
              {activeZone === 'tycoon' && '🏢 Enter Company HQ (Make Money)'}
              {activeZone === 'bank' && '🏦 Enter Eko Bank (Vault & Cash)'}
              {activeZone === 'market' && '🛍️ Enter Market (Hustle & Sell)'}
              {activeZone === 'car_park' && '🚗 Enter Motor Park (Dispatch)'}
              {activeZone === 'game_spot' && '🎮 Enter Arcade (Play & Earn)'}
              {activeZone === 'hotel' && '🏨 Enter VI Grand Hotel (VIP Gig)'}
              {activeZone === 'resort' && '🏖️ Enter Lekki Resort (Beach Gig)'}
              {activeZone === 'club' && '🎶 Enter Eko Vibes Club (Night Gig)'}
              {activeZone === 'mosque' && '🕌 Visit Central Mosque'}
              {activeZone === 'church' && '⛪ Visit Grace Cathedral'}
              {activeZone === 'house_yaba_bungalow' && '🏡 Courtyard Villa'}
              {activeZone === 'house_ikeja_duplex' && '🏡 Terrace Duplex'}
              {activeZone === 'house_banana_villa' && '🏡 Sky Residence'}
              {![
                'tycoon',
                'bank',
                'market',
                'car_park',
                'game_spot',
                'hotel',
                'resort',
                'club',
                'mosque',
                'church',
              'house_yaba_bungalow',
              'house_ikeja_duplex',
              'house_banana_villa',
            ].includes(activeZone) && `📍 Enter ${activeZone.replaceAll('_', ' ')}`}
            </span>
          </button>
        </div>
      )}
{isAtHome && (RANKED_HOME_INTERIORS[activeHomeId]?.props?.length > 0) && (
        <div className="fixed bottom-44 left-3 right-3 z-30 flex flex-wrap justify-end gap-1.5 pointer-events-none">
          {RANKED_HOME_INTERIORS[activeHomeId].props.map((prop) => {
            const active = activeHomeActivity === prop.id;
            return (
              <button
                key={prop.id}
                type="button"
                onClick={() => onInteractHomeProp?.(prop)}
                className={`pointer-events-auto flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-extrabold shadow-lg transition cursor-pointer ${
                  active
                    ? 'bg-amber-300 text-slate-950 ring-2 ring-white'
                    : 'bg-slate-900/90 hover:bg-slate-800 text-amber-200 border border-amber-300/25'
                }`}
              >
                <span>{prop.name}</span>
                <span className="text-[10px] opacity-80">+₦{(prop.rewardCash / 1000).toFixed(1)}k</span>
              </button>
            );
          })}
        </div>
      )}
      {/* INTERACTIVE HOME LIVING FURNITURE ACTIONS */}
      {isAtHome && ownedFurniture.length > 0 && (
        <div className="fixed bottom-32 left-32 right-3 z-30 flex flex-wrap justify-end gap-1.5 pointer-events-none">
          {HOME_FURNITURE_ITEMS.filter((f) => ownedFurniture.includes(f.id)).map((item) => {
            const active = activeHomeActivity === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onUseFurniture?.(item)}
                className={`pointer-events-auto flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-extrabold shadow-lg transition cursor-pointer ${
                  active
                    ? 'bg-emerald-400 text-slate-950 ring-2 ring-white'
                    : 'bg-slate-950/90 hover:bg-slate-900 text-purple-100 border border-white/15'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>{item.actionLabel}</span>
                <span className="text-[10px] opacity-80">+₦{(item.rewardCash / 1000).toFixed(1)}k</span>
              </button>
            );
          })}
        </div>
      )}

      {/* HOME / GO OUT ACTION PILLS */}
      <div
        className={`fixed right-3 z-30 flex items-center gap-1.5 pointer-events-auto ${
          travelMode === 'drive' && !isAtHome ? 'bottom-36' : 'bottom-20'
        }`}
      >
        {isAtHome ? (
          <>
            <button
              type="button"
              onClick={() => onToggleHome?.(false, 'walk')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-purple-200 hover:bg-purple-100 text-slate-950 text-xs font-extrabold shadow-xl cursor-pointer"
            >
              <Footprints className="w-3.5 h-3.5" /> Go Out (Leg)
            </button>
            <button
              type="button"
              onClick={() => onToggleHome?.(false, 'drive')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold shadow-xl cursor-pointer"
            >
              <Car className="w-3.5 h-3.5" /> Go Out (Car)
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() =>
                onChangeTravelMode?.(travelMode === 'walk' ? 'drive' : 'walk')
              }
              className="flex items-center gap-1 px-3 py-2 rounded-full bg-slate-900/90 border border-white/15 text-xs font-bold text-white shadow-lg cursor-pointer"
            >
              {travelMode === 'walk' ? (
                <Car className="w-3.5 h-3.5" />
              ) : (
                <Footprints className="w-3.5 h-3.5" />
              )}
              {travelMode === 'walk' ? 'Car' : 'Leg'}
            </button>
            <button
              type="button"
              onClick={() => onToggleHome?.(true, 'walk')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-purple-200 hover:bg-purple-100 text-slate-950 text-xs font-extrabold shadow-xl cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" /> Home
            </button>
          </>
        )}
      </div>

      {/* CLEAN BOTTOM DOCK WITH ONLY THE PHONE ICON */}
      <div className="fixed bottom-3 left-3 right-3 z-30 flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto px-3 py-1.5 rounded-full bg-slate-950/85 border border-white/10 text-xs font-bold text-slate-200 shadow-lg">
          {isAtHome ? `🏡 ${playerName} • Home` : `📍 ${playerName} • Lagos`}
        </div>

        <button
          type="button"
          onClick={() => setPhoneOpen((prev) => !prev)}
          className="pointer-events-auto w-12 h-12 rounded-2xl bg-slate-950/95 hover:bg-slate-900 border-2 border-purple-300/60 flex items-center justify-center text-purple-200 shadow-2xl cursor-pointer"
          title="Open Phone"
        >
          <Smartphone className="w-5 h-5" />
        </button>
      </div>

      {/* REALISTIC PHONE FRAME */}
      {phoneOpen && (
        <div className="fixed bottom-20 right-3 z-40 w-72 sm:w-80 rounded-[2.4rem] bg-slate-950 border-[5px] border-slate-800 ring-1 ring-white/15 shadow-2xl overflow-hidden text-slate-100">
          <div className="pt-2 pb-2.5 px-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[11px]">
            <span className="font-extrabold text-purple-200">EkoPhone • {playerName}</span>
            <div className="w-12 h-1.5 rounded-full bg-slate-700" />
            <button
              type="button"
              onClick={() => setPhoneOpen(false)}
              className="p-1 rounded-full hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-3.5 h-72 overflow-y-auto space-y-2.5 text-xs">
            {phoneApp === 'house' && (
              <>
                <p className="font-extrabold text-purple-200 flex items-center gap-1.5">
                  <Home className="w-3.5 h-3.5" /> Houses & Compound
                </p>
                {LAGOS_HOUSES.map((house) => {
                  const owner = ownedHouses[house.id];
                  return (
                    <div
                      key={house.id}
                      className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                    >
<div>
                        <p className="font-bold">{house.name}</p>
                        <p className="text-[10px] text-slate-400">
                          {house.district} • ₦{house.price.toLocaleString()} ({formatCompact(house.price)})
                        </p>
                      </div>
             {owner ? (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectActiveHome?.(house.id);
                            onToggleHome?.(true, 'walk');
                            setPhoneOpen(false);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                            activeHomeId === house.id
                              ? 'bg-emerald-400 text-slate-950'
                              : 'bg-emerald-950 text-emerald-300 hover:bg-emerald-900'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {activeHomeId === house.id ? 'Active' : 'Move In'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={cash < house.price}
                          onClick={() => onBuyHouse?.(house)}
                          className={`px-2.5 py-1 rounded-lg font-extrabold text-[10px] ${
                            cash >= house.price
                              ? 'bg-purple-200 text-slate-950 cursor-pointer'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {cash >= house.price ? 'Buy' : 'Need Cash'}
                        </button>
                      )}
                    </div>
                  );
                })}

                <p className="font-extrabold text-amber-300 pt-1 flex items-center gap-1.5">
                  <Armchair className="w-3.5 h-3.5" /> Furniture & Living Items
                </p>
                {HOME_FURNITURE_ITEMS.map((item) => {
                  const hasItem = ownedFurniture.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-[10px] text-slate-400">
                          {item.actionLabel} • ₦{item.price.toLocaleString()}
                        </p>
                      </div>
                      {hasItem ? (
                        <button
                          type="button"
                          onClick={() => {
                            onToggleHome?.(true, 'walk');
                            onUseFurniture?.(item);
                            setPhoneOpen(false);
                          }}
                          className="px-2 py-1 rounded-lg bg-emerald-950 text-emerald-300 text-[10px] font-bold cursor-pointer"
                        >
                          Use
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onBuyFurniture?.(item)}
                          className="px-2 py-1 rounded-lg bg-amber-400 text-slate-950 font-bold text-[10px] cursor-pointer"
                        >
                          Buy
                        </button>
                      )}
                    </div>
                  );
                })}

                <p className="text-[10px] text-slate-400 pt-1">
                  Cars Parked in Yard: <strong className="text-white">{ownedCars.length}</strong>
                </p>
              </>
            )}

            {phoneApp === 'company' && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => onCollectProfit?.()}
                  className="w-full py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold cursor-pointer"
                >
                  Collect Profit: ₦{uncollectedProfit.toLocaleString()}
                </button>
                <div className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-bold">Yaba Suya & Logistics</p>
                    <p className="text-[10px] text-slate-400">Lv.{suyaLevel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpgradeCompany?.('suya', suyaLevel * 10000)}
                    className="px-2.5 py-1.5 rounded-xl bg-orange-500 text-slate-950 font-bold text-[10px] cursor-pointer"
                  >
                    Up ₦{(suyaLevel * 10000).toLocaleString()}
                  </button>
                </div>
                <div className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-bold">Gidi Dispatch Fleet</p>
                    <p className="text-[10px] text-slate-400">Lv.{logisticsLevel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpgradeCompany?.('logistics', (logisticsLevel + 1) * 25000)}
                    className="px-2.5 py-1.5 rounded-xl bg-orange-500 text-slate-950 font-bold text-[10px] cursor-pointer"
                  >
                    Up ₦{((logisticsLevel + 1) * 25000).toLocaleString()}
                  </button>
                </div>
              </div>
            )}

            {phoneApp === 'bank' && (
              <div className="space-y-2.5">
                <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">Cash</p>
                  <p className="text-base font-extrabold text-emerald-400">₦{cash.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Vault</p>
                  <p className="text-base font-extrabold text-sky-400">₦{vault.toLocaleString()}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onTransferVault?.('deposit', 10000)}
                    className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold cursor-pointer"
                  >
                    Save ₦10k
                  </button>
                  <button
                    type="button"
                    onClick={() => onTransferVault?.('withdraw', 10000)}
                    className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold cursor-pointer"
                  >
                    Take ₦10k
                  </button>
                </div>
              </div>
            )}

            {phoneApp === 'map' && (
              <div className="space-y-1.5">
                <p className="font-bold text-sky-300">Tap a place to draw route line:</p>
                {allPlaces.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => {
                      onToggleHome?.(false, travelMode);
                      onSelectNavTarget?.(place);
                      setMapExpanded(true);
                    }}
                    className="w-full text-left p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center justify-between cursor-pointer"
                  >
                    <span className="font-semibold">{place.name}</span>
                    <span className="text-[10px] text-sky-400">Route</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-4 border-t border-slate-800 bg-slate-900 p-1.5 gap-1">
            <button
              type="button"
              onClick={() => setPhoneApp('house')}
              className={`flex flex-col items-center py-1 rounded-xl text-[10px] font-bold cursor-pointer ${
                phoneApp === 'house' ? 'bg-purple-200 text-slate-950' : 'text-slate-400'
              }`}
            >
              <Building2 className="w-4 h-4 mb-0.5" />
              House
            </button>
            <button
              type="button"
              onClick={() => setPhoneApp('company')}
              className={`flex flex-col items-center py-1 rounded-xl text-[10px] font-bold cursor-pointer ${
                phoneApp === 'company' ? 'bg-purple-200 text-slate-950' : 'text-slate-400'
              }`}
            >
              <Briefcase className="w-4 h-4 mb-0.5" />
              Company
            </button>
            <button
              type="button"
              onClick={() => setPhoneApp('bank')}
              className={`flex flex-col items-center py-1 rounded-xl text-[10px] font-bold cursor-pointer ${
                phoneApp === 'bank' ? 'bg-purple-200 text-slate-950' : 'text-slate-400'
              }`}
            >
              <Wallet className="w-4 h-4 mb-0.5" />
              Bank
            </button>
            <button
              type="button"
              onClick={() => setPhoneApp('map')}
              className={`flex flex-col items-center py-1 rounded-xl text-[10px] font-bold cursor-pointer ${
                phoneApp === 'map' ? 'bg-purple-200 text-slate-950' : 'text-slate-400'
              }`}
            >
              <MapPin className="w-4 h-4 mb-0.5" />
              Map
            </button>
          </div>
        </div>
      )}
    </>
  );
}
