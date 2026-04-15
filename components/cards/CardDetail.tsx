'use client';

import { Card, LeaderCard, FACTION_NAMES, CARD_TYPE_NAMES, THEATER_NAMES, RARITY_NAMES, RARITY_COLORS, FACTION_COLORS, KEYWORD_DESCRIPTIONS } from '@/engine/types';
import { CardDisplay } from './CardDisplay';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CardDetailProps {
  card: Card | LeaderCard | null;
  onClose: () => void;
}

export function CardDetail({ card, onClose }: CardDetailProps) {
  if (!card) return null;

  const factionColor = FACTION_COLORS[card.faction];
  const rarityColor = RARITY_COLORS[card.rarity];
  const isLeader = card.type === 'leader';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        onClick={onClose}
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

        {/* Content */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative z-10 w-full max-w-sm"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute -top-2 -right-2 z-20 w-8 h-8 rounded-full bg-glass flex items-center justify-center text-white/70 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>

          <div className="bg-glass rounded-2xl overflow-hidden" style={{ border: `1px solid ${rarityColor}40` }}>
            {/* Card visual */}
            <div className="flex justify-center pt-6 pb-4">
              <CardDisplay card={card} size="lg" />
            </div>

            {/* Info section */}
            <div className="px-5 pb-6 space-y-3">
              {/* Name and faction */}
              <div>
                <h2 className="font-display font-bold text-lg text-white">{card.name}</h2>
                <p className="text-sm" style={{ color: factionColor.accent }}>
                  {FACTION_NAMES[card.faction]} • {CARD_TYPE_NAMES[card.type]}
                  {card.theater && ` • ${THEATER_NAMES[card.theater]}`}
                </p>
              </div>

              {/* Rarity */}
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ background: rarityColor, boxShadow: `0 0 8px ${rarityColor}` }}
                />
                <span className="text-sm font-medium" style={{ color: rarityColor }}>
                  {RARITY_NAMES[card.rarity]}
                </span>
              </div>

              {/* Stats */}
              {card.atk !== null && card.hp !== null && (
                <div className="flex gap-4">
                  <div className="flex items-center gap-2 bg-red-900/30 px-3 py-1.5 rounded-lg">
                    <span className="text-red-400 font-display text-xs">ATK</span>
                    <span className="text-red-300 font-display font-bold text-lg">{card.atk}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-blue-900/30 px-3 py-1.5 rounded-lg">
                    <span className="text-blue-400 font-display text-xs">PV</span>
                    <span className="text-blue-300 font-display font-bold text-lg">{card.hp}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-yellow-900/30 px-3 py-1.5 rounded-lg">
                    <span className="text-yellow-400 font-display text-xs">COÛT</span>
                    <span className="text-yellow-300 font-display font-bold text-lg">{card.cost}</span>
                  </div>
                </div>
              )}

              {/* Leader stats */}
              {isLeader && (
                <div className="flex gap-4">
                  <div className="flex items-center gap-2 bg-yellow-900/30 px-3 py-1.5 rounded-lg">
                    <span className="text-yellow-400 font-display text-xs">INIT</span>
                    <span className="text-yellow-300 font-display font-bold text-lg">
                      {(card as LeaderCard).initiative}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 bg-green-900/30 px-3 py-1.5 rounded-lg">
                    <span className="text-green-400 font-display text-xs">PC BONUS</span>
                    <span className="text-green-300 font-display font-bold text-lg">
                      +{(card as LeaderCard).commandBonus}
                    </span>
                  </div>
                </div>
              )}

              {/* Effect */}
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-sm text-gray-200 leading-relaxed">{card.effect}</p>
              </div>

              {/* Keywords */}
              {card.keywords.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-display text-[var(--text-muted)] uppercase tracking-wider">
                    Mots-clés
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {card.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="text-xs px-2 py-1 rounded-md bg-white/10 text-white/80"
                        title={KEYWORD_DESCRIPTIONS[kw]}
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Flavor text */}
              <p className="text-xs italic text-[var(--text-muted)] text-center pt-1">
                {card.flavorText}
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
