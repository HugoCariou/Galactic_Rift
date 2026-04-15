'use client';

import { useState, useEffect } from 'react';
import { useProfileStore } from '@/stores/useProfileStore';
import { useCollectionStore } from '@/stores/useCollectionStore';
import { useDeckStore } from '@/stores/useDeckStore';
import { ALL_CARDS } from '@/data/cards';
import { FACTION_NAMES, FACTION_COLORS, Faction } from '@/engine/types';
import { motion } from 'framer-motion';
import { User, Trophy, Layers, Swords, PackageOpen, Star, Edit3, Check } from 'lucide-react';

export default function ProfilePage() {
  const { profile, updateProfile } = useProfileStore();
  const { collection, getTotalUnique } = useCollectionStore();
  const { decks } = useDeckStore();
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(profile.name);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const xpPercent = Math.round((profile.xp / profile.xpToNext) * 100);
  const winRate = profile.gamesPlayed > 0
    ? Math.round((profile.gamesWon / profile.gamesPlayed) * 100)
    : 0;

  // Collection per faction
  const factionProgress = (['empire', 'rebellion', 'force', 'shadow'] as Faction[]).map((f) => {
    const total = ALL_CARDS.filter((c) => c.faction === f).length;
    const owned = ALL_CARDS.filter(
      (c) => c.faction === f && collection.some((col) => col.cardId === c.id && col.count > 0)
    ).length;
    return { faction: f, total, owned, percent: Math.round((owned / total) * 100) };
  });

  if (!mounted) return null;

  return (
    <div className="max-w-lg mx-auto px-3 pt-4 pb-24">
      {/* Header */}
      <div className="text-center mb-6">
        {/* Avatar */}
        <div className="w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #7c3aed, #2563eb)',
            boxShadow: '0 0 30px rgba(124, 58, 237, 0.3)',
          }}
        >
          <User size={36} className="text-white" />
        </div>

        {/* Name */}
        {editingName ? (
          <div className="flex items-center justify-center gap-2">
            <input
              value={nameValue}
              onChange={(e) => setNameValue(e.target.value)}
              className="bg-white/5 border border-blue-500/40 rounded-lg px-3 py-1 text-center font-display font-bold text-lg text-white focus:outline-none"
              autoFocus
              maxLength={20}
            />
            <button
              onClick={() => {
                updateProfile({ name: nameValue });
                setEditingName(false);
              }}
              className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400"
            >
              <Check size={16} />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2">
            <h1 className="font-display font-bold text-xl">{profile.name}</h1>
            <button
              onClick={() => setEditingName(true)}
              className="p-1 text-[var(--text-muted)] hover:text-white transition-colors"
            >
              <Edit3 size={14} />
            </button>
          </div>
        )}

        {/* Level */}
        <div className="mt-2">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Star size={14} className="text-yellow-400" />
            <span className="text-sm font-display text-yellow-400">Niveau {profile.level}</span>
          </div>
          <div className="w-48 mx-auto h-1.5 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-yellow-400"
              initial={{ width: 0 }}
              animate={{ width: `${xpPercent}%` }}
              transition={{ duration: 0.8 }}
            />
          </div>
          <span className="text-[10px] text-[var(--text-muted)] font-display">
            {profile.xp} / {profile.xpToNext} XP
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[
          { icon: <Swords size={20} className="text-red-400" />, label: 'Parties', value: profile.gamesPlayed },
          { icon: <Trophy size={20} className="text-yellow-400" />, label: 'Victoires', value: `${profile.gamesWon} (${winRate}%)` },
          { icon: <Layers size={20} className="text-blue-400" />, label: 'Collection', value: `${getTotalUnique()}/${ALL_CARDS.length}` },
          { icon: <PackageOpen size={20} className="text-purple-400" />, label: 'Packs ouverts', value: profile.packsOpened },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-glass-light rounded-xl p-4"
          >
            <div className="flex items-center gap-2 mb-1">
              {stat.icon}
              <span className="text-xs text-[var(--text-muted)] font-display">{stat.label}</span>
            </div>
            <span className="font-display font-bold text-lg">{stat.value}</span>
          </motion.div>
        ))}
      </div>

      {/* Faction Collection Progress */}
      <div className="mb-6">
        <h2 className="font-display font-bold text-sm mb-3 text-[var(--text-secondary)]">
          COLLECTION PAR FACTION
        </h2>
        <div className="space-y-3">
          {factionProgress.map((fp) => (
            <div key={fp.faction} className="bg-glass-light rounded-xl p-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium" style={{ color: FACTION_COLORS[fp.faction].accent }}>
                  {FACTION_NAMES[fp.faction]}
                </span>
                <span className="text-xs text-[var(--text-muted)] font-display">
                  {fp.owned}/{fp.total}
                </span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: FACTION_COLORS[fp.faction].primary }}
                  initial={{ width: 0 }}
                  animate={{ width: `${fp.percent}%` }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Saved Decks */}
      <div>
        <h2 className="font-display font-bold text-sm mb-3 text-[var(--text-secondary)]">
          DECKS SAUVEGARDÉS ({decks.length})
        </h2>
        {decks.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] bg-glass-light rounded-xl p-4 text-center">
            Aucun deck sauvegardé. Créez-en un dans le Deck Builder !
          </p>
        ) : (
          <div className="space-y-2">
            {decks.map((deck) => (
              <div
                key={deck.id}
                className="bg-glass-light rounded-xl p-3 flex items-center justify-between"
                style={{ borderLeft: `3px solid ${FACTION_COLORS[deck.faction].primary}` }}
              >
                <div>
                  <p className="text-sm font-medium">{deck.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {FACTION_NAMES[deck.faction]} • {deck.cardIds.length} cartes
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
