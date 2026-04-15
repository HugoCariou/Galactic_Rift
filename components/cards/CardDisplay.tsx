'use client';

import { Card, LeaderCard, FACTION_COLORS, RARITY_COLORS, CARD_TYPE_NAMES, THEATER_NAMES, RARITY_NAMES } from '@/engine/types';
import {
  Sword, Shield, Sparkles, Rocket, Footprints,
  Crown, Star, Coins, Plane, Bot, Eye, Megaphone,
  Ban, Flame, Users, Target, Search, Radio, Crosshair,
  CloudLightning, Repeat, Skull, Church, Brain,
  Package, Anchor, Store, Route, Zap, Copy,
  ShieldCheck, PackagePlus, ScrollText, CircleDollarSign,
  Shuffle, HandCoins,
} from 'lucide-react';
import { type LucideIcon } from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Crown, Star, Coins, Plane, Bot, Eye, Megaphone,
  Ban, Flame, Users, Target, Search, Radio, Crosshair,
  CloudLightning, Repeat, Skull, Church, Brain, Shield,
  Package, Anchor, Store, Route, Zap, Copy, Sparkles,
  ShieldCheck, PackagePlus, ScrollText, CircleDollarSign,
  Shuffle, HandCoins, Sword, Ship: Rocket, Orbit: Rocket,
  Gavel: Crown, PersonStanding: Users, Sparkle: Sparkles,
  Bomb: Flame,
};

interface CardDisplayProps {
  card: Card | LeaderCard;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  owned?: boolean;
  count?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function CardDisplay({ card, size = 'md', onClick, owned = true, count, className = '', style }: CardDisplayProps) {
  const factionColor = FACTION_COLORS[card.faction];
  const rarityColor = RARITY_COLORS[card.rarity];
  const Icon = ICON_MAP[card.artIcon] || Sparkles;

  const sizeClasses = {
    sm: 'w-28 h-40',
    md: 'w-40 h-56',
    lg: 'w-56 h-80',
  };

  const textSizes = {
    sm: { name: 'text-[9px]', stats: 'text-[8px]', icon: 24 },
    md: { name: 'text-[11px]', stats: 'text-[10px]', icon: 36 },
    lg: { name: 'text-sm', stats: 'text-xs', icon: 52 },
  };

  const isLeader = card.type === 'leader';

  return (
    <div
      onClick={onClick}
      className={`relative rounded-xl overflow-hidden cursor-pointer card-hover no-select ${sizeClasses[size]} ${className}`}
      style={{
        border: `2px solid ${rarityColor}`,
        boxShadow: `0 0 ${card.rarity === 'legendary' ? '20' : card.rarity === 'epic' ? '14' : '8'}px ${rarityColor}40`,
        opacity: owned ? 1 : 0.3,
        filter: owned ? 'none' : 'grayscale(1)',
        ...style,
      }}
    >
      {/* Background gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(145deg, ${card.artGradient[0]}, ${card.artGradient[1]})`,
        }}
      />

      {/* Scan line effect for legendary */}
      {card.rarity === 'legendary' && owned && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute w-full h-8 opacity-10"
            style={{
              background: 'linear-gradient(transparent, white, transparent)',
              animation: 'scan-line 3s linear infinite',
            }}
          />
        </div>
      )}

      {/* Shimmer for epic+ */}
      {(card.rarity === 'epic' || card.rarity === 'legendary') && owned && (
        <div className="absolute inset-0 animate-shimmer pointer-events-none" />
      )}

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full p-1.5">
        {/* Header: Cost + Name */}
        <div className="flex items-center gap-1 mb-1">
          {!isLeader && (
            <div
              className="flex items-center justify-center w-5 h-5 rounded-md text-white font-display font-bold text-[10px]"
              style={{ background: factionColor.primary }}
            >
              {card.cost}
            </div>
          )}
          <div className={`flex-1 truncate font-display font-semibold ${textSizes[size].name} text-white leading-tight`}>
            {card.name}
          </div>
        </div>

        {/* Art zone */}
        <div className="flex-1 flex items-center justify-center">
          <div
            className="rounded-lg flex items-center justify-center"
            style={{
              width: size === 'sm' ? 60 : size === 'md' ? 80 : 120,
              height: size === 'sm' ? 50 : size === 'md' ? 70 : 110,
              background: `radial-gradient(circle, ${factionColor.primary}30, transparent)`,
            }}
          >
            <Icon
              size={textSizes[size].icon}
              className="text-white/80"
              strokeWidth={1}
            />
          </div>
        </div>

        {/* Type badge */}
        <div className="flex items-center justify-center gap-1 mb-1">
          <span
            className={`px-2 py-0.5 rounded-full ${textSizes[size].stats} font-medium`}
            style={{
              background: `${factionColor.primary}40`,
              color: factionColor.accent,
              border: `1px solid ${factionColor.primary}60`,
            }}
          >
            {CARD_TYPE_NAMES[card.type]}
            {card.theater && ` • ${THEATER_NAMES[card.theater]}`}
          </span>
        </div>

        {/* Effect text (md and lg only) */}
        {size !== 'sm' && (
          <div
            className={`${textSizes[size].stats} text-gray-300 text-center leading-tight mb-1 line-clamp-2 px-1`}
          >
            {card.effect}
          </div>
        )}

        {/* Stats footer */}
        {card.atk !== null && card.hp !== null && (
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-0.5">
              <Sword size={10} className="text-red-400" />
              <span className={`font-display font-bold ${textSizes[size].stats} text-red-400`}>
                {card.atk}
              </span>
            </div>
            <div className="flex items-center gap-0.5">
              <Shield size={10} className="text-blue-400" />
              <span className={`font-display font-bold ${textSizes[size].stats} text-blue-400`}>
                {card.hp}
              </span>
            </div>
          </div>
        )}

        {/* Leader special footer */}
        {isLeader && (
          <div className="flex items-center justify-between px-1">
            <span className={`${textSizes[size].stats} text-yellow-400 font-display`}>
              Init: {(card as LeaderCard).initiative}
            </span>
            <span className={`${textSizes[size].stats} text-green-400 font-display`}>
              +{(card as LeaderCard).commandBonus} PC
            </span>
          </div>
        )}

        {/* Rarity pip */}
        <div className="flex justify-center mt-0.5 gap-0.5">
          {Array.from({
            length: card.rarity === 'common' ? 1 : card.rarity === 'uncommon' ? 2 : card.rarity === 'rare' ? 3 : card.rarity === 'epic' ? 4 : 5,
          }).map((_, i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full"
              style={{
                background: rarityColor,
                boxShadow: `0 0 4px ${rarityColor}`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Count badge */}
      {count !== undefined && count > 0 && (
        <div className="absolute top-1 right-1 bg-black/70 text-white text-[9px] font-display font-bold w-5 h-5 rounded-full flex items-center justify-center border border-white/20">
          ×{count}
        </div>
      )}
    </div>
  );
}
