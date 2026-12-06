'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  MapPin,
  Home,
  Armchair,
  Map,
  Smartphone,
  Briefcase,
  Plus,
  ChevronDown,
  Wallet,
  Building2,
  X,
  CheckCircle2,
  Sun,
  Target,
  Compass,
  MoveHorizontal,
} from 'lucide-react';
import { LAGOS_LANDMARKS, LAGOS_HOUSES } from './CityCanvas';

function formatCompactNaira(amount) {
  if (amount >= 1_000_000) return `₦${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `₦${Math.round(amount / 1_000)}k`;
  return `₦${amount.toLocaleString()}`;
}

function VirtualAnalogStick({ onMove }) {
  const baseRef = useRef(null);
  const knobRef = useRef(null);
  const draggingRef = useRef(false);

  const resetStick = () => {
    draggingRef.current = false;
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate(0px, 0px)';
    }
    onMove({ forward: false, backward: false, left: false, right: false });
  };

  const updateStick = (clientX, clientY) => {
    const rect = baseRef.current?.getBoundingClientRect();
    if (!rect) return;

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.34;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    if (knobRef.current) {
      knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    const deadzone = 10;
    onMove({
      forward: dy < -deadzone,
      backward: dy > deadzone,
      left: dx < -deadzone,
      right: dx > deadzone,
    });
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        draggingRef.current = true;
        updateStick(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateStick(e.clientX, e.clientY);
      }}
      onPointerUp={resetStick}
      onPointerCancel={resetStick}
      className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-950/55 border-2 border-white/45 backdrop-blur-sm flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing shadow-xl"
    >
      <div
        ref={knobRef}
        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-slate-950/90 border border-white/30 shadow-md pointer-events-none transition-transform duration-75"
      />
    </div>
  );
}

export function EkoSocialHUD({
  playerName = 'Chief_Eko',
  cash = 50000,
  vault = 20000,
  onOpenStore,
  onOpenZone,
  activeZone = 'none',
  ownedHouses = {},
  onBuyHouse,
  onTransferVault,
  onWorkShift,
  travelMode = 'drive',
  onChangeTravelMode,
  controlMode = 'arrows',
  onSelectControlMode,
  tiltEnabled = false,
  controls,
  setControls,
  activeTab = 'home',
  onSelectTab,
}) {
  const [clockText, setClockText] = useState('4:06 PM');
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phoneApp, setPhoneApp] = useState('where'); // 'where' | 'homes' | 'bank'
  const [gigsOpen, setGigsOpen] = useState(false);
  const [whereOpen, setWhereOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const currentHouse = LAGOS_HOUSES.find((h) => h.id === activeZone);
  const currentHouseOwner = currentHouse ? ownedHouses[currentHouse.id] : null;

  return (
    <>
      {/* TOP BAR: Clean spacing across Left, Center, Right */}
      <div className="fixed top-3 left-3 right-3 z-30 flex items-start justify-between gap-2 pointer-events-none">
        {/* Left Stack: Clock + Home/Where To Pills */}
        <div className="flex flex-col gap-2 pointer-events-auto">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/85 border border-white/10 backdrop-blur-md text-xs font-bold text-slate-100 shadow-lg w-fit">
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <span>{clockText}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onSelectTab?.('home');
                setWhereOpen(false);
              }}
              className="w-9 h-9 rounded-full bg-slate-950/85 hover:bg-slate-900 border border-white/10 backdrop-blur-md flex items-center justify-center text-slate-100 shadow-lg cursor-pointer"
              title="My Home"
            >
              <Home className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setWhereOpen((prev) => !prev)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-950/85 hover:bg-slate-900 border border-white/10 backdrop-blur-md text-xs font-bold text-slate-100 shadow-lg cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>Where to?</span>
            </button>
          </div>
        </div>

        {/* Center Notification / Side Gig Dropdown Pill */}
        <div className="pointer-events-auto relative mt-0.5">
          <button
            type="button"
            onClick={() => setGigsOpen((prev) => !prev)}
            className="relative px-3.5 py-1.5 rounded-full bg-slate-950/85 hover:bg-slate-900 border border-white/10 backdrop-blur-md text-xs font-bold text-slate-100 shadow-lg flex items-center gap-1 cursor-pointer"
          >
            <ChevronDown className="w-3.5 h-3.5" />
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-purple-200 text-slate-950 text-[10px] font-black flex items-center justify-center">
              3
            </span>
          </button>
        </div>

        {/* Right Balance Pill (₦ + Plus Button) */}
        <div className="pointer-events-auto flex items-center gap-2 pl-3.5 pr-1.5 py-1 rounded-full bg-slate-950/85 border border-white/10 backdrop-blur-md shadow-lg">
          <span className="text-xs sm:text-sm font-extrabold text-white">
            {formatCompactNaira(cash)}
          </span>
          <button
            type="button"
            onClick={() => onOpenStore?.()}
            className="w-7 h-7 rounded-full bg-purple-200 hover:bg-purple-100 text-slate-950 flex items-center justify-center font-black transition cursor-pointer"
            title="Top Up Cash & Gems"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TOAST FEEDBACK */}
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-full bg-slate-950/95 border border-purple-300/40 text-xs font-bold text-purple-100 shadow-xl">
          {toast}
        </div>
      )}

      {/* SIDE GIGS & EVENTS POPOVER */}
      {gigsOpen && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 w-[90vw] max-w-xs z-40 rounded-3xl bg-slate-950/95 border border-white/15 p-4 shadow-2xl backdrop-blur-md text-slate-100">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-purple-200 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-rose-400" /> Active Gigs (1/3)
            </span>
            <button
              type="button"
              onClick={() => setGigsOpen(false)}
              className="p-1 rounded-full bg-slate-800 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-between gap-2">
              <div>
                <p className="font-bold text-white">Side Gig • Dispatch Run</p>
                <p className="text-[11px] text-slate-400">Any gig around town • ₦12k</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onWorkShift?.(12000);
                  flash('Completed Side Gig! +₦12,000');
                  setGigsOpen(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-extrabold text-white cursor-pointer"
              >
                Go
              </button>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900 border border-white/10">
              <p className="font-bold text-white">Eko Nights & Lagoon Cruise</p>
              <p className="text-[11px] text-slate-400">
                Drive to VI Grand Hotel or Lekki Resort for VIP bonuses.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* "WHERE TO?" QUICK DIRECTORY POPOVER */}
      {whereOpen && (
        <div className="fixed top-28 left-3 w-72 max-h-64 overflow-y-auto z-40 rounded-3xl bg-slate-950/95 border border-white/15 p-3.5 shadow-2xl backdrop-blur-md text-slate-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-extrabold text-emerald-300">Lagos Destinations</p>
            <button
              type="button"
              onClick={() => setWhereOpen(false)}
              className="p-1 rounded-full bg-slate-800 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-1.5 text-xs">
            {[...LAGOS_HOUSES, ...LAGOS_LANDMARKS].map((place) => (
              <div
                key={place.id}
                className="p-2 rounded-xl bg-slate-900/90 border border-white/5 flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-slate-100">{place.name}</p>
                  <p className="text-[10px] text-slate-400">
                    {place.district || place.category}
                  </p>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  {place.pos[0]}, {place.pos[2]}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WALKING JOYSTICK (Bottom-Left above Dock) */}
      {travelMode === 'walk' && (
        <div className="fixed bottom-20 left-4 z-30 pointer-events-auto">
          <VirtualAnalogStick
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

      {/* DRIVING CONTROLS (Bottom-Left Steering + Bottom-Right REV/GAS when in Drive Mode) */}
      {travelMode === 'drive' && (
        <>
          <div className="fixed bottom-20 left-4 z-30 flex items-end gap-2 pointer-events-auto">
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
                  className="w-12 h-12 sm:w-14 sm:h-14 bg-slate-900/90 active:bg-sky-500 active:text-slate-950 border border-slate-700 rounded-2xl font-bold text-lg touch-none select-none shadow-lg"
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
                  className="w-12 h-12 sm:w-14 sm:h-14 bg-slate-900/90 active:bg-sky-500 active:text-slate-950 border border-slate-700 rounded-2xl font-bold text-lg touch-none select-none shadow-lg"
                >
                  ▶
                </button>
              </>
            )}

            {controlMode === 'tilt' && (
              <div className="bg-slate-900/90 border border-emerald-500/50 px-3 py-2 rounded-2xl text-xs shadow-lg">
                <p className="font-bold text-emerald-400">Tilt Steering</p>
                <p className="text-[11px] text-slate-300">
                  {tiltEnabled ? 'Tilt left/right' : 'Enable motion sensors'}
                </p>
              </div>
            )}
          </div>

          <div className="fixed bottom-20 right-4 z-30 flex flex-col items-end gap-2 pointer-events-auto">
            <div className="flex gap-2">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setControls?.((prev) => ({ ...prev, rev: true, backward: true }));
                }}
                onPointerUp={() =>
                  setControls?.((prev) => ({ ...prev, rev: false, backward: false }))
                }
                onPointerLeave={() =>
                  setControls?.((prev) => ({ ...prev, rev: false, backward: false }))
                }
                onPointerCancel={() =>
                  setControls?.((prev) => ({ ...prev, rev: false, backward: false }))
                }
                className="w-12 h-12 sm:w-14 sm:h-14 bg-rose-600/90 active:bg-rose-500 rounded-2xl font-bold text-xs touch-none select-none shadow-lg"
              >
                REV
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setControls?.((prev) => ({ ...prev, gas: true, forward: true }));
                }}
                onPointerUp={() =>
                  setControls?.((prev) => ({ ...prev, gas: false, forward: false }))
                }
                onPointerLeave={() =>
                  setControls?.((prev) => ({ ...prev, gas: false, forward: false }))
                }
                onPointerCancel={() =>
                  setControls?.((prev) => ({ ...prev, gas: false, forward: false }))
                }
                className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-600/90 active:bg-emerald-500 rounded-2xl font-bold text-xs touch-none select-none shadow-lg"
              >
                GAS
              </button>
            </div>
          </div>
        </>
      )}

      {/* CONTEXTUAL ACTION STACK (Right side above Dock, shifted up in Drive mode so REV/GAS stay clear) */}
      <div
        className={`fixed right-3 z-30 flex flex-col items-end gap-2 pointer-events-none ${
          travelMode === 'drive' ? 'bottom-36' : 'bottom-20'
        }`}
      >
        <button
          type="button"
          onClick={() =>
            onChangeTravelMode?.(travelMode === 'walk' ? 'drive' : 'walk')
          }
          className="pointer-events-auto px-3.5 py-2 rounded-full bg-slate-950/90 hover:bg-slate-900 border border-white/15 text-xs font-extrabold text-white shadow-xl cursor-pointer"
        >
          {travelMode === 'walk' ? '🚗 Drive Mode' : '🚶 Walk Mode'}
        </button>

        {travelMode === 'drive' && onSelectControlMode && (
          <div className="pointer-events-auto flex items-center bg-slate-950/90 border border-white/10 rounded-full p-1 text-[10px] font-bold shadow-lg">
            <button
              type="button"
              onClick={() => onSelectControlMode('arrows')}
              className={`px-2.5 py-1 rounded-full flex items-center gap-1 cursor-pointer ${
                controlMode === 'arrows' ? 'bg-sky-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              <MoveHorizontal className="w-3 h-3" /> Arrows
            </button>
            <button
              type="button"
              onClick={() => onSelectControlMode('tilt')}
              className={`px-2.5 py-1 rounded-full flex items-center gap-1 cursor-pointer ${
                controlMode === 'tilt' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              <Compass className="w-3 h-3" /> Tilt
            </button>
          </div>
        )}

        {currentHouse && (
          <button
            type="button"
            onClick={() => {
              if (currentHouseOwner === playerName) {
                onSelectTab?.('build');
              } else if (!currentHouseOwner) {
                onBuyHouse?.(currentHouse);
              } else {
                flash(`Owned by ${currentHouseOwner}`);
              }
            }}
            className="pointer-events-auto flex items-center gap-1.5 px-4 py-2 rounded-full bg-purple-200 hover:bg-purple-100 text-slate-950 text-xs font-extrabold shadow-xl cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>
              {currentHouseOwner === playerName
                ? 'Go inside'
                : currentHouseOwner
                ? `Owned • ${currentHouseOwner}`
                : `Buy • ${formatCompactNaira(currentHouse.price)}`}
            </span>
          </button>
        )}

        <div className="pointer-events-auto flex items-center rounded-full bg-purple-200 text-slate-950 text-xs font-extrabold shadow-xl overflow-hidden">
          <button
            type="button"
            onClick={() => {
              onWorkShift?.(5000);
              flash('Shift completed! +₦5,000');
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 hover:bg-purple-100 cursor-pointer"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Go to work</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenZone?.('car_park')}
            className="px-2.5 py-2 bg-purple-300/80 hover:bg-purple-300 border-l border-slate-950/15 cursor-pointer"
            title="Motor Park & Rides"
          >
            🚗 ₦150
          </button>
        </div>
      </div>

      {/* BOTTOM DOCK: Avatar + [Home | Interior | Map] + Virtual Phone */}
      <div className="fixed bottom-3 left-3 right-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
        <button
          type="button"
          onClick={() => setPhoneOpen(true)}
          className="pointer-events-auto w-11 h-11 rounded-full bg-slate-900 border-2 border-emerald-400 flex items-center justify-center text-xs font-black text-white shadow-lg shrink-0 cursor-pointer"
          title={playerName}
        >
          {playerName.slice(0, 2).toUpperCase()}
        </button>

        <div className="pointer-events-auto flex items-center bg-slate-950/90 border border-white/10 backdrop-blur-md rounded-full p-1 shadow-2xl">
          <button
            type="button"
            onClick={() => onSelectTab?.('home')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              activeTab === 'home'
                ? 'bg-purple-200 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Home className="w-4 h-4" />
            {activeTab === 'home' && <span>Home</span>}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab?.('build')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              activeTab === 'build'
                ? 'bg-purple-200 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Armchair className="w-4 h-4" />
            {activeTab === 'build' && <span>Interior</span>}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab?.('map')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              activeTab === 'map'
                ? 'bg-purple-200 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {activeTab === 'map' && <span>Map</span>}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPhoneOpen((prev) => !prev)}
          className="pointer-events-auto w-11 h-11 rounded-2xl bg-slate-950/90 hover:bg-slate-900 border border-purple-300/40 flex items-center justify-center text-purple-200 shadow-xl shrink-0 cursor-pointer"
          title="Open Eko Phone"
        >
          <Smartphone className="w-5 h-5" />
        </button>
      </div>

      {/* VIRTUAL SMARTPHONE OVERLAY */}
      {phoneOpen && (
        <div className="fixed bottom-20 right-3 z-40 w-72 sm:w-80 rounded-[2rem] bg-slate-950 border-2 border-slate-700 shadow-2xl overflow-hidden text-slate-100">
          <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
            <span className="font-bold text-purple-200">EkoOS • {playerName}</span>
            <button
              type="button"
              onClick={() => setPhoneOpen(false)}
              className="p-1 rounded-full hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 max-h-72 overflow-y-auto space-y-2 text-xs">
            {phoneApp === 'where' && (
              <>
                <p className="font-bold text-slate-300">City Directory</p>
                {LAGOS_LANDMARKS.map((lm) => (
                  <div
                    key={lm.id}
                    className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold">{lm.name}</p>
                      <p className="text-[10px] text-slate-400">{lm.category}</p>
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {lm.pos[0]}, {lm.pos[2]}
                    </span>
                  </div>
                ))}
              </>
            )}

            {phoneApp === 'homes' && (
              <>
                <p className="font-bold text-slate-300">Lagos Homes & Estates</p>
                {LAGOS_HOUSES.map((house) => {
                  const owner = ownedHouses[house.id];
                  return (
                    <div
                      key={house.id}
                      className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold">{house.name}</p>
                        <p className="text-[10px] text-slate-400">
                          {house.district} • ₦{house.price.toLocaleString()}
                        </p>
                      </div>
                      {owner ? (
                        <span className="px-2 py-1 rounded-lg bg-emerald-950 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {owner === playerName ? 'Yours' : owner}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onBuyHouse?.(house)}
                          className="px-2.5 py-1 rounded-lg bg-purple-200 text-slate-950 font-extrabold text-[10px] cursor-pointer"
                        >
                          Buy
                        </button>
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {phoneApp === 'bank' && (
              <div className="space-y-2.5">
                <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">Cash Balance</p>
                  <p className="text-base font-extrabold text-emerald-400">
                    ₦{cash.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1.5">Safe Vault</p>
                  <p className="text-base font-extrabold text-purple-200">
                    ₦{vault.toLocaleString()}
                  </p>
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
                    Withdraw ₦10k
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 border-t border-slate-800 bg-slate-900 p-1.5 gap-1">
            <button
              type="button"
              onClick={() => setPhoneApp('where')}
              className={`flex flex-col items-center py-1 rounded-xl text-[10px] font-bold cursor-pointer ${
                phoneApp === 'where' ? 'bg-purple-200 text-slate-950' : 'text-slate-400'
              }`}
            >
              <MapPin className="w-4 h-4 mb-0.5" />
              Places
            </button>
            <button
              type="button"
              onClick={() => setPhoneApp('homes')}
              className={`flex flex-col items-center py-1 rounded-xl text-[10px] font-bold cursor-pointer ${
                phoneApp === 'homes' ? 'bg-purple-200 text-slate-950' : 'text-slate-400'
              }`}
            >
              <Building2 className="w-4 h-4 mb-0.5" />
              Homes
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
          </div>
        </div>
      )}
    </>
  );
}
