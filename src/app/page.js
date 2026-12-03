'use client';

import React, { useState, useEffect } from 'react';
import { CityCanvas } from '../components/CityCanvas';
import { Flame, Landmark, Swords, Gem, Share2, ArrowUpCircle, Wallet, X } from 'lucide-react';

const TRIVIA_QUESTIONS = [
  {
    q: 'Which Lagos bridge connects Lagos Island to the Mainland via Oworonshoki?',
    options: ['Carter Bridge', 'Third Mainland Bridge', 'Eko Bridge'],
    answer: 1,
  },
  {
    q: 'In Nigerian street slang, what does "Sapa" mean?',
    options: ['Being broke / low on cash', 'Buying a new G-Wagon', 'Traffic on Lekki-Epe'],
    answer: 0,
  },
  {
    q: 'Which Afrobeats superstar released the album "Made in Lagos"?',
    options: ['Burna Boy', 'Davido', 'Wizkid'],
    answer: 2,
  },
];

export default function EkoEmpireGame() {
  const [playerName] = useState(() => `Chief_${Math.floor(100 + Math.random() * 900)}`);
  const [activeZone, setActiveZone] = useState('none');

  const [cash, setCash] = useState(50000);
  const [vault, setVault] = useState(20000);
  const [gems, setGems] = useState(15);

  const [suyaLevel, setSuyaLevel] = useState(1);
  const [logisticsLevel, setLogisticsLevel] = useState(0);
  const [uncollectedProfit, setUncollectedProfit] = useState(0);

  const [duelActive, setDuelActive] = useState(false);
  const [duelTimer, setDuelTimer] = useState(60);
  const [qIndex, setQIndex] = useState(0);
  const [duelScore, setDuelScore] = useState(0);

  const [touchControls, setTouchControls] = useState({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const rate = suyaLevel * 450 + logisticsLevel * 1200;
      setUncollectedProfit((prev) => prev + rate);
    }, 2000);
    return () => clearInterval(interval);
  }, [suyaLevel, logisticsLevel]);

  useEffect(() => {
    if (!duelActive) return;
    if (duelTimer <= 0) {
      setDuelActive(false);
      const reward = duelScore * 2500;
      setCash((c) => c + reward);
      alert(`Time up! You scored ${duelScore} pts and won ₦${reward.toLocaleString()}!`);
      return;
    }
    const t = setTimeout(() => setDuelTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [duelActive, duelTimer, duelScore]);

  const shareWhatsAppDuel = () => {
    const challengeUrl = `${window.location.origin}?duel=${playerName}&score=${duelScore}`;
    const text = encodeURIComponent(
      `🔥 I just scored ${duelScore} in Eko Empire 3D! Beat my score in 60s: ${challengeUrl}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <main className="relative w-full h-screen overflow-hidden select-none font-sans text-white">
      <CityCanvas
        playerName={playerName}
        onEnterZone={(z) => setActiveZone(z)}
        touchControls={touchControls}
      />

      {/* TOP HUD */}
      <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="flex items-center gap-3 bg-slate-900/85 backdrop-blur-md border border-slate-700 px-4 py-2.5 rounded-2xl pointer-events-auto shadow-xl">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Pocket Cash</p>
            <p className="text-lg font-extrabold text-emerald-400">₦{cash.toLocaleString()}</p>
          </div>
          <div className="h-7 w-[1px] bg-slate-700" />
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Safe Vault</p>
            <p className="text-lg font-extrabold text-sky-400">₦{vault.toLocaleString()}</p>
          </div>
          <div className="h-7 w-[1px] bg-slate-700" />
          <button
            onClick={() => setActiveZone('store')}
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-xl transition cursor-pointer"
          >
            <Gem className="w-4 h-4" />
            <span>{gems}</span>
            <span className="text-xs bg-slate-950 text-amber-400 px-1.5 py-0.5 rounded-md">+ BUY</span>
          </button>
        </div>

        <div className="flex gap-2 pointer-events-auto">
          <button
            onClick={() => setActiveZone('tycoon')}
            className="flex items-center gap-1.5 bg-orange-600/90 hover:bg-orange-500 px-3.5 py-2 rounded-xl text-sm font-bold shadow-lg cursor-pointer"
          >
            <Flame className="w-4 h-4" /> My Empire
          </button>
          <button
            onClick={() => setActiveZone('duel')}
            className="flex items-center gap-1.5 bg-rose-600/90 hover:bg-rose-500 px-3.5 py-2 rounded-xl text-sm font-bold shadow-lg cursor-pointer"
          >
            <Swords className="w-4 h-4" /> 1v1 Duel
          </button>
        </div>
      </div>

      {/* DRIVE CONTROLS */}
      <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between pointer-events-none">
        <div className="hidden md:block bg-slate-900/80 backdrop-blur-md border border-slate-700/70 px-4 py-2.5 rounded-xl text-xs text-slate-300">
          Drive with <span className="font-bold text-white">W A S D</span> or <span className="font-bold text-white">Arrow Keys</span> into glowing zones!
        </div>

        <div className="flex md:hidden gap-2 pointer-events-auto">
          <button
            onTouchStart={() => setTouchControls((c) => ({ ...c, left: true }))}
            onTouchEnd={() => setTouchControls((c) => ({ ...c, left: false }))}
            className="w-14 h-14 bg-slate-900/80 border border-slate-700 rounded-2xl font-bold text-xl"
          >
            ◀
          </button>
          <button
            onTouchStart={() => setTouchControls((c) => ({ ...c, right: true }))}
            onTouchEnd={() => setTouchControls((c) => ({ ...c, right: false }))}
            className="w-14 h-14 bg-slate-900/80 border border-slate-700 rounded-2xl font-bold text-xl"
          >
            ▶
          </button>
        </div>

        <div className="flex md:hidden gap-2 pointer-events-auto">
          <button
            onTouchStart={() => setTouchControls((c) => ({ ...c, backward: true }))}
            onTouchEnd={() => setTouchControls((c) => ({ ...c, backward: false }))}
            className="w-14 h-14 bg-rose-600/85 rounded-2xl font-bold text-sm"
          >
            REV
          </button>
          <button
            onTouchStart={() => setTouchControls((c) => ({ ...c, forward: true }))}
            onTouchEnd={() => setTouchControls((c) => ({ ...c, forward: false }))}
            className="w-16 h-14 bg-emerald-500 text-slate-950 rounded-2xl font-extrabold text-sm"
          >
            GAS
          </button>
        </div>
      </div>

      {/* TYCOON MODAL */}
      {activeZone === 'tycoon' && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-20">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-extrabold flex items-center gap-2 text-orange-400">
                <Flame className="w-6 h-6" /> Lagos Empire Tycoon
              </h2>
              <button onClick={() => setActiveZone('none')} className="p-1.5 bg-slate-800 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              onClick={() => {
                setCash((c) => c + uncollectedProfit);
                setUncollectedProfit(0);
              }}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-extrabold py-3.5 rounded-2xl mb-5 shadow-lg active:scale-95 transition cursor-pointer"
            >
              TAP TO COLLECT: ₦{uncollectedProfit.toLocaleString()}
            </button>

            <div className="space-y-3">
              <div className="bg-slate-800/90 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="font-bold text-base">Yaba Suya & Shawarma Spot</p>
                  <p className="text-xs text-slate-400">Level {suyaLevel} • Earns ₦{(suyaLevel * 450).toLocaleString()}/2s</p>
                </div>
                <button
                  disabled={cash < suyaLevel * 10000}
                  onClick={() => {
                    setCash((c) => c - suyaLevel * 10000);
                    setSuyaLevel((l) => l + 1);
                  }}
                  className="bg-orange-500 disabled:opacity-40 text-slate-950 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1 cursor-pointer"
                >
                  <ArrowUpCircle className="w-4 h-4" /> ₦{(suyaLevel * 10000).toLocaleString()}
                </button>
              </div>

              <div className="bg-slate-800/90 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="font-bold text-base">Gidi Dispatch Logistics Fleet</p>
                  <p className="text-xs text-slate-400">Level {logisticsLevel} • Earns ₦{(logisticsLevel * 1200).toLocaleString()}/2s</p>
                </div>
                <button
                  disabled={cash < (logisticsLevel + 1) * 25000}
                  onClick={() => {
                    setCash((c) => c - (logisticsLevel + 1) * 25000);
                    setLogisticsLevel((l) => l + 1);
                  }}
                  className="bg-orange-500 disabled:opacity-40 text-slate-950 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1 cursor-pointer"
                >
                  <ArrowUpCircle className="w-4 h-4" /> ₦{((logisticsLevel + 1) * 25000).toLocaleString()}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BANK MODAL */}
      {activeZone === 'bank' && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-20">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-extrabold flex items-center gap-2 text-emerald-400">
                <Landmark className="w-6 h-6" /> Eko Safe Vault Bank
              </h2>
              <button onClick={() => setActiveZone('none')} className="p-1.5 bg-slate-800 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-300 mb-4">
              Lock your hustle money in the Safe Vault (+5% daily interest) so street events never touch your savings.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                disabled={cash < 10000}
                onClick={() => {
                  setCash((c) => c - 10000);
                  setVault((v) => v + 10000);
                }}
                className="bg-emerald-500 disabled:opacity-40 text-slate-950 font-extrabold py-3 rounded-2xl cursor-pointer"
              >
                Save ₦10,000
              </button>
              <button
                disabled={vault < 10000}
                onClick={() => {
                  setVault((v) => v - 10000);
                  setCash((c) => c + 10000);
                }}
                className="bg-slate-800 disabled:opacity-40 text-white font-extrabold py-3 rounded-2xl cursor-pointer"
              >
                Withdraw ₦10,000
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1V1 DUEL MODAL */}
      {activeZone === 'duel' && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-20">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-extrabold flex items-center gap-2 text-rose-400">
                <Swords className="w-6 h-6" /> 60s Naija & Afrobeats Duel
              </h2>
              <button onClick={() => setActiveZone('none')} className="p-1.5 bg-slate-800 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!duelActive ? (
              <div className="space-y-3">
                <p className="text-sm text-slate-300">
                  Answer rapid-fire Lagos & Afrobeats questions in 60 seconds, then send your link on WhatsApp to challenge friends!
                </p>
                <button
                  onClick={() => {
                    setDuelScore(0);
                    setDuelTimer(60);
                    setQIndex(0);
                    setDuelActive(true);
                  }}
                  className="w-full bg-rose-600 hover:bg-rose-500 font-extrabold py-3.5 rounded-2xl cursor-pointer"
                >
                  START 60s SOLO / RANKED RUN
                </button>
                <button
                  onClick={shareWhatsAppDuel}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 font-bold py-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" /> Challenge Friend on WhatsApp
                </button>
              </div>
            ) : (
              <div>
                <div className="flex justify-between text-sm font-bold mb-3">
                  <span className="text-amber-400">Time Left: {duelTimer}s</span>
                  <span className="text-emerald-400">Score: {duelScore}</span>
                </div>
                <p className="font-bold text-base mb-4">{TRIVIA_QUESTIONS[qIndex % TRIVIA_QUESTIONS.length].q}</p>
                <div className="space-y-2">
                  {TRIVIA_QUESTIONS[qIndex % TRIVIA_QUESTIONS.length].options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        if (idx === TRIVIA_QUESTIONS[qIndex % TRIVIA_QUESTIONS.length].answer) {
                          setDuelScore((s) => s + 10);
                        }
                        setQIndex((i) => i + 1);
                      }}
                      className="w-full text-left bg-slate-800 hover:bg-slate-700 p-3.5 rounded-xl font-semibold text-sm cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOP-UP STORE MODAL */}
      {activeZone === 'store' && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-20">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-extrabold flex items-center gap-2 text-amber-400">
                <Wallet className="w-6 h-6" /> Eko VIP Top-Up Store
              </h2>
              <button onClick={() => setActiveZone('none')} className="p-1.5 bg-slate-800 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              {[
                { name: 'Starter Hustler Pack', bonus: '+50 Gems & ₦100,000 Cash', price: '₦1,000 / $1', gems: 50, cashBonus: 100000 },
                { name: 'Lekki Big Boy Pack', bonus: '+250 Gems & ₦750,000 Cash', price: '₦4,500 / $3.50', gems: 250, cashBonus: 750000 },
                { name: 'Billionaire Empire Pack', bonus: '+1,000 Gems & ₦5,000,000 Cash', price: '₦15,000 / $10', gems: 1000, cashBonus: 5000000 },
              ].map((pack, idx) => (
                <div key={idx} className="bg-slate-800 p-4 rounded-2xl flex items-center justify-between">
                  <div>
                    <p className="font-bold text-amber-400">{pack.name}</p>
                    <p className="text-xs text-slate-300">{pack.bonus}</p>
                  </div>
                  <button
                    onClick={() => {
                      setGems((g) => g + pack.gems);
                      setCash((c) => c + pack.cashBonus);
                      alert(`Credited ${pack.name}!`);
                    }}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                  >
                    {pack.price}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
