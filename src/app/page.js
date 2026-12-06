'use client';

import { EkoSocialHUD } from '../components/EkoSocialHUD';
import { LagosExtrasHUD } from '../components/LagosExtrasHUD';
import React, { useState, useEffect, useRef } from 'react';
import { CityCanvas, LAGOS_LANDMARKS } from '../components/CityCanvas';
import { supabase } from '../lib/supabase';
import {
  Flame,
  Landmark,
  Swords,
  Gem,
  Share2,
  ArrowUpCircle,
  Wallet,
  X,
  Smartphone,
  Compass,
  MoveHorizontal,
  Car,
  Copy,
  Check,
  Clock,
  RefreshCw,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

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

const CAR_PARK_RIDES = [
  { id: 'danfo', name: 'Yellow Hustler Coupe', color: '#eab308', price: 0, modelUrl: '/models/player-car.glb' },
  { id: 'camaro', name: 'VI Muscle Camaro', color: '#38bdf8', price: 40000, modelUrl: '/models/camaro.glb' },
  { id: 'convertible', name: 'Lekki Cruiser Convertible', color: '#ec4899', price: 85000, modelUrl: '/models/convertible.glb' },
  { id: 'suv', name: 'Ikoyi Boss SUV', color: '#f97316', price: 120000, modelUrl: '/models/suv.glb' },
  { id: 'moto', name: 'Okada / Street Bike', color: '#22c55e', price: 25000, modelUrl: '/models/motorcycle.glb' },
];

const TOPUP_PACKS = [
  {
    id: 'starter',
    name: 'Starter Hustler Pack',
    bonus: '+50 Gems & ₦100,000 Cash',
    ngnPrice: 1000,
    usdPrice: 1,
    gems: 50,
    cashBonus: 100000,
  },
  {
    id: 'lekki',
    name: 'Lekki Big Boy Pack',
    bonus: '+250 Gems & ₦750,000 Cash',
    ngnPrice: 4500,
    usdPrice: 3.5,
    gems: 250,
    cashBonus: 750000,
  },
  {
    id: 'billionaire',
    name: 'Billionaire Empire Pack',
    bonus: '+1,000 Gems & ₦5,000,000 Cash',
    ngnPrice: 15000,
    usdPrice: 10,
    gems: 1000,
    cashBonus: 5000000,
  },
];

// Update with your exact GTBank (NGN) & Grey (USD) payout account details
const PAYOUT_ACCOUNTS = {
  NGN: {
    bankName: 'GTBank (Guaranty Trust Bank)',
    accountName: 'Abass Qoyyum Adeola',
    accountNumber: '0123456789',
  },
  USD: {
    bankName: 'Grey (Lead Bank)',
    accountName: 'Abass Qoyyum Adeola',
    accountNumber: '8392019482',
    achRouting: '101019644',
    wireRouting: '101019644',
  },
};

function VirtualSteeringWheel({ steerValue, onSteerChange }) {
  const wheelRef = useRef(null);
  const dragging = useRef(false);
  const center = useRef({ x: 0, y: 0 });

  const updateAngle = (clientX, clientY) => {
    const dx = clientX - center.current.x;
    const dy = clientY - center.current.y;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const normalized = Math.max(-1, Math.min(1, dx / 45));
    onSteerChange(Math.abs(normalized) < 0.08 ? 0 : normalized);
    if (wheelRef.current) {
      wheelRef.current.style.transform = `rotate(${Math.max(-65, Math.min(65, angleDeg * 0.45))}deg)`;
    }
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    center.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    updateAngle(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!dragging.current) return;
    updateAngle(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    dragging.current = false;
    onSteerChange(0);
    if (wheelRef.current) {
      wheelRef.current.style.transform = 'rotate(0deg)';
    }
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-amber-400/80 bg-slate-900/85 backdrop-blur-md flex items-center justify-center shadow-2xl touch-none select-none cursor-grab active:cursor-grabbing relative"
    >
      <div
        ref={wheelRef}
        className="w-full h-full rounded-full flex items-center justify-center transition-transform duration-75"
      >
        <div className="w-full h-2.5 bg-amber-400/75 rounded-full" />
        <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-amber-300 flex items-center justify-center text-[10px] font-black text-amber-300">
          EKO
        </div>
      </div>
      <span className="absolute -bottom-5 text-[10px] font-bold text-slate-300 whitespace-nowrap">
        STEER ({Math.round(steerValue * 100)}%)
      </span>
    </div>
  );
}

export default function EkoEmpireGame() {
  const [playerId, setPlayerId] = useState('');
  const [playerName, setPlayerName] = useState('Chief_Eko');
  const [isLoaded, setIsLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState('Synced');

  const [activeZone, setActiveZone] = useState('none');
  const [bumpAlert, setBumpAlert] = useState(false);
  const [statusToast, setStatusToast] = useState('');

  const [equippedCar, setEquippedCar] = useState('danfo');
  const [carColor, setCarColor] = useState('#eab308');
  const [carModelUrl, setCarModelUrl] = useState('/models/player-car.glb');
  const [ownedCars, setOwnedCars] = useState(['danfo']);

  const [controlMode, setControlMode] = useState('arrows');
  const [tiltEnabled, setTiltEnabled] = useState(false);

  const [cash, setCash] = useState(50000);
  const [vault, setVault] = useState(20000);
  const [gems, setGems] = useState(15);

  const [suyaLevel, setSuyaLevel] = useState(1);
  const [logisticsLevel, setLogisticsLevel] = useState(0);
  const [uncollectedProfit, setUncollectedProfit] = useState(0);

  // Top-Up Store & Manual Payment Verification State
  const [payCurrency, setPayCurrency] = useState('NGN');
  const [selectedPack, setSelectedPack] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);
  const [orderSecondsLeft, setOrderSecondsLeft] = useState(1800); // 30-min countdown

  const [duelActive, setDuelActive] = useState(false);
  const [duelTimer, setDuelTimer] = useState(60);
  const [qIndex, setQIndex] = useState(0);
  const [duelScore, setDuelScore] = useState(0);

  const [controls, setControls] = useState({
    forward: false,
    backward: false,
    left: false,
    right: false,
    steer: 0,
  });
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'build' | 'map'
const [ownedHouses, setOwnedHouses] = useState({});

const handleBuyHouse = (house) => {
  if (ownedHouses[house.id]) return;
  if (cash < house.price) {
    showToast(`Need ₦${house.price.toLocaleString()} cash!`);
    return;
  }
  setCash((c) => c - house.price);
  setOwnedHouses((prev) => ({ ...prev, [house.id]: playerName }));
  showToast(`Purchased ${house.name}!`);
};

const handleTransferVault = (dir, amount) => {
  if (dir === 'deposit' && cash >= amount) {
    setCash((c) => c - amount);
    setVault((v) => v + amount);
  } else if (dir === 'withdraw' && vault >= amount) {
    setVault((v) => v - amount);
    setCash((c) => c + amount);
  }
};
const [ownedHouses, setOwnedHouses] = useState({});
  const [playerPos, setPlayerPos] = useState({ x: 0, z: 6, rotY: 0 });
  const [otherPlayers, setOtherPlayers] = useState({});

  const handleBuyHouse = (house) => {
    if (ownedHouses[house.id] || cash < house.price) return;
    setCash((prev) => prev - house.price);
    setOwnedHouses((prev) => ({ ...prev, [house.id]: playerName }));
  };

  const handleTransferVault = (direction, amount) => {
    if (direction === 'deposit' && cash >= amount) {
      setCash((c) => c - amount);
      setVault((v) => v + amount);
    } else if (direction === 'withdraw' && vault >= amount) {
      setVault((v) => v - amount);
      setCash((c) => c + amount);
    }
  };
  const showToast = (msg) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(''), 2800);
  };

  // 1. Initialize Player ID & Load Save from Supabase (or localStorage fallback)
  useEffect(() => {
    async function initPlayer() {
      let id = localStorage.getItem('eko_player_id');
      let name = localStorage.getItem('eko_player_name');

      if (!id) {
        id = `eko_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        name = `Chief_${Math.floor(100 + Math.random() * 900)}`;
        localStorage.setItem('eko_player_id', id);
        localStorage.setItem('eko_player_name', name);
      }

      setPlayerId(id);
      setPlayerName(name);

      if (supabase) {
        const { data } = await supabase
          .from('player_saves')
          .select('*')
          .eq('player_id', id)
          .maybeSingle();

        if (data) {
          setCash(Number(data.cash_balance ?? 50000));
          setVault(Number(data.vault_balance ?? 20000));
          setGems(Number(data.vip_gems ?? 15));
          setSuyaLevel(Number(data.suya_level ?? 1));
          setLogisticsLevel(Number(data.logistics_level ?? 0));
          const savedCars = Array.isArray(data.owned_cars) ? data.owned_cars : ['danfo'];
          setOwnedCars(savedCars);
         const eq = data.equipped_car || 'danfo';
setEquippedCar(eq);
const rideObj = CAR_PARK_RIDES.find((r) => r.id === eq) || CAR_PARK_RIDES[0];
if (rideObj) {
  setCarColor(rideObj.color);
  setCarModelUrl(rideObj.modelUrl);
}
        } else {
          await supabase.from('player_saves').insert({
            player_id: id,
            player_name: name,
          });
        }
      }

      setIsLoaded(true);
    }

    initPlayer();
  }, []);

  // 2. Auto-Save Wallet, Cars & Businesses to Supabase whenever they change
  useEffect(() => {
    if (!isLoaded || !playerId || !supabase) return;

    setSyncStatus('Saving...');
    const timer = setTimeout(async () => {
      const { error } = await supabase.from('player_saves').upsert({
        player_id: playerId,
        player_name: playerName,
        cash_balance: cash,
        vault_balance: vault,
        vip_gems: gems,
        suya_level: suyaLevel,
        logistics_level: logisticsLevel,
        equipped_car: equippedCar,
        owned_cars: ownedCars,
        updated_at: new Date().toISOString(),
      });
      setSyncStatus(error ? 'Offline' : 'Saved');
    }, 900);

    return () => clearTimeout(timer);
  }, [isLoaded, playerId, playerName, cash, vault, gems, suyaLevel, logisticsLevel, equippedCar, ownedCars]);

  // 30-Minute Payment Countdown Timer
  useEffect(() => {
    if (!activeOrder || orderSecondsLeft <= 0) return;
    const t = setInterval(() => {
      setOrderSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [activeOrder, orderSecondsLeft]);

  const startTopUpOrder = async (pack) => {
    const refCode = `EKO-${Math.floor(100000 + Math.random() * 900000)}`;
    const amountDue = payCurrency === 'NGN' ? pack.ngnPrice : pack.usdPrice;

    const orderPayload = {
      order_ref: refCode,
      player_id: playerId,
      player_name: playerName,
      pack_name: pack.name,
      currency: payCurrency,
      amount_due: amountDue,
      gems_amount: pack.gems,
      cash_bonus: pack.cashBonus,
      status: 'pending',
    };

    if (supabase) {
      await supabase.from('topup_orders').insert(orderPayload);
    }

    setSelectedPack(pack);
    setActiveOrder(orderPayload);
    setOrderSecondsLeft(1800);
  };

  const confirmTransferSent = async () => {
    if (!activeOrder) return;

    if (supabase) {
      await supabase
        .from('topup_orders')
        .update({ status: 'submitted' })
        .eq('order_ref', activeOrder.order_ref);
    }

    showToast(`Transfer submitted (${activeOrder.order_ref})! Pending verification.`);
    setActiveOrder(null);
    setSelectedPack(null);
    setActiveZone('none');
  };

  const copyText = (text, label) => {
    navigator.clipboard?.writeText(String(text));
    showToast(`${label} copied!`);
  };

  const triggerCollisionFeedback = () => {
    setBumpAlert(true);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(60);
    }
    setTimeout(() => setBumpAlert(false), 260);
  };

  useEffect(() => {
    if (controlMode !== 'tilt' || !tiltEnabled) return;

    const handleOrientation = (event) => {
      const isLandscape =
        typeof window !== 'undefined' &&
        window.matchMedia('(orientation: landscape)').matches;

      const rawTilt = isLandscape ? event.beta || 0 : event.gamma || 0;
      const clamped = Math.max(-25, Math.min(25, rawTilt));
      const normalized = Math.abs(clamped) < 3 ? 0 : clamped / 25;

      setControls((prev) => ({
        ...prev,
        steer: normalized,
      }));
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
      setControls((prev) => ({ ...prev, steer: 0 }));
    };
  }, [controlMode, tiltEnabled]);

  const selectControlMode = async (mode) => {
    setControlMode(mode);
    setControls((prev) => ({ ...prev, left: false, right: false, steer: 0 }));

    if (mode === 'tilt') {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        try {
          const res = await DeviceOrientationEvent.requestPermission();
          setTiltEnabled(res === 'granted');
        } catch {
          setTiltEnabled(false);
        }
      } else {
        setTiltEnabled(true);
      }
    } else {
      setTiltEnabled(false);
    }
  };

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
      showToast(`Duel finished! +₦${reward.toLocaleString()} added to cash.`);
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

  const currentLandmark = LAGOS_LANDMARKS.find((l) => l.id === activeZone);
  const isDuelZone = activeZone === 'duel' || activeZone === 'game_spot' || activeZone === 'club';

  const mins = String(Math.floor(orderSecondsLeft / 60)).padStart(2, '0');
  const secs = String(orderSecondsLeft % 60).padStart(2, '0');

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden select-none font-sans text-white bg-slate-950">
      {bumpAlert && (
        <div className="absolute inset-0 border-4 border-rose-500/80 pointer-events-none z-10" />
      )}

{statusToast && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-slate-900/95 border border-emerald-400/60 text-emerald-300 text-xs sm:text-sm font-bold px-4 py-2 rounded-full shadow-2xl z-30">
          {statusToast}
        </div>
      )}
<CityCanvas
     playerName={playerName}
     onEnterZone={(z) => setActiveZone(z)}
     controls={controls}
     onCollisionBump={triggerCollisionFeedback}
     carColor={carColor}
     carModelUrl={carModelUrl}
     ownedHouses={ownedHouses}
   />
<EkoSocialHUD
  playerName={playerName}
  cash={cash}
  vault={vault}
  onOpenStore={() => setActiveZone('store')}
  onOpenZone={(z) => setActiveZone(z)}
  activeZone={activeZone}
  ownedHouses={ownedHouses}
  onBuyHouse={handleBuyHouse}
  onTransferVault={handleTransferVault}
  onWorkShift={(pay) => setCash((c) => c + pay)}
  setControls={setControls}
  activeTab={activeTab}
  onSelectTab={setActiveTab}
/>
   <LagosExtrasHUD
     playerName={playerName}
     playerPos={playerPos}
     otherPlayers={otherPlayers}
     cash={cash}
     vault={vault}
     onTransferVault={handleTransferVault}
     ownedHouses={ownedHouses}
     onBuyHouse={handleBuyHouse}
     activeZone={activeZone}
     onCloseZone={() => setActiveZone('none')}
   />
      <CityCanvas
        playerName={playerName}
        onEnterZone={(z) => setActiveZone(z)}
        controls={controls}
        onCollisionBump={triggerCollisionFeedback}
        carColor={carColor}
        carModelUrl={carModelUrl}
      />

      {/* TOP HUD */}
      <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-4 sm:left-4 sm:right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10">
        <div className="flex items-center gap-2 sm:gap-3 bg-slate-900/85 backdrop-blur-md border border-slate-700 px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl pointer-events-auto shadow-xl">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Cash</p>
            <p className="text-sm sm:text-lg font-extrabold text-emerald-400">₦{cash.toLocaleString()}</p>
          </div>
          <div className="h-6 w-[1px] bg-slate-700" />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Vault</p>
            <p className="text-sm sm:text-lg font-extrabold text-sky-400">₦{vault.toLocaleString()}</p>
          </div>
          <div className="h-6 w-[1px] bg-slate-700" />
          <button
            onClick={() => {
              setActiveOrder(null);
              setSelectedPack(null);
              setActiveZone('store');
            }}
            className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-2.5 py-1.5 rounded-xl text-xs sm:text-sm transition cursor-pointer"
          >
            <Gem className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{gems}</span>
            <span className="text-[10px] bg-slate-950 text-amber-400 px-1.5 py-0.5 rounded-md">+ BUY</span>
          </button>
          <span className="hidden md:flex items-center gap-1 text-[10px] text-slate-400 pl-1">
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400"/>
            {syncStatus}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
          <div className="flex items-center bg-slate-900/85 border border-slate-700 rounded-xl p-1 text-[11px] font-bold">
            <button
              onClick={() => selectControlMode('arrows')}
              className={`px-2 py-1 rounded-lg flex items-center gap-1 cursor-pointer ${
                controlMode === 'arrows' ? 'bg-sky-500 text-slate-950' : 'text-slate-300'
              }`}
            >
              <MoveHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Arrows</span>
            </button>
            <button
              onClick={() => selectControlMode('wheel')}
              className={`px-2 py-1 rounded-lg flex items-center gap-1 cursor-pointer ${
                controlMode === 'wheel' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Wheel</span>
            </button>
            <button
              onClick={() => selectControlMode('tilt')}
              className={`px-2 py-1 rounded-lg flex items-center gap-1 cursor-pointer ${
                controlMode === 'tilt' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tilt</span>
            </button>
          </div>

          <button
            onClick={() => setActiveZone('tycoon')}
            className="flex items-center gap-1 bg-orange-600/90 hover:bg-orange-500 px-2.5 py-2 sm:px-3.5 rounded-xl text-xs sm:text-sm font-bold shadow-lg cursor-pointer"
          >
            <Flame className="w-4 h-4" /> Empire
          </button>
          <button
            onClick={() => setActiveZone('duel')}
            className="flex items-center gap-1 bg-rose-600/90 hover:bg-rose-500 px-2.5 py-2 sm:px-3.5 rounded-xl text-xs sm:text-sm font-bold shadow-lg cursor-pointer"
          >
            <Swords className="w-4 h-4" /> Duel
          </button>
        </div>
      </div>

      {/* BOTTOM CONTROLS */}
      <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-5 flex items-end justify-between gap-3 pointer-events-none z-10">
        <div className="hidden lg:block bg-slate-900/80 backdrop-blur-md border border-slate-700/70 px-4 py-2.5 rounded-xl text-xs text-slate-300">
          Drive with <span className="font-bold text-white">W A S D</span> or <span className="font-bold text-white">Arrows</span> to Markets, Car Parks, Hotels, Resorts, Stations, Mosques, Churches & Game Spots!
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          {controlMode === 'arrows' && (
            <>
              <button
                onPointerDown={() => setControls((c) => ({ ...c, left: true }))}
                onPointerUp={() => setControls((c) => ({ ...c, left: false }))}
                onPointerLeave={() => setControls((c) => ({ ...c, left: false }))}
                className="w-12 h-12 sm:w-14 sm:h-14 bg-slate-900/85 active:bg-sky-500 active:text-slate-950 border border-slate-700 rounded-2xl font-bold text-lg touch-none"
              >
                ◀
              </button>
              <button
                onPointerDown={() => setControls((c) => ({ ...c, right: true }))}
                onPointerUp={() => setControls((c) => ({ ...c, right: false }))}
                onPointerLeave={() => setControls((c) => ({ ...c, right: false }))}
                className="w-12 h-12 sm:w-14 sm:h-14 bg-slate-900/85 active:bg-sky-500 active:text-slate-950 border border-slate-700 rounded-2xl font-bold text-lg touch-none"
              >
                ▶
              </button>
            </>
          )}

          {controlMode === 'wheel' && (
            <VirtualSteeringWheel
              steerValue={controls.steer}
              onSteerChange={(val) => setControls((c) => ({ ...c, steer: val }))}
            />
          )}

          {controlMode === 'tilt' && (
            <div className="bg-slate-900/85 border border-emerald-500/50 px-3 py-2.5 rounded-2xl text-xs">
              <p className="font-bold text-emerald-400">Tilt Steering Active</p>
              <p className="text-[11px] text-slate-300">
                {tiltEnabled ? 'Tilt phone left/right to steer' : 'Enable motion sensors in browser'}
              </p>
            </div>
          )}
        </div>

<div className="flex gap-2 pointer-events-auto">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              setControls((prev) => ({ ...prev, rev: true }));
            }}
            onPointerUp={() => setControls((prev) => ({ ...prev, rev: false }))}
            onPointerLeave={() => setControls((prev) => ({ ...prev, rev: false }))}
            onPointerCancel={() => setControls((prev) => ({ ...prev, rev: false }))}
            className="w-12 h-12 sm:w-14 sm:h-14 bg-rose-600/90 active:bg-rose-500 rounded-2xl font-bold text-xs touch-none select-none"
          >
            REV
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              setControls((prev) => ({ ...prev, gas: true }));
            }}
            onPointerUp={() => setControls((prev) => ({ ...prev, gas: false }))}
            onPointerLeave={() => setControls((prev) => ({ ...prev, gas: false }))}
            onPointerCancel={() => setControls((prev) => ({ ...prev, gas: false }))}
            className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-600/90 active:bg-emerald-500 rounded-2xl font-bold text-xs touch-none select-none"
          >
            GAS
          </button>
        </div>
      </div>

      {/* TYCOON MODAL */}
      {activeZone === 'tycoon' && (
        <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-20 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl my-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2 text-orange-400">
                <Flame className="w-5 h-5 sm:w-6 sm:h-6" /> Lagos Empire Tycoon
              </h2>
              <button onClick={() => setActiveZone('none')} className="p-1.5 bg-slate-800 rounded-full cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              onClick={() => {
                setCash((c) => c + uncollectedProfit);
                setUncollectedProfit(0);
              }}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-extrabold py-3 rounded-2xl mb-4 shadow-lg active:scale-95 transition cursor-pointer"
            >
              TAP TO COLLECT: ₦{uncollectedProfit.toLocaleString()}
            </button>

            <div className="space-y-2.5">
              <div className="bg-slate-800/90 p-3.5 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm sm:text-base">Yaba Suya & Shawarma Spot</p>
                  <p className="text-xs text-slate-400">Level {suyaLevel} • Earns ₦{(suyaLevel * 450).toLocaleString()}/2s</p>
                </div>
                <button
                  disabled={cash < suyaLevel * 10000}
                  onClick={() => {
                    setCash((c) => c - suyaLevel * 10000);
                    setSuyaLevel((l) => l + 1);
                  }}
                  className="bg-orange-500 disabled:opacity-40 text-slate-950 font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1 cursor-pointer"
                >
                  <ArrowUpCircle className="w-4 h-4" /> ₦{(suyaLevel * 10000).toLocaleString()}
                </button>
              </div>

              <div className="bg-slate-800/90 p-3.5 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm sm:text-base">Gidi Dispatch Logistics Fleet</p>
                  <p className="text-xs text-slate-400">Level {logisticsLevel} • Earns ₦{(logisticsLevel * 1200).toLocaleString()}/2s</p>
                </div>
                <button
                  disabled={cash < (logisticsLevel + 1) * 25000}
                  onClick={() => {
                    setCash((c) => c - (logisticsLevel + 1) * 25000);
                    setLogisticsLevel((l) => l + 1);
                  }}
                  className="bg-orange-500 disabled:opacity-40 text-slate-950 font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1 cursor-pointer"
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
        <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-20 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl my-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2 text-emerald-400">
                <Landmark className="w-5 h-5 sm:w-6 sm:h-6" /> Eko Safe Vault Bank
              </h2>
              <button onClick={() => setActiveZone('none')} className="p-1.5 bg-slate-800 rounded-full cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-300 mb-4">
              Lock your hustle money in the Safe Vault so street events never touch your savings.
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

      {/* 1V1 DUEL / GAME SPOT / CLUB MODAL */}
      {isDuelZone && (
        <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-20 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl my-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2 text-rose-400">
                <Swords className="w-5 h-5 sm:w-6 sm:h-6" />{' '}
                {currentLandmark ? currentLandmark.name : '60s Naija & Afrobeats Duel'}
              </h2>
              <button onClick={() => setActiveZone('none')} className="p-1.5 bg-slate-800 rounded-full cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!duelActive ? (
              <div className="space-y-3">
                <p className="text-sm text-slate-300">
                  Play a 60-second Lagos & Afrobeats duel here or challenge a friend on WhatsApp!
                </p>
                <button
                  onClick={() => {
                    setDuelScore(0);
                    setDuelTimer(60);
                    setQIndex(0);
                    setDuelActive(true);
                  }}
                  className="w-full bg-rose-600 hover:bg-rose-500 font-extrabold py-3 rounded-2xl cursor-pointer"
                >
                  START 60s DUEL RUN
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

      {/* CAR PARK MODAL */}
      {activeZone === 'car_park' && (
        <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-20 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl my-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2 text-amber-400">
                <Car className="w-5 h-5 sm:w-6 sm:h-6" /> Oshodi Motor Park
              </h2>
              <button onClick={() => setActiveZone('none')} className="p-1.5 bg-slate-800 rounded-full cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5">
              {CAR_PARK_RIDES.map((ride) => {
                const owned = ownedCars.includes(ride.id);
                const active = equippedCar === ride.id;
                return (
                  <div key={ride.id} className="bg-slate-800 p-3.5 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">{ride.name}</p>
                      <p className="text-xs text-slate-400">
                        {active ? 'Equipped' : owned ? 'Owned' : `Price: ₦${ride.price.toLocaleString()}`}
                      </p>
                    </div>
                    <button
onClick={() => {
  if (owned) {
    setEquippedCar(ride.id);
    setCarColor(ride.color);
    setCarModelUrl(ride.modelUrl);
    showToast(`Equipped ${ride.name}!`);
  } else if (cash >= ride.price) {
    setCash((c) => c - ride.price);
    setOwnedCars((prev) => [...prev, ride.id]);
    setEquippedCar(ride.id);
    setCarColor(ride.color);
    setCarModelUrl(ride.modelUrl);
    showToast(`Bought & equipped ${ride.name}!`);
  }
}}
                      disabled={active || (!owned && cash < ride.price)}
                      className="bg-amber-500 disabled:opacity-40 text-slate-950 font-extrabold px-3 py-2 rounded-xl text-xs cursor-pointer"
                    >
                      {active ? 'Active' : owned ? 'Equip' : 'Buy'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MARKET / STATION / HOTEL / RESORT / MOSQUE / CHURCH MODAL */}
      {currentLandmark &&
        ['market', 'station', 'hotel', 'resort', 'mosque', 'church'].includes(activeZone) && (
          <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-20 overflow-y-auto">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl my-auto">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-bold text-amber-400">
                    {currentLandmark.category}
                  </span>
                  <h2 className="text-lg sm:text-xl font-extrabold">{currentLandmark.name}</h2>
                </div>
                <button onClick={() => setActiveZone('none')} className="p-1.5 bg-slate-800 rounded-full cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-sm text-slate-300 mb-4">
                {activeZone === 'market' && 'Flip market goods in Balogun & Ikeja Market for quick hustle cash.'}
                {activeZone === 'station' && 'Refuel, run transit routes, and grab a quick station payout.'}
                {activeZone === 'hotel' && 'Check into VI Grand Hotel to recharge your energy and boost your status.'}
                {activeZone === 'resort' && 'Relax by Lekki Beach & Lagoon Resort and earn coastal VIP bonuses.'}
                {activeZone === 'mosque' && 'Pause at Lagos Central Mosque for calm reflection and community peace.'}
                {activeZone === 'church' && 'Visit Lagos Grace Cathedral for peaceful reflection and community fellowship.'}
              </p>

              <div className="flex gap-2.5">
                {['market', 'station', 'hotel', 'resort'].includes(activeZone) && (
                  <button
                    onClick={() => {
                      const payout =
                        activeZone === 'market'
                          ? 12000
                          : activeZone === 'station'
                          ? 9000
                          : activeZone === 'resort'
                          ? 15000
                          : 8000;
                      setCash((c) => c + payout);
                      showToast(`Earned +₦${payout.toLocaleString()} at ${currentLandmark.name}!`);
                      setActiveZone('none');
                    }}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 rounded-2xl text-sm cursor-pointer"
                  >
                    Hustle & Collect Cash
                  </button>
                )}
                <button
                  onClick={() => {
                    showToast(`Checked into ${currentLandmark.name}.`);
                    setActiveZone('none');
                  }}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-2xl text-sm cursor-pointer"
                >
                  Stay / Visit
                </button>
              </div>
            </div>
          </div>
        )}

      {/* REAL-MONEY TOP-UP STORE MODAL (GTBANK NGN + GREY USD + 30-MIN TIMER) */}
      {activeZone === 'store' && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-20 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl my-auto">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2 text-amber-400">
                <Wallet className="w-5 h-5 sm:w-6 sm:h-6" /> Eko VIP Top-Up Store
              </h2>
              <button
                onClick={() => {
                  setActiveOrder(null);
                  setSelectedPack(null);
                  setActiveZone('none');
                }}
                className="p-1.5 bg-slate-800 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!activeOrder ? (
              <>
                {/* NGN / USD Currency Switcher */}
                <div className="flex items-center justify-between bg-slate-800/90 p-1.5 rounded-2xl mb-4">
                  <button
                    onClick={() => setPayCurrency('NGN')}
                    className={`flex-1 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                      payCurrency === 'NGN' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    🇳🇬 Pay in NGN (GTBank)
                  </button>
                  <button
                    onClick={() => setPayCurrency('USD')}
                    className={`flex-1 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                      payCurrency === 'USD' ? 'bg-sky-400 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    🇺🇸 Pay in USD (Grey)
                  </button>
                </div>

                <div className="space-y-3">
                  {TOPUP_PACKS.map((pack) => {
                    const displayPrice =
                      payCurrency === 'NGN'
                        ? `₦${pack.ngnPrice.toLocaleString()}`
                        : `$${pack.usdPrice.toFixed(2)}`;
                    return (
                      <div key={pack.id} className="bg-slate-800 p-3.5 sm:p-4 rounded-2xl flex items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-amber-400 text-sm sm:text-base">{pack.name}</p>
                          <p className="text-xs text-slate-300">{pack.bonus}</p>
                        </div>
                        <button
                          onClick={() => startTopUpOrder(pack)}
                          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold px-3.5 py-2 rounded-xl text-xs shrink-0 cursor-pointer"
                        >
                          {displayPrice}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="space-y-3.5">
                {/* 30-Minute Expiration Timer */}
                <div className="flex items-center justify-between bg-amber-500/15 border border-amber-500/40 px-3.5 py-2 rounded-xl text-xs">
                  <span className="font-bold text-amber-300">Order Ref: {activeOrder.order_ref}</span>
                  <span className="flex items-center gap-1 font-mono font-extrabold text-amber-400">
                    <Clock className="w-3.5 h-3.5" /> {mins}:{secs}
                  </span>
                </div>

                <div className="bg-slate-800/95 border border-slate-700 p-4 rounded-2xl space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Package</span>
                    <span className="font-bold text-white">{selectedPack?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Amount to Transfer</span>
                    <span className="font-extrabold text-emerald-400">
                      {activeOrder.currency === 'NGN'
                        ? `₦${Number(activeOrder.amount_due).toLocaleString()}`
                        : `$${Number(activeOrder.amount_due).toFixed(2)}`}
                    </span>
                  </div>
                  <div className="h-[1px] bg-slate-700 my-1" />
                  <div>
                    <p className="text-slate-400 text-[11px]">Bank / Provider</p>
                    <p className="font-bold text-white">{PAYOUT_ACCOUNTS[activeOrder.currency].bankName}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-[11px]">Account Name</p>
                    <p className="font-bold text-white">{PAYOUT_ACCOUNTS[activeOrder.currency].accountName}</p>
                  </div>
                  <div className="flex items-center justify-between bg-slate-900 px-3 py-2 rounded-xl">
                    <div>
                      <p className="text-slate-400 text-[10px]">Account Number</p>
                      <p className="font-mono font-extrabold text-base text-amber-400">
                        {PAYOUT_ACCOUNTS[activeOrder.currency].accountNumber}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        copyText(PAYOUT_ACCOUNTS[activeOrder.currency].accountNumber, 'Account number')
                      }
                      className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
                    >
                      <Copy className="w-4 h-4 text-amber-400" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Include <span className="text-white font-bold">{activeOrder.order_ref}</span> in your transfer narration for instant verification.
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveOrder(null)}
                    className="px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-2xl text-xs font-bold cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    onClick={confirmTransferSent}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                   <Check className="w-4 h-4"/> I Have Made the Transfer
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
