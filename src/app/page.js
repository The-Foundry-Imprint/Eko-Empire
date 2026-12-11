'use client';

import React, { useState, useEffect } from 'react';
import { CityCanvas } from '../components/CityCanvas';
import { EkoSocialHUD } from '../components/EkoSocialHUD';
import { supabase } from '../lib/supabase';
import { Gem, X, Copy, Clock } from 'lucide-react';

export const dynamic = 'force-dynamic';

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
  },
};

export default function EkoEmpireGame() {
  const [playerId, setPlayerId] = useState('');
  const [playerName, setPlayerName] = useState('Chief_Eko');
  const [isLoaded, setIsLoaded] = useState(false);

  const [activeZone, setActiveZone] = useState('none');
  const [enteredZone, setEnteredZone] = useState(null);
  const [bumpAlert, setBumpAlert] = useState(false);
  const [statusToast, setStatusToast] = useState('');

  const [isAtHome, setIsAtHome] = useState(true);
  const [travelMode, setTravelMode] = useState('walk');
  const [controlMode, setControlMode] = useState('arrows');
  const [tiltEnabled, setTiltEnabled] = useState(false);

  const [playerPos, setPlayerPos] = useState({ x: 0, z: 1.5, rotY: 0 });
  const [zoomDist, setZoomDist] = useState(11);
  const [camYaw, setCamYaw] = useState(0);
  const [camPitch, setCamPitch] = useState(0.68);
  const [navTarget, setNavTarget] = useState(null);

  const [equippedCar, setEquippedCar] = useState('danfo');
  const [carColor, setCarColor] = useState('#eab308');
  const [carModelUrl, setCarModelUrl] = useState('/models/player-car.glb');
  const [ownedCars, setOwnedCars] = useState(['danfo']);

  const [ownedHouses, setOwnedHouses] = useState({});
  const [activeHomeId, setActiveHomeId] = useState('home_rank1_meadow');
  const [ownedFurniture, setOwnedFurniture] = useState(['sofa_lounge']);
  const [activeHomeActivity, setActiveHomeActivity] = useState(null);
  const [homeVibeText, setHomeVibeText] = useState('Enjoying a quiet morning at home');
  const [comfort, setComfort] = useState(65);

  const [cash, setCash] = useState(50000);
  const [vault, setVault] = useState(20000);
  const [gems, setGems] = useState(15);

  const [suyaLevel, setSuyaLevel] = useState(1);
  const [logisticsLevel, setLogisticsLevel] = useState(0);
  const [uncollectedProfit, setUncollectedProfit] = useState(0);

  const [payCurrency, setPayCurrency] = useState('NGN');
  const [selectedPack, setSelectedPack] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);
  const [orderSecondsLeft, setOrderSecondsLeft] = useState(1800);

  const [controls, setControls] = useState({
    gas: false,
    rev: false,
    forward: false,
    backward: false,
    left: false,
    right: false,
    steer: 0,
  });

  const showToast = (msg) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(''), 2600);
  };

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

  useEffect(() => {
    if (!isLoaded || !playerId || !supabase) return;
    const timer = setTimeout(async () => {
      await supabase.from('player_saves').upsert({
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
    }, 900);
    return () => clearTimeout(timer);
  }, [
    isLoaded,
    playerId,
    playerName,
    cash,
    vault,
    gems,
    suyaLevel,
    logisticsLevel,
    equippedCar,
    ownedCars,
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      const comfortBonus = 1 + Math.min(comfort, 100) * 0.005;
      const rate = Math.round((suyaLevel * 450 + logisticsLevel * 1200) * comfortBonus);
      setUncollectedProfit((prev) => prev + rate);
    }, 2000);
    return () => clearInterval(interval);
  }, [suyaLevel, logisticsLevel, comfort]);

  useEffect(() => {
    if (!activeOrder || orderSecondsLeft <= 0) return;
    const t = setInterval(() => {
      setOrderSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [activeOrder, orderSecondsLeft]);

  useEffect(() => {
    if (controlMode !== 'tilt' || !tiltEnabled) return;
    const handleOrientation = (event) => {
      const isLandscape =
        typeof window !== 'undefined' &&
        window.matchMedia('(orientation: landscape)').matches;
      const rawTilt = isLandscape ? event.beta || 0 : event.gamma || 0;
      const clamped = Math.max(-25, Math.min(25, rawTilt));
      const normalized = Math.abs(clamped) < 3 ? 0 : clamped / 25;
      setControls((prev) => ({ ...prev, steer: normalized }));
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
      setControls((prev) => ({ ...prev, steer: 0 }));
    };
  }, [controlMode, tiltEnabled]);

  const handleCycleControlMode = async () => {
    const next = controlMode === 'arrows' ? 'tilt' : 'arrows';
    setControlMode(next);
    if (next === 'tilt') {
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

  const handleToggleHome = (goHome, mode = 'walk') => {
    setIsAtHome(goHome);
    setTravelMode(goHome ? 'walk' : mode);
    setControls({
      gas: false,
      rev: false,
      forward: false,
      backward: false,
      left: false,
      right: false,
      steer: 0,
    });
    if (goHome) {
      setNavTarget(null);
      setHomeVibeText('Back home in Eko');
    } else {
      showToast(mode === 'drive' ? 'Stepped out by car!' : 'Stepped out on foot!');
    }
  };

  const handleBuyHouse = (house) => {
    if (ownedHouses[house.id]) return;
    if (cash < house.price) {
      showToast(`Need ₦${house.price.toLocaleString()} cash!`);
      return;
    }
    setCash((c) => c - house.price);
    setOwnedHouses((prev) => ({ ...prev, [house.id]: playerName }));
    setActiveHomeId(house.id);
    setIsAtHome(true);
    setHomeVibeText(`Welcome to your new ${house.name}!`);
    showToast(`Bought ${house.name}!`);
  };

  const handleBuyFurniture = (item) => {
    if (ownedFurniture.includes(item.id)) return;
    if (cash < item.price) {
      showToast(`Need ₦${item.price.toLocaleString()} cash!`);
      return;
    }
    setCash((c) => c - item.price);
    setOwnedFurniture((prev) => [...prev, item.id]);
    setComfort((prev) => Math.min(100, prev + (item.comfortGain || 10)));
    showToast(`Placed ${item.name} at home!`);
  };

  const handleUseFurniture = (item) => {
    setActiveHomeActivity(item.id);
    setHomeVibeText(item.statusText);
    setComfort((prev) => Math.min(100, prev + (item.comfortGain || 10)));
    setCash((c) => c + (item.rewardCash || 1000));
    showToast(`${item.actionLabel}! +₦${(item.rewardCash || 1000).toLocaleString()}`);
  };
  const handleInteractHomeProp = (prop) => {
    if (!prop) return;
    setActiveHomeActivity(prop.id);
    setHomeVibeText(prop.statusText || `${prop.name} in use`);
    setComfort((prev) => Math.min(100, prev + (prop.comfortGain || 10)));
    setCash((c) => c + (prop.rewardCash || 1000));
    showToast(`${prop.actionLabel || prop.name}! +₦${(prop.rewardCash || 1000).toLocaleString()}`);
  };

  const handleEnterLocation = (zone) => {
    if (!zone || zone === 'none') return;
    setEnteredZone(zone);
  };

  const handleZoneAction = (zone, actionType) => {
    const rewards = {
      tycoon: { cash: 8500, msg: 'Ran a full shift at Yaba Suya & Logistics HQ!' },
      bank: { cash: 3000, msg: 'Completed VIP client teller task at Eko Bank!' },
      market: { cash: 6000, msg: 'Hustled wholesale stock at Balogun & Old-Town Market!' },
      car_park: { cash: 4500, msg: 'Dispatched passengers at Oshodi Terminal!' },
      game_spot: { cash: 5000, msg: 'Won a high-stakes tournament at Teslim Arena!' },
      hotel: { cash: 7000, msg: 'Hosted VIP guests at VI Grand Skyscraper Hotel!' },
      resort: { cash: 6500, msg: 'Curated beachside vibes at Lekki Marina & Resort!' },
      club: { cash: 7500, msg: 'Worked the night crowd at Eko Vibes Rooftop Club!' },
      mosque: { cash: 1500, msg: 'Found peace & community blessing at Central Mosque.' },
      church: { cash: 1500, msg: 'Found peace & community blessing at Grace Cathedral.' },
    };
    const r = rewards[zone] || { cash: 2500, msg: 'Completed activity in Eko!' };
    const bonus = actionType === 'grind' ? Math.round(r.cash * 1.25) : r.cash;
    setCash((c) => c + bonus);
    showToast(`${r.msg} +₦${bonus.toLocaleString()}`);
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

  const handleUpgradeCompany = (kind, cost) => {
    if (cash < cost) {
      showToast(`Need ₦${cost.toLocaleString()} cash!`);
      return;
    }
    setCash((c) => c - cost);
    if (kind === 'suya') setSuyaLevel((l) => l + 1);
    if (kind === 'logistics') setLogisticsLevel((l) => l + 1);
    showToast('Company upgraded!');
  };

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
    showToast(`Transfer submitted (${activeOrder.order_ref})!`);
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

  const mins = String(Math.floor(orderSecondsLeft / 60)).padStart(2, '0');
  const secs = String(orderSecondsLeft % 60).padStart(2, '0');

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden touch-none select-none font-sans text-white bg-slate-950">
      {bumpAlert && (
        <div className="absolute inset-0 border-4 border-rose-500/80 pointer-events-none z-20" />
      )}

      {statusToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-slate-950/95 border border-emerald-400/60 text-emerald-300 text-xs font-bold px-4 py-2 rounded-full shadow-2xl z-40">
          {statusToast}
        </div>
      )}

      <CityCanvas
        playerName={playerName}
        onEnterZone={(z) => setActiveZone(z)}
        controls={controls}
        travelMode={travelMode}
        zoomDist={zoomDist}
        onZoomChange={setZoomDist}    
        camYaw={camYaw}
        onCamYawChange={setCamYaw}
        camPitch={camPitch}
        onCamPitchChange={setCamPitch}
        isAtHome={isAtHome}
        ownedFurniture={ownedFurniture}
        activeHomeActivity={activeHomeActivity}
        activeHomeId={activeHomeId}
        onInteractHomeProp={handleInteractHomeProp}
        ownedCars={ownedCars}
        carColor={carColor}
        carModelUrl={carModelUrl}
        ownedHouses={ownedHouses}
        navTarget={navTarget}
        playerPos={playerPos}
        onPlayerPositionChange={setPlayerPos}
        onCollisionBump={triggerCollisionFeedback}
      />

      <EkoSocialHUD
        playerName={playerName}
        cash={cash}
        vault={vault}
        gems={gems}
        comfort={comfort}
        activeZone={activeZone}
        onOpenZone={handleEnterLocation}
        onOpenStore={() => setActiveZone('store')}
        onTransferVault={handleTransferVault}
        isAtHome={isAtHome}
        onToggleHome={handleToggleHome}
        travelMode={travelMode}
        zoomDist={zoomDist}
        onZoomChange={setZoomDist}
        camYaw={camYaw}
        onCamYawChange={setCamYaw}
        camPitch={camPitch}
        onCamPitchChange={setCamPitch}
        onChangeTravelMode={setTravelMode}
        controlMode={controlMode}
        onCycleControlMode={handleCycleControlMode}
        setControls={setControls}
        playerPos={playerPos}
        navTarget={navTarget}
        onSelectNavTarget={setNavTarget}
        ownedHouses={ownedHouses}
        onBuyHouse={handleBuyHouse}
        ownedFurniture={ownedFurniture}
        onBuyFurniture={handleBuyFurniture}
        activeHomeActivity={activeHomeActivity}
        homeVibeText={homeVibeText}
        onUseFurniture={handleUseFurniture}
        ownedCars={ownedCars}
        suyaLevel={suyaLevel}
        logisticsLevel={logisticsLevel}
        uncollectedProfit={uncollectedProfit}
        onCollectProfit={() => {
          setCash((c) => c + uncollectedProfit);
          setUncollectedProfit(0);
        }}
        onUpgradeCompany={handleUpgradeCompany}
      />

      {enteredZone && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-extrabold text-emerald-400 uppercase">
                {enteredZone.replace('_', ' ')}
              </h2>
              <button
                type="button"
                onClick={() => setEnteredZone(null)}
                className="p-1.5 bg-slate-800 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300">
              You stepped inside. Pick what you want to do right now:
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  handleZoneAction(enteredZone, 'quick');
                  setEnteredZone(null);
                }}
                className="w-full py-2.5 px-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs text-left cursor-pointer"
              >
                💼 Quick Gig / Hustle (Earn Cash)
              </button>
              <button
                type="button"
                onClick={() => {
                  handleZoneAction(enteredZone, 'grind');
                  setEnteredZone(null);
                }}
                className="w-full py-2.5 px-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs text-left cursor-pointer"
              >
                🔥 Overtime Boss Grind (+25% Payout)
              </button>
              <button
                type="button"
                onClick={() => {
                  setEnteredZone(null);
                  handleToggleHome(true, 'walk');
                }}
                className="w-full py-2.5 px-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-purple-200 font-bold text-xs text-left cursor-pointer"
              >
                🏡 Head Back Home
              </button>
            </div>
          </div>
        </div>
      )}

      {activeZone === 'store' && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-5 shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-extrabold flex items-center gap-2 text-amber-400">
                <Gem className="w-5 h-5" /> Eko VIP Top-Up Store
              </h2>
              <button
                type="button"
                onClick={() => setActiveZone('none')}
                className="p-1.5 bg-slate-800 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!activeOrder ? (
              <>
                <div className="flex gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => setPayCurrency('NGN')}
                    className={`flex-1 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                      payCurrency === 'NGN'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    NGN (GTBank)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayCurrency('USD')}
                    className={`flex-1 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                      payCurrency === 'USD'
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    USD (Grey)
                  </button>
                </div>

                <div className="space-y-2.5">
                  {TOPUP_PACKS.map((pack) => (
                    <div
                      key={pack.id}
                      className="bg-slate-800 p-3.5 rounded-2xl flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-sm">{pack.name}</p>
                        <p className="text-xs text-emerald-400">{pack.bonus}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => startTopUpOrder(pack)}
                        className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                      >
                        {payCurrency === 'NGN'
                          ? `₦${pack.ngnPrice.toLocaleString()}`
                          : `$${pack.usdPrice}`}
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between bg-slate-800/90 px-3.5 py-2.5 rounded-2xl">
                  <span>
                    Ref: <strong className="text-white">{activeOrder.order_ref}</strong>
                  </span>
                  <span className="flex items-center gap-1 text-amber-300 font-bold">
                    <Clock className="w-3.5 h-3.5" /> {mins}:{secs}
                  </span>
                </div>

                <div className="bg-slate-800 p-3.5 rounded-2xl space-y-1.5">
                  <p className="text-slate-400">
                    Transfer{' '}
                    <strong className="text-emerald-400">
                      {activeOrder.currency === 'NGN'
                        ? `₦${activeOrder.amount_due.toLocaleString()}`
                        : `$${activeOrder.amount_due}`}
                    </strong>{' '}
                    for <strong>{selectedPack?.name}</strong>
                  </p>
                  <p>
                    Bank: <strong>{PAYOUT_ACCOUNTS[activeOrder.currency].bankName}</strong>
                  </p>
                  <p>
                    Account Name:{' '}
                    <strong>{PAYOUT_ACCOUNTS[activeOrder.currency].accountName}</strong>
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span>
                      Account #:{' '}
                      <strong>{PAYOUT_ACCOUNTS[activeOrder.currency].accountNumber}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          PAYOUT_ACCOUNTS[activeOrder.currency].accountNumber,
                          'Account number'
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 flex items-center gap-1 font-bold cursor-pointer"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={confirmTransferSent}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 rounded-2xl cursor-pointer"
                >
                  I Have Sent Transfer
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
