'use client';

import { useState, useMemo, useEffect } from 'react';
import { ALL_CARDS } from '@/data/cards';
import { useCollectionStore } from '@/stores/useCollectionStore';
import { CardDisplay } from '@/components/cards/CardDisplay';
import { CardDetail } from '@/components/cards/CardDetail';
import { Card, LeaderCard, Faction, CardType, Rarity, Theater, FACTION_NAMES, CARD_TYPE_NAMES, RARITY_NAMES } from '@/engine/types';
import { motion } from 'framer-motion';
import { Search, Filter, X } from 'lucide-react';

type FilterKey = 'faction' | 'type' | 'rarity' | 'theater';

const FILTERS: { key: FilterKey; label: string; options: { value: string; label: string }[] }[] = [
  {
    key: 'faction',
    label: 'Faction',
    options: [
      { value: '', label: 'Toutes' },
      ...Object.entries(FACTION_NAMES).map(([k, v]) => ({ value: k, label: v })),
    ],
  },
  {
    key: 'type',
    label: 'Type',
    options: [
      { value: '', label: 'Tous' },
      ...Object.entries(CARD_TYPE_NAMES).map(([k, v]) => ({ value: k, label: v })),
    ],
  },
  {
    key: 'rarity',
    label: 'Rareté',
    options: [
      { value: '', label: 'Toutes' },
      ...Object.entries(RARITY_NAMES).map(([k, v]) => ({ value: k, label: v })),
    ],
  },
];

export default function CollectionPage() {
  const { collection, hasCard, getCount, initializeStarterCollection } = useCollectionStore();
  const [selectedCard, setSelectedCard] = useState<Card | LeaderCard | null>(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<FilterKey, string>>({
    faction: '',
    type: '',
    rarity: '',
    theater: '',
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    initializeStarterCollection();
  }, [initializeStarterCollection]);

  const filteredCards = useMemo(() => {
    return ALL_CARDS.filter((card) => {
      if (search && !card.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (filters.faction && card.faction !== filters.faction) return false;
      if (filters.type && card.type !== filters.type) return false;
      if (filters.rarity && card.rarity !== filters.rarity) return false;
      return true;
    });
  }, [search, filters]);

  const ownedCount = ALL_CARDS.filter((c) => hasCard(c.id)).length;
  const totalCount = ALL_CARDS.length;
  const progressPercent = Math.round((ownedCount / totalCount) * 100);

  return (
    <div className="max-w-5xl mx-auto px-3 pt-4 pb-24">
      {/* Header */}
      <div className="mb-4">
        <h1 className="font-display font-bold text-2xl mb-1">Collection</h1>
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #2563eb, #7c3aed)' }}
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
          <span className="text-sm font-display text-[var(--text-secondary)]">
            {ownedCount}/{totalCount}
          </span>
        </div>
      </div>

      {/* Search + Filter toggle */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Rechercher une carte..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-[var(--border-subtle)] rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-blue-500/50 transition-colors"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`p-2.5 rounded-xl border transition-colors ${
            showFilters
              ? 'bg-blue-500/20 border-blue-500/40 text-blue-400'
              : 'bg-white/5 border-[var(--border-subtle)] text-[var(--text-muted)]'
          }`}
        >
          <Filter size={16} />
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="mb-4 space-y-2"
        >
          {FILTERS.map((filter) => (
            <div key={filter.key} className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <span className="text-xs text-[var(--text-muted)] font-display shrink-0 w-16">
                {filter.label}
              </span>
              <div className="flex gap-1.5">
                {filter.options.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() =>
                      setFilters((f) => ({ ...f, [filter.key]: opt.value }))
                    }
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                      filters[filter.key] === opt.value
                        ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                        : 'bg-white/5 text-[var(--text-secondary)] border border-transparent hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {Object.values(filters).some((v) => v) && (
            <button
              onClick={() => setFilters({ faction: '', type: '', rarity: '', theater: '' })}
              className="text-xs text-red-400 flex items-center gap-1 hover:text-red-300"
            >
              <X size={12} /> Effacer les filtres
            </button>
          )}
        </motion.div>
      )}

      {/* Card Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {filteredCards.map((card, i) => {
          const owned = hasCard(card.id);
          const count = getCount(card.id);
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.5) }}
            >
              <CardDisplay
                card={card}
                size="md"
                owned={owned}
                count={count > 0 ? count : undefined}
                onClick={() => setSelectedCard(card)}
              />
            </motion.div>
          );
        })}
      </div>

      {filteredCards.length === 0 && (
        <div className="text-center py-12 text-[var(--text-muted)]">
          <p className="font-display">Aucune carte trouvée</p>
        </div>
      )}

      {/* Card Detail Modal */}
      {selectedCard && (
        <CardDetail card={selectedCard} onClose={() => setSelectedCard(null)} />
      )}
    </div>
  );
}
