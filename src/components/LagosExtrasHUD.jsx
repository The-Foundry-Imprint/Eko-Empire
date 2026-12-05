'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Landmark,
  Home,
  Smartphone,
  Wallet,
  Swords,
  Flame,
  X,
  CheckCircle2,
} from 'lucide-react';
import { LAGOS_LANDMARKS, LAGOS_HOUSES } from './CityCanvas';

const MAP_BOUND = 66;

function toMapPercent(coord) {
  const clamped = Math.max(-MAP_BOUND, Math.min(MAP_BOUND, coord));
  return ((clamped + MAP_BOUND) / (MAP_BOUND * 2)) * 100;
}

export function LagosExtrasHUD({
  playerName = 'Chief_191',
  playerPos = { x: 0, z: 6, rotY: 0 },
  otherPlayers = {},
  cash = 50000,
  vault = 20000,
  onTransferVault,
  ownedHouses = {},
  onBuyHouse,
  activeZone = 'none',
  onCloseZone,
}) {
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [activeApp, setActiveApp] = useState('maps'); // 'maps' | 'bank' | 'homes' | 'hub'
  const [statusMsg, setStatusMsg] = useState('');

  const selectedHouse = LAGOS_HOUSES.find((h) => h.id === activeZone);
  const houseOwner = selectedHouse ? ownedHouses[selectedHouse.id] : null;

  const notify = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 2800);
  };

  const handlePurchase = (house) => {
    if (ownedHouses[house.id]) {
      notify(`${house.name} is already owned by ${ownedHouses[house.id]}.`);
      return;
    }
    if (cash < house.price) {
      notify(`Need ₦${house.price.toLocaleString()} cash to buy ${house.name}.`);
      return;
    }
    onBuyHouse?.(house);
    notify(`You now own ${house.name}!`);
  };

  return (
    <>
      {/* TOP-RIGHT ROAD MAP + PHONE LAUNCHER */}
      <div className="fixed top-3 right-3 z-30 flex flex-col items-end gap-2 pointer-events-none">
        <div className="w-40 h-40 sm:w-52 sm:h-52 rounded-2xl bg-slate-950/85 border border-slate-700/80 shadow-xl backdrop-blur-md relative overflow-hidden pointer-events-auto">
          {/* Map Header */}
          <div className="px-2.5 py-1 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-[10px] font-semibold text-slate-300">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-emerald-400" /> EKO ROAD MAP
            </span>
            <span className="text-slate-400">
              {Math.round(playerPos.x)}, {Math.round(playerPos.z)}
            </span>
          </div>

          {/* Road Network & Lagoon */}
          <div className="relative w-full h-[calc(100%-24px)] bg-[#1e293b]">
            {/* Lagoon strip at bottom */}
            <div className="absolute inset-x-0 bottom-0 h-[14%] bg-sky-900/75 border-t border-sky-500/30" />
            {/* North-South Main Avenue */}
            <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-2.5 bg-slate-700/90 border-x border-amber-300/25" />
            {/* East-West Main Avenue */}
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-2.5 bg-slate-700/90 border-y border-amber-300/25" />

            {/* Landmarks */}
            {LAGOS_LANDMARKS.map((lm) => (
              <div
                key={lm.id}
                title={`${lm.category}: ${lm.name}`}
                style={{
                  left: `${toMapPercent(lm.pos[0])}%`,
                  top: `${toMapPercent(lm.pos[2])}%`,
                  backgroundColor: lm.color,
                }}
                className="w-2 h-2 rounded-sm -translate-x-1/2 -translate-y-1/2 absolute opacity-90"
              />
            ))}

            {/* Buyable Houses */}
            {LAGOS_HOUSES.map((h) => {
              const isOwned = Boolean(ownedHouses[h.id]);
              return (
                <div
                  key={h.id}
                  title={`${h.name} (${isOwned ? 'Owned' : `₦${h.price.toLocaleString()}`})`}
                  style={{
                    left: `${toMapPercent(h.pos[0])}%`,
                    top: `${toMapPercent(h.pos[2])}%`,
                  }}
                  className={`w-2.5 h-2.5 rounded-full -translate-x-1/2 -translate-y-1/2 absolute border ${
                    isOwned
                      ? 'bg-emerald-400 border-white'
                      : 'bg-amber-300 border-slate-950'
                  }`}
                />
              );
            })}

            {/* Other Multiplayer Players */}
            {Object.values(otherPlayers).map((p) => (
              <div
                key={p.name}
                title={p.name}
                style={{
                  left: `${toMapPercent(p.x)}%`,
                  top: `${toMapPercent(p.z)}%`,
                }}
                className="w-2 h-2 rounded-full bg-cyan-400 ring-2 ring-cyan-400/40 -translate-x-1/2 -translate-y-1/2 absolute"
              />
            ))}

            {/* Local Player Marker */}
            <div
              style={{
                left: `${toMapPercent(playerPos.x)}%`,
                top: `${toMapPercent(playerPos.z)}%`,
                transform: `translate(-50%, -50%) rotate(${-(playerPos.rotY || 0)}rad)`,
              }}
              className="w-3 h-3 rounded-full bg-yellow-400 border-2 border-white shadow-md z-10 absolute"
            />
          </div>
        </div>

        {/* Virtual Phone Toggle Button */}
        <button
          type="button"
          onClick={() => setPhoneOpen((prev) => !prev)}
          className="pointer-events-auto flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-100 shadow-lg cursor-pointer"
        >
          <Smartphone className="w-4 h-4 text-sky-400" />
          {phoneOpen ? 'Hide Phone' : 'Eko Phone'}
        </button>

        {statusMsg && (
          <div className="pointer-events-auto max-w-[220px] px-3 py-1.5 rounded-xl bg-emerald-950/95 border border-emerald-500/50 text-[11px] text-emerald-200 shadow-lg">
            {statusMsg}
          </div>
        )}
      </div>

      {/* DRIVE-IN HOUSE PURCHASE MODAL WHEN ENTERING A HOUSE ZONE */}
      {selectedHouse && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 w-full max-w-sm shadow-2xl text-slate-100">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">
                  {selectedHouse.district}
                </p>
                <h3 className="text-lg font-extrabold">{selectedHouse.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => onCloseZone?.()}
                className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-300 mb-4">
              Price:{' '}
              <span className="font-bold text-amber-300">
                ₦{selectedHouse.price.toLocaleString()}
              </span>
            </p>

            {houseOwner ? (
              <div className="flex items-center gap-2 p-3 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-200 mb-4">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Owned by <strong>{houseOwner}</strong>
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handlePurchase(selectedHouse)}
                className="w-full py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition cursor-pointer"
              >
                Buy House (₦{selectedHouse.price.toLocaleString()})
              </button>
            )}
          </div>
        </div>
      )}

      {/* VIRTUAL SMARTPHONE OVERLAY */}
      {phoneOpen && (
        <div className="fixed bottom-20 right-3 z-40 w-72 sm:w-80 rounded-[2rem] bg-slate-950 border-2 border-slate-700 shadow-2xl overflow-hidden text-slate-100">
          {/* Top Speaker / Status Bar */}
          <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
            <span className="font-bold text-sky-400">EkoOS • {playerName}</span>
            <button
              type="button"
              onClick={() => setPhoneOpen(false)}
              className="p-1 rounded-full hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* App Body */}
          <div className="p-3.5 max-h-80 overflow-y-auto space-y-2.5 text-xs">
            {activeApp === 'maps' && (
              <>
                <p className="font-bold text-slate-300">Lagos Locations & Houses</p>
                {LAGOS_LANDMARKS.map((lm) => (
                  <div
                    key={lm.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800"
                  >
                    <div>
                      <p className="font-semibold text-slate-100">{lm.name}</p>
                      <p className="text-[10px] text-slate-400">{lm.category}</p>
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {lm.pos[0]}, {lm.pos[2]}
                    </span>
                  </div>
                ))}
              </>
            )}

            {activeApp === 'bank' && (
              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                  <p className="text-[11px] text-slate-400">Cash on Hand</p>
                  <p className="text-base font-extrabold text-emerald-400">
                    ₦{cash.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-slate-400 pt-1">Safe Vault</p>
                  <p className="text-base font-extrabold text-amber-300">
                    ₦{vault.toLocaleString()}
                  </p>
                </div>
                {onTransferVault && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onTransferVault('deposit', 10000)}
                      className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold cursor-pointer"
                    >
                      + Vault ₦10k
                    </button>
                    <button
                      type="button"
                      onClick={() => onTransferVault('withdraw', 10000)}
                      className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold cursor-pointer"
                    >
                      - Vault ₦10k
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeApp === 'homes' && (
              <div className="space-y-2">
                <p className="font-bold text-slate-300">Real Estate Market</p>
                {LAGOS_HOUSES.map((house) => {
                  const owner = ownedHouses[house.id];
                  return (
                    <div
                      key={house.id}
                      className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold text-slate-100">{house.name}</p>
                        <p className="text-[10px] text-slate-400">
                          {house.district} • ₦{house.price.toLocaleString()}
                        </p>
                      </div>
                      {owner ? (
                        <span className="px-2 py-1 rounded-lg bg-emerald-950 text-emerald-300 text-[10px] font-bold">
                          {owner === playerName ? 'Owned' : owner}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handlePurchase(house)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold text-[10px] cursor-pointer"
                        >
                          Buy
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeApp === 'hub' && (
              <div className="space-y-2">
                <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
                  <p className="font-bold text-orange-400 flex items-center gap-1.5">
                    <Flame className="w-4 h-4" /> Empire & Duels
                  </p>
                  <p className="text-[11px] text-slate-300 mt-1">
                    Owned Houses:{' '}
                    <strong>
                      {
                        Object.values(ownedHouses).filter((owner) => owner === playerName)
                          .length
                      }{' '}
                      / {LAGOS_HOUSES.length}
                    </strong>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Drive into any colored house ring in Lagos to buy property or check ownership.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Phone Dock */}
          <div className="grid grid-cols-4 border-t border-slate-800 bg-slate-900/95 p-1.5 gap-1">
            <button
              type="button"
              onClick={() => setActiveApp('maps')}
              className={`flex flex-col items-center py-1.5 rounded-xl text-[10px] font-semibold cursor-pointer ${
                activeApp === 'maps' ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400'
              }`}
            >
              <MapPin className="w-4 h-4 mb-0.5" />
              Maps
            </button>
            <button
              type="button"
              onClick={() => setActiveApp('bank')}
              className={`flex flex-col items-center py-1.5 rounded-xl text-[10px] font-semibold cursor-pointer ${
                activeApp === 'bank' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400'
              }`}
            >
              <Wallet className="w-4 h-4 mb-0.5" />
              Bank
            </button>
            <button
              type="button"
              onClick={() => setActiveApp('homes')}
              className={`flex flex-col items-center py-1.5 rounded-xl text-[10px] font-semibold cursor-pointer ${
                activeApp === 'homes' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'
              }`}
            >
              <Home className="w-4 h-4 mb-0.5" />
              Homes
            </button>
            <button
              type="button"
              onClick={() => setActiveApp('hub')}
              className={`flex flex-col items-center py-1.5 rounded-xl text-[10px] font-semibold cursor-pointer ${
                activeApp === 'hub' ? 'bg-rose-500/20 text-rose-300' : 'text-slate-400'
              }`}
            >
              <Swords className="w-4 h-4 mb-0.5" />
              Hub
            </button>
          </div>
        </div>
      )}
    </>
  );
}
