'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GameState, PlacedOrder, OrderType, Theater, Card, LeaderCard,
  THEATER_NAMES, ORDER_NAMES, ORDER_DESCRIPTIONS, ORDER_ICONS,
  FACTION_COLORS, FACTION_NAMES, DeployedCard,
} from '@/engine/types';
import {
  createInitialGameState, drawPhase, deployCard, placeOrder,
  resolveOrders, checkControl, checkVictory, cleanupModifiers,
} from '@/engine/gameEngine';
import { aiDeployPhase, aiOrderPhase } from '@/engine/ai';
import { LEADERS, getDeckCardsByFaction } from '@/data/cards';
import { useProfileStore } from '@/stores/useProfileStore';
import { CardDisplay } from '@/components/cards/CardDisplay';
import { sfx } from '@/lib/sounds';
import {
  Swords, Shield, ShieldPlus, ArrowRightLeft, Bomb, ScrollText, Crown, Castle,
  Rocket, Footprints, Sparkles, Heart, Zap, Eye, RotateCcw, Play, X,
  ChevronDown, ChevronUp, Check,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const ORDER_ICON_MAP: Record<string, LucideIcon> = {
  Swords, ShieldPlus, ArrowRightLeft, Bomb, ScrollText, Crown, Castle,
};

type BattleScreen = 'setup' | 'battle' | 'result';

export default function BattlePage() {
  const [screen, setScreen] = useState<BattleScreen>('setup');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedLeaderIndex, setSelectedLeaderIndex] = useState(0);
  const [selectedHandCard, setSelectedHandCard] = useState<number | null>(null);
  const [selectedTheater, setSelectedTheater] = useState<Theater | null>(null);
  const [pendingOrders, setPendingOrders] = useState<PlacedOrder[]>([]);
  const [showOrderSelect, setShowOrderSelect] = useState(false);
  const [orderTheater, setOrderTheater] = useState<Theater | null>(null);
  const [showLog, setShowLog] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const recordGame = useProfileStore((s) => s.recordGame);
  const logRef = useRef<HTMLDivElement>(null);

  // ---- SETUP ----
  const startGame = useCallback(() => {
    const leader = LEADERS[selectedLeaderIndex];
    const deck = getDeckCardsByFaction(leader.faction);
    // Build a simple 20-card deck
    const deckCards = deck.slice(0, 20);
    while (deckCards.length < 20 && deck.length > 0) {
      deckCards.push(deck[deckCards.length % deck.length]);
    }

    // Pick opponent (different faction)
    const opponentLeaders = LEADERS.filter((l) => l.faction !== leader.faction);
    const oppLeader = opponentLeaders[Math.floor(Math.random() * opponentLeaders.length)];
    const oppDeck = getDeckCardsByFaction(oppLeader.faction);
    const oppDeckCards = oppDeck.slice(0, 20);
    while (oppDeckCards.length < 20 && oppDeck.length > 0) {
      oppDeckCards.push(oppDeck[oppDeckCards.length % oppDeck.length]);
    }

    const state = createInitialGameState(leader, deckCards, oppLeader, oppDeckCards);
    // First draw phase
    const stateAfterDraw = drawPhase(state);
    setGameState(stateAfterDraw);
    setScreen('battle');
    setPendingOrders([]);
    sfx.turnStart();
  }, [selectedLeaderIndex]);

  // ---- DEPLOY ----
  const handleDeploy = useCallback(
    (cardIndex: number, theater: Theater) => {
      if (!gameState || gameState.phase !== 'deploy') return;
      const card = gameState.player.hand[cardIndex];
      if (!card || card.cost > gameState.player.commandPoints) return;
      // Determine theater
      let t = theater;
      if (card.theater && !card.keywords.includes('infiltration')) t = card.theater;
      const newState = deployCard(gameState, cardIndex, t, true);
      setGameState(newState);
      setSelectedHandCard(null);
      setSelectedTheater(null);
      sfx.deploy();
    },
    [gameState]
  );

  // ---- ORDERS ----
  const handleAddOrder = useCallback(
    (type: OrderType, theater: Theater) => {
      if (pendingOrders.length >= 2) return;
      setPendingOrders((prev) => [...prev, { type, theater, revealed: false }]);
      setShowOrderSelect(false);
      setOrderTheater(null);
      sfx.orderPlace();
    },
    [pendingOrders]
  );

  const handleRemoveOrder = useCallback((index: number) => {
    setPendingOrders((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // ---- END TURN: Go to orders phase or resolve ----
  const handleEndDeployPhase = useCallback(() => {
    if (!gameState) return;
    // AI deploys
    let newState = aiDeployPhase(gameState);
    newState = { ...newState, phase: 'orders', waitingForInput: true };
    setGameState(newState);
    setPendingOrders([]);
    sfx.click();
  }, [gameState]);

  const handleSubmitOrders = useCallback(() => {
    if (!gameState || pendingOrders.length === 0) return;
    setIsResolving(true);

    // Place player orders
    let newState = { ...gameState };
    for (const order of pendingOrders) {
      newState = placeOrder(newState, order, true);
    }

    // AI orders
    newState = aiOrderPhase(newState);

    // Resolve
    newState = { ...newState, phase: 'reveal' };
    setGameState(newState);
    sfx.orderReveal();

    // Animate reveal then resolve
    setTimeout(() => {
      sfx.damage();
      let resolved = resolveOrders(newState);
      resolved = checkControl(resolved);
      resolved = checkVictory(resolved);

      if (resolved.winner) {
        setGameState(resolved);
        setScreen('result');
        recordGame(resolved.winner === 'player');
        if (resolved.winner === 'player') sfx.victory();
        else sfx.defeat();
        setIsResolving(false);
        return;
      }

      // Check if any theater changed control
      const controlChanged = (['space', 'ground', 'force'] as Theater[]).some(
        (t) => resolved.theaters[t].controller !== newState.theaters[t].controller &&
               resolved.theaters[t].controller !== 'contested'
      );
      if (controlChanged) sfx.controlGained();

      // Cleanup and start new turn
      const nextTurn = cleanupModifiers(resolved);
      const afterDraw = drawPhase(nextTurn);
      setGameState({ ...afterDraw, phase: 'deploy', waitingForInput: true });
      setPendingOrders([]);
      setIsResolving(false);
      sfx.turnStart();
    }, 2000);
  }, [gameState, pendingOrders, recordGame]);

  // Auto-scroll log
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [gameState?.log.length]);

  // ---- RENDER ----
  if (screen === 'setup') {
    return <BattleSetup leaders={LEADERS} selectedIndex={selectedLeaderIndex} onSelect={setSelectedLeaderIndex} onStart={startGame} />;
  }

  if (screen === 'result' && gameState) {
    return <BattleResult gameState={gameState} onReplay={() => setScreen('setup')} />;
  }

  if (!gameState) return null;

  const isDeployPhase = gameState.phase === 'deploy';
  const isOrderPhase = gameState.phase === 'orders';

  return (
    <div className="h-screen flex flex-col bg-[var(--bg-deep)] overflow-hidden no-select">
      {/* Top Bar: Leaders + Moral */}
      <div className="flex items-center justify-between px-3 py-2 bg-glass border-b border-[var(--border-subtle)]">
        {/* Opponent */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-display font-bold"
            style={{ background: FACTION_COLORS[gameState.opponent.leader.faction].primary }}>
            IA
          </div>
          <div>
            <p className="text-[10px] text-[var(--text-muted)] font-display">{gameState.opponent.leader.name}</p>
            <div className="flex items-center gap-1">
              <Heart size={10} className="text-red-400" />
              <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 rounded-full transition-all duration-500"
                  style={{ width: `${(gameState.opponent.moral / 20) * 100}%` }} />
              </div>
              <span className="text-[10px] font-display text-red-400">{gameState.opponent.moral}</span>
            </div>
          </div>
        </div>

        {/* Turn */}
        <div className="text-center">
          <span className="text-[10px] font-display text-[var(--text-muted)]">TOUR</span>
          <p className="text-lg font-display font-bold leading-none">{gameState.turn}</p>
        </div>

        {/* Player */}
        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-[10px] text-[var(--text-muted)] font-display">{gameState.player.leader.name}</p>
            <div className="flex items-center gap-1 justify-end">
              <span className="text-[10px] font-display text-green-400">{gameState.player.moral}</span>
              <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full transition-all duration-500"
                  style={{ width: `${(gameState.player.moral / 20) * 100}%` }} />
              </div>
              <Heart size={10} className="text-green-400" />
            </div>
          </div>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-display font-bold"
            style={{ background: FACTION_COLORS[gameState.player.leader.faction].primary }}>
            ★
          </div>
        </div>
      </div>

      {/* Resource Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-white/3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Zap size={12} className="text-yellow-400" />
            <span className="text-xs font-display font-bold text-yellow-400">{gameState.player.commandPoints} PC</span>
          </div>
          <div className="flex items-center gap-1">
            <Eye size={12} className="text-cyan-400" />
            <span className="text-xs font-display text-cyan-400">Init: {gameState.player.initiative}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[var(--text-muted)] font-display">
            Deck: {gameState.player.deck.length} | Main: {gameState.player.hand.length}
          </span>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-display font-medium ${
            isDeployPhase ? 'bg-blue-500/20 text-blue-400' :
            isOrderPhase ? 'bg-purple-500/20 text-purple-400' :
            'bg-red-500/20 text-red-400'
          }`}>
            {isDeployPhase ? 'DÉPLOIEMENT' : isOrderPhase ? 'ORDRES' : 'RÉSOLUTION'}
          </span>
        </div>
      </div>

      {/* Theaters */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2">
        {(['space', 'ground', 'force'] as Theater[]).map((theater) => {
          const theaterState = gameState.theaters[theater];
          const theaterClass = theater === 'space' ? 'theater-space' : theater === 'ground' ? 'theater-ground' : 'theater-force';
          const TheaterIcon = theater === 'space' ? Rocket : theater === 'ground' ? Footprints : Sparkles;
          const isControlled = theaterState.controller;

          return (
            <div key={theater} className={`rounded-xl border p-2 ${theaterClass}`}>
              {/* Theater header */}
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <TheaterIcon size={14} />
                  <span className="text-xs font-display font-bold">{THEATER_NAMES[theater]}</span>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-display ${
                  isControlled === 'player' ? 'bg-green-500/20 text-green-400' :
                  isControlled === 'opponent' ? 'bg-red-500/20 text-red-400' :
                  'bg-white/5 text-[var(--text-muted)]'
                }`}>
                  {isControlled === 'player' ? '★ CONTRÔLÉ' :
                   isControlled === 'opponent' ? '⚠ ENNEMI' : 'CONTESTÉ'}
                </span>
              </div>

              {/* Units */}
              <div className="grid grid-cols-2 gap-2">
                {/* Opponent units */}
                <div className="min-h-[60px]">
                  <p className="text-[9px] font-display text-[var(--text-muted)] mb-1">ADVERSAIRE</p>
                  <div className="flex flex-wrap gap-1">
                    {theaterState.opponentUnits.map((unit) => (
                      <UnitChip key={unit.instanceId} unit={unit} isEnemy />
                    ))}
                    {theaterState.opponentUnits.length === 0 && (
                      <span className="text-[10px] text-[var(--text-muted)] italic">Aucune unité</span>
                    )}
                  </div>
                </div>

                {/* Player units */}
                <div className="min-h-[60px]">
                  <p className="text-[9px] font-display text-[var(--text-muted)] mb-1">VOUS</p>
                  <div className="flex flex-wrap gap-1">
                    {theaterState.playerUnits.map((unit) => (
                      <UnitChip key={unit.instanceId} unit={unit} />
                    ))}
                    {theaterState.playerUnits.length === 0 && (
                      <span className="text-[10px] text-[var(--text-muted)] italic">Aucune unité</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Deploy target */}
              {isDeployPhase && selectedHandCard !== null && (
                <button
                  onClick={() => handleDeploy(selectedHandCard, theater)}
                  className="w-full mt-1.5 py-1.5 rounded-lg bg-blue-500/20 border border-blue-500/40 text-blue-400 text-xs font-display font-medium hover:bg-blue-500/30 transition-colors"
                >
                  Déployer ici
                </button>
              )}
            </div>
          );
        })}

        {/* Pending Orders display */}
        {isOrderPhase && pendingOrders.length > 0 && (
          <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-3">
            <p className="text-xs font-display text-purple-400 mb-2">
              ORDRES PLANIFIÉS ({pendingOrders.length}/2)
            </p>
            <div className="space-y-1.5">
              {pendingOrders.map((order, i) => (
                <div key={i} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-1.5">
                  <span className="text-xs font-medium">
                    {ORDER_NAMES[order.type]} → {THEATER_NAMES[order.theater]}
                  </span>
                  <button onClick={() => handleRemoveOrder(i)} className="text-red-400 hover:text-red-300">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Hand + Actions */}
      <div className="border-t border-[var(--border-subtle)] bg-glass">
        {/* Hand */}
        {isDeployPhase && (
          <div className="px-2 pt-2">
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {gameState.player.hand.map((card, i) => (
                <motion.div
                  key={`${card.id}-${i}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="shrink-0"
                >
                  <div
                    className={`relative cursor-pointer transition-all ${
                      selectedHandCard === i ? 'ring-2 ring-blue-400 scale-105' : ''
                    } ${card.cost > gameState.player.commandPoints ? 'opacity-40' : ''}`}
                    onClick={() => { setSelectedHandCard(selectedHandCard === i ? null : i); sfx.cardSelect(); }}
                  >
                    <CardDisplay card={card} size="sm" />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-2 px-3 py-2 pb-20">
          {isDeployPhase && (
            <button
              onClick={handleEndDeployPhase}
              className="flex-1 py-2.5 rounded-xl font-display font-bold text-xs tracking-wider"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}
            >
              PHASE ORDRES →
            </button>
          )}

          {isOrderPhase && (
            <>
              {/* Add order buttons for each theater */}
              {pendingOrders.length < 2 && (
                <div className="flex gap-1.5 flex-1">
                  {(['space', 'ground', 'force'] as Theater[]).map((t) => {
                    const Icon = t === 'space' ? Rocket : t === 'ground' ? Footprints : Sparkles;
                    return (
                      <button
                        key={t}
                        onClick={() => {
                          setOrderTheater(t);
                          setShowOrderSelect(true);
                        }}
                        className="flex-1 py-2 rounded-lg bg-white/5 border border-[var(--border-subtle)] text-xs font-display flex items-center justify-center gap-1 hover:bg-white/10 transition-colors"
                      >
                        <Icon size={12} />
                        {THEATER_NAMES[t]}
                      </button>
                    );
                  })}
                </div>
              )}

              {pendingOrders.length > 0 && (
                <button
                  onClick={handleSubmitOrders}
                  disabled={isResolving}
                  className="py-2.5 px-6 rounded-xl font-display font-bold text-xs tracking-wider disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #dc2626, #ca8a04)' }}
                >
                  {isResolving ? '...' : 'RÉVÉLER ⚔'}
                </button>
              )}
            </>
          )}

          {/* Log toggle */}
          <button
            onClick={() => setShowLog(!showLog)}
            className="p-2.5 rounded-xl bg-white/5 border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-white transition-colors"
          >
            <ScrollText size={16} />
          </button>
        </div>
      </div>

      {/* Order Selection Modal */}
      <AnimatePresence>
        {showOrderSelect && orderTheater && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center"
            onClick={() => setShowOrderSelect(false)}
          >
            <div className="absolute inset-0 bg-black/60" />
            <motion.div
              initial={{ y: 300 }}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              className="relative z-10 w-full max-w-lg bg-glass rounded-t-2xl p-4 pb-24"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-display font-bold text-sm">
                  Ordre → {THEATER_NAMES[orderTheater]}
                </h3>
                <button onClick={() => setShowOrderSelect(false)}><X size={18} className="text-white/60" /></button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(ORDER_NAMES) as OrderType[]).map((orderType) => {
                  const iconName = ORDER_ICONS[orderType];
                  const IconComp = ORDER_ICON_MAP[iconName] || Swords;
                  return (
                    <button
                      key={orderType}
                      onClick={() => handleAddOrder(orderType, orderTheater)}
                      className="bg-white/5 border border-[var(--border-subtle)] rounded-xl p-3 text-left hover:bg-white/10 transition-colors"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <IconComp size={16} className="text-purple-400" />
                        <span className="text-sm font-display font-medium">{ORDER_NAMES[orderType]}</span>
                      </div>
                      <p className="text-[10px] text-[var(--text-muted)] leading-snug">
                        {ORDER_DESCRIPTIONS[orderType]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Battle Log */}
      <AnimatePresence>
        {showLog && (
          <motion.div
            initial={{ x: 300 }}
            animate={{ x: 0 }}
            exit={{ x: 300 }}
            className="fixed top-0 right-0 bottom-0 w-72 bg-glass z-50 border-l border-[var(--border-subtle)] flex flex-col"
          >
            <div className="flex items-center justify-between p-3 border-b border-[var(--border-subtle)]">
              <span className="font-display font-bold text-sm">Journal de Combat</span>
              <button onClick={() => setShowLog(false)}><X size={18} /></button>
            </div>
            <div ref={logRef} className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {gameState.log.map((entry, i) => (
                <div key={i} className={`text-[11px] leading-snug px-2 py-1 rounded-lg ${
                  entry.type === 'damage' ? 'bg-red-500/10 text-red-300' :
                  entry.type === 'deploy' ? 'bg-blue-500/10 text-blue-300' :
                  entry.type === 'order' ? 'bg-purple-500/10 text-purple-300' :
                  entry.type === 'control' ? 'bg-green-500/10 text-green-300' :
                  entry.type === 'victory' ? 'bg-yellow-500/10 text-yellow-300' :
                  'text-[var(--text-secondary)]'
                }`}>
                  {entry.message}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---- Sub-components ----

function UnitChip({ unit, isEnemy = false }: { unit: DeployedCard; isEnemy?: boolean }) {
  const factionColor = FACTION_COLORS[unit.faction];
  return (
    <div
      className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium border ${
        isEnemy ? 'border-red-500/30 bg-red-500/10' : 'border-green-500/30 bg-green-500/10'
      }`}
      title={`${unit.name} - ATK:${unit.atk} HP:${unit.currentHp}/${unit.hp}`}
    >
      <span className="truncate max-w-[60px]">{unit.name.split(' ').slice(-1)}</span>
      <span className="text-red-400 font-display">{unit.atk}</span>
      <span className="text-[var(--text-muted)]">/</span>
      <span className={`font-display ${unit.currentHp < (unit.hp || 0) ? 'text-orange-400' : 'text-blue-400'}`}>
        {unit.currentHp}
      </span>
    </div>
  );
}

function BattleSetup({
  leaders,
  selectedIndex,
  onSelect,
  onStart,
}: {
  leaders: LeaderCard[];
  selectedIndex: number;
  onSelect: (i: number) => void;
  onStart: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <h1 className="font-display font-bold text-2xl text-center mb-2">Combat Demo</h1>
        <p className="text-sm text-[var(--text-secondary)] text-center mb-6">
          Choisissez votre Leader et affrontez l&apos;IA.
        </p>

        <div className="space-y-3 mb-6">
          {leaders.map((leader, i) => (
            <button
              key={leader.id}
              onClick={() => { onSelect(i); sfx.click(); }}
              className={`w-full flex items-center gap-3 p-3 rounded-xl bg-glass-light text-left transition-all ${
                selectedIndex === i
                  ? 'ring-2 scale-[1.02]'
                  : 'opacity-60 hover:opacity-80'
              }`}
              style={{
                borderLeft: `3px solid ${FACTION_COLORS[leader.faction].primary}`,
                ...(selectedIndex === i ? { '--tw-ring-color': FACTION_COLORS[leader.faction].primary } as React.CSSProperties : {}),
              }}
            >
              <CardDisplay card={leader} size="sm" />
              <div className="flex-1">
                <h3 className="font-display font-bold text-sm">{leader.name}</h3>
                <p className="text-xs" style={{ color: FACTION_COLORS[leader.faction].accent }}>
                  {FACTION_NAMES[leader.faction]}
                </p>
                <p className="text-[10px] text-[var(--text-muted)] mt-1">
                  Initiative: {leader.initiative} | +{leader.commandBonus} PC
                </p>
                <p className="text-[10px] text-[var(--text-secondary)] mt-0.5 line-clamp-2">
                  {leader.leaderAbility}
                </p>
              </div>
              {selectedIndex === i && (
                <Check size={20} className="text-green-400" />
              )}
            </button>
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => { onStart(); sfx.click(); }}
          className="w-full py-3.5 rounded-xl font-display font-bold text-sm tracking-wider flex items-center justify-center gap-2"
          style={{
            background: `linear-gradient(135deg, ${FACTION_COLORS[leaders[selectedIndex].faction].primary}, ${FACTION_COLORS[leaders[selectedIndex].faction].secondary})`,
            boxShadow: `0 0 30px ${FACTION_COLORS[leaders[selectedIndex].faction].primary}40`,
          }}
        >
          <Play size={18} /> LANCER LE COMBAT
        </motion.button>
      </motion.div>
    </div>
  );
}

function BattleResult({ gameState, onReplay }: { gameState: GameState; onReplay: () => void }) {
  const won = gameState.winner === 'player';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 15 }}
        className="text-center"
      >
        <div
          className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center"
          style={{
            background: won
              ? 'linear-gradient(135deg, #22c55e, #16a34a)'
              : 'linear-gradient(135deg, #dc2626, #991b1b)',
            boxShadow: won
              ? '0 0 40px rgba(34, 197, 94, 0.4)'
              : '0 0 40px rgba(220, 38, 38, 0.4)',
          }}
        >
          {won ? <Crown size={40} className="text-white" /> : <X size={40} className="text-white" />}
        </div>

        <h1 className="font-display font-black text-4xl mb-2">
          {won ? 'VICTOIRE' : 'DÉFAITE'}
        </h1>
        <p className="text-[var(--text-secondary)] mb-2">
          {won ? 'La galaxie est à vous, Commandant.' : 'La galaxie attend un nouveau champion.'}
        </p>
        <p className="text-xs text-[var(--text-muted)] mb-6">
          Tour {gameState.turn} • Moral : {gameState.player.moral} vs {gameState.opponent.moral}
        </p>

        <div className="flex gap-3 justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onReplay}
            className="px-8 py-3 rounded-xl font-display font-bold text-sm"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}
          >
            <span className="flex items-center gap-2"><RotateCcw size={16} /> REJOUER</span>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
