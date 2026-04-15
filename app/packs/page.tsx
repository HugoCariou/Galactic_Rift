'use client';

import { useState, useCallback } from 'react';
import { PACKS } from '@/data/factions';
import { ALL_CARDS, DECK_CARDS } from '@/data/cards';
import { useCollectionStore } from '@/stores/useCollectionStore';
import { useProfileStore } from '@/stores/useProfileStore';
import { CardDisplay } from '@/components/cards/CardDisplay';
import { Card, LeaderCard, Rarity, PackConfig, RARITY_COLORS } from '@/engine/types';
import { motion, AnimatePresence } from 'framer-motion';
import { PackageOpen, Sparkles, ChevronRight, X } from 'lucide-react';
import { sfx } from '@/lib/sounds';

const RARITY_WEIGHTS: Record<Rarity, number> = {
  common: 50,
  uncommon: 30,
  rare: 12,
  epic: 6,
  legendary: 2,
};

function generatePackCards(pack: PackConfig): (Card | LeaderCard)[] {
  const pool = pack.faction
    ? DECK_CARDS.filter((c) => c.faction === pack.faction)
    : DECK_CARDS;

  const cards: (Card | LeaderCard)[] = [];
  const guaranteedIndex = Math.floor(Math.random() * pack.cardCount);

  for (let i = 0; i < pack.cardCount; i++) {
    if (i === guaranteedIndex) {
      // Guaranteed rarity or higher
      const guaranteedPool = pool.filter((c) => {
        const rarityOrder: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
        return rarityOrder.indexOf(c.rarity) >= rarityOrder.indexOf(pack.guaranteedRarity);
      });
      if (guaranteedPool.length > 0) {
        cards.push(guaranteedPool[Math.floor(Math.random() * guaranteedPool.length)]);
        continue;
      }
    }

    // Weighted random selection
    const totalWeight = Object.values(RARITY_WEIGHTS).reduce((s, w) => s + w, 0);
    let roll = Math.random() * totalWeight;
    let selectedRarity: Rarity = 'common';

    for (const [rarity, weight] of Object.entries(RARITY_WEIGHTS) as [Rarity, number][]) {
      roll -= weight;
      if (roll <= 0) {
        selectedRarity = rarity;
        break;
      }
    }

    const rarityPool = pool.filter((c) => c.rarity === selectedRarity);
    if (rarityPool.length > 0) {
      cards.push(rarityPool[Math.floor(Math.random() * rarityPool.length)]);
    } else {
      cards.push(pool[Math.floor(Math.random() * pool.length)]);
    }
  }

  return cards;
}

export default function PacksPage() {
  const [selectedPack, setSelectedPack] = useState<PackConfig | null>(null);
  const [revealedCards, setRevealedCards] = useState<(Card | LeaderCard)[]>([]);
  const [currentRevealIndex, setCurrentRevealIndex] = useState(-1);
  const [isOpening, setIsOpening] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const addCards = useCollectionStore((s) => s.addCards);
  const recordPackOpened = useProfileStore((s) => s.recordPackOpened);

  const openPack = useCallback((pack: PackConfig) => {
    setSelectedPack(pack);
    setIsOpening(true);
    setCurrentRevealIndex(-1);
    setIsComplete(false);

    const cards = generatePackCards(pack);
    setRevealedCards(cards);
    sfx.packOpen();

    // Start reveal after animation
    setTimeout(() => {
      setCurrentRevealIndex(0);
      sfx.cardReveal(cards[0].rarity);
    }, 1500);
  }, []);

  const revealNext = useCallback(() => {
    if (currentRevealIndex < revealedCards.length - 1) {
      const nextIdx = currentRevealIndex + 1;
      setCurrentRevealIndex(nextIdx);
      sfx.cardReveal(revealedCards[nextIdx].rarity);
    } else {
      // All revealed
      setIsComplete(true);
      addCards(revealedCards.map((c) => c.id));
      recordPackOpened();
      sfx.controlGained();
    }
  }, [currentRevealIndex, revealedCards, addCards, recordPackOpened]);

  const closePack = useCallback(() => {
    setSelectedPack(null);
    setIsOpening(false);
    setRevealedCards([]);
    setCurrentRevealIndex(-1);
    setIsComplete(false);
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-3 pt-4 pb-24">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl mb-1">Packs</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Ouvrez des boosters pour agrandir votre collection.
        </p>
      </div>

      {/* Pack Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {PACKS.map((pack, i) => (
          <motion.div
            key={pack.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <button
              onClick={() => openPack(pack)}
              className="w-full group relative overflow-hidden rounded-2xl p-6 text-left card-hover"
              style={{
                background: `linear-gradient(135deg, ${pack.gradient[0]}40, ${pack.gradient[1]}20)`,
                border: `1px solid ${pack.gradient[0]}40`,
              }}
            >
              {/* Glow */}
              <div
                className="absolute top-0 right-0 w-40 h-40 rounded-full blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity"
                style={{ background: pack.gradient[0] }}
              />

              <div className="relative z-10">
                <div
                  className="w-16 h-20 rounded-xl mb-4 flex items-center justify-center mx-auto"
                  style={{
                    background: `linear-gradient(135deg, ${pack.gradient[0]}, ${pack.gradient[1]})`,
                    boxShadow: `0 0 20px ${pack.gradient[0]}40`,
                  }}
                >
                  <PackageOpen size={28} className="text-white" />
                </div>

                <h3 className="font-display font-bold text-base mb-1 text-center">{pack.name}</h3>
                <p className="text-xs text-[var(--text-secondary)] text-center mb-3">
                  {pack.description}
                </p>

                <div className="flex justify-center">
                  <span
                    className="px-4 py-1.5 rounded-full text-xs font-display font-medium group-hover:scale-105 transition-transform"
                    style={{
                      background: `linear-gradient(135deg, ${pack.gradient[0]}, ${pack.gradient[1]})`,
                    }}
                  >
                    OUVRIR
                  </span>
                </div>
              </div>
            </button>
          </motion.div>
        ))}
      </div>

      {/* Pack Opening Overlay */}
      <AnimatePresence>
        {isOpening && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center"
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/90" />

            <div className="relative z-10 w-full max-w-lg px-4">
              {/* Close button */}
              {isComplete && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={closePack}
                  className="absolute -top-8 right-4 text-white/60 hover:text-white flex items-center gap-1 text-sm"
                >
                  Fermer <X size={16} />
                </motion.button>
              )}

              {/* Pre-reveal animation */}
              {currentRevealIndex === -1 && (
                <motion.div
                  className="flex flex-col items-center"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: [0.5, 1.2, 1], opacity: 1 }}
                  transition={{ duration: 1.2 }}
                >
                  <div
                    className="w-32 h-44 rounded-2xl flex items-center justify-center animate-pulse-glow"
                    style={{
                      background: selectedPack
                        ? `linear-gradient(135deg, ${selectedPack.gradient[0]}, ${selectedPack.gradient[1]})`
                        : undefined,
                      boxShadow: selectedPack
                        ? `0 0 60px ${selectedPack.gradient[0]}60`
                        : undefined,
                    }}
                  >
                    <PackageOpen size={48} className="text-white" />
                  </div>
                  <p className="font-display text-lg font-bold mt-4 animate-pulse">
                    Ouverture...
                  </p>
                </motion.div>
              )}

              {/* Card reveal */}
              {currentRevealIndex >= 0 && !isComplete && (
                <motion.div
                  className="flex flex-col items-center"
                  onClick={revealNext}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentRevealIndex}
                      initial={{ rotateY: 90, opacity: 0, scale: 0.8 }}
                      animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                      exit={{ rotateY: -90, opacity: 0, scale: 0.8 }}
                      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                      style={{ perspective: '600px' }}
                    >
                      <CardDisplay
                        card={revealedCards[currentRevealIndex]}
                        size="lg"
                      />

                      {/* Rarity flash */}
                      {(['epic', 'legendary'] as Rarity[]).includes(
                        revealedCards[currentRevealIndex].rarity
                      ) && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: [0, 1, 0], scale: [0.5, 2, 3] }}
                          transition={{ duration: 1 }}
                          className="absolute inset-0 rounded-xl pointer-events-none"
                          style={{
                            background: `radial-gradient(circle, ${
                              RARITY_COLORS[revealedCards[currentRevealIndex].rarity]
                            }40, transparent)`,
                          }}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-6 flex items-center gap-2 text-[var(--text-secondary)]">
                    <span className="text-sm font-display">
                      {currentRevealIndex + 1} / {revealedCards.length}
                    </span>
                    {currentRevealIndex < revealedCards.length - 1 && (
                      <motion.span
                        animate={{ x: [0, 4, 0] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="text-xs flex items-center gap-1"
                      >
                        Touchez pour la suite <ChevronRight size={14} />
                      </motion.span>
                    )}
                  </div>
                </motion.div>
              )}

              {/* All revealed */}
              {isComplete && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="text-center mb-6">
                    <Sparkles size={24} className="text-yellow-400 mx-auto mb-2" />
                    <h3 className="font-display font-bold text-xl">Pack ouvert !</h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {revealedCards.length} cartes ajoutées à votre collection.
                    </p>
                  </div>
                  <div className="flex gap-2 justify-center flex-wrap">
                    {revealedCards.map((card, i) => (
                      <motion.div
                        key={`${card.id}-${i}`}
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                      >
                        <CardDisplay card={card} size="sm" />
                      </motion.div>
                    ))}
                  </div>
                  <div className="flex justify-center mt-6 gap-3">
                    <button
                      onClick={closePack}
                      className="px-6 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm font-display hover:bg-white/10 transition-colors"
                    >
                      Fermer
                    </button>
                    <button
                      onClick={() => {
                        closePack();
                        if (selectedPack) setTimeout(() => openPack(selectedPack), 100);
                      }}
                      className="px-6 py-2.5 rounded-xl text-sm font-display font-medium"
                      style={{
                        background: selectedPack
                          ? `linear-gradient(135deg, ${selectedPack.gradient[0]}, ${selectedPack.gradient[1]})`
                          : undefined,
                      }}
                    >
                      Encore un !
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
