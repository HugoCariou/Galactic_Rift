'use client';

import { useState, useMemo, useEffect } from 'react';
import { LEADERS, getDeckCardsByFaction, getCardById } from '@/data/cards';
import { useDeckStore } from '@/stores/useDeckStore';
import { useCollectionStore } from '@/stores/useCollectionStore';
import { CardDisplay } from '@/components/cards/CardDisplay';
import { CardDetail } from '@/components/cards/CardDetail';
import {
  Card, LeaderCard, Faction, DeckConfig,
  FACTION_COLORS, FACTION_NAMES, CARD_TYPE_NAMES, THEATER_NAMES,
} from '@/engine/types';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Check, Plus, Minus, Wand2,
  Save, Trash2, BarChart3, X, Layers, Swords, Sparkles,
} from 'lucide-react';

type Step = 'leader' | 'build';

export default function DeckBuilderPage() {
  const [step, setStep] = useState<Step>('leader');
  const [selectedLeader, setSelectedLeader] = useState<LeaderCard | null>(null);
  const [deckCards, setDeckCards] = useState<string[]>([]);
  const [deckName, setDeckName] = useState('Mon Deck');
  const [detailCard, setDetailCard] = useState<Card | LeaderCard | null>(null);
  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
  const { saveDeck, autoFillDeck, decks, deleteDeck } = useDeckStore();
  const { hasCard, initializeStarterCollection } = useCollectionStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    initializeStarterCollection();
  }, [initializeStarterCollection]);

  const availableCards = useMemo(() => {
    if (!selectedLeader) return [];
    return getDeckCardsByFaction(selectedLeader.faction);
  }, [selectedLeader]);

  const addCard = (cardId: string) => {
    if (deckCards.length >= 20) return;
    const card = getCardById(cardId);
    if (!card) return;
    const count = deckCards.filter((id) => id === cardId).length;
    const maxCopies = card.rarity === 'legendary' || card.rarity === 'epic' ? 1 : 2;
    if (count >= maxCopies) return;
    setDeckCards([...deckCards, cardId]);
  };

  const removeCard = (cardId: string) => {
    const idx = deckCards.indexOf(cardId);
    if (idx >= 0) {
      setDeckCards(deckCards.filter((_, i) => i !== idx));
    }
  };

  const handleAutoFill = () => {
    if (!selectedLeader) return;
    const autoDeck = autoFillDeck(selectedLeader.id, selectedLeader.faction);
    setDeckCards(autoDeck.cardIds);
  };

  const handleSave = () => {
    if (!selectedLeader || deckCards.length !== 20) return;
    const deck: DeckConfig = {
      id: editingDeckId || `deck-${Date.now()}`,
      name: deckName,
      faction: selectedLeader.faction,
      leaderId: selectedLeader.id,
      cardIds: deckCards,
      createdAt: Date.now(),
    };
    saveDeck(deck);
    setStep('leader');
    setSelectedLeader(null);
    setDeckCards([]);
    setEditingDeckId(null);
  };

  const handleEditDeck = (deck: DeckConfig) => {
    const leader = LEADERS.find((l) => l.id === deck.leaderId);
    if (!leader) return;
    setSelectedLeader(leader);
    setDeckCards([...deck.cardIds]);
    setDeckName(deck.name);
    setEditingDeckId(deck.id);
    setStep('build');
  };

  // Deck stats
  const costCurve = useMemo(() => {
    const curve: Record<number, number> = {};
    deckCards.forEach((id) => {
      const card = getCardById(id);
      if (card) {
        const cost = Math.min(card.cost, 6); // Cap display at 6+
        curve[cost] = (curve[cost] || 0) + 1;
      }
    });
    return curve;
  }, [deckCards]);

  if (!mounted) return null;

  // ---- LEADER SELECTION ----
  if (step === 'leader') {
    return (
      <div className="max-w-lg mx-auto px-3 pt-4 pb-24">
        <h1 className="font-display font-bold text-2xl mb-1">Deck Builder</h1>
        <p className="text-sm text-[var(--text-secondary)] mb-6">
          Choisissez un Leader, puis construisez votre deck de 20 cartes.
        </p>

        {/* Existing decks */}
        {decks.length > 0 && (
          <div className="mb-6">
            <h2 className="font-display font-bold text-sm text-[var(--text-muted)] mb-3">
              DECKS EXISTANTS
            </h2>
            <div className="space-y-2">
              {decks.map((deck) => (
                <div
                  key={deck.id}
                  className="flex items-center gap-3 bg-glass-light rounded-xl p-3"
                  style={{ borderLeft: `3px solid ${FACTION_COLORS[deck.faction].primary}` }}
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{deck.name}</p>
                    <p className="text-[10px] text-[var(--text-muted)]">
                      {FACTION_NAMES[deck.faction]} • {deck.cardIds.length} cartes
                    </p>
                  </div>
                  <button
                    onClick={() => handleEditDeck(deck)}
                    className="text-xs text-blue-400 px-3 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 transition-colors font-display"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => deleteDeck(deck.id)}
                    className="text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <h2 className="font-display font-bold text-sm text-[var(--text-muted)] mb-3">
          NOUVEAU DECK — CHOIX DU LEADER
        </h2>

        <div className="space-y-3">
          {LEADERS.map((leader) => (
            <motion.button
              key={leader.id}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setSelectedLeader(leader);
                setDeckCards([]);
                setDeckName(`Deck ${FACTION_NAMES[leader.faction]}`);
                setEditingDeckId(null);
                setStep('build');
              }}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-glass-light text-left card-hover"
              style={{ borderLeft: `3px solid ${FACTION_COLORS[leader.faction].primary}` }}
            >
              <CardDisplay card={leader} size="sm" />
              <div className="flex-1">
                <h3 className="font-display font-bold text-sm">{leader.name}</h3>
                <p className="text-xs" style={{ color: FACTION_COLORS[leader.faction].accent }}>
                  {FACTION_NAMES[leader.faction]}
                </p>
                <p className="text-[10px] text-[var(--text-muted)] mt-1 line-clamp-2">
                  {leader.leaderAbility}
                </p>
              </div>
              <ChevronRight size={18} className="text-[var(--text-muted)]" />
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  // ---- DECK BUILDING ----
  return (
    <div className="max-w-5xl mx-auto px-3 pt-4 pb-24">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => { setStep('leader'); setSelectedLeader(null); setDeckCards([]); }}
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="flex-1">
          <input
            value={deckName}
            onChange={(e) => setDeckName(e.target.value)}
            className="bg-transparent font-display font-bold text-lg text-white focus:outline-none border-b border-transparent focus:border-blue-500/40 w-full"
            maxLength={30}
          />
          <p className="text-[10px] font-display" style={{ color: FACTION_COLORS[selectedLeader!.faction].accent }}>
            {selectedLeader!.name} • {FACTION_NAMES[selectedLeader!.faction]}
          </p>
        </div>
        <span className={`text-sm font-display font-bold ${deckCards.length === 20 ? 'text-green-400' : 'text-red-400'}`}>
          {deckCards.length}/20
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={handleAutoFill}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/20 text-purple-400 text-xs font-display hover:bg-purple-500/30 transition-colors"
        >
          <Wand2 size={14} /> Auto-remplir
        </button>
        <button
          onClick={handleSave}
          disabled={deckCards.length !== 20}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/20 text-green-400 text-xs font-display hover:bg-green-500/30 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Save size={14} /> Sauvegarder
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Available cards */}
        <div>
          <h2 className="font-display font-bold text-sm text-[var(--text-muted)] mb-2">
            CARTES DISPONIBLES
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {availableCards.map((card) => {
              const inDeck = deckCards.filter((id) => id === card.id).length;
              const maxCopies = card.rarity === 'legendary' || card.rarity === 'epic' ? 1 : 2;
              const canAdd = inDeck < maxCopies && deckCards.length < 20;

              return (
                <div key={card.id} className="relative">
                  <CardDisplay
                    card={card}
                    size="sm"
                    onClick={() => setDetailCard(card)}
                    count={inDeck > 0 ? inDeck : undefined}
                  />
                  <button
                    onClick={(e) => { e.stopPropagation(); addCard(card.id); }}
                    disabled={!canAdd}
                    className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-green-500/80 text-white flex items-center justify-center disabled:bg-gray-500/40 disabled:text-gray-500 z-10"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Current deck */}
        <div>
          <h2 className="font-display font-bold text-sm text-[var(--text-muted)] mb-2">
            VOTRE DECK
          </h2>

          {/* Cost curve */}
          <div className="bg-glass-light rounded-xl p-3 mb-3">
            <div className="flex items-center gap-1.5 mb-2">
              <BarChart3 size={14} className="text-[var(--text-muted)]" />
              <span className="text-xs font-display text-[var(--text-muted)]">Courbe de coût</span>
            </div>
            <div className="flex items-end gap-1 h-12">
              {[0, 1, 2, 3, 4, 5, 6].map((cost) => {
                const count = costCurve[cost] || 0;
                const maxH = 48;
                const h = count > 0 ? Math.max(8, (count / 6) * maxH) : 0;
                return (
                  <div key={cost} className="flex-1 flex flex-col items-center gap-0.5">
                    <div
                      className="w-full rounded-sm transition-all"
                      style={{
                        height: h,
                        background: count > 0
                          ? FACTION_COLORS[selectedLeader!.faction].primary
                          : 'transparent',
                        opacity: 0.7,
                      }}
                    />
                    <span className="text-[9px] text-[var(--text-muted)] font-display">
                      {cost === 6 ? '6+' : cost}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Deck list */}
          <div className="space-y-1">
            {deckCards.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] text-center py-8">
                Ajoutez des cartes depuis la liste à gauche.
              </p>
            ) : (
              [...new Set(deckCards)].map((cardId) => {
                const card = getCardById(cardId);
                if (!card) return null;
                const count = deckCards.filter((id) => id === cardId).length;
                return (
                  <div
                    key={cardId}
                    className="flex items-center gap-2 bg-white/5 rounded-lg px-2 py-1.5 group"
                  >
                    <div
                      className="w-1 h-6 rounded-full"
                      style={{ background: FACTION_COLORS[card.faction].primary }}
                    />
                    <span className="text-xs text-yellow-400 font-display w-4">{card.cost}</span>
                    <span className="text-xs flex-1 truncate">{card.name}</span>
                    <span className="text-[10px] text-[var(--text-muted)] font-display">
                      {CARD_TYPE_NAMES[card.type]}
                    </span>
                    <span className="text-xs font-display text-[var(--text-secondary)]">×{count}</span>
                    <button
                      onClick={() => removeCard(cardId)}
                      className="opacity-0 group-hover:opacity-100 text-red-400 p-0.5 transition-opacity"
                    >
                      <Minus size={14} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Card Detail */}
      {detailCard && (
        <CardDetail card={detailCard} onClose={() => setDetailCard(null)} />
      )}
    </div>
  );
}
